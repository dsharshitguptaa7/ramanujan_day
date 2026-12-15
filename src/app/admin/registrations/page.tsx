import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminRegistrationsClient } from "@/components/admin/AdminRegistrationsClient";

export const instant = false;

export default async function AdminRegistrationsPage() {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell admin={admin}>
      <Suspense
        fallback={
          <div className="p-12 text-center font-mono text-xs text-[#A6ADC0]">
            Loading registrations workspace...
          </div>
        }
      >
        <AdminRegistrationsClient />
      </Suspense>
    </AdminShell>
  );
}
