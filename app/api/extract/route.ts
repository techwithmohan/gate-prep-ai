import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { gemini, MODEL, fingerprint } from "@/lib/gemini";

export const runtime = "nodejs";
export const maxDuration = 60;

const EXTRACT_PROMPT = `You are parsing a past GATE exam question paper.
Return a strict JSON object: { "questions": [ ... ] }.
Each question object MUST have:
  q_number (string), prompt (string, full question text),
  question_type ("mcq" | "msq" | "nat" | "subjective"),
  options (array of strings, or null if not MCQ/MSQ),
  correct_answer (string or null if unknown),
  topic (short topic name, e.g. "Data Structures", "Thermodynamics"),
  subtopic (short subtopic or null),
  difficulty ("easy" | "medium" | "hard"),
  marks (number or null).
Do not include any commentary. JSON only.`;

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { paperId } = await req.json();
  if (!paperId) return NextResponse.json({ error: "missing paperId" }, { status: 400 });

  const admin = createAdminClient();
  const { data: paper, error: pErr } = await admin
    .from("papers").select("*").eq("id", paperId).eq("user_id", user.id).single();
  if (pErr || !paper) return NextResponse.json({ error: "paper not found" }, { status: 404 });

  const { data: file, error: dErr } = await admin.storage.from("papers").download(paper.storage_path);
  if (dErr || !file) return NextResponse.json({ error: "download failed" }, { status: 500 });

  const bytes = Buffer.from(await file.arrayBuffer()).toString("base64");

  await admin.from("papers").update({ status: "processing" }).eq("id", paperId);

  const result = await gemini.models.generateContent({
    model: MODEL,
    contents: [{
      role: "user",
      parts: [
        { inlineData: { mimeType: "application/pdf", data: bytes } },
        { text: EXTRACT_PROMPT }
      ]
    }],
    config: { responseMimeType: "application/json" }
  });

  let parsed: any = {};
  try { parsed = JSON.parse(result.text ?? "{}"); }
  catch {
    await admin.from("papers").update({ status: "failed" }).eq("id", paperId);
    return NextResponse.json({ error: "AI returned invalid JSON" }, { status: 500 });
  }

  const questions = Array.isArray(parsed.questions) ? parsed.questions : [];
  if (!questions.length) {
    await admin.from("papers").update({ status: "failed" }).eq("id", paperId);
    return NextResponse.json({ error: "no questions found" }, { status: 422 });
  }

  const rows = questions.map((q: any) => ({
    paper_id: paperId,
    user_id: user.id,
    q_number: String(q.q_number ?? ""),
    topic: q.topic ?? null,
    subtopic: q.subtopic ?? null,
    difficulty: q.difficulty ?? null,
    question_type: q.question_type ?? "subjective",
    prompt: String(q.prompt ?? "").trim(),
    options: q.options ?? null,
    correct_answer: q.correct_answer ?? null,
    marks: typeof q.marks === "number" ? q.marks : null,
    fingerprint: fingerprint(String(q.prompt ?? ""))
  })).filter((r: any) => r.prompt.length > 0);

  const { error: iErr } = await admin.from("questions").insert(rows);
  if (iErr) {
    await admin.from("papers").update({ status: "failed" }).eq("id", paperId);
    return NextResponse.json({ error: iErr.message }, { status: 500 });
  }

  await admin.from("papers").update({ status: "ready" }).eq("id", paperId);
  return NextResponse.json({ ok: true, count: rows.length });
}
