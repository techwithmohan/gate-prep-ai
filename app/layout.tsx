import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "GATE Prep AI — Predict high-probability questions",
  description: "Upload past GATE papers, take mock tests, and let AI find repeating questions and your weak spots."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-xs font-bold text-white">G</span>
              GATE Prep AI
            </Link>
            <div className="flex items-center gap-1 text-sm">
              <Link href="/dashboard" className="rounded px-3 py-1.5 text-slate-700 hover:bg-slate-100">Dashboard</Link>
              <Link href="/upload" className="rounded px-3 py-1.5 text-slate-700 hover:bg-slate-100">Upload</Link>
              <Link href="/analysis" className="rounded px-3 py-1.5 text-slate-700 hover:bg-slate-100">Analysis</Link>
              <Link href="/login" className="ml-2 rounded-lg bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-700">Sign in</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mt-16 border-t bg-white">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 md:flex-row">
            <span>© {new Date().getFullYear()} GATE Prep AI</span>
            <span>Built for serious aspirants · Beta</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
