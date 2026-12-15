import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTeamClient } from "@/components/admin/AdminTeamClient";

export const instant = false;

export default async function AdminTeamPage() {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell admin={admin}>
      <AdminTeamClient />
    </AdminShell>
  );
}
