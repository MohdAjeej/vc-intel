import type { Metadata } from "next";
import Link from "next/link";
import { GlobalSearch } from "@/components/GlobalSearch";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VC Intelligence",
  description: "VC discovery interface with live enrichment.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-950 text-slate-50`}
      >
        <div className="flex min-h-screen">
          <aside className="hidden border-r border-slate-800 bg-slate-950/90 px-4 py-6 sm:flex sm:w-64 sm:flex-col">
            <div className="mb-8 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-sky-500 to-violet-500 text-xs font-bold text-white">
                VC
              </div>
              <div>
                <div className="text-sm font-semibold tracking-tight text-slate-50">
                  VC Intelligence
                </div>
                <div className="text-xs text-slate-400">
                  Discovery & enrichment
                </div>
              </div>
            </div>
            <nav className="space-y-1 text-sm font-medium text-slate-300">
              <Link
                href="/companies"
                className="flex items-center gap-2 rounded-md px-2 py-2 hover:bg-slate-800 hover:text-slate-50 data-[active=true]:bg-sky-500/10 data-[active=true]:text-sky-300"
                data-active={true}
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-800 text-[10px] text-slate-300">
                  ⌘K
                </span>
                Companies
              </Link>
              <Link
                href="/lists"
                className="flex items-center gap-2 rounded-md px-2 py-2 hover:bg-slate-800 hover:text-slate-50"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-800 text-[10px] text-slate-300">
                  ⌘L
                </span>
                Lists
              </Link>
              <Link
                href="/saved"
                className="flex items-center gap-2 rounded-md px-2 py-2 hover:bg-slate-800 hover:text-slate-50"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-800 text-[10px] text-slate-300">
                  ⌘S
                </span>
                Saved searches
              </Link>
            </nav>
            <div className="mt-auto pt-8 text-xs text-slate-500">
              <div className="mb-1 font-medium text-slate-400">
                Session signals
              </div>
              <p>Keyboard shortcuts available. Press ⌘K to jump to search.</p>
            </div>
          </aside>
          <div className="flex min-h-screen flex-1 flex-col bg-slate-950/95 bg-gradient-to-br from-slate-950 via-slate-950 to-slate-900">
            <header className="border-b border-slate-800/80 bg-slate-950/80 px-4 py-3 backdrop-blur">
              <div className="flex items-center justify-between gap-4">
                <GlobalSearch />
                <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px]">
                    VC
                  </span>
                  <span className="text-slate-300">Demo workspace</span>
                </div>
              </div>
            </header>
            <main className="flex-1 px-4 py-4 sm:px-6 sm:py-6">
              <div className="mx-auto max-w-6xl space-y-4">{children}</div>
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
