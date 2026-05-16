import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: papers } = await supabase
    .from("papers")
    .select("id, title, year, status, created_at, questions(count)")
    .order("created_at", { ascending: false });

  const total = papers?.length ?? 0;
  const ready = papers?.filter((p: any) => p.status === "ready").length ?? 0;
  const totalQs = papers?.reduce((s: number, p: any) => s + (p.questions?.[0]?.count ?? 0), 0) ?? 0;

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500">Dashboard</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Your papers</h1>
          <p className="mt-1 text-sm text-slate-600">{user?.email}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/analysis"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-900"
          >
            View analysis
          </Link>
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-700"
          >
            <PlusIcon />
            Upload paper
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Papers" value={total} />
        <StatCard label="Ready" value={ready} />
        <StatCard label="Questions" value={totalQs} />
      </div>

      {!papers?.length ? (
        <EmptyState />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {papers.map((p: any) => {
            const count = p.questions?.[0]?.count ?? 0;
            const created = new Date(p.created_at).toLocaleDateString();
            return (
              <div key={p.id} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <PdfIcon />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-slate-900">{p.title}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      {p.year && <span>{p.year}</span>}
                      {p.year && <span>·</span>}
                      <span>{count} questions</span>
                      <span>·</span>
                      <span>{created}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <StatusPill status={p.status} />
                      {p.status === "ready" && (
                        <Link
                          href={`/test/${p.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700"
                        >
                          Start mock test
                          <ArrowIcon />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{value}</div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string; dot: string }> = {
    pending:    { label: "Pending",    cls: "bg-slate-100 text-slate-600",    dot: "bg-slate-400" },
    processing: { label: "Processing", cls: "bg-amber-50 text-amber-700",     dot: "bg-amber-500 animate-pulse" },
    ready:      { label: "Ready",      cls: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
    failed:     { label: "Failed",     cls: "bg-rose-50 text-rose-700",       dot: "bg-rose-500" }
  };
  const s = map[status] ?? map.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium ${s.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <PdfIcon />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">No papers yet</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">
        Upload your first past year GATE paper. AI will extract every question and tag the topics in under a minute.
      </p>
      <Link
        href="/upload"
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-700"
      >
        <PlusIcon />
        Upload a paper
      </Link>
    </div>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function ArrowIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  );
}
function PdfIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}
