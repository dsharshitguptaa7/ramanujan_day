"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Ban,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Search,
  ShieldCheck,
} from "lucide-react";

type LookupResult =
  | {
      status:
        | "NOT_FOUND"
        | "ATTENDANCE_NOT_MARKED"
        | "ABSENT"
        | "NOT_RELEASED"
        | "REVOKED";
      message: string;
    }
  | {
      status: "RELEASED";
      registrationId: string;
      name: string;
      competition: string;
      releasedAt: string | null;
      downloadUrl: string;
      verifyUrl: string;
    };

export default function CertificateAccessPage() {
  const [registrationId, setRegistrationId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResult | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    const trimmed = registrationId.trim();
    if (!trimmed) {
      setError("Please enter your official Registration ID.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `/api/certificates/lookup?registrationId=${encodeURIComponent(trimmed)}`,
        { cache: "no-store" }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Unable to check certificate status.");
        return;
      }
      setResult(json.data as LookupResult);
    } catch {
      setError("Network error while checking certificate availability.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080D1B] text-[#F5F3ED] math-grid-bg flex flex-col">
      <header className="border-b border-[#D6AE55]/20 bg-[#080D1B]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#D6AE55]/45 bg-[#10182B] font-serif text-lg text-[#D6AE55]">
              ∞
            </span>
            <div>
              <p className="font-serif text-sm sm:text-base font-semibold tracking-wider text-[#F5F3ED]">
                RAMANUJAN DAY 2026
              </p>
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#A6ADC0] uppercase">
                CSJMU · Dept. of Mathematics
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/verify-certificate"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D6AE55] hover:underline"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Verify Certificate
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A6ADC0] hover:text-[#F5F3ED]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-xl space-y-6">
          <div className="rounded-sm border border-[#D6AE55]/35 bg-[#10182B] p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="space-y-2 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm border border-[#D6AE55]/45 bg-[#080D1B] text-[#D6AE55]">
                <Award className="h-6 w-6" />
              </div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#D6AE55] uppercase">
                Official Digital Certificate Portal
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
                Download Your Participation Certificate
              </h1>
              <p className="text-sm text-[#A6ADC0]">
                Enter your official Registration ID to check the availability of
                your certificate.
              </p>
            </div>

            <form onSubmit={handleLookup} className="space-y-4">
              <div>
                <label
                  htmlFor="registration-id-input"
                  className="block font-mono text-[11px] uppercase tracking-wider text-[#D6AE55] mb-1.5"
                >
                  Registration ID
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A6ADC0]" />
                  <input
                    id="registration-id-input"
                    type="text"
                    value={registrationId}
                    onChange={(e) => setRegistrationId(e.target.value)}
                    placeholder="e.g., RD2026-A1B2C3D4"
                    autoComplete="off"
                    className="w-full rounded-sm border border-[#D6AE55]/30 bg-[#080D1B] pl-10 pr-4 py-3 font-mono text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/50 focus:border-[#D6AE55] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-[#D6AE55] px-5 py-3 text-xs font-semibold uppercase tracking-widest text-[#080D1B] transition-colors hover:bg-[#e5c16c] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking Availability...
                  </>
                ) : (
                  "Check Certificate"
                )}
              </button>
            </form>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-sm border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {result && result.status !== "RELEASED" && (
              <div
                className={`flex items-start gap-3 rounded-sm border p-4 text-sm ${
                  result.status === "REVOKED" || result.status === "ABSENT"
                    ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
                    : "border-[#D6AE55]/35 bg-[#080D1B]/80 text-[#F5F3ED]"
                }`}
              >
                {result.status === "REVOKED" ? (
                  <Ban className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
                ) : result.status === "ABSENT" ||
                  result.status === "NOT_FOUND" ? (
                  <AlertCircle className="h-5 w-5 shrink-0 text-amber-300 mt-0.5" />
                ) : (
                  <Clock className="h-5 w-5 shrink-0 text-[#D6AE55] mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#D6AE55]">
                    {result.status === "NOT_FOUND"
                      ? "Record Not Found"
                      : result.status === "ATTENDANCE_NOT_MARKED"
                      ? "Awaiting Attendance Confirmation"
                      : result.status === "ABSENT"
                      ? "Certificate Not Issued"
                      : result.status === "NOT_RELEASED"
                      ? "Pending Committee Release"
                      : "Certificate Revoked"}
                  </p>
                  <p className="text-sm text-[#A6ADC0]">{result.message}</p>
                </div>
              </div>
            )}

            {result && result.status === "RELEASED" && (
              <div className="rounded-sm border border-emerald-500/40 bg-[#080D1B]/90 p-5 space-y-4">
                <div className="flex items-center gap-2 text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-mono text-xs uppercase tracking-wider">
                    Certificate Ready for Download
                  </span>
                </div>

                <div className="space-y-1.5 border-y border-[#D6AE55]/15 py-3">
                  <p className="font-serif text-2xl font-semibold text-[#F5F3ED]">
                    {result.name}
                  </p>
                  <p className="text-sm text-[#65B8FF]">{result.competition}</p>
                  <p className="font-mono text-xs text-[#D6AE55]">
                    Registration ID: {result.registrationId}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={result.downloadUrl}
                    download
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-sm bg-[#D6AE55] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#080D1B] hover:bg-[#e5c16c] transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    Download Certificate
                  </a>
                  <Link
                    href={result.verifyUrl}
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#D6AE55]/40 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#D6AE55] hover:bg-[#D6AE55]/10 transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Verify
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
