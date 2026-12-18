"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileSpreadsheet,
  Loader2,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { COMPETITION_OPTIONS, YEAR_OPTIONS } from "@/types/event";

interface RegistrationRow {
  id: string;
  registrationId: string;
  name: string;
  enrollmentNumber: string;
  course: string;
  year: string;
  competition: string;
  participationType: "INDIVIDUAL" | "TEAM";
  teamId: string | null;
  teamName: string | null;
  mobileNumber: string;
  email: string;
  createdAt: string;
}

interface ApiPayload {
  success: boolean;
  message?: string;
  data?: {
    records: RegistrationRow[];
    pagination: {
      totalCount: number;
      page: number;
      pageSize: number;
      totalPages: number;
    };
  };
}

export function AdminRegistrationsClient() {
  const searchParams = useSearchParams();
  const initialComp = searchParams.get("competition") || "";
  const initialType = searchParams.get("participationType") || "";

  const [q, setQ] = useState("");
  const [competition, setCompetition] = useState(initialComp);
  const [participationType, setParticipationType] = useState(initialType);
  const [course, setCourse] = useState("");
  const [year, setYear] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sort, setSort] = useState<"desc" | "asc">("desc");
  const [page, setPage] = useState(1);
  const [exportType, setExportType] = useState<
    "all" | "individual" | "team" | "team-grouped"
  >("all");

  const [records, setRecords] = useState<RegistrationRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = useCallback(
    (includePagination = true) => {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (competition) params.set("competition", competition);
      if (participationType) params.set("participationType", participationType);
      if (course.trim()) params.set("course", course.trim());
      if (year) params.set("year", year);
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);
      params.set("sort", sort);
      if (includePagination) {
        params.set("page", String(page));
        params.set("pageSize", "15");
      }
      return params.toString();
    },
    [q, competition, participationType, course, year, dateFrom, dateTo, sort, page]
  );

  const fetchRegistrations = useCallback(async () => {
    setError(null);
    try {
      const qs = buildQueryString(true);
      const res = await fetch(`/api/admin/registrations?${qs}`, {
        cache: "no-store",
      });
      const payload = (await res.json()) as ApiPayload;

      if (!res.ok || !payload.success || !payload.data) {
        setError(payload.message || "Failed to load registrations.");
        setRecords([]);
        return;
      }

      setRecords(payload.data.records);
      setTotalCount(payload.data.pagination.totalCount);
      setTotalPages(payload.data.pagination.totalPages);
    } catch {
      setError("Network error while fetching registrations.");
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchRegistrations();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchRegistrations]);

  const handleResetFilters = () => {
    setQ("");
    setCompetition("");
    setParticipationType("");
    setCourse("");
    setYear("");
    setDateFrom("");
    setDateTo("");
    setSort("desc");
    setPage(1);
  };

  const exportFilterQs = buildQueryString(false);

  return (
    <div className="space-y-6">
      {/* Header & Exports */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.22em] text-[#D6AE55] uppercase">
            Management
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F3ED]">
            Participant Registrations
          </h1>
          <p className="text-sm text-[#A6ADC0] mt-1">
            Showing {records.length} of {totalCount} matching registrations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={exportType}
            onChange={(e) =>
              setExportType(
                e.target.value as
                  | "all"
                  | "individual"
                  | "team"
                  | "team-grouped"
              )
            }
            aria-label="Export scope"
            className="rounded-sm border border-[#D6AE55]/35 bg-[#10182B] px-3 py-2.5 font-mono text-xs text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
          >
            <option value="all">Export: Filtered / All</option>
            <option value="individual">Export: Individual Only</option>
            <option value="team">Export: Team Entries Only</option>
            <option value="team-grouped">Export: Team-Wise Grouped</option>
          </select>

          <a
            href={`/api/admin/registrations/export?format=csv&exportType=${exportType}&${exportFilterQs}`}
            className="inline-flex items-center gap-2 rounded-sm border border-[#D6AE55]/45 bg-[#10182B] px-4 py-2.5 font-mono text-xs text-[#D6AE55] uppercase transition-colors hover:bg-[#D6AE55] hover:text-[#080D1B]"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </a>
          <a
            href={`/api/admin/registrations/export?format=xlsx&exportType=${exportType}&${exportFilterQs}`}
            className="inline-flex items-center gap-2 rounded-sm bg-[#D6AE55] px-4 py-2.5 font-mono text-xs font-semibold text-[#080D1B] uppercase transition-colors hover:bg-[#e2be6c]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Excel (.xlsx)
          </a>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#D6AE55] uppercase">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Search &amp; Filters
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="font-mono text-xs text-[#65B8FF] hover:underline"
          >
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="h-4 w-4 text-[#A6ADC0] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              aria-label="Search by name, registration ID, enrollment number, or team name"
              placeholder="Search name, ID, enrollment, team..."
              className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] pl-9 pr-3 py-2.5 text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/55 focus:border-[#D6AE55] focus:outline-none"
            />
          </div>

          <select
            value={participationType}
            onChange={(e) => {
              setParticipationType(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by participation type"
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
          >
            <option value="">All Participation Types</option>
            <option value="INDIVIDUAL">Individual</option>
            <option value="TEAM">Team</option>
          </select>

          <select
            value={competition}
            onChange={(e) => {
              setCompetition(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by competition"
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
          >
            <option value="">All Competitions</option>
            {COMPETITION_OPTIONS.map((comp) => (
              <option key={comp} value={comp}>
                {comp}
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by academic year"
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
          >
            <option value="">All Years</option>
            {YEAR_OPTIONS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={course}
            onChange={(e) => {
              setCourse(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by course"
            placeholder="Filter by course..."
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/55 focus:border-[#D6AE55] focus:outline-none"
          />

          <div>
            <label
              htmlFor="dateFrom"
              className="block font-mono text-[10px] text-[#A6ADC0] uppercase mb-1"
            >
              From Date
            </label>
            <input
              id="dateFrom"
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="dateTo"
              className="block font-mono text-[10px] text-[#A6ADC0] uppercase mb-1"
            >
              To Date
            </label>
            <input
              id="dateTo"
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="sortOrder"
              className="block font-mono text-[10px] text-[#A6ADC0] uppercase mb-1"
            >
              Sort by Date
            </label>
            <select
              id="sortOrder"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value === "asc" ? "asc" : "desc");
                setPage(1);
              }}
              className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-sm border border-red-500/40 bg-red-950/35 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Table */}
      <div className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center gap-3 text-sm text-[#A6ADC0]">
            <Loader2 className="h-5 w-5 animate-spin text-[#D6AE55]" />
            Loading registrations...
          </div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#A6ADC0]">
            No registrations match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-[#D6AE55]/15 bg-[#080D1B]/70 font-mono text-[10px] uppercase tracking-wider text-[#A6ADC0]">
                <tr>
                  <th className="px-4 py-3.5">Registration ID</th>
                  <th className="px-4 py-3.5">Student Name</th>
                  <th className="px-4 py-3.5">Enrollment</th>
                  <th className="px-4 py-3.5">Course</th>
                  <th className="px-4 py-3.5">Year</th>
                  <th className="px-4 py-3.5">Competition</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Team Name</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D6AE55]/10">
                {records.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-[#080D1B]/45 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-[#D6AE55] whitespace-nowrap">
                      {row.registrationId}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#F5F3ED] whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#A6ADC0] whitespace-nowrap">
                      {row.enrollmentNumber}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#F5F3ED]">
                      {row.course}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#A6ADC0] whitespace-nowrap">
                      {row.year}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#65B8FF]">
                      {row.competition}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-sm px-2 py-0.5 font-mono text-[10px] uppercase ${
                          row.participationType === "TEAM"
                            ? "border border-[#D6AE55]/40 bg-[#D6AE55]/15 text-[#D6AE55]"
                            : "border border-[#65B8FF]/30 bg-[#080D1B] text-[#65B8FF]"
                        }`}
                      >
                        {row.participationType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#D6AE55] whitespace-nowrap">
                      {row.teamId && row.teamName ? (
                        <Link
                          href={`/admin/teams/${encodeURIComponent(row.teamId)}`}
                          className="hover:underline"
                        >
                          {row.teamName}
                        </Link>
                      ) : (
                        <span className="text-[#A6ADC0]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#A6ADC0] whitespace-nowrap">
                      {new Date(row.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/registrations/${encodeURIComponent(
                          row.registrationId
                        )}`}
                        aria-label={`View details for ${row.registrationId}`}
                        className="inline-flex items-center gap-1 rounded-sm border border-[#D6AE55]/30 px-2.5 py-1 font-mono text-[11px] text-[#F5F3ED] hover:border-[#D6AE55] hover:text-[#D6AE55]"
                      >
                        <Eye className="h-3 w-3" />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-[#D6AE55]/15 px-5 py-3.5 text-xs text-[#A6ADC0]">
          <span className="font-mono">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-sm border border-[#D6AE55]/30 px-3 py-1.5 font-mono text-xs text-[#F5F3ED] disabled:opacity-40 hover:border-[#D6AE55]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-sm border border-[#D6AE55]/30 px-3 py-1.5 font-mono text-xs text-[#F5F3ED] disabled:opacity-40 hover:border-[#D6AE55]"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
