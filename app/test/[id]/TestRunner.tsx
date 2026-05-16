"use client";
import { useState } from "react";
import Link from "next/link";

type Q = {
  id: string;
  q_number: string | null;
  prompt: string;
  question_type: string;
  options: string[] | null;
  marks: number | null;
  topic: string | null;
};

type Result = { is_correct: boolean | null; ai_score: number; feedback: string };

export default function TestRunner({
  paperTitle,
  attemptId,
  questions
}: {
  paperTitle: string;
  attemptId: string;
  questions: Q[];
}) {
  const [idx, setIdx] = useState(0);
  const [response, setResponse] = useState("");
  const [results, setResults] = useState<Record<string, Result>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (!questions.length) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
        <h2 className="text-lg font-semibold text-slate-900">No questions yet</h2>
        <p className="mt-1 text-sm text-slate-600">Extraction didn't return any questions for this paper.</p>
        <Link href="/dashboard" className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">Back to dashboard</Link>
      </div>
    );
  }

  const q = questions[idx];
  const result = results[q.id];
  const progress = ((idx + (result ? 1 : 0)) / questions.length) * 100;

  async function submit() {
    setBusy(true);
    const r = await fetch("/api/grade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId, questionId: q.id, response })
    });
    const json = await r.json();
    setBusy(false);
    if (r.ok) setResults((m) => ({ ...m, [q.id]: { is_correct: json.is_correct, ai_score: json.ai_score, feedback: json.feedback } }));
  }

  function next() {
    setResponse("");
    if (idx + 1 < questions.length) setIdx(idx + 1);
    else setDone(true);
  }

  if (done) {
    const scored = Object.values(results);
    const avg = scored.length ? scored.reduce((s, r) => s + r.ai_score, 0) / scored.length : 0;
    const correct = scored.filter((r) => r.is_correct).length;
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <TrophyIcon />
          </div>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">Test complete</h1>
          <p className="mt-1 text-sm text-slate-600">Great work — here's how you did.</p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <Stat label="Average score" value={`${(avg * 100).toFixed(0)}%`} />
            <Stat label="Correct" value={`${correct} / ${scored.length}`} />
            <Stat label="Questions" value={String(scored.length)} />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/analysis" className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-700">
              See analysis →
            </Link>
            <Link href="/dashboard" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500">Mock test</div>
          <h1 className="mt-0.5 text-xl font-semibold text-slate-900">{paperTitle}</h1>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">Progress</div>
          <div className="text-sm font-semibold tabular-nums text-slate-900">{idx + 1} / {questions.length}</div>
        </div>
      </div>

      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-slate-900 transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {q.q_number && <Chip>Q{q.q_number}</Chip>}
          <Chip variant="indigo">{q.question_type.toUpperCase()}</Chip>
          {q.topic && <Chip>{q.topic}</Chip>}
          {q.marks ? <Chip>{q.marks} marks</Chip> : null}
        </div>

        <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-slate-900">{q.prompt}</p>

        {q.options?.length ? (
          <div className="mt-5 space-y-2">
            {q.options.map((o, i) => {
              const letter = String.fromCharCode(65 + i);
              const selected = response === o;
              const disabled = !!result;
              return (
                <label
                  key={i}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition ${
                    selected ? "border-slate-900 bg-slate-50" : "border-slate-200 hover:border-slate-300"
                  } ${disabled ? "pointer-events-none opacity-90" : ""}`}
                >
                  <input
                    type="radio"
                    name="opt"
                    value={o}
                    checked={selected}
                    onChange={(e) => setResponse(e.target.value)}
                    className="sr-only"
                  />
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded text-[11px] font-semibold ${
                    selected ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
                  }`}>
                    {letter}
                  </span>
                  <span className="text-slate-700">{o}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <textarea
            className="mt-5 h-32 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            placeholder="Type your answer..."
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            disabled={!!result}
          />
        )}

        {!result ? (
          <button
            disabled={busy || !response}
            onClick={submit}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-700 disabled:opacity-50"
          >
            {busy ? <><Spinner /> Grading...</> : "Submit answer"}
          </button>
        ) : (
          <Feedback result={result} onNext={next} isLast={idx + 1 >= questions.length} />
        )}
      </div>
    </div>
  );
}

function Feedback({ result, onNext, isLast }: { result: Result; onNext: () => void; isLast: boolean }) {
  const correct = result.is_correct;
  return (
    <div className={`mt-5 rounded-xl border p-4 ${
      correct ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"
    }`}>
      <div className="flex items-center justify-between">
        <div className={`flex items-center gap-2 text-sm font-semibold ${
          correct ? "text-emerald-800" : "text-rose-800"
        }`}>
          {correct ? <CheckIcon /> : <XIcon />}
          {correct ? "Correct" : "Incorrect"}
          <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-[10px] tabular-nums">
            {(result.ai_score * 100).toFixed(0)}%
          </span>
        </div>
      </div>
      <p className={`mt-2 text-sm ${correct ? "text-emerald-900/80" : "text-rose-900/80"}`}>
        {result.feedback}
      </p>
      <button
        onClick={onNext}
        className="mt-3 inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-900 shadow-sm hover:bg-slate-50"
      >
        {isLast ? "Finish test" : "Next question"} →
      </button>
    </div>
  );
}

function Chip({ children, variant }: { children: React.ReactNode; variant?: "indigo" }) {
  const cls = variant === "indigo"
    ? "bg-indigo-50 text-indigo-700 ring-indigo-100"
    : "bg-slate-100 text-slate-600 ring-slate-200";
  return <span className={`rounded-full px-2 py-0.5 ring-1 ${cls}`}>{children}</span>;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-0.5 text-xl font-bold tabular-nums text-slate-900">{value}</div>
    </div>
  );
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
      <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function TrophyIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}
