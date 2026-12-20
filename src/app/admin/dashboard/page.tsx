import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Layers,
  User,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";
import { COMPETITION_OPTIONS } from "@/types/event";
import { AdminShell } from "@/components/admin/AdminShell";

export const instant = false;

export default async function AdminDashboardPage() {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  const [
    totalRegistrations,
    individualRegistrations,
    teamRegistrations,
    teamsWithCounts,
    grouped,
    recent,
  ] = await Promise.all([
    prisma.participation.count(),
    prisma.participation.count({ where: { participationType: "INDIVIDUAL" } }),
    prisma.participation.count({ where: { participationType: "TEAM" } }),
    prisma.team.findMany({
      select: { id: true, _count: { select: { members: true } } },
    }),
    prisma.participation.groupBy({
      by: ["competition"],
      _count: { competition: true },
    }),
    prisma.participation.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        registrationId: true,
        name: true,
        enrollmentNumber: true,
        competition: true,
        participationType: true,
        team: { select: { teamName: true } },
        createdAt: true,
      },
    }),
  ]);

  const totalTeams = teamsWithCounts.length;
  const completeTeams = teamsWithCounts.filter(
    (t) => t._count.members >= 2
  ).length;
  const awaitingTeams = teamsWithCounts.filter(
    (t) => t._count.members === 1
  ).length;

  const countsByCompetition = new Map(
    grouped.map((g) => [g.competition, g._count.competition])
  );

  return (
    <AdminShell admin={admin}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.22em] text-[#D6AE55] uppercase">
              Overview
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F3ED]">
              Event Registrations Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/certificates"
              className="inline-flex items-center gap-2 rounded-sm border border-[#D6AE55]/45 bg-[#10182B] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#D6AE55] uppercase hover:bg-[#D6AE55] hover:text-[#080D1B] transition-colors"
            >
              Certificates &amp; Attendance
            </Link>
            <Link
              href="/admin/teams"
              className="inline-flex items-center gap-2 rounded-sm border border-[#D6AE55]/45 bg-[#10182B] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#D6AE55] uppercase hover:bg-[#D6AE55] hover:text-[#080D1B] transition-colors"
            >
              View Teams ({totalTeams})
            </Link>
            <Link
              href="/admin/registrations"
              className="inline-flex items-center gap-2 rounded-sm bg-[#D6AE55] px-4 py-2.5 text-xs font-semibold tracking-wider text-[#080D1B] uppercase hover:bg-[#e2be6c]"
            >
              Manage Registrations
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Participation & Team Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <div className="rounded-sm border border-[#D6AE55]/45 bg-[#10182B] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#D6AE55] uppercase">
                Total Student Registrations
              </span>
              <Users className="h-4 w-4 text-[#D6AE55]" />
            </div>
            <p className="mt-3 font-serif text-3xl font-semibold text-[#F5F3ED]">
              {totalRegistrations}
            </p>
            <p className="mt-1 text-[11px] text-[#A6ADC0]">
              All student entries
            </p>
          </div>

          <Link
            href="/admin/registrations?participationType=INDIVIDUAL"
            className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B]/80 p-5 flex flex-col justify-between hover:border-[#D6AE55]/60 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#65B8FF] uppercase">
                Individual Registrations
              </span>
              <User className="h-4 w-4 text-[#65B8FF]" />
            </div>
            <p className="mt-3 font-serif text-3xl font-semibold text-[#F5F3ED]">
              {individualRegistrations}
            </p>
            <p className="mt-1 text-[11px] text-[#A6ADC0]">Solo participants</p>
          </Link>

          <Link
            href="/admin/registrations?participationType=TEAM"
            className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B]/80 p-5 flex flex-col justify-between hover:border-[#D6AE55]/60 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#D6AE55] uppercase">
                Team Student Registrations
              </span>
              <Users className="h-4 w-4 text-[#D6AE55]" />
            </div>
            <p className="mt-3 font-serif text-3xl font-semibold text-[#F5F3ED]">
              {teamRegistrations}
            </p>
            <p className="mt-1 text-[11px] text-[#A6ADC0]">
              Students in teams
            </p>
          </Link>

          <Link
            href="/admin/teams"
            className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B]/80 p-5 flex flex-col justify-between hover:border-[#D6AE55]/60 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#F5F3ED] uppercase">
                Total Teams
              </span>
              <Layers className="h-4 w-4 text-[#D6AE55]" />
            </div>
            <p className="mt-3 font-serif text-3xl font-semibold text-[#F5F3ED]">
              {totalTeams}
            </p>
            <p className="mt-1 text-[11px] text-[#A6ADC0]">Unique teams</p>
          </Link>

          <Link
            href="/admin/teams?teamStatus=complete"
            className="rounded-sm border border-emerald-500/30 bg-[#10182B]/80 p-5 flex flex-col justify-between hover:border-emerald-400/60 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.18em] text-emerald-400 uppercase">
                Complete Teams
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-3 font-serif text-3xl font-semibold text-[#F5F3ED]">
              {completeTeams}
            </p>
            <p className="mt-1 text-[11px] text-[#A6ADC0]">2/2 members</p>
          </Link>

          <Link
            href="/admin/teams?teamStatus=awaiting"
            className="rounded-sm border border-amber-500/30 bg-[#10182B]/80 p-5 flex flex-col justify-between hover:border-amber-400/60 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.18em] text-amber-300 uppercase">
                Awaiting 2nd
              </span>
              <Clock className="h-4 w-4 text-amber-300" />
            </div>
            <p className="mt-3 font-serif text-3xl font-semibold text-[#F5F3ED]">
              {awaitingTeams}
            </p>
            <p className="mt-1 text-[11px] text-[#A6ADC0]">1/2 member</p>
          </Link>
        </div>

        {/* Competition-wise Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COMPETITION_OPTIONS.map((comp) => (
            <Link
              key={comp}
              href={`/admin/registrations?competition=${encodeURIComponent(comp)}`}
              className="rounded-sm border border-[#D6AE55]/20 bg-[#10182B]/65 p-5 flex flex-col justify-between transition-colors hover:border-[#D6AE55]/55"
            >
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#65B8FF] uppercase line-clamp-2">
                {comp}
              </span>
              <p className="mt-3 font-serif text-3xl font-semibold text-[#F5F3ED]">
                {countsByCompetition.get(comp) ?? 0}
              </p>
            </Link>
          ))}
        </div>

        {/* Recent Registrations */}
        <div className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-6 py-4 border-b border-[#D6AE55]/15">
            <div className="flex items-center gap-2.5">
              <Calendar className="h-4 w-4 text-[#D6AE55]" />
              <h2 className="font-serif text-xl font-semibold text-[#F5F3ED]">
                Recent Registrations
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <a
                href="/api/admin/registrations/export?format=csv&exportType=all"
                download
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#D6AE55]/35 px-3 py-1.5 font-mono text-[11px] text-[#D6AE55] hover:bg-[#D6AE55] hover:text-[#080D1B] transition-colors"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Export CSV
              </a>
              <Link
                href="/admin/registrations"
                className="font-mono text-xs text-[#65B8FF] hover:underline"
              >
                View Table →
              </Link>
            </div>
          </div>

          {recent.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#A6ADC0]">
              No registrations recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#D6AE55]/15 bg-[#080D1B]/60 font-mono text-[11px] uppercase tracking-wider text-[#A6ADC0]">
                  <tr>
                    <th className="px-5 py-3">Reg. ID</th>
                    <th className="px-5 py-3">Participant</th>
                    <th className="px-5 py-3">Enrollment</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Team Name</th>
                    <th className="px-5 py-3">Competition</th>
                    <th className="px-5 py-3">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D6AE55]/10">
                  {recent.map((row) => (
                    <tr
                      key={row.registrationId}
                      className="hover:bg-[#080D1B]/40 transition-colors"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs text-[#D6AE55]">
                        <Link
                          href={`/admin/registrations/${encodeURIComponent(
                            row.registrationId
                          )}`}
                          className="hover:underline"
                        >
                          {row.registrationId}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-[#F5F3ED]">
                        {row.name}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-[#A6ADC0]">
                        {row.enrollmentNumber}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-[#F5F3ED]">
                        {row.participationType}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#D6AE55]">
                        {row.team?.teamName ?? "—"}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#65B8FF]">
                        {row.competition}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-[#A6ADC0]">
                        {row.createdAt.toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Asia/Kolkata",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
