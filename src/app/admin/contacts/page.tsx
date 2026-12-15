import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminContactsClient } from "@/components/admin/AdminContactsClient";

export const instant = false;

export default async function AdminContactsPage() {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell admin={admin}>
      <AdminContactsClient />
    </AdminShell>
  );
}
