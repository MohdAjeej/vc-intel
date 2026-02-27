"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { COMPANIES, type Company } from "@/data/companies";
import { Suspense } from "react";

const PAGE_SIZE = 6;

type SearchParams = {
  query?: string;
  sector?: string;
  stage?: string;
  page?: string;
  sort?: string;
  dir?: "asc" | "desc";
};

function filterCompanies(
  companies: Company[],
  { query, sector, stage }: SearchParams,
) {
  return companies.filter((company) => {
    const matchesQuery = query
      ? `${company.name} ${company.shortDescription} ${company.tags.join(" ")}`
          .toLowerCase()
          .includes(query.toLowerCase())
      : true;
    const matchesSector = sector ? company.sector === sector : true;
    const matchesStage = stage ? company.stage === stage : true;
    return matchesQuery && matchesSector && matchesStage;
  });
}

function SortHeader({
  label,
  field,
  searchParams,
}: {
  label: string;
  field: string;
  searchParams: SearchParams;
}) {
  const isActive = searchParams.sort === field;
  const currentDir = (searchParams.dir as "asc" | "desc" | undefined) ?? "asc";
  const nextDir = !isActive ? "asc" : currentDir === "asc" ? "desc" : "asc";

  const icon = !isActive ? "↕" : currentDir === "asc" ? "↑" : "↓";

  return (
    <Link
      href={{
        pathname: "/companies",
        query: {
          ...searchParams,
          sort: field,
          dir: nextDir,
          page: "1",
        },
      }}
      className={`inline-flex items-center gap-1 text-xs font-medium ${
        isActive ? "text-sky-300" : "text-slate-300"
      }`}
    >
      <span>{label}</span>
      <span className="text-[10px] text-slate-500">{icon}</span>
    </Link>
  );
}

function sortCompanies(
  companies: Company[],
  sort?: string,
  dir: "asc" | "desc" = "asc",
) {
  if (!sort) return companies;
  const sorted = [...companies].sort((a, b) => {
    if (sort === "name") {
      return a.name.localeCompare(b.name);
    }
    if (sort === "stage") {
      return a.stage.localeCompare(b.stage);
    }
    if (sort === "lastRoundDate") {
      return a.lastRoundDate.localeCompare(b.lastRoundDate);
    }
    return 0;
  });
  return dir === "asc" ? sorted : sorted.reverse();
}

function CompaniesTable({ searchParams }: { searchParams: SearchParams }) {
  const page = Number(searchParams.page ?? "1");
  const dir = (searchParams.dir as "asc" | "desc") ?? "asc";

  const filtered = filterCompanies(COMPANIES, searchParams);
  const sorted = sortCompanies(filtered, searchParams.sort, dir);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = sorted.slice(start, start + PAGE_SIZE);

  return (
    <>
      <div className="mb-3 text-xs text-slate-400">
        Showing <span className="font-semibold text-slate-200">{start + 1}</span>{" "}
        –{" "}
        <span className="font-semibold text-slate-200">
          {start + pageItems.length}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-200">
          {sorted.length.toLocaleString()}
        </span>{" "}
        companies
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/40 shadow-sm">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead className="bg-slate-950/80 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">
                <SortHeader
                  label="Company"
                  field="name"
                  searchParams={searchParams}
                />
              </th>
              <th className="px-4 py-3 font-medium">Sector</th>
              <th className="px-4 py-3 font-medium">
                <SortHeader
                  label="Stage"
                  field="stage"
                  searchParams={searchParams}
                />
              </th>
              <th className="hidden px-4 py-3 font-medium md:table-cell">
                HQ
              </th>
              <th className="hidden px-4 py-3 font-medium lg:table-cell">
                <SortHeader
                  label="Last round"
                  field="lastRoundDate"
                  searchParams={searchParams}
                />
              </th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((company) => (
              <tr
                key={company.id}
                className="border-t border-slate-800/80 hover:bg-slate-900/50"
              >
                <td className="px-4 py-3 align-top">
                  <div className="flex flex-col gap-0.5">
                    <Link
                      href={`/companies/${company.id}`}
                      className="text-sm font-medium text-slate-50 hover:text-sky-300"
                    >
                      {company.name}
                    </Link>
                    <div className="line-clamp-1 text-xs text-slate-400">
                      {company.shortDescription}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 align-top text-xs text-slate-300">
                  <div>{company.sector}</div>
                  {company.subSector ? (
                    <div className="text-[11px] text-slate-500">
                      {company.subSector}
                    </div>
                  ) : null}
                </td>
                <td className="px-4 py-3 align-top text-xs text-slate-300">
                  <span className="inline-flex rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-200 ring-1 ring-slate-700/80">
                    {company.stage}
                  </span>
                </td>
                <td className="hidden px-4 py-3 align-top text-xs text-slate-300 md:table-cell">
                  {company.hq}
                </td>
                <td className="hidden px-4 py-3 align-top text-xs text-slate-300 lg:table-cell">
                  <div>{company.lastRound}</div>
                  <div className="text-[11px] text-slate-500">
                    {company.lastRoundDate}
                  </div>
                </td>
                <td className="px-4 py-3 align-top text-right text-xs">
                  <Link
                    href={`/companies/${company.id}`}
                    className="inline-flex items-center justify-center rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-100 hover:border-sky-500/60 hover:text-sky-300"
                  >
                    Open profile
                  </Link>
                </td>
              </tr>
            ))}
            {pageItems.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-slate-400"
                >
                  No companies match this view yet. Try broadening your filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-400">
        <div>
          Page {currentPage} of {totalPages}
        </div>
        <div className="inline-flex items-center gap-2">
          <Link
            href={{
              pathname: "/companies",
              query: {
                ...searchParams,
                page: Math.max(1, currentPage - 1),
              },
            }}
            className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-100 hover:border-sky-500/60 hover:text-sky-300 aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
            aria-disabled={currentPage === 1}
          >
            Previous
          </Link>
          <Link
            href={{
              pathname: "/companies",
              query: {
                ...searchParams,
                page: Math.min(totalPages, currentPage + 1),
              },
            }}
            className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-100 hover:border-sky-500/60 hover:text-sky-300 aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
            aria-disabled={currentPage === totalPages}
          >
            Next
          </Link>
        </div>
      </div>
    </>
  );
}

export default function CompaniesPage() {
  const searchParams = useSearchParams();
  const resolvedSearchParams: SearchParams = {
    query: searchParams.get("query") ?? undefined,
    sector: searchParams.get("sector") ?? undefined,
    stage: searchParams.get("stage") ?? undefined,
    page: searchParams.get("page") ?? undefined,
    sort: searchParams.get("sort") ?? undefined,
    dir: (searchParams.get("dir") as "asc" | "desc" | null) ?? undefined,
  };
  const uniqueSectors = Array.from(
    new Set(COMPANIES.map((c) => c.sector)),
  ).sort();
  const uniqueStages = Array.from(
    new Set(COMPANIES.map((c) => c.stage)),
  ).sort();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="bg-gradient-to-r from-sky-300 via-blue-200 to-violet-300 bg-clip-text text-lg font-semibold tracking-tight text-transparent sm:text-xl">
            Companies
          </h1>
          <p className="text-xs text-slate-400">
            Discover, filter, and prioritize companies that match your thesis.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono">
            /
          </span>{" "}
          Focus search
        </div>
      </div>

      <form
        className="grid gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-3 text-xs md:grid-cols-[minmax(0,2fr),minmax(0,1fr),minmax(0,1fr),auto] md:items-end"
        suppressHydrationWarning
      >
        <div>
          <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Keywords
          </label>
          <input
            name="query"
            defaultValue={resolvedSearchParams.query ?? ""}
            placeholder="Search by name, tags, or description"
            className="w-full rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-50 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-0"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Sector
          </label>
          <select
            name="sector"
            defaultValue={resolvedSearchParams.sector ?? ""}
            className="w-full rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-50 focus:border-sky-500 focus:outline-none focus:ring-0"
          >
            <option value="">All sectors</option>
            {uniqueSectors.map((sector) => (
              <option key={sector} value={sector}>
                {sector}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Stage
          </label>
          <select
            name="stage"
            defaultValue={resolvedSearchParams.stage ?? ""}
            className="w-full rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-50 focus:border-sky-500 focus:outline-none focus:ring-0"
          >
            <option value="">All stages</option>
            {uniqueStages.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="mt-4 inline-flex items-center justify-center rounded-md bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-sm hover:bg-sky-400 md:mt-0"
        >
          Apply view
        </button>
      </form>

      <Suspense fallback={<div className="text-xs text-slate-400">Loading…</div>}>
        <CompaniesTable searchParams={resolvedSearchParams} />
      </Suspense>
    </div>
  );
}

