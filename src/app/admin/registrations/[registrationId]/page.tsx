import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminRegistrationActions } from "@/components/admin/AdminRegistrationActions";

export const instant = false;

export default async function AdminRegistrationDetailPage({
  params,
}: {
  params: Promise<{ registrationId: string }>;
}) {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  const { registrationId } = await params;
  const normalizedId = decodeURIComponent(registrationId).trim().toUpperCase();

  const record = await prisma.participation.findUnique({
    where: { registrationId: normalizedId },
    select: {
      id: true,
      registrationId: true,
      name: true,
      enrollmentNumber: true,
      course: true,
      year: true,
      competition: true,
      participationType: true,
      team: {
        select: {
          id: true,
          teamName: true,
          _count: { select: { members: true } },
        },
      },
      mobileNumber: true,
      email: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!record) {
    notFound();
  }

  return (
    <AdminShell admin={admin}>
      <div className="space-y-6 max-w-4xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/admin/registrations"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#65B8FF] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Registrations
            </Link>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F3ED]">
              {record.name}
            </h1>
            <p className="font-mono text-xs text-[#D6AE55]">
              {record.registrationId}
            </p>
          </div>

          <AdminRegistrationActions
            registrationId={record.registrationId}
            name={record.name}
          />
        </div>

        <div className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
              Registration ID
            </span>
            <p className="font-mono text-base font-semibold text-[#D6AE55] mt-1">
              {record.registrationId}
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
              Competition
            </span>
            <p className="font-semibold text-[#65B8FF] mt-1">
              {record.competition}
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
              Participation Type
            </span>
            <p className="font-mono text-xs text-[#F5F3ED] mt-1">
              {record.participationType}
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
              Team
            </span>
            {record.team ? (
              <Link
                href={`/admin/teams/${encodeURIComponent(record.team.id)}`}
                className="mt-1 inline-flex items-center gap-1.5 font-medium text-[#D6AE55] hover:underline"
              >
                <Users className="h-3.5 w-3.5" />
                {record.team.teamName} ({record.team._count.members}/2)
              </Link>
            ) : (
              <p className="text-[#A6ADC0] mt-1">—</p>
            )}
          </div>
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
              Participant Name
            </span>
            <p className="text-[#F5F3ED] mt-1">{record.name}</p>
          </div>
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
              Enrollment Number
            </span>
            <p className="font-mono text-[#F5F3ED] mt-1">
              {record.enrollmentNumber}
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
              Course
            </span>
            <p className="text-[#F5F3ED] mt-1">{record.course}</p>
          </div>
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
              Academic Year
            </span>
            <p className="text-[#F5F3ED] mt-1">{record.year}</p>
          </div>
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
              Mobile Number
            </span>
            <p className="font-mono text-[#F5F3ED] mt-1">
              {record.mobileNumber}
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
              Email Address
            </span>
            <p className="text-[#F5F3ED] mt-1 break-all">{record.email}</p>
          </div>
          <div className="sm:col-span-2 border-t border-[#D6AE55]/15 pt-4">
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
              Registered At (IST)
            </span>
            <p className="font-mono text-xs text-[#F5F3ED] mt-1">
              {record.createdAt.toLocaleString("en-IN", {
                dateStyle: "full",
                timeStyle: "medium",
                timeZone: "Asia/Kolkata",
              })}
            </p>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
