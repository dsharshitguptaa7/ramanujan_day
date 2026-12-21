"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Info,
  Loader2,
  RotateCcw,
  User,
  Users,
} from "lucide-react";
import { getRuleSlugByTitle } from "@/lib/competition-rules";
import {
  COMPETITION_OPTIONS,
  EVENT_CONFIG,
  YEAR_OPTIONS,
  type CompetitionTitle,
} from "@/types/event";
import {
  participationSchema,
  type ParticipationTypeValue,
  type RegistrationErrorResponse,
  type RegistrationSuccessResponse,
} from "@/lib/validation";
import { EDITORIAL_EASE, fadeUpVariant } from "@/lib/animations";
import { REGISTRATION_DEADLINE_SHORT } from "@/lib/registration-deadline";
import {
  RegistrationClosedCard,
  RegistrationCountdown,
} from "@/components/RegistrationCountdown";
import { useRegistrationStatus } from "@/components/RegistrationStatusProvider";

interface StudentDraft {
  name: string;
  enrollmentNumber: string;
  course: string;
  year: string;
  mobileNumber: string;
  email: string;
}

const EMPTY_STUDENT: StudentDraft = {
  name: "",
  enrollmentNumber: "",
  course: "",
  year: "",
  mobileNumber: "",
  email: "",
};

interface StudentFieldsBlockProps {
  idPrefix: string;
  heading: string;
  value: StudentDraft;
  onChange: (field: keyof StudentDraft, val: string) => void;
  errors: Record<string, string>;
  errorPrefix: string;
}

function StudentFieldsBlock({
  idPrefix,
  heading,
  value,
  onChange,
  errors,
  errorPrefix,
}: StudentFieldsBlockProps) {
  const err = (field: keyof StudentDraft) => errors[`${errorPrefix}.${field}`];

  return (
    <div className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B]/45 p-5 sm:p-6 space-y-5">
      <div className="border-b border-[#D6AE55]/15 pb-3">
        <h3 className="font-mono text-xs tracking-[0.2em] text-[#D6AE55] uppercase">
          {heading}
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-name`}
            className="block font-mono text-xs tracking-[0.14em] text-[#F5F3ED] uppercase"
          >
            Full Name <span className="text-[#D6AE55]">*</span>
          </label>
          <input
            id={`${idPrefix}-name`}
            type="text"
            placeholder="e.g., Aarav Sharma"
            value={value.name}
            onChange={(e) => onChange("name", e.target.value)}
            aria-invalid={Boolean(err("name"))}
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-4 py-3 text-base sm:text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/55 focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
          />
          {err("name") && (
            <p className="text-xs text-red-400" role="alert">
              {err("name")}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-enrollment`}
            className="block font-mono text-xs tracking-[0.14em] text-[#F5F3ED] uppercase"
          >
            Enrollment Number <span className="text-[#D6AE55]">*</span>
          </label>
          <input
            id={`${idPrefix}-enrollment`}
            type="text"
            placeholder="e.g., CSJMU24001234"
            value={value.enrollmentNumber}
            onChange={(e) => onChange("enrollmentNumber", e.target.value)}
            aria-invalid={Boolean(err("enrollmentNumber"))}
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-4 py-3 font-mono text-base sm:text-sm text-[#F5F3ED] placeholder:font-sans placeholder:text-[#A6ADC0]/55 focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
          />
          {err("enrollmentNumber") && (
            <p className="text-xs text-red-400" role="alert">
              {err("enrollmentNumber")}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-course`}
            className="block font-mono text-xs tracking-[0.14em] text-[#F5F3ED] uppercase"
          >
            Course <span className="text-[#D6AE55]">*</span>
          </label>
          <input
            id={`${idPrefix}-course`}
            type="text"
            placeholder="e.g., B.Sc. (Hons.) Mathematics / M.Sc."
            value={value.course}
            onChange={(e) => onChange("course", e.target.value)}
            aria-invalid={Boolean(err("course"))}
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-4 py-3 text-base sm:text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/55 focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
          />
          {err("course") && (
            <p className="text-xs text-red-400" role="alert">
              {err("course")}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-year`}
            className="block font-mono text-xs tracking-[0.14em] text-[#F5F3ED] uppercase"
          >
            Academic Year <span className="text-[#D6AE55]">*</span>
          </label>
          <select
            id={`${idPrefix}-year`}
            value={value.year}
            onChange={(e) => onChange("year", e.target.value)}
            aria-invalid={Boolean(err("year"))}
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-4 py-3 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
          >
            <option value="" disabled>
              Select academic year
            </option>
            {YEAR_OPTIONS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
          {err("year") && (
            <p className="text-xs text-red-400" role="alert">
              {err("year")}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-mobile`}
            className="block font-mono text-xs tracking-[0.14em] text-[#F5F3ED] uppercase"
          >
            Mobile Number <span className="text-[#D6AE55]">*</span>
          </label>
          <div className="flex rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] focus-within:border-[#D6AE55] focus-within:ring-1 focus-within:ring-[#D6AE55]">
            <span className="inline-flex items-center border-r border-[#D6AE55]/20 px-3.5 font-mono text-sm text-[#D6AE55] select-none">
              +91
            </span>
            <input
              id={`${idPrefix}-mobile`}
              type="tel"
              inputMode="numeric"
              placeholder="9876543210"
              value={value.mobileNumber}
              onChange={(e) => onChange("mobileNumber", e.target.value)}
              aria-invalid={Boolean(err("mobileNumber"))}
              className="w-full bg-transparent px-3.5 py-3 font-mono text-base sm:text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/55 focus:outline-none"
            />
          </div>
          {err("mobileNumber") && (
            <p className="text-xs text-red-400" role="alert">
              {err("mobileNumber")}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-email`}
            className="block font-mono text-xs tracking-[0.14em] text-[#F5F3ED] uppercase"
          >
            Email Address <span className="text-[#D6AE55]">*</span>
          </label>
          <input
            id={`${idPrefix}-email`}
            type="email"
            placeholder="student@csjmu.ac.in"
            value={value.email}
            onChange={(e) => onChange("email", e.target.value)}
            aria-invalid={Boolean(err("email"))}
            className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-4 py-3 text-base sm:text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/55 focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
          />
          {err("email") && (
            <p className="text-xs text-red-400" role="alert">
              {err("email")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

interface RegistrationSectionProps {
  selectedCompetition: CompetitionTitle | "";
  onCompetitionChange: (value: CompetitionTitle | "") => void;
  submittedData: RegistrationSuccessResponse["data"] | null;
  onSubmissionSuccess: (data: RegistrationSuccessResponse["data"] | null) => void;
}

export function RegistrationSection({
  selectedCompetition,
  onCompetitionChange,
  submittedData,
  onSubmissionSuccess,
}: RegistrationSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const { isClosed, isCompetitionClosed, markClosed } = useRegistrationStatus();

  const competition = selectedCompetition;
  const [participationType, setParticipationType] = useState<
    ParticipationTypeValue | ""
  >("");
  const [teamName, setTeamName] = useState("");
  const [member1, setMember1] = useState<StudentDraft>({ ...EMPTY_STUDENT });
  const [member2, setMember2] = useState<StudentDraft>({ ...EMPTY_STUDENT });
  const [website, setWebsite] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleParticipationTypeChange = (nextType: ParticipationTypeValue) => {
    setParticipationType(nextType);
    setFieldErrors({});
    setServerError(null);
    if (nextType === "INDIVIDUAL") {
      setTeamName("");
      setMember2({ ...EMPTY_STUDENT });
    }
  };

  const updateMember1 = (field: keyof StudentDraft, val: string) => {
    setMember1((prev) => ({ ...prev, [field]: val }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[`member1.${field}`];
      return next;
    });
  };

  const updateMember2 = (field: keyof StudentDraft, val: string) => {
    setMember2((prev) => ({ ...prev, [field]: val }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[`member2.${field}`];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isClosed) {
      return;
    }
    setServerError(null);
    setFieldErrors({});

    if (!competition) {
      setFieldErrors({ competition: "Please select a competition." });
      return;
    }

    if (!participationType) {
      setFieldErrors({
        participationType: "Please select Individual or Team participation.",
      });
      return;
    }

    const rawPayload =
      participationType === "INDIVIDUAL"
        ? {
            competition,
            participationType: "INDIVIDUAL" as const,
            member1,
            website,
          }
        : {
            competition,
            participationType: "TEAM" as const,
            teamName,
            member1,
            member2,
            website,
          };

    const parsed = participationSchema.safeParse(rawPayload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rawPayload),
      });

      const payload = (await response.json()) as
        | RegistrationSuccessResponse
        | RegistrationErrorResponse;

      if (!response.ok || !payload.success) {
        const errPayload = payload as RegistrationErrorResponse & {
          closed?: boolean;
          code?: string;
        };
        if (response.status === 410 || errPayload.closed) {
          if (errPayload.code === "COMPETITION_REGISTRATION_CLOSED") {
            setServerError(
              errPayload.message ||
                "Registration for this competition has now closed."
            );
            return;
          }
          markClosed();
          return;
        }
        if (errPayload.fieldErrors) {
          const nextErrors: Record<string, string> = {};
          for (const [key, messages] of Object.entries(
            errPayload.fieldErrors
          )) {
            if (messages && messages.length > 0) {
              nextErrors[key] = messages[0];
            }
          }
          setFieldErrors(nextErrors);
        }
        setServerError(
          errPayload.message ||
            "Unable to complete registration. Please check your details."
        );
        return;
      }

      onSubmissionSuccess(payload.data);
      setParticipationType("");
      setTeamName("");
      setMember1({ ...EMPTY_STUDENT });
      setMember2({ ...EMPTY_STUDENT });
      setWebsite("");
      onCompetitionChange("");
    } catch {
      setServerError(
        "Network error while submitting your registration. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterAnother = () => {
    onSubmissionSuccess(null);
    setServerError(null);
    setFieldErrors({});
  };

  return (
    <section
      id="register"
      className="relative py-24 sm:py-32 px-6 lg:px-10 border-t border-[#D6AE55]/15 bg-[#10182B]/40"
    >
      <div className="mx-auto max-w-4xl">
        <motion.div
          variants={fadeUpVariant}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="text-center space-y-4"
        >
          <p className="font-mono text-xs tracking-[0.25em] text-[#D6AE55] uppercase">
            06 · Competition Registration
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#F5F3ED]">
            YOUR JOURNEY INTO INFINITY STARTS HERE.
          </h2>
          <p className="mx-auto max-w-xl text-base sm:text-lg text-[#A6ADC0]">
            {isClosed
              ? "Participation registration for Ramanujan Day 2026 has now concluded."
              : "Register now and become part of Ramanujan Day 2026."}
          </p>
        </motion.div>

        {!isClosed && !submittedData && (
          <div className="mt-8">
            <RegistrationCountdown variant="full" />
          </div>
        )}

        <div className="mt-8 rounded-sm border border-[#D6AE55]/30 bg-[#080D1B] p-6 sm:p-10 shadow-2xl">
          <AnimatePresence mode="wait">
            {submittedData ? (
              <motion.div
                key="success-screen"
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, scale: 0.96, y: 12 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                className="py-6 text-center space-y-6"
              >
                <motion.div
                  initial={
                    prefersReducedMotion ? false : { scale: 0.6, opacity: 0 }
                  }
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 240,
                    damping: 18,
                    delay: 0.1,
                  }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#D6AE55]/50 bg-[#D6AE55]/15 text-[#D6AE55]"
                >
                  <CheckCircle2 className="h-8 w-8" />
                </motion.div>

                <div className="space-y-2">
                  <p className="font-mono text-xs tracking-[0.28em] text-[#65B8FF] uppercase">
                    {EVENT_CONFIG.name}
                  </p>
                  <h3 className="font-serif text-3xl sm:text-5xl font-semibold text-[#D6AE55]">
                    REGISTRATION CONFIRMED
                  </h3>
                  <p className="mx-auto max-w-md text-base font-medium text-[#F5F3ED]">
                    {submittedData.participationType === "TEAM"
                      ? "Both team members have been successfully registered."
                      : "You're officially registered!"}
                  </p>
                </div>

                {submittedData.participationType === "INDIVIDUAL" ? (
                  <div className="mx-auto max-w-lg rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-6 text-left space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
                          Registration ID
                        </span>
                        <p className="font-mono text-xl font-semibold text-[#D6AE55] mt-0.5">
                          {submittedData.registrationId}
                        </p>
                      </div>
                      <span className="rounded-sm border border-[#65B8FF]/35 bg-[#080D1B] px-2.5 py-1 font-mono text-[11px] text-[#65B8FF] uppercase">
                        Individual
                      </span>
                    </div>

                    <div className="border-t border-[#D6AE55]/15 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
                          Student Name
                        </span>
                        <p className="font-serif text-xl font-medium text-[#F5F3ED]">
                          {submittedData.name}
                        </p>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
                          Enrollment Number
                        </span>
                        <p className="font-mono text-xs text-[#F5F3ED] mt-1">
                          {submittedData.enrollmentNumber}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-[#D6AE55]/15 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
                          Competition
                        </span>
                        <p className="text-sm font-semibold text-[#D6AE55] mt-0.5">
                          {submittedData.competition}
                        </p>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
                          Registration Date
                        </span>
                        <p className="font-mono text-xs text-[#65B8FF] mt-1">
                          {new Date(submittedData.registeredAt).toLocaleString(
                            "en-IN",
                            {
                              dateStyle: "medium",
                              timeStyle: "short",
                            }
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mx-auto max-w-2xl rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-6 text-left space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D6AE55]/15 pb-4">
                      <div>
                        <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
                          Team Name
                        </span>
                        <p className="font-serif text-2xl font-semibold text-[#D6AE55]">
                          {submittedData.teamName}
                        </p>
                        <p className="text-sm text-[#F5F3ED] mt-1">
                          {submittedData.competition}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="rounded-sm border border-[#D6AE55]/45 bg-[#080D1B] px-2.5 py-1 font-mono text-[11px] text-[#D6AE55] uppercase">
                          Team (2 Students)
                        </span>
                        <p className="font-mono text-xs text-[#65B8FF] mt-2">
                          {new Date(submittedData.registeredAt).toLocaleString(
                            "en-IN",
                            {
                              dateStyle: "medium",
                              timeStyle: "short",
                            }
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {submittedData.members.map((m, idx) => (
                        <div
                          key={m.registrationId}
                          className="rounded-sm border border-[#D6AE55]/20 bg-[#080D1B] p-4 space-y-1.5"
                        >
                          <span className="font-mono text-[10px] tracking-[0.18em] text-[#65B8FF] uppercase">
                            Member {idx + 1}
                          </span>
                          <p className="font-serif text-xl font-medium text-[#F5F3ED]">
                            {m.name}
                          </p>
                          <p className="font-mono text-sm font-semibold text-[#D6AE55]">
                            {m.registrationId}
                          </p>
                          <p className="font-mono text-xs text-[#A6ADC0]">
                            {m.enrollmentNumber}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleRegisterAnother}
                    disabled={isClosed}
                    className="inline-flex items-center gap-2 rounded-sm border border-[#D6AE55]/45 px-5 py-2.5 font-mono text-xs tracking-wider text-[#D6AE55] uppercase transition-colors hover:bg-[#D6AE55] hover:text-[#080D1B] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Register for Another Competition
                  </button>
                </div>
              </motion.div>
            ) : isClosed ? (
              <motion.div
                key="registration-closed"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              >
                <RegistrationClosedCard />
              </motion.div>
            ) : (
              <motion.form
                key="registration-form"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                onSubmit={handleSubmit}
                noValidate
                className="space-y-8"
              >
                {/* Server Error Banner */}
                {serverError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-sm border border-red-500/40 bg-red-950/35 px-4 py-3 text-sm text-red-200"
                  >
                    <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                    <p>{serverError}</p>
                  </div>
                )}

                {/* Honeypot field for spam protection (hidden from users) */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                {/* STEP 1: SELECT COMPETITION */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11px] tracking-[0.2em] text-[#D6AE55] uppercase">
                      Step 1 · Select Competition
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="reg-competition"
                      className="block font-mono text-xs tracking-[0.14em] text-[#F5F3ED] uppercase"
                    >
                      Competition <span className="text-[#D6AE55]">*</span>
                    </label>
                    <select
                      id="reg-competition"
                      value={competition}
                      onChange={(e) => {
                        const val = e.target.value as CompetitionTitle | "";
                        onCompetitionChange(val);
                        setFieldErrors((prev) => {
                          const next = { ...prev };
                          delete next.competition;
                          return next;
                        });
                      }}
                      aria-invalid={Boolean(fieldErrors.competition)}
                      className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#10182B] px-4 py-3.5 text-base sm:text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
                    >
                      <option value="" disabled>
                        Choose a competition
                      </option>
                      {COMPETITION_OPTIONS.map((comp) => {
                        const compClosed = isCompetitionClosed(comp);
                        return (
                          <option key={comp} value={comp} disabled={compClosed}>
                            {compClosed ? `${comp} (Closed)` : comp}
                          </option>
                        );
                      })}
                    </select>
                    <p className="text-[11px] text-[#A6ADC0]">
                      Open until {REGISTRATION_DEADLINE_SHORT}: Poster Making Competition. PPT Presentation, AI Film Making &amp; Mathematics Quiz are closed.
                    </p>
                    {fieldErrors.competition && (
                      <p className="text-xs text-red-400" role="alert">
                        {fieldErrors.competition}
                      </p>
                    )}
                  </div>

                  {competition && getRuleSlugByTitle(competition) && (
                    <div className="rounded-sm border border-[#65B8FF]/35 bg-[#10182B]/70 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                      <div className="flex items-start gap-2.5 text-xs text-[#A6ADC0]">
                        <BookOpen className="h-4 w-4 text-[#65B8FF] shrink-0 mt-0.5" />
                        <span>
                          Before registering, please read the official rules and
                          guidelines for your selected competition.
                        </span>
                      </div>
                      <Link
                        href={`/competitions/rules/${getRuleSlugByTitle(competition)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 shrink-0 font-mono text-xs font-medium text-[#D6AE55] uppercase hover:underline"
                      >
                        Read Official Rules
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </div>

                {/* STEP 2: SELECT PARTICIPATION TYPE (Shown ONCE, immediately after Competition) */}
                <fieldset className="space-y-3 border-t border-[#D6AE55]/15 pt-6">
                  <legend className="font-mono text-[11px] tracking-[0.2em] text-[#D6AE55] uppercase">
                    Step 2 · Select Participation Type{" "}
                    <span className="text-[#D6AE55]">*</span>
                  </legend>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <label
                      className={`relative flex cursor-pointer items-start gap-3.5 rounded-sm border p-4 transition-colors focus-within:ring-2 focus-within:ring-[#D6AE55] ${
                        participationType === "INDIVIDUAL"
                          ? "border-[#D6AE55] bg-[#10182B]"
                          : "border-[#D6AE55]/25 bg-[#10182B]/45 hover:border-[#D6AE55]/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="participationType"
                        value="INDIVIDUAL"
                        checked={participationType === "INDIVIDUAL"}
                        onChange={() =>
                          handleParticipationTypeChange("INDIVIDUAL")
                        }
                        className="sr-only"
                      />
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border ${
                          participationType === "INDIVIDUAL"
                            ? "border-[#D6AE55] bg-[#D6AE55]/15 text-[#D6AE55]"
                            : "border-[#D6AE55]/25 bg-[#080D1B] text-[#A6ADC0]"
                        }`}
                      >
                        <User className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-serif text-lg font-semibold text-[#F5F3ED]">
                          Individual
                        </p>
                        <p className="text-xs text-[#A6ADC0]">
                          One student participating alone.
                        </p>
                      </div>
                    </label>

                    <label
                      className={`relative flex cursor-pointer items-start gap-3.5 rounded-sm border p-4 transition-colors focus-within:ring-2 focus-within:ring-[#D6AE55] ${
                        participationType === "TEAM"
                          ? "border-[#D6AE55] bg-[#10182B]"
                          : "border-[#D6AE55]/25 bg-[#10182B]/45 hover:border-[#D6AE55]/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="participationType"
                        value="TEAM"
                        checked={participationType === "TEAM"}
                        onChange={() => handleParticipationTypeChange("TEAM")}
                        className="sr-only"
                      />
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border ${
                          participationType === "TEAM"
                            ? "border-[#D6AE55] bg-[#D6AE55]/15 text-[#D6AE55]"
                            : "border-[#D6AE55]/25 bg-[#080D1B] text-[#A6ADC0]"
                        }`}
                      >
                        <Users className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-serif text-lg font-semibold text-[#F5F3ED]">
                          Team
                        </p>
                        <p className="text-xs text-[#A6ADC0]">
                          Two students participating together (maximum 2).
                        </p>
                      </div>
                    </label>
                  </div>

                  {fieldErrors.participationType && (
                    <p className="text-xs text-red-400" role="alert">
                      {fieldErrors.participationType}
                    </p>
                  )}
                </fieldset>

                {/* STEP 3: DYNAMIC STUDENT DETAILS (Only shown after Participation Type is selected) */}
                {participationType === "INDIVIDUAL" && (
                  <div className="space-y-4 border-t border-[#D6AE55]/15 pt-6">
                    <p className="font-mono text-[11px] tracking-[0.2em] text-[#D6AE55] uppercase">
                      Step 3 · Student Details
                    </p>
                    <StudentFieldsBlock
                      idPrefix="ind"
                      heading="Participant Information"
                      value={member1}
                      onChange={updateMember1}
                      errors={fieldErrors}
                      errorPrefix="member1"
                    />
                  </div>
                )}

                {participationType === "TEAM" && (
                  <div className="space-y-6 border-t border-[#D6AE55]/15 pt-6">
                    <p className="font-mono text-[11px] tracking-[0.2em] text-[#D6AE55] uppercase">
                      Step 3 · Team &amp; Members Details
                    </p>

                    <div className="flex items-start gap-3 rounded-sm border border-[#65B8FF]/35 bg-[#10182B]/70 px-4 py-3 text-xs leading-relaxed text-[#65B8FF]">
                      <Info className="h-4 w-4 shrink-0 mt-0.5" />
                      <p>
                        Team participation requires exactly 2 CSJMU students.
                        Please enter the details of both team members carefully.
                      </p>
                    </div>

                    {/* TEAM INFORMATION */}
                    <div className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B]/45 p-5 sm:p-6 space-y-3">
                      <h3 className="font-mono text-xs tracking-[0.2em] text-[#D6AE55] uppercase">
                        Team Information
                      </h3>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="team-name-input"
                          className="block font-mono text-xs tracking-[0.14em] text-[#F5F3ED] uppercase"
                        >
                          Team Name <span className="text-[#D6AE55]">*</span>
                        </label>
                        <input
                          id="team-name-input"
                          type="text"
                          placeholder="e.g., Euler Infinity"
                          value={teamName}
                          onChange={(e) => {
                            setTeamName(e.target.value);
                            setFieldErrors((prev) => {
                              const next = { ...prev };
                              delete next.teamName;
                              return next;
                            });
                          }}
                          aria-invalid={Boolean(fieldErrors.teamName)}
                          className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#080D1B] px-4 py-3 text-base sm:text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/55 focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
                        />
                        {fieldErrors.teamName && (
                          <p className="text-xs text-red-400" role="alert">
                            {fieldErrors.teamName}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* TEAM MEMBER 1 */}
                    <StudentFieldsBlock
                      idPrefix="m1"
                      heading="Team Member 1 – Primary Member"
                      value={member1}
                      onChange={updateMember1}
                      errors={fieldErrors}
                      errorPrefix="member1"
                    />

                    {/* TEAM MEMBER 2 */}
                    <StudentFieldsBlock
                      idPrefix="m2"
                      heading="Team Member 2 – Second Member"
                      value={member2}
                      onChange={updateMember2}
                      errors={fieldErrors}
                      errorPrefix="member2"
                    />
                  </div>
                )}

                {/* Submit Button */}
                <div className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[#D6AE55]/15">
                  <p className="text-xs text-[#A6ADC0]">
                    Each enrollment number may register once per competition.
                  </p>
                  <button
                    type="submit"
                    disabled={
                      isSubmitting ||
                      isClosed ||
                      Boolean(competition && isCompetitionClosed(competition))
                    }
                    className="inline-flex items-center justify-center gap-2.5 rounded-sm bg-[#D6AE55] px-8 py-3.5 text-sm font-semibold tracking-wider text-[#080D1B] uppercase transition-all hover:bg-[#e2be6c] disabled:cursor-not-allowed disabled:opacity-65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080D1B]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting Registration...
                      </>
                    ) : participationType === "TEAM" ? (
                      "Register Team (2 Students)"
                    ) : (
                      "Complete Registration"
                    )}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
