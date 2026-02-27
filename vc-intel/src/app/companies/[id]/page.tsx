'use client';

import { useParams } from "next/navigation";
import Link from "next/link";
import { useMemo, useState } from "react";
import { COMPANIES } from "@/data/companies";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { CompanyList } from "@/types/lists";
import type { EnrichmentResult } from "@/types/enrichment";

const LISTS_STORAGE_KEY = "vc:lists";
const NOTES_STORAGE_PREFIX = "vc:notes:";
const ENRICH_STORAGE_PREFIX = "vc:enrichment:";

export default function CompanyProfilePage() {
  const params = useParams<{ id: string }>();
  const companyId = params?.id;
  const company = COMPANIES.find((c) => c.id === companyId);
  if (!company) {
    return (
      <div className="space-y-4 text-sm text-slate-400">
        <div className="text-xs uppercase tracking-wide text-slate-500">
          Companies
        </div>
        <p>Company not found. It may have been removed from this demo dataset.</p>
      </div>
    );
  }

  const [lists, setLists] = useLocalStorage<CompanyList[]>(LISTS_STORAGE_KEY, []);
  const [note, setNote] = useLocalStorage<string>(
    `${NOTES_STORAGE_PREFIX}${company.id}`,
    "",
  );
  const [enrichment, setEnrichment] = useLocalStorage<EnrichmentResult | null>(
    `${ENRICH_STORAGE_PREFIX}${company.id}`,
    null,
  );
  const [enriching, setEnriching] = useState(false);
  const [enrichError, setEnrichError] = useState<string | null>(null);

  const isInList = (listId: string) =>
    lists.some((list) => list.id === listId && list.companyIds.includes(company.id));

  const [newListName, setNewListName] = useState("");

  const signals = useMemo(
    () => [
      {
        label: `${company.lastRound} round`,
        description: `Last round on ${company.lastRoundDate}`,
      },
      {
        label: "Headcount",
        description: `${company.headcount.toLocaleString()} teammates (approx.)`,
      },
      {
        label: "Geo focus",
        description: company.geoFocus,
      },
    ],
    [company],
  );

  async function handleToggleList(listId: string) {
    setLists((current) =>
      current.map((list) =>
        list.id === listId
          ? {
              ...list,
              companyIds: list.companyIds.includes(company.id)
                ? list.companyIds.filter((id) => id !== company.id)
                : [...list.companyIds, company.id],
            }
          : list,
      ),
    );
  }

  async function handleCreateList() {
    const trimmed = newListName.trim();
    if (!trimmed) return;
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `list-${Date.now()}`;
    setLists((current) => [
      ...current,
      {
        id,
        name: trimmed,
        createdAt: new Date().toISOString(),
        companyIds: [company.id],
      },
    ]);
    setNewListName("");
  }

  async function handleEnrich(forceRefresh = false) {
    if (enrichment && !forceRefresh) {
      return;
    }
    setEnrichError(null);
    setEnriching(true);
    try {
      const res = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId: company.id,
          url: company.website,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to enrich company.");
      }

      const data = (await res.json()) as EnrichmentResult;
      setEnrichment(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to enrich company.";
      setEnrichError(message);
    } finally {
      setEnriching(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link href="/companies" className="hover:text-sky-300">
              Companies
            </Link>
            <span>/</span>
            <span>{company.sector}</span>
          </div>
          <h1 className="bg-gradient-to-r from-sky-300 via-blue-200 to-violet-300 bg-clip-text text-xl font-semibold tracking-tight text-transparent sm:text-2xl">
            {company.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <a
              href={company.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200"
            >
              Visit site
              <span aria-hidden>↗</span>
            </a>
            <span className="h-1 w-1 rounded-full bg-slate-600" />
            <span>{company.hq}</span>
            <span className="h-1 w-1 rounded-full bg-slate-600" />
            <span>{company.geoFocus}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 text-right text-xs">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-950 px-3 py-1">
            <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-slate-100">
              {company.stage}
            </span>
            <span className="text-slate-400">
              Last round {company.lastRound} · {company.lastRoundDate}
            </span>
          </div>
          <div className="text-slate-500">
            {company.headcount.toLocaleString()} teammates (approx.)
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr),minmax(0,1.2fr)]">
        <div className="space-y-4">
          <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Overview
            </h2>
            <p className="text-sm text-slate-100">{company.shortDescription}</p>
            <div className="mt-3 text-xs text-slate-400">
              <span className="font-semibold text-slate-300">
                Thesis alignment:
              </span>{" "}
              {company.thesisFit}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {company.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full bg-slate-900 px-2 py-0.5 text-[11px] text-slate-200 ring-1 ring-slate-700/80"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Signals timeline
            </h2>
            <ol className="space-y-3 text-xs text-slate-200">
              {signals.map((signal) => (
                <li key={signal.label} className="flex gap-3">
                  <div className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-sky-500/20 text-center text-[10px] leading-5 text-sky-300">
                    ●
                  </div>
                  <div>
                    <div className="font-semibold">{signal.label}</div>
                    <div className="text-slate-400">{signal.description}</div>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Notes
            </h2>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Add partner notes, thesis comments, or follow-ups..."
              className="min-h-[120px] w-full resize-vertical rounded-md border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-slate-50 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-0"
            />
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
              <span>Notes are stored locally in this browser.</span>
              <span>{note ? "Saved" : "Empty draft"}</span>
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Lists
            </h2>
            <p className="mb-3 text-xs text-slate-400">
              Add this company to shortlists, themes, or partner queues.
            </p>
            <div className="space-y-2">
              {lists.length === 0 ? (
                <div className="text-xs text-slate-500">
                  No lists yet. Create a list below to get started.
                </div>
              ) : (
                lists.map((list) => (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => handleToggleList(list.id)}
                    className="flex w-full items-center justify-between rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-left text-xs hover:border-sky-500/60 hover:text-sky-200"
                  >
                    <div>
                      <div className="font-medium text-slate-100">
                        {list.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {list.companyIds.length} companies
                      </div>
                    </div>
                    <div
                      className={`h-4 w-4 rounded border ${
                        isInList(list.id)
                          ? "border-sky-400 bg-sky-500/80"
                          : "border-slate-600 bg-slate-950"
                      }`}
                    />
                  </button>
                ))
              )}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={newListName}
                onChange={(event) => setNewListName(event.target.value)}
                placeholder="Create new list e.g. 'AI infra Q2'"
                className="flex-1 rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-50 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-0"
              />
              <button
                type="button"
                onClick={handleCreateList}
                className="inline-flex items-center justify-center rounded-md bg-sky-500 px-2.5 py-1.5 text-[11px] font-semibold text-slate-950 hover:bg-sky-400"
              >
                Save
              </button>
            </div>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Live enrichment
              </h2>
              {enrichment ? (
                <button
                  type="button"
                  onClick={() => handleEnrich(true)}
                  className="text-[11px] text-sky-300 hover:text-sky-200"
                >
                  Re-run
                </button>
              ) : null}
            </div>
            <p className="mb-3 text-xs text-slate-400">
              Fetches the public website and uses AI to extract a concise
              summary, value props, and inferred signals. Runs fully
              server-side; API keys never touch the browser.
            </p>
            <button
              type="button"
              onClick={() => handleEnrich()}
              disabled={enriching}
              className="inline-flex items-center justify-center rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {enriching ? "Enriching…" : "Enrich from live web"}
            </button>
            {enrichError ? (
              <div className="mt-2 rounded-md border border-red-500/60 bg-red-500/10 px-2.5 py-1.5 text-[11px] text-red-100">
                {enrichError}
              </div>
            ) : null}
            {enrichment && !enriching ? (
              <div className="mt-3 space-y-3 text-xs text-slate-200">
                <div>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Summary
                  </div>
                  <p className="text-slate-100">{enrichment.summary}</p>
                </div>
                <div>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    What they do
                  </div>
                  <ul className="list-disc space-y-1 pl-4">
                    {enrichment.whatTheyDo.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Keywords
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {enrichment.keywords.map((keyword) => (
                      <span
                        key={keyword}
                        className="inline-flex items-center rounded-full bg-slate-900 px-2 py-0.5 text-[11px] text-slate-200 ring-1 ring-slate-700/80"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Derived signals
                  </div>
                  <ul className="list-disc space-y-1 pl-4">
                    {enrichment.signals.map((signal) => (
                      <li key={signal}>{signal}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Sources
                  </div>
                  <ul className="space-y-1 text-[11px] text-slate-400">
                    {enrichment.sources.map((source) => (
                      <li key={source.url}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sky-300 hover:text-sky-200"
                        >
                          {source.url}
                        </a>{" "}
                        <span className="text-slate-500">
                          · scraped {new Date(source.scrapedAt).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}

