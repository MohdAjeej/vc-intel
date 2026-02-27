'use client';

import Link from "next/link";
import { COMPANIES } from "@/data/companies";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { CompanyList } from "@/types/lists";

const LISTS_STORAGE_KEY = "vc:lists";

function exportBlob(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ListsPage() {
  const [lists, setLists, ready] = useLocalStorage<CompanyList[]>(
    LISTS_STORAGE_KEY,
    [],
  );

  function handleRemoveCompany(listId: string, companyId: string) {
    setLists((current) =>
      current.map((list) =>
        list.id === listId
          ? {
              ...list,
              companyIds: list.companyIds.filter((id) => id !== companyId),
            }
          : list,
      ),
    );
  }

  function handleDeleteList(listId: string) {
    setLists((current) => current.filter((list) => list.id !== listId));
  }

  function handleExportJSON(list: CompanyList) {
    const enriched = {
      ...list,
      companies: list.companyIds
        .map((id) => COMPANIES.find((c) => c.id === id))
        .filter(Boolean),
    };
    exportBlob(
      `${list.name.replace(/\s+/g, "-").toLowerCase()}-list.json`,
      JSON.stringify(enriched, null, 2),
      "application/json",
    );
  }

  function handleExportCSV(list: CompanyList) {
    const header = [
      "name",
      "website",
      "sector",
      "stage",
      "hq",
      "geoFocus",
      "lastRound",
      "lastRoundDate",
      "headcount",
      "tags",
    ];
    const rows = list.companyIds
      .map((id) => COMPANIES.find((c) => c.id === id))
      .filter(Boolean)
      .map((company) => {
        const tags = company!.tags.join(";");
        return [
          company!.name,
          company!.website,
          company!.sector,
          company!.stage,
          company!.hq,
          company!.geoFocus,
          company!.lastRound,
          company!.lastRoundDate,
          String(company!.headcount),
          tags,
        ]
          .map((value) => `"${value.replace(/"/g, '""')}"`)
          .join(",");
      });

    const csv = [header.join(","), ...rows].join("\n");
    exportBlob(
      `${list.name.replace(/\s+/g, "-").toLowerCase()}-list.csv`,
      csv,
      "text/csv",
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="bg-gradient-to-r from-sky-300 via-blue-200 to-violet-300 bg-clip-text text-lg font-semibold tracking-tight text-transparent sm:text-xl">
            Lists
          </h1>
          <p className="text-xs text-slate-400">
            Curate shortlists and export them to CSV/JSON for CRMs or email
            workflows.
          </p>
        </div>
        <div className="text-[11px] text-slate-500">
          Lists are stored locally in this browser.
        </div>
      </div>

      {!ready ? (
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
          Loading lists…
        </div>
      ) : lists.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-6 text-sm text-slate-400">
          No lists yet. Open a company profile and use the{" "}
          <span className="font-semibold text-slate-200">Lists</span> panel to
          start curating. Lists will show up here automatically.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {lists.map((list) => {
            const companies = list.companyIds
              .map((id) => COMPANIES.find((c) => c.id === id))
              .filter(Boolean);
            return (
              <section
                key={list.id}
                className="flex flex-col rounded-xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-50">
                      {list.name}
                    </h2>
                    <div className="text-[11px] text-slate-500">
                      Created {new Date(list.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteList(list.id)}
                    className="text-[11px] text-slate-500 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
                <div className="mb-3 text-xs text-slate-400">
                  {companies.length} companies
                </div>
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {companies.length === 0 ? (
                    <div className="text-[11px] text-slate-500">
                      Empty list. Add companies from their profile pages.
                    </div>
                  ) : (
                    companies.map((company) => (
                      <span
                        key={company!.id}
                        className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2 py-0.5 text-[11px] text-slate-200 ring-1 ring-slate-700/80"
                      >
                        <Link
                          href={`/companies/${company!.id}`}
                          className="hover:text-sky-300"
                        >
                          {company!.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveCompany(list.id, company!.id)
                          }
                          className="ml-1 text-slate-500 hover:text-red-300"
                          aria-label="Remove from list"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => handleExportCSV(list)}
                    className="inline-flex items-center justify-center rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-100 hover:border-sky-500/60 hover:text-sky-300"
                  >
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportJSON(list)}
                    className="inline-flex items-center justify-center rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-100 hover:border-sky-500/60 hover:text-sky-300"
                  >
                    Export JSON
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

