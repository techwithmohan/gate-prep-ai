import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { gemini, MODEL } from "@/lib/gemini";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { attemptId, questionId, response } = await req.json();
  if (!attemptId || !questionId) return NextResponse.json({ error: "missing fields" }, { status: 400 });

  const admin = createAdminClient();
  const { data: q } = await admin.from("questions").select("*").eq("id", questionId).eq("user_id", user.id).single();
  if (!q) return NextResponse.json({ error: "question not found" }, { status: 404 });

  let isCorrect: boolean | null = null;
  let aiScore = 0;
  let feedback = "";

  if ((q.question_type === "mcq" || q.question_type === "msq" || q.question_type === "nat") && q.correct_answer) {
    const norm = (s: unknown) =>
      String(s ?? "").trim().toLowerCase().replace(/^\(?\s*[a-d]\s*\)?[.):\s-]+/i, "").trim();
    const respRaw = String(response ?? "").trim();
    const answerRaw = String(q.correct_answer).trim();
    const respN = norm(respRaw);
    const answerN = norm(answerRaw);

    if (respN && respN === answerN) {
      isCorrect = true;
    } else if (/^[a-d]$/i.test(answerRaw) && Array.isArray(q.options)) {
      const idx = answerRaw.toLowerCase().charCodeAt(0) - "a".charCodeAt(0);
      isCorrect = idx >= 0 && idx < q.options.length && respN === norm(q.options[idx]);
    } else if (/^[a-d]$/i.test(respRaw) && Array.isArray(q.options)) {
      const idx = respRaw.toLowerCase().charCodeAt(0) - "a".charCodeAt(0);
      isCorrect = idx >= 0 && idx < q.options.length && answerN === norm(q.options[idx]);
    } else {
      isCorrect = respN === answerN;
    }
    aiScore = isCorrect ? 1 : 0;
    feedback = isCorrect ? "Correct." : `Correct answer: ${q.correct_answer}`;
  } else {
    const prompt = `You are grading a student's answer to a GATE exam question.
Question: ${q.prompt}
Reference answer (may be null): ${q.correct_answer ?? "n/a"}
Student answer: ${response ?? ""}

Return strict JSON: { "score": 0..1, "is_correct": true|false, "feedback": "one short paragraph, actionable" }`;
    const r = await gemini.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    try {
      const parsed = JSON.parse(r.text ?? "{}");
      aiScore = Number(parsed.score ?? 0);
      isCorrect = Boolean(parsed.is_correct);
      feedback = String(parsed.feedback ?? "");
    } catch {
      feedback = "Could not parse AI grading response.";
    }
  }

  const { error } = await admin.from("answers").insert({
    attempt_id: attemptId,
    question_id: questionId,
    user_id: user.id,
    response: response ?? "",
    is_correct: isCorrect,
    ai_score: aiScore,
    ai_feedback: feedback
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true, is_correct: isCorrect, ai_score: aiScore, feedback });
}
