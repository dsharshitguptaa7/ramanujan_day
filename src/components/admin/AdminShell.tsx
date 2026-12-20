"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import type { AuthenticatedAdmin } from "@/lib/admin-auth";

interface AdminShellProps {
  admin: AuthenticatedAdmin;
  children: React.ReactNode;
}

export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const navItems = [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      active: pathname === "/admin/dashboard",
    },
    {
      label: "Registrations",
      href: "/admin/registrations",
      icon: Users,
      active: pathname.startsWith("/admin/registrations"),
    },
    {
      label: "Teams",
      href: "/admin/teams",
      icon: Layers,
      active: pathname.startsWith("/admin/teams"),
    },
    {
      label: "Certificates",
      href: "/admin/certificates",
      icon: Award,
      active: pathname.startsWith("/admin/certificates"),
    },
    {
      label: "Organizing Team",
      href: "/admin/team",
      icon: UserCheck,
      active: pathname === "/admin/team" || pathname.startsWith("/admin/team/"),
    },
    {
      label: "WhatsApp Contacts",
      href: "/admin/contacts",
      icon: MessageCircle,
      active: pathname.startsWith("/admin/contacts"),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#080D1B] text-[#F5F3ED]">
      <header className="sticky top-0 z-30 border-b border-[#D6AE55]/20 bg-[#080D1B]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-6">
            <Link href="/admin/dashboard" className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#D6AE55]/45 bg-[#10182B] font-serif text-lg text-[#D6AE55]">
                ∞
              </span>
              <div>
                <p className="font-serif text-base font-semibold tracking-wider text-[#F5F3ED]">
                  RAMANUJAN DAY 2026
                </p>
                <p className="font-mono text-[10px] tracking-[0.2em] text-[#D6AE55] uppercase">
                  Admin Control Panel
                </p>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-2" aria-label="Admin Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-2 rounded-sm px-3.5 py-2 text-xs font-medium transition-colors ${
                      item.active
                        ? "bg-[#D6AE55]/15 text-[#D6AE55] border border-[#D6AE55]/40"
                        : "text-[#A6ADC0] hover:text-[#F5F3ED] hover:bg-[#10182B]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="hidden lg:flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-[#A6ADC0] hover:text-[#F5F3ED]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Event Site
            </Link>
            <div className="h-4 w-px bg-[#D6AE55]/20" />
            <div className="text-right">
              <p className="text-xs font-medium text-[#F5F3ED]">{admin.name}</p>
              <p className="font-mono text-[10px] text-[#A6ADC0]">
                {admin.email}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#D6AE55]/35 bg-[#10182B] px-3 py-2 font-mono text-xs text-[#D6AE55] transition-colors hover:bg-[#D6AE55] hover:text-[#080D1B] disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              {loggingOut ? "Signing out..." : "Logout"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close admin menu" : "Open admin menu"}
            className="lg:hidden flex h-11 w-11 items-center justify-center rounded-sm border border-[#D6AE55]/30 bg-[#10182B]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-[#D6AE55]/15 bg-[#080D1B] px-6 py-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center gap-2 rounded-sm px-3 py-2 text-sm ${
                    item.active
                      ? "bg-[#D6AE55]/15 text-[#D6AE55]"
                      : "text-[#A6ADC0]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2 border-t border-[#D6AE55]/15 flex items-center justify-between">
              <span className="text-xs text-[#A6ADC0] truncate pr-2">{admin.email}</span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-[#D6AE55]/35 px-3 py-2 font-mono text-xs text-[#D6AE55]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-6 py-8">
        {children}
      </main>
    </div>
  );
}
