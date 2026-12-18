import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const instant = false;

export default async function AdminTeamDetailPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  const { teamId } = await params;

  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: {
      id: true,
      teamName: true,
      competition: true,
      createdAt: true,
      members: {
        orderBy: { createdAt: "asc" },
        select: {
          registrationId: true,
          name: true,
          enrollmentNumber: true,
          course: true,
          year: true,
          mobileNumber: true,
          email: true,
          createdAt: true,
        },
      },
    },
  });

  if (!team) {
    notFound();
  }

  const isComplete = team.members.length >= 2;

  return (
    <AdminShell admin={admin}>
      <div className="space-y-6 max-w-5xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/admin/teams"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#65B8FF] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Teams
            </Link>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F3ED]">
              {team.teamName}
            </h1>
            <p className="font-mono text-xs text-[#65B8FF]">
              {team.competition}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-sm px-3.5 py-2 font-mono text-xs uppercase ${
              isComplete
                ? "border border-emerald-500/40 bg-emerald-950/35 text-emerald-300"
                : "border border-amber-500/40 bg-amber-950/35 text-amber-300"
            }`}
          >
            {isComplete ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <Clock className="h-4 w-4" />
            )}
            {isComplete ? "Complete (2/2)" : "Awaiting Second Member (1/2)"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {team.members.map((m, idx) => (
            <div
              key={m.registrationId}
              className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-6 space-y-4 text-sm"
            >
              <div className="flex items-center justify-between border-b border-[#D6AE55]/15 pb-3">
                <span className="font-mono text-xs text-[#D6AE55] uppercase">
                  Team Member #{idx + 1}
                </span>
                <Link
                  href={`/admin/registrations/${encodeURIComponent(
                    m.registrationId
                  )}`}
                  className="font-mono text-xs text-[#65B8FF] hover:underline"
                >
                  {m.registrationId} →
                </Link>
              </div>

              <div className="space-y-2.5">
                <div>
                  <span className="font-mono text-[10px] text-[#A6ADC0] uppercase block">
                    Full Name
                  </span>
                  <p className="font-serif text-xl text-[#F5F3ED]">{m.name}</p>
                </div>
                <div>
                  <span className="font-mono text-[10px] text-[#A6ADC0] uppercase block">
                    Enrollment Number
                  </span>
                  <p className="font-mono text-xs text-[#F5F3ED]">
                    {m.enrollmentNumber}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[10px] text-[#A6ADC0] uppercase block">
                    Course &amp; Year
                  </span>
                  <p className="text-xs text-[#F5F3ED]">
                    {m.course} · {m.year}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[10px] text-[#A6ADC0] uppercase block">
                    Mobile &amp; Email
                  </span>
                  <p className="font-mono text-xs text-[#A6ADC0]">
                    {m.mobileNumber} · {m.email}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[10px] text-[#A6ADC0] uppercase block">
                    Registered At (IST)
                  </span>
                  <p className="font-mono text-xs text-[#65B8FF]">
                    {m.createdAt.toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Kolkata",
                    })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
