"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Stage = "idle" | "uploading" | "extracting" | "done" | "error";

export default function UploadPage() {
  const supabase = createClient();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [year, setYear] = useState<number | "">("");
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [stage, setStage] = useState<Stage>("idle");
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function pickFile(f: File | null) {
    if (!f) return;
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setStage("error"); setMessage("Only PDF files are supported.");
      return;
    }
    setFile(f); setStage("idle"); setMessage("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setStage("uploading"); setMessage("Uploading PDF to secure storage...");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setStage("error"); setMessage("Not signed in"); return; }

    const path = `${user.id}/${Date.now()}_${file.name}`;
    const up = await supabase.storage.from("papers").upload(path, file, { contentType: "application/pdf" });
    if (up.error) { setStage("error"); setMessage(up.error.message); return; }

    const ins = await supabase.from("papers").insert({
      user_id: user.id,
      title: title || file.name.replace(/\.pdf$/i, ""),
      year: year || null,
      storage_path: path
    }).select("id").single();
    if (ins.error) { setStage("error"); setMessage(ins.error.message); return; }

    setStage("extracting");
    setMessage("AI is reading your paper. This usually takes 20–60 seconds...");
    const res = await fetch("/api/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paperId: ins.data.id })
    });
    const json = await res.json();
    if (!res.ok) {
      setStage("error"); setMessage("Extraction failed: " + (json.error ?? "unknown"));
      return;
    }
    setStage("done");
    setMessage(`Extracted ${json.count} questions. Redirecting...`);
    setTimeout(() => router.push("/dashboard"), 900);
  }

  const busy = stage === "uploading" || stage === "extracting";

  return (
    <div className="mx-auto max-w-2xl">
      <header className="mb-8">
        <div className="text-xs font-medium uppercase tracking-wider text-slate-500">Upload</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Add a past paper</h1>
        <p className="mt-1 text-sm text-slate-600">
          PDF only · Text-based PDFs work best · ~30 seconds to extract
        </p>
      </header>

      <form onSubmit={submit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <label className="block text-xs font-medium text-slate-700">PDF file</label>
          <label
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault(); setDragOver(false);
              pickFile(e.dataTransfer.files?.[0] ?? null);
            }}
            className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition ${
              dragOver ? "border-slate-900 bg-slate-50" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              required
              onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
              className="sr-only"
            />
            {!file ? (
              <>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                  <UploadIcon />
                </div>
                <div className="mt-3 text-sm font-medium text-slate-900">
                  Click to upload or drag and drop
                </div>
                <div className="mt-0.5 text-xs text-slate-500">PDF up to ~25 MB</div>
              </>
            ) : (
              <div className="flex w-full items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 text-left">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                  <PdfIcon />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-slate-900">{file.name}</div>
                  <div className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); setFile(null); if (inputRef.current) inputRef.current.value = ""; }}
                  className="text-xs text-slate-500 hover:text-slate-900"
                >
                  Change
                </button>
              </div>
            )}
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Title</label>
            <input
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
              placeholder="GATE CSE 2024"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Year</label>
            <input
              type="number"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
              placeholder="2024"
              value={year}
              onChange={(e) => setYear(e.target.value ? Number(e.target.value) : "")}
            />
          </div>
        </div>

        <button
          disabled={busy || !file}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-700 disabled:opacity-50"
        >
          {busy ? <><Spinner /> {stage === "uploading" ? "Uploading..." : "Extracting questions..."}</> : "Upload & extract"}
        </button>

        {stage !== "idle" && message && (
          <StageBanner stage={stage} message={message} />
        )}
      </form>

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        <Tip n="1" t="Use text PDFs">Scanned image PDFs may extract poorly. Native text PDFs work best.</Tip>
        <Tip n="2" t="Include answer key">If the PDF has answers, AI uses them for auto-grading.</Tip>
        <Tip n="3" t="One paper at a time">Upload year-by-year so repeat-detection has more signal.</Tip>
      </div>
    </div>
  );
}

function StageBanner({ stage, message }: { stage: Stage; message: string }) {
  const map: Record<Stage, { cls: string; icon: React.ReactNode }> = {
    idle: { cls: "border-slate-200 bg-slate-50 text-slate-700", icon: null },
    uploading: { cls: "border-indigo-200 bg-indigo-50 text-indigo-800", icon: <Spinner /> },
    extracting: { cls: "border-indigo-200 bg-indigo-50 text-indigo-800", icon: <Spinner /> },
    done: { cls: "border-emerald-200 bg-emerald-50 text-emerald-800", icon: <CheckIcon /> },
    error: { cls: "border-rose-200 bg-rose-50 text-rose-800", icon: <AlertIcon /> }
  };
  const s = map[stage];
  return (
    <div className={`flex items-start gap-3 rounded-lg border p-3 text-sm ${s.cls}`}>
      <span className="mt-0.5">{s.icon}</span>
      <span>{message}</span>
    </div>
  );
}

function Tip({ n, t, children }: { n: string; t: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="font-mono text-xs font-semibold text-indigo-600">{n}</div>
      <div className="mt-1 text-sm font-semibold text-slate-900">{t}</div>
      <div className="mt-0.5 text-xs text-slate-600">{children}</div>
    </div>
  );
}

function UploadIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}
function PdfIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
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
function AlertIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
