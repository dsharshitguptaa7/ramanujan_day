"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  FileSpreadsheet,
  Loader2,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { COMPETITION_OPTIONS } from "@/types/event";

interface TeamMemberItem {
  registrationId: string;
  name: string;
  enrollmentNumber: string;
  course: string;
  year: string;
  mobileNumber: string;
  email: string;
  createdAt: string;
}

interface TeamItem {
  id: string;
  teamName: string;
  competition: string;
  memberCount: number;
  status: string;
  createdAt: string;
  members: TeamMemberItem[];
}

interface TeamsApiPayload {
  success: boolean;
  message?: string;
  data?: {
    teams: TeamItem[];
    pagination: {
      totalCount: number;
      page: number;
      pageSize: number;
      totalPages: number;
    };
  };
}

export function AdminTeamsClient() {
  const searchParams = useSearchParams();
  const initialStatus =
    searchParams.get("teamStatus") === "complete" ||
    searchParams.get("teamStatus") === "awaiting"
      ? (searchParams.get("teamStatus") as "complete" | "awaiting")
      : "all";

  const [q, setQ] = useState("");
  const [competition, setCompetition] = useState("");
  const [teamStatus, setTeamStatus] = useState<"all" | "complete" | "awaiting">(
    initialStatus
  );
  const [sort, setSort] = useState<"desc" | "asc">("desc");
  const [page, setPage] = useState(1);

  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = useCallback(
    (includePagination = true) => {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (competition) params.set("competition", competition);
      params.set("teamStatus", teamStatus);
      params.set("sort", sort);
      if (includePagination) {
        params.set("page", String(page));
        params.set("pageSize", "12");
      }
      return params.toString();
    },
    [q, competition, teamStatus, sort, page]
  );

  const fetchTeams = useCallback(async () => {
    setError(null);
    try {
      const qs = buildQueryString(true);
      const res = await fetch(`/api/admin/teams?${qs}`, { cache: "no-store" });
      const payload = (await res.json()) as TeamsApiPayload;
      if (!res.ok || !payload.success || !payload.data) {
        setError(payload.message || "Failed to load teams.");
        setTeams([]);
        return;
      }
      setTeams(payload.data.teams);
      setTotalCount(payload.data.pagination.totalCount);
      setTotalPages(payload.data.pagination.totalPages);
    } catch {
      setError("Network error while fetching teams.");
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchTeams();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchTeams]);

  const exportFilterQs = buildQueryString(false);

  return (
    <div className="space-y-6">
      {/* Header & Team-Grouped Exports */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.22em] text-[#D6AE55] uppercase">
            Team Management
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F3ED]">
            Team Registrations
          </h1>
          <p className="text-sm text-[#A6ADC0] mt-1">
            Showing {teams.length} of {totalCount} teams (maximum 2 members per
            team).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`/api/admin/registrations/export?format=csv&exportType=team-grouped&${exportFilterQs}`}
            className="inline-flex items-center gap-2 rounded-sm border border-[#D6AE55]/45 bg-[#10182B] px-4 py-2.5 font-mono text-xs text-[#D6AE55] uppercase transition-colors hover:bg-[#D6AE55] hover:text-[#080D1B]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Teams CSV
          </a>
          <a
            href={`/api/admin/registrations/export?format=xlsx&exportType=team-grouped&${exportFilterQs}`}
            className="inline-flex items-center gap-2 rounded-sm bg-[#D6AE55] px-4 py-2.5 font-mono text-xs font-semibold text-[#080D1B] uppercase transition-colors hover:bg-[#e2be6c]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export Teams Excel
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#D6AE55] uppercase">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Team Search &amp; Filters
          </div>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setCompetition("");
              setTeamStatus("all");
              setSort("desc");
              setPage(1);
            }}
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
              aria-label="Search by team name, member name, enrollment, or registration ID"
              placeholder="Search team, member, enrollment..."
              className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] pl-9 pr-3 py-2.5 text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/55 focus:border-[#D6AE55] focus:outline-none"
            />
          </div>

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
            value={teamStatus}
            onChange={(e) => {
              setTeamStatus(
                e.target.value as "all" | "complete" | "awaiting"
              );
              setPage(1);
            }}
            aria-label="Filter by team status"
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
          >
            <option value="all">All Team Statuses</option>
            <option value="complete">Complete (2/2)</option>
            <option value="awaiting">Awaiting Second Member (1/2)</option>
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value === "asc" ? "asc" : "desc");
              setPage(1);
            }}
            aria-label="Sort teams"
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-3 py-2.5 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none"
          >
            <option value="desc">Newest Teams First</option>
            <option value="asc">Oldest Teams First</option>
          </select>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-sm border border-red-500/40 bg-red-950/35 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div className="p-12 flex items-center justify-center gap-3 text-sm text-[#A6ADC0]">
          <Loader2 className="h-5 w-5 animate-spin text-[#D6AE55]" />
          Loading teams...
        </div>
      ) : teams.length === 0 ? (
        <div className="rounded-sm border border-[#D6AE55]/20 bg-[#10182B] p-12 text-center text-sm text-[#A6ADC0]">
          No teams match the current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {teams.map((team) => {
            const isComplete = team.memberCount >= 2;
            return (
              <div
                key={team.id}
                className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-6 flex flex-col justify-between space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D6AE55]/15 pb-4">
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.18em] text-[#65B8FF] uppercase">
                      {team.competition}
                    </span>
                    <h2 className="font-serif text-2xl font-semibold text-[#F5F3ED] mt-0.5">
                      {team.teamName}
                    </h2>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 font-mono text-[10px] uppercase ${
                        isComplete
                          ? "border border-emerald-500/40 bg-emerald-950/35 text-emerald-300"
                          : "border border-amber-500/40 bg-amber-950/35 text-amber-300"
                      }`}
                    >
                      {isComplete ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {team.status}
                    </span>
                    <span className="font-mono text-[11px] text-[#A6ADC0]">
                      Members: {team.memberCount}/2
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {team.members.map((m, idx) => (
                    <div
                      key={m.registrationId}
                      className="rounded-sm border border-[#D6AE55]/15 bg-[#080D1B]/70 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#F5F3ED]">
                          <span className="font-mono text-[10px] text-[#D6AE55] mr-2">
                            #{idx + 1}
                          </span>
                          {m.name}
                        </p>
                        <p className="font-mono text-xs text-[#A6ADC0] mt-0.5">
                          {m.registrationId} · {m.enrollmentNumber}
                        </p>
                        <p className="text-xs text-[#A6ADC0]">
                          {m.course} · {m.year}
                        </p>
                      </div>
                      <div className="sm:text-right">
                        <p className="font-mono text-[11px] text-[#65B8FF]">
                          {new Date(m.createdAt).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </p>
                        <Link
                          href={`/admin/registrations/${encodeURIComponent(
                            m.registrationId
                          )}`}
                          className="mt-1 inline-block font-mono text-[11px] text-[#D6AE55] hover:underline"
                        >
                          Member Details →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#D6AE55]/15 flex justify-end">
                  <Link
                    href={`/admin/teams/${encodeURIComponent(team.id)}`}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-[#D6AE55]/35 px-3.5 py-1.5 font-mono text-xs text-[#D6AE55] hover:bg-[#D6AE55] hover:text-[#080D1B] transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Inspect Team
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between rounded-sm border border-[#D6AE55]/20 bg-[#10182B] px-5 py-3.5 text-xs text-[#A6ADC0]">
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
  );
}
