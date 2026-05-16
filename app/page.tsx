import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-24 py-4">
      <Hero />
      <Stats />
      <Features />
      <HowItWorks />
      <SamplePreview />
      <FinalCTA />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pt-12 pb-20 md:pt-20 md:pb-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgb(226 232 240) 1px, transparent 0)",
          backgroundSize: "32px 32px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 70%)"
        }}
      />

      <div className="mx-auto max-w-3xl text-center">
        <Link
          href="/upload"
          className="group inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-900"
        >
          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">NEW</span>
          Gemma 4 now powers question extraction
          <span className="text-slate-400 transition group-hover:translate-x-0.5">→</span>
        </Link>

        <h1 className="mt-8 text-4xl font-bold tracking-tight text-slate-900 md:text-6xl">
          Study smarter, not harder
          <br />
          <span className="text-slate-400">with pattern analysis.</span>
        </h1>

        <p className="mx-auto mt-5 text-base text-slate-600 md:text-lg">
          AI-powered GATE prep from your past papers.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-slate-700"
          >
            Start free
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-medium text-slate-700 transition hover:text-slate-900"
          >
            Watch demo
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>

        <div className="mt-10 flex items-center justify-center gap-3 text-xs text-slate-500">
          <div className="flex">
            {[0, 1, 2, 3, 4].map((i) => (
              <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-amber-400">
                <polygon points="12 2 15 8.5 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 9 8.5 12 2" />
              </svg>
            ))}
          </div>
          <span className="text-slate-300">·</span>
          <span>Trusted by 1,200+ aspirants in beta</span>
        </div>
      </div>

      <div className="relative mx-auto mt-16 max-w-4xl">
        <div className="absolute inset-x-12 -bottom-4 h-12 rounded-[2rem] bg-slate-900/10 blur-2xl" />
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
          <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <div className="mx-auto rounded-md bg-white px-3 py-0.5 text-[11px] text-slate-500 ring-1 ring-slate-200">
              gateprep.ai / analysis
            </div>
          </div>

          <div className="grid gap-0 md:grid-cols-[1fr_1.1fr]">
            <div className="border-b border-slate-100 p-6 md:border-b-0 md:border-r">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Question 12 of 65</div>
              <p className="mt-2 font-medium text-slate-900">
                The time complexity of inserting an element at the beginning of a singly linked list is:
              </p>
              <div className="mt-4 space-y-2 text-sm">
                {[
                  { l: "A", t: "O(1)", correct: true },
                  { l: "B", t: "O(log n)" },
                  { l: "C", t: "O(n)" },
                  { l: "D", t: "O(n log n)" }
                ].map((o) => (
                  <div
                    key={o.l}
                    className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${o.correct ? "border-emerald-200 bg-emerald-50" : "border-slate-200"}`}
                  >
                    <span className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-semibold ${o.correct ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"}`}>
                      {o.l}
                    </span>
                    <span className="text-slate-700">{o.t}</span>
                    {o.correct && (
                      <span className="ml-auto text-[10px] font-medium text-emerald-700">Correct</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-50/50 p-6">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Your topic performance</div>
              <div className="mt-4 space-y-3">
                {[
                  { t: "Data Structures", v: 92, c: "bg-emerald-500" },
                  { t: "Operating Systems", v: 71, c: "bg-emerald-500" },
                  { t: "Algorithms", v: 64, c: "bg-amber-400" },
                  { t: "Databases", v: 48, c: "bg-rose-400" },
                  { t: "Theory of Computation", v: 35, c: "bg-rose-400" }
                ].map((b) => (
                  <div key={b.t}>
                    <div className="flex justify-between text-xs text-slate-600">
                      <span>{b.t}</span>
                      <span className="tabular-nums text-slate-500">{b.v}%</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <div className={`h-full rounded-full ${b.c}`} style={{ width: `${b.v}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-xs">
                <div className="font-semibold text-indigo-900">Repeat alert</div>
                <p className="mt-0.5 text-indigo-800/80">B+ tree leaf capacity appeared in 4 of last 6 papers — focus next.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const stats = [
    { v: "20+", l: "years of past papers supported" },
    { v: "~30s", l: "to extract a full paper" },
    { v: "AI", l: "grades subjective answers" },
    { v: "Free", l: "during beta" }
  ];
  return (
    <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {stats.map((s) => (
        <div key={s.l} className="rounded-xl border bg-white p-5 text-center shadow-sm">
          <div className="text-2xl font-bold text-slate-900">{s.v}</div>
          <div className="mt-1 text-xs text-slate-500">{s.l}</div>
        </div>
      ))}
    </section>
  );
}

function Features() {
  const items = [
    {
      icon: <IconUpload />,
      title: "Smart paper ingestion",
      body: "Drop any past GATE PDF. AI extracts each question, tags topic & difficulty, and stores the answer key."
    },
    {
      icon: <IconBrain />,
      title: "AI-graded mock tests",
      body: "MCQ/NAT auto-checked. Subjective answers graded by an LLM with actionable feedback per question."
    },
    {
      icon: <IconChart />,
      title: "Repeat-question heatmap",
      body: "See which questions appear year after year, plus your weakest topics ranked by accuracy."
    },
    {
      icon: <IconShield />,
      title: "Your data, your control",
      body: "Papers stored privately per user with row-level security. Delete anytime."
    },
    {
      icon: <IconBolt />,
      title: "Fast feedback loop",
      body: "Submit an answer, get graded in seconds, move on. No waiting on coaching center reviews."
    },
    {
      icon: <IconBook />,
      title: "Built for serious aspirants",
      body: "Designed around what actually moves your rank: weak-topic targeting and high-probability questions."
    }
  ];
  return (
    <section>
      <SectionHeader eyebrow="Features" title="Everything you need to prep smarter" />
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {items.map((f) => (
          <div key={f.title} className="group rounded-2xl border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
              {f.icon}
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">{f.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{f.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { n: "01", t: "Upload past papers", d: "Drag in any PDF. We support GATE papers from 2000 onwards." },
    { n: "02", t: "Take mock tests", d: "Attempt extracted questions in a timed, distraction-free runner." },
    { n: "03", t: "Get AI feedback", d: "Every answer is graded with a score and a short explanation." },
    { n: "04", t: "Target your weak spots", d: "Analysis dashboard surfaces repeat questions and weak topics." }
  ];
  return (
    <section className="rounded-3xl border bg-white p-8 shadow-sm md:p-12">
      <SectionHeader eyebrow="Workflow" title="From PDF to insight in under a minute" />
      <ol className="mt-10 grid gap-6 md:grid-cols-4">
        {steps.map((s) => (
          <li key={s.n} className="relative rounded-xl border bg-slate-50 p-5">
            <div className="font-mono text-xs font-semibold text-indigo-600">{s.n}</div>
            <h4 className="mt-1 font-semibold text-slate-900">{s.t}</h4>
            <p className="mt-1 text-sm text-slate-600">{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function SamplePreview() {
  return (
    <section>
      <SectionHeader eyebrow="Preview" title="What you'll see during a mock test" />
      <div className="mt-8 grid items-start gap-8 md:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="text-xs text-slate-500">#Q.1 · mcq · Data Structures · 1 mark</div>
          <p className="mt-2 text-slate-900">
            The time complexity of inserting an element at the beginning of a singly linked list of size n is:
          </p>
          <div className="mt-3 space-y-1.5 text-sm">
            {["O(1)", "O(log n)", "O(n)", "O(n log n)"].map((o, i) => (
              <div
                key={o}
                className={`flex items-center gap-3 rounded border p-2 ${i === 0 ? "border-emerald-300 bg-emerald-50" : ""}`}
              >
                <span className="font-semibold text-slate-500">{String.fromCharCode(65 + i)}.</span>
                <span>{o}</span>
                {i === 0 && <span className="ml-auto text-xs font-medium text-emerald-700">your answer ✓</span>}
              </div>
            ))}
          </div>
          <div className="mt-4 rounded border bg-slate-50 p-3 text-sm">
            <div className="font-medium text-emerald-700">Correct · score 100%</div>
            <p className="mt-1 text-slate-700">Linked list head insertion is O(1) since no traversal is needed.</p>
          </div>
        </div>

        <div className="rounded-2xl border bg-gradient-to-br from-slate-900 to-slate-700 p-6 text-white shadow-sm">
          <h3 className="text-lg font-semibold">Your analysis after 5 papers</h3>
          <p className="mt-1 text-sm text-white/70">A snapshot from the /analysis dashboard.</p>
          <div className="mt-5 space-y-3">
            <PreviewBar topic="Data Structures" value={92} count={48} />
            <PreviewBar topic="Operating Systems" value={71} count={36} />
            <PreviewBar topic="Algorithms" value={64} count={42} />
            <PreviewBar topic="Databases" value={48} count={29} weak />
            <PreviewBar topic="Theory of Computation" value={35} count={22} weak />
          </div>
          <div className="mt-5 rounded-lg bg-white/10 p-3 text-sm">
            <div className="text-xs uppercase tracking-wide text-white/60">Repeat alert</div>
            <p className="mt-1">A question on B+ tree leaf capacity has appeared in 4 of the last 6 papers.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewBar({ topic, value, count, weak }: { topic: string; value: number; count: number; weak?: boolean }) {
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span>{topic}</span>
        <span className="text-white/60">{value}% · {count} Qs</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-white/10">
        <div
          className={`h-2 rounded-full ${weak ? "bg-rose-400" : "bg-emerald-400"}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function FinalCTA() {
  return (
    <section className="rounded-3xl bg-slate-900 px-8 py-12 text-center text-white shadow-xl md:px-12 md:py-16">
      <h2 className="text-3xl font-bold md:text-4xl">Stop guessing. Start studying what repeats.</h2>
      <p className="mx-auto mt-3 max-w-xl text-white/70">
        Upload your first paper in under a minute and see the analysis dashboard come alive.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/upload"
          className="rounded-lg bg-white px-6 py-3 font-medium text-slate-900 hover:bg-slate-100"
        >
          Get started — it's free
        </Link>
        <Link
          href="/dashboard"
          className="rounded-lg border border-white/20 px-6 py-3 font-medium hover:bg-white/10"
        >
          Go to dashboard
        </Link>
      </div>
    </section>
  );
}

function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="text-center">
      <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">{eyebrow}</div>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">{title}</h2>
    </div>
  );
}

function IconUpload() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}
function IconBrain() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a4 4 0 0 0-4 4v1a4 4 0 0 0-2 7 4 4 0 0 0 2 7v1a4 4 0 0 0 8 0v-1a4 4 0 0 0 2-7 4 4 0 0 0-2-7V6a4 4 0 0 0-4-4z" />
    </svg>
  );
}
function IconChart() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="20" x2="12" y2="10" />
      <line x1="18" y1="20" x2="18" y2="4" />
      <line x1="6" y1="20" x2="6" y2="16" />
    </svg>
  );
}
function IconShield() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
function IconBolt() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}
function IconBook() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}
