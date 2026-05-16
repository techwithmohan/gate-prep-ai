import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { GET as analyzeHandler } from "@/app/api/analyze/route";

export const dynamic = "force-dynamic";

export default async function AnalysisPage() {
  const supabase = await createClient();
  await supabase.auth.getUser();
  const res = await analyzeHandler();
  const data = res.ok ? await res.json() : null;
  if (!data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-slate-600">Could not load analysis.</p>
      </div>
    );
  }

  const { repeats, weakTopics, hotTopics, totalQuestions } = data;
  const maxHot = Math.max(1, ...hotTopics.map((t: any) => t.count));

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500">Analysis</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Repeat & weak-spot dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">Built from {totalQuestions} questions across your uploaded papers.</p>
        </div>
        <Link href="/dashboard" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          ← Back to papers
        </Link>
      </header>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Total questions" value={totalQuestions} />
        <Stat label="Repeats found" value={repeats.length} />
        <Stat label="Weak topics" value={weakTopics.length} />
      </div>

      <section>
        <SectionTitle title="High-probability repeating questions" hint="Questions whose fingerprint appears in 2+ papers." />
        {repeats.length === 0 ? (
          <EmptyCard
            title="No repeats yet"
            body="Upload at least 2 papers from different years and the heatmap will start to fill in."
            cta={{ href: "/upload", label: "Upload another paper" }}
          />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {repeats.map((r: any, i: number) => (
              <li key={i} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-50 px-2 py-0.5 text-[11px] font-medium text-fuchsia-700 ring-1 ring-fuchsia-100">
                    Appears {r.count}×
                  </span>
                  {r.years?.length ? (
                    <span className="text-[11px] text-slate-500">Years: {r.years.join(", ")}</span>
                  ) : null}
                </div>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-700">{r.sample}</p>
                {r.topic && (
                  <div className="mt-3 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                    {r.topic}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div>
          <SectionTitle title="Most-tested topics" hint="Where examiners spend the most marks." />
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {hotTopics.length === 0 ? (
              <p className="text-sm text-slate-500">No data yet.</p>
            ) : (
              <div className="space-y-3">
                {hotTopics.map((t: any) => (
                  <div key={t.topic}>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700">{t.topic}</span>
                      <span className="tabular-nums text-slate-500">{t.count} Qs</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{ width: `${(t.count / maxHot) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <SectionTitle title="Your weakest topics" hint="Lowest accuracy across your attempts. Focus here." />
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {weakTopics.length === 0 ? (
              <p className="text-sm text-slate-500">Take a mock test to see your weak spots.</p>
            ) : (
              <div className="space-y-3">
                {weakTopics.map((t: any) => {
                  const pct = Math.round(t.accuracy * 100);
                  const color = pct < 50 ? "bg-rose-500" : pct < 75 ? "bg-amber-500" : "bg-emerald-500";
                  return (
                    <div key={t.topic}>
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-700">{t.topic}</span>
                        <span className="tabular-nums text-slate-500">{pct}% · {t.attempts} attempts</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-3">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{value}</div>
    </div>
  );
}

function EmptyCard({ title, body, cta }: { title: string; body: string; cta?: { href: string; label: string } }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-8 text-center">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">{body}</p>
      {cta && (
        <Link href={cta.href} className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
          {cta.label}
        </Link>
      )}
    </div>
  );
}
