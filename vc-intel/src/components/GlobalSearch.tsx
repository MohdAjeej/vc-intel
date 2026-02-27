"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const isMetaK =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (isMetaK) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function runSearch() {
    const params = new URLSearchParams();
    if (query.trim()) {
      params.set("query", query.trim());
    }
    router.push(`/companies?${params.toString()}`);
    setOpen(false);
  }

  function goTo(path: string) {
    router.push(path);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        suppressHydrationWarning
        className="flex flex-1 items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-left text-xs text-slate-400 shadow-sm"
      >
        <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-mono">
          ⌘K
        </span>
        <span className="hidden sm:inline">
          Global search across companies, lists, and saved views
        </span>
        <span className="sm:hidden">Global search</span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-950/95 shadow-xl">
            <div className="border-b border-slate-800 px-4 py-3 text-xs text-slate-400">
              Command palette · Type to search companies or jump to a view. Press
              <span className="mx-1 rounded border border-slate-700 bg-slate-900 px-1 py-0.5 text-[10px] font-mono">
                Esc
              </span>
              to close.
            </div>
            <div className="px-4 py-3">
              <div className="mb-3 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2">
                <span className="text-sm text-slate-500">🔎</span>
                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      runSearch();
                    } else if (event.key === "Escape") {
                      setOpen(false);
                    }
                  }}
                  placeholder="Search companies by name, tags, or thesis…"
                  className="flex-1 bg-transparent text-xs text-slate-50 outline-none placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={runSearch}
                  className="rounded-md bg-sky-500 px-2 py-1 text-[11px] font-semibold text-slate-950 hover:bg-sky-400"
                >
                  Search
                </button>
              </div>
              <div className="grid gap-2 text-xs text-slate-300 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => goTo("/companies")}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 hover:border-sky-500/60 hover:text-sky-300"
                >
                  <span>View all companies</span>
                  <span className="text-[10px] text-slate-500">⌘1</span>
                </button>
                <button
                  type="button"
                  onClick={() => goTo("/lists")}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 hover:border-sky-500/60 hover:text-sky-300"
                >
                  <span>Open lists</span>
                  <span className="text-[10px] text-slate-500">⌘L</span>
                </button>
                <button
                  type="button"
                  onClick={() => goTo("/saved")}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 hover:border-sky-500/60 hover:text-sky-300"
                >
                  <span>Saved searches</span>
                  <span className="text-[10px] text-slate-500">⌘S</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

