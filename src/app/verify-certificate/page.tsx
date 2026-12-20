"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Ban,
  CheckCircle2,
  Loader2,
  Search,
  ShieldCheck,
  ShieldX,
} from "lucide-react";

interface VerificationResult {
  valid: boolean;
  status: "VALID" | "REVOKED" | "NOT_VALID" | "NOT_FOUND" | "INVALID_TOKEN";
  message?: string;
  registrationId?: string;
  name?: string;
  competition?: string;
  event: string;
  issuingOrganization: string;
  releasedAt?: string | null;
}

function VerifyCertificateContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("id") || "";
  const initialToken = searchParams.get("token") || "";

  const [registrationId, setRegistrationId] = useState(initialId);
  const [loading, setLoading] = useState(Boolean(initialId));
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerificationResult | null>(null);

  const runVerification = useCallback(async (id: string, token = "") => {
    const trimmed = id.trim();
    if (!trimmed) {
      setError("Please enter a Registration ID to verify.");
      return;
    }

    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const params = new URLSearchParams({ registrationId: trimmed });
      if (token) params.set("token", token);

      const res = await fetch(`/api/certificates/verify?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Unable to verify certificate.");
        return;
      }
      setResult(json.data as VerificationResult);
    } catch {
      setError("Network error while verifying certificate.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialId.trim()) return;
    let cancelled = false;
    const params = new URLSearchParams({ registrationId: initialId.trim() });
    if (initialToken) params.set("token", initialToken);

    fetch(`/api/certificates/verify?${params.toString()}`, {
      cache: "no-store",
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (cancelled) return;
        if (!ok || !json.success) {
          setError(json.message || "Unable to verify certificate.");
        } else {
          setResult(json.data as VerificationResult);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Network error while verifying certificate.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [initialId, initialToken]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerification(registrationId, "");
  };

  return (
    <div className="w-full max-w-xl space-y-6">
      <div className="rounded-sm border border-[#D6AE55]/35 bg-[#10182B] p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm border border-[#D6AE55]/45 bg-[#080D1B] text-[#D6AE55]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="font-mono text-[11px] tracking-[0.22em] text-[#D6AE55] uppercase">
            Public Authenticity Registry
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
            Verify Participation Certificate
          </h1>
          <p className="text-sm text-[#A6ADC0]">
            Enter a Registration ID to verify whether a Ramanujan Day 2026
            certificate is authentic and currently valid.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="verify-reg-id"
              className="block font-mono text-[11px] uppercase tracking-wider text-[#D6AE55] mb-1.5"
            >
              Registration ID
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A6ADC0]" />
              <input
                id="verify-reg-id"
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
                Verifying...
              </>
            ) : (
              "Verify Certificate"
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

        {result && result.valid && (
          <div className="rounded-sm border border-emerald-500/45 bg-[#080D1B]/90 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                  Certificate Status: VALID
                </span>
              </div>
              <span className="rounded-sm border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] uppercase text-emerald-300">
                Authentic
              </span>
            </div>

            <dl className="grid grid-cols-1 gap-3 border-t border-[#D6AE55]/15 pt-3 text-sm">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#A6ADC0]">
                  Participant Name
                </dt>
                <dd className="font-serif text-xl font-semibold text-[#F5F3ED]">
                  {result.name}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#A6ADC0]">
                  Competition
                </dt>
                <dd className="text-[#65B8FF]">{result.competition}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#A6ADC0]">
                  Registration ID
                </dt>
                <dd className="font-mono text-xs text-[#D6AE55]">
                  {result.registrationId}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#A6ADC0]">
                  Event
                </dt>
                <dd className="text-[#F5F3ED]">{result.event}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#A6ADC0]">
                  Issuing Organization
                </dt>
                <dd className="text-xs text-[#A6ADC0]">
                  {result.issuingOrganization}
                </dd>
              </div>
              {result.releasedAt && (
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[#A6ADC0]">
                    Release Date
                  </dt>
                  <dd className="font-mono text-xs text-[#A6ADC0]">
                    {new Date(result.releasedAt).toLocaleDateString("en-IN", {
                      dateStyle: "long",
                      timeZone: "Asia/Kolkata",
                    })}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {result && !result.valid && (
          <div className="rounded-sm border border-rose-500/45 bg-rose-500/10 p-5 space-y-3">
            <div className="flex items-center gap-2 text-rose-300">
              {result.status === "REVOKED" ? (
                <Ban className="h-5 w-5" />
              ) : (
                <ShieldX className="h-5 w-5" />
              )}
              <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                Certificate Status:{" "}
                {result.status === "REVOKED"
                  ? "REVOKED / INVALID"
                  : result.status === "NOT_FOUND"
                  ? "NOT FOUND"
                  : "NOT VALID"}
              </span>
            </div>
            <p className="text-sm text-rose-200/90">{result.message}</p>
            <div className="border-t border-rose-500/20 pt-2.5 text-xs text-[#A6ADC0] space-y-0.5">
              <p>{result.event}</p>
              <p>{result.issuingOrganization}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyCertificatePage() {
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
              href="/certificate"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D6AE55] hover:underline"
            >
              <Award className="h-3.5 w-3.5" />
              Download Certificate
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
        <Suspense
          fallback={
            <div className="flex items-center gap-2 text-sm text-[#A6ADC0]">
              <Loader2 className="h-4 w-4 animate-spin text-[#D6AE55]" />
              Loading verification portal...
            </div>
          }
        >
          <VerifyCertificateContent />
        </Suspense>
      </main>
    </div>
  );
}
