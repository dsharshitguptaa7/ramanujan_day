import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCertificatesClient } from "@/components/admin/AdminCertificatesClient";

export const instant = false;

export default async function AdminCertificatesPage() {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell admin={admin}>
      <AdminCertificatesClient />
    </AdminShell>
  );
}
