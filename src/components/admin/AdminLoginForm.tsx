"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Loader2, Lock } from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
      };

      if (!response.ok || !payload.success) {
        setError(payload.message || "Invalid email or password.");
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-sm border border-[#D6AE55]/35 bg-[#10182B] p-8 shadow-2xl space-y-6">
      <div className="flex items-center justify-between border-b border-[#D6AE55]/20 pb-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#D6AE55] uppercase">
            Ramanujan Day 2026
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#F5F3ED]">
            Admin Sign In
          </h1>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#D6AE55]/40 bg-[#080D1B] text-[#D6AE55]">
          <Lock className="h-5 w-5" />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-sm border border-red-500/40 bg-red-950/35 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="admin-email"
            className="block font-mono text-xs tracking-[0.16em] text-[#F5F3ED] uppercase"
          >
            Admin Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@csjmu.ac.in"
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-4 py-3 text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/50 focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="admin-password"
            className="block font-mono text-xs tracking-[0.16em] text-[#F5F3ED] uppercase"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-4 py-3 text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/50 focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-[#D6AE55] px-6 py-3 text-xs font-semibold tracking-wider text-[#080D1B] uppercase transition-colors hover:bg-[#e2be6c] disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Authenticating...
            </>
          ) : (
            "Sign In to Dashboard"
          )}
        </button>
      </form>

      <div className="pt-3 border-t border-[#D6AE55]/15">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-[#A6ADC0] hover:text-[#D6AE55]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to Public Event Website
        </Link>
      </div>
    </div>
  );
}
