import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const instant = false;

export default async function AdminLoginPage() {
  const admin = await getAdminSession();
  if (admin) {
    redirect("/admin/dashboard");
  }

  return (
    <main className="min-h-screen bg-[#080D1B] text-[#F5F3ED] flex items-center justify-center px-6 py-16">
      <AdminLoginForm />
    </main>
  );
}
