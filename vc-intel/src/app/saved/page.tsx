'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { COMPANIES } from "@/data/companies";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { SavedSearch } from "@/types/savedSearch";

const SAVED_SEARCHES_KEY = "vc:saved-searches";

export default function SavedSearchesPage() {
  const router = useRouter();
  const [savedSearches, setSavedSearches, ready] = useLocalStorage<SavedSearch[]>(
    SAVED_SEARCHES_KEY,
    [],
  );

  const uniqueSectors = Array.from(
    new Set(COMPANIES.map((c) => c.sector)),
  ).sort();
  const uniqueStages = Array.from(
    new Set(COMPANIES.map((c) => c.stage)),
  ).sort();

  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("");
  const [stage, setStage] = useState("");

  function handleCreate() {
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const id = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `saved-${Date.now()}`;

    const params: SavedSearch["params"] = {};
    if (query) params.query = query;
    if (sector) params.sector = sector;
    if (stage) params.stage = stage;

    setSavedSearches((current) => [
      {
        id,
        name: trimmedName,
        createdAt: new Date().toISOString(),
        params,
      },
      ...current,
    ]);

    setName("");
    setQuery("");
    setSector("");
    setStage("");
  }

  function handleDelete(id: string) {
    setSavedSearches((current) => current.filter((search) => search.id !== id));
  }

  function handleRun(search: SavedSearch) {
    const searchParams = new URLSearchParams();
    Object.entries(search.params).forEach(([key, value]) => {
      if (value) searchParams.set(key, String(value));
    });
    router.push(`/companies?${searchParams.toString()}`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="bg-gradient-to-r from-sky-300 via-blue-200 to-violet-300 bg-clip-text text-lg font-semibold tracking-tight text-transparent sm:text-xl">
            Saved searches
          </h1>
          <p className="text-xs text-slate-400">
            Capture high-signal filters and replay them with one click.
          </p>
        </div>
        <div className="text-[11px] text-slate-500">
          Saved searches are stored locally in this browser.
        </div>
      </div>

      <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs">
        <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          New saved search
        </h2>
        <p className="mb-3 text-slate-400">
          Define a thesis-aligned slice of the market and keep it on your radar.
        </p>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1.5fr),minmax(0,1.5fr),minmax(0,1fr),minmax(0,1fr),auto] md:items-end">
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Name
            </label>
            <input
              suppressHydrationWarning
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="AI infra in EU, Seed–A"
              className="w-full rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-50 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-0"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Keywords
            </label>
            <input
              suppressHydrationWarning
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="observability, treasury, climate"
              className="w-full rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-50 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-0"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Sector
            </label>
            <select
              suppressHydrationWarning
              value={sector}
              onChange={(event) => setSector(event.target.value)}
              className="w-full rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-50 focus:border-sky-500 focus:outline-none focus:ring-0"
            >
              <option value="">Any sector</option>
              {uniqueSectors.map((sectorOption) => (
                <option key={sectorOption} value={sectorOption}>
                  {sectorOption}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Stage
            </label>
            <select
              suppressHydrationWarning
              value={stage}
              onChange={(event) => setStage(event.target.value)}
              className="w-full rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-50 focus:border-sky-500 focus:outline-none focus:ring-0"
            >
              <option value="">Any stage</option>
              {uniqueStages.map((stageOption) => (
                <option key={stageOption} value={stageOption}>
                  {stageOption}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleCreate}
            className="mt-4 inline-flex items-center justify-center rounded-md bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 md:mt-0"
          >
            Save search
          </button>
        </div>
      </section>

      {!ready ? (
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
          Loading saved searches…
        </div>
      ) : savedSearches.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-6 text-sm text-slate-400">
          No saved searches yet. Define a view above, then hit{" "}
          <span className="font-semibold text-slate-200">Save search</span>.
        </div>
      ) : (
        <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs">
          <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Saved views
          </h2>
          <div className="overflow-hidden rounded-lg border border-slate-800">
            <table className="min-w-full border-collapse text-left text-xs">
              <thead className="bg-slate-950/80 text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-3 py-2 font-medium">Name</th>
                  <th className="hidden px-3 py-2 font-medium md:table-cell">
                    Filters
                  </th>
                  <th className="px-3 py-2 font-medium">Created</th>
                  <th className="px-3 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {savedSearches.map((search) => (
                  <tr
                    key={search.id}
                    className="border-t border-slate-800/80 hover:bg-slate-900/50"
                  >
                    <td className="px-3 py-2 align-top text-slate-100">
                      {search.name}
                    </td>
                    <td className="hidden px-3 py-2 align-top text-[11px] text-slate-400 md:table-cell">
                      {search.params.query && (
                        <div>
                          <span className="font-semibold text-slate-300">
                            q:
                          </span>{" "}
                          {search.params.query}
                        </div>
                      )}
                      {search.params.sector && (
                        <div>
                          <span className="font-semibold text-slate-300">
                            sector:
                          </span>{" "}
                          {search.params.sector}
                        </div>
                      )}
                      {search.params.stage && (
                        <div>
                          <span className="font-semibold text-slate-300">
                            stage:
                          </span>{" "}
                          {search.params.stage}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 align-top text-[11px] text-slate-500">
                      {new Date(search.createdAt).toLocaleString()}
                    </td>
                    <td className="px-3 py-2 align-top text-right text-[11px]">
                      <button
                        type="button"
                        onClick={() => handleRun(search)}
                        className="mr-2 inline-flex items-center justify-center rounded-md border border-emerald-500/60 bg-emerald-500/10 px-2 py-1 text-emerald-200 hover:bg-emerald-500/20"
                      >
                        Run
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(search.id)}
                        className="inline-flex items-center justify-center rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-slate-300 hover:text-red-300"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

