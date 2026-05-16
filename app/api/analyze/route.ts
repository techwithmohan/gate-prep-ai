import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const MIN_FP_WORDS = 6;
const MIN_WEAK_ATTEMPTS = 3;
const MAX_QUESTIONS = 5000;

function normTopic(t: string | null | undefined) {
  if (!t) return "Unknown";
  return t.trim().toLowerCase().replace(/\s+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const admin = createAdminClient();

  const [qsRes, ansRes] = await Promise.all([
    admin
      .from("questions")
      .select("id, prompt, topic, subtopic, fingerprint, paper_id, papers(year, title)")
      .eq("user_id", user.id)
      .limit(MAX_QUESTIONS),
    admin
      .from("answers")
      .select("question_id, is_correct, ai_score, questions(topic)")
      .eq("user_id", user.id)
      .limit(MAX_QUESTIONS)
  ]);

  const qs = qsRes.data ?? [];
  const ans = ansRes.data ?? [];

  const repeatBuckets = new Map<
    string,
    { sample: string; topic: string | null; papers: Set<string>; years: Set<number> }
  >();
  for (const q of qs) {
    const fp = q.fingerprint ?? "";
    if (!fp || fp.split(" ").length < MIN_FP_WORDS) continue;
    const b = repeatBuckets.get(fp) ?? {
      sample: q.prompt,
      topic: normTopic(q.topic),
      papers: new Set<string>(),
      years: new Set<number>()
    };
    b.papers.add(q.paper_id);
    const year = (q.papers as any)?.year;
    if (year) b.years.add(year);
    repeatBuckets.set(fp, b);
  }
  const repeats = [...repeatBuckets.values()]
    .filter((b) => b.papers.size > 1)
    .map((b) => ({
      sample: b.sample,
      topic: b.topic,
      count: b.papers.size,
      years: [...b.years].sort()
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  const topicTotals = new Map<string, { total: number; count: number }>();
  for (const a of ans) {
    const topic = normTopic((a.questions as any)?.topic);
    const t = topicTotals.get(topic) ?? { total: 0, count: 0 };
    t.total += Number(a.ai_score ?? 0);
    t.count += 1;
    topicTotals.set(topic, t);
  }
  const weakTopics = [...topicTotals.entries()]
    .map(([topic, v]) => ({ topic, accuracy: v.count ? v.total / v.count : 0, attempts: v.count }))
    .filter((t) => t.attempts >= MIN_WEAK_ATTEMPTS)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 10);

  const topicFrequency = new Map<string, number>();
  for (const q of qs) {
    const t = normTopic(q.topic);
    topicFrequency.set(t, (topicFrequency.get(t) ?? 0) + 1);
  }
  const hotTopics = [...topicFrequency.entries()]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return NextResponse.json({
    repeats,
    weakTopics,
    hotTopics,
    totalQuestions: qs.length,
    totalAttempts: ans.length
  });
}
