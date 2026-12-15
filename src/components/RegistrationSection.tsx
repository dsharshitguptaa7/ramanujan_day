"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RotateCcw,
} from "lucide-react";
import {
  COMPETITION_OPTIONS,
  EVENT_CONFIG,
  YEAR_OPTIONS,
  type CompetitionTitle,
} from "@/types/event";
import {
  participationSchema,
  type ParticipationInput,
  type RegistrationErrorResponse,
  type RegistrationSuccessResponse,
} from "@/lib/validation";
import { EDITORIAL_EASE, fadeUpVariant } from "@/lib/animations";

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
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ParticipationInput>({
    resolver: zodResolver(participationSchema),
    defaultValues: {
      name: "",
      enrollmentNumber: "",
      course: "",
      year: undefined,
      competition: selectedCompetition || undefined,
      mobileNumber: "",
      email: "",
      website: "",
    },
  });

  // Sync external competition selection (e.g. clicking "Register Now" on a card)
  useEffect(() => {
    if (selectedCompetition) {
      setValue("competition", selectedCompetition, { shouldValidate: true });
    }
  }, [selectedCompetition, setValue]);

  const onSubmit = async (values: ParticipationInput) => {
    setServerError(null);

    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const payload = (await response.json()) as
        | RegistrationSuccessResponse
        | RegistrationErrorResponse;

      if (!response.ok || !payload.success) {
        const errPayload = payload as RegistrationErrorResponse;
        if (errPayload.fieldErrors) {
          for (const [field, messages] of Object.entries(
            errPayload.fieldErrors
          )) {
            if (messages && messages.length > 0) {
              setError(field as keyof ParticipationInput, {
                type: "server",
                message: messages[0],
              });
            }
          }
        }
        setServerError(
          errPayload.message ||
            "Unable to complete registration. Please check your details."
        );
        return;
      }

      onSubmissionSuccess(payload.data);
      reset({
        name: "",
        enrollmentNumber: "",
        course: "",
        year: undefined,
        competition: undefined,
        mobileNumber: "",
        email: "",
        website: "",
      });
      onCompetitionChange("");
    } catch {
      setServerError(
        "Network error while submitting your registration. Please check your connection and try again."
      );
    }
  };

  const handleRegisterAnother = () => {
    onSubmissionSuccess(null);
    setServerError(null);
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
            06 · Student Participation
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#F5F3ED]">
            YOUR JOURNEY INTO INFINITY STARTS HERE.
          </h2>
          <p className="mx-auto max-w-xl text-base sm:text-lg text-[#A6ADC0]">
            Register now and become part of Ramanujan Day 2026.
          </p>
        </motion.div>

        <div className="mt-12 rounded-sm border border-[#D6AE55]/30 bg-[#080D1B] p-6 sm:p-10 shadow-2xl">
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
                className="py-8 text-center space-y-6"
              >
                <motion.div
                  initial={prefersReducedMotion ? false : { scale: 0.6, opacity: 0 }}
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
                    You&apos;re officially registered!
                  </p>
                  <p className="mx-auto max-w-md text-sm text-[#A6ADC0]">
                    Your competition registration has been successfully recorded.
                    Please note your Registration ID for event reference.
                  </p>
                </div>

                <div className="mx-auto max-w-lg rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-6 text-left space-y-4">
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
                      Unique Registration ID
                    </span>
                    <p className="font-mono text-xl font-semibold text-[#D6AE55] mt-0.5">
                      {submittedData.registrationId}
                    </p>
                  </div>

                  <div className="border-t border-[#D6AE55]/15 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
                        Participant Name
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
                        Course &amp; Year
                      </span>
                      <p className="text-xs text-[#F5F3ED] mt-1">
                        {submittedData.course} · {submittedData.year}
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

                  <div className="border-t border-[#D6AE55]/15 pt-3">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase block">
                      Selected Competition
                    </span>
                    <p className="text-sm font-semibold text-[#D6AE55] mt-0.5">
                      {submittedData.competition}
                    </p>
                  </div>

                  <div className="border-t border-[#D6AE55]/15 pt-3 text-xs text-[#A6ADC0]">
                    <p className="text-[#F5F3ED] font-medium">
                      Event Date: {EVENT_CONFIG.date} ({EVENT_CONFIG.day})
                    </p>
                    <p>
                      {EVENT_CONFIG.organizer.department},{" "}
                      {EVENT_CONFIG.organizer.school},{" "}
                      {EVENT_CONFIG.organizer.shortUniversity}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleRegisterAnother}
                    className="inline-flex items-center gap-2 rounded-sm border border-[#D6AE55]/45 px-5 py-2.5 font-mono text-xs tracking-wider text-[#D6AE55] uppercase transition-colors hover:bg-[#D6AE55] hover:text-[#080D1B]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Register for Another Competition
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="registration-form"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-6"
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
                    {...register("website")}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* 1. Full Name */}
                  <div className="space-y-2">
                    <label
                      htmlFor="name"
                      className="block font-mono text-xs tracking-[0.16em] text-[#F5F3ED] uppercase"
                    >
                      Full Name <span className="text-[#D6AE55]">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      autoComplete="name"
                      placeholder="e.g., Aarav Sharma"
                      aria-invalid={Boolean(errors.name)}
                      {...register("name")}
                      className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#10182B] px-4 py-3 text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/55 focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
                    />
                    {errors.name && (
                      <p className="text-xs text-red-400" role="alert">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  {/* 2. Enrollment Number */}
                  <div className="space-y-2">
                    <label
                      htmlFor="enrollmentNumber"
                      className="block font-mono text-xs tracking-[0.16em] text-[#F5F3ED] uppercase"
                    >
                      Enrollment Number{" "}
                      <span className="text-[#D6AE55]">*</span>
                    </label>
                    <input
                      id="enrollmentNumber"
                      type="text"
                      placeholder="e.g., CSJMU24001234"
                      aria-invalid={Boolean(errors.enrollmentNumber)}
                      {...register("enrollmentNumber")}
                      className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#10182B] px-4 py-3 font-mono text-sm text-[#F5F3ED] placeholder:font-sans placeholder:text-[#A6ADC0]/55 focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
                    />
                    {errors.enrollmentNumber && (
                      <p className="text-xs text-red-400" role="alert">
                        {errors.enrollmentNumber.message}
                      </p>
                    )}
                  </div>

                  {/* 3. Course */}
                  <div className="space-y-2">
                    <label
                      htmlFor="course"
                      className="block font-mono text-xs tracking-[0.16em] text-[#F5F3ED] uppercase"
                    >
                      Course <span className="text-[#D6AE55]">*</span>
                    </label>
                    <input
                      id="course"
                      type="text"
                      placeholder="e.g., B.Sc. (Hons.) Mathematics / M.Sc."
                      aria-invalid={Boolean(errors.course)}
                      {...register("course")}
                      className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#10182B] px-4 py-3 text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/55 focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
                    />
                    {errors.course && (
                      <p className="text-xs text-red-400" role="alert">
                        {errors.course.message}
                      </p>
                    )}
                  </div>

                  {/* 4. Year */}
                  <div className="space-y-2">
                    <label
                      htmlFor="year"
                      className="block font-mono text-xs tracking-[0.16em] text-[#F5F3ED] uppercase"
                    >
                      Year <span className="text-[#D6AE55]">*</span>
                    </label>
                    <select
                      id="year"
                      defaultValue=""
                      aria-invalid={Boolean(errors.year)}
                      {...register("year")}
                      className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#10182B] px-4 py-3 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
                    >
                      <option value="" disabled className="text-[#A6ADC0]">
                        Select academic year
                      </option>
                      {YEAR_OPTIONS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                    {errors.year && (
                      <p className="text-xs text-red-400" role="alert">
                        {errors.year.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* 5. Competition */}
                <div className="space-y-2">
                  <label
                    htmlFor="competition"
                    className="block font-mono text-xs tracking-[0.16em] text-[#F5F3ED] uppercase"
                  >
                    Competition <span className="text-[#D6AE55]">*</span>
                  </label>
                  <select
                    id="competition"
                    defaultValue=""
                    aria-invalid={Boolean(errors.competition)}
                    {...register("competition", {
                      onChange: (e) =>
                        onCompetitionChange(
                          e.target.value as CompetitionTitle | ""
                        ),
                    })}
                    className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#10182B] px-4 py-3 text-sm text-[#F5F3ED] focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
                  >
                    <option value="" disabled>
                      Choose a competition
                    </option>
                    {COMPETITION_OPTIONS.map((comp) => (
                      <option key={comp} value={comp}>
                        {comp}
                      </option>
                    ))}
                  </select>
                  {errors.competition && (
                    <p className="text-xs text-red-400" role="alert">
                      {errors.competition.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* 6. Mobile Number (+91) */}
                  <div className="space-y-2">
                    <label
                      htmlFor="mobileNumber"
                      className="block font-mono text-xs tracking-[0.16em] text-[#F5F3ED] uppercase"
                    >
                      Mobile Number <span className="text-[#D6AE55]">*</span>
                    </label>
                    <div className="flex rounded-sm border border-[#D6AE55]/25 bg-[#10182B] focus-within:border-[#D6AE55] focus-within:ring-1 focus-within:ring-[#D6AE55]">
                      <span className="inline-flex items-center border-r border-[#D6AE55]/20 px-3.5 font-mono text-sm text-[#D6AE55] select-none">
                        +91
                      </span>
                      <input
                        id="mobileNumber"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        placeholder="9876543210"
                        aria-invalid={Boolean(errors.mobileNumber)}
                        {...register("mobileNumber")}
                        className="w-full bg-transparent px-3.5 py-3 font-mono text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/55 focus:outline-none"
                      />
                    </div>
                    {errors.mobileNumber && (
                      <p className="text-xs text-red-400" role="alert">
                        {errors.mobileNumber.message}
                      </p>
                    )}
                  </div>

                  {/* 7. Email Address */}
                  <div className="space-y-2">
                    <label
                      htmlFor="email"
                      className="block font-mono text-xs tracking-[0.16em] text-[#F5F3ED] uppercase"
                    >
                      Email Address <span className="text-[#D6AE55]">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="student@csjmu.ac.in"
                      aria-invalid={Boolean(errors.email)}
                      {...register("email")}
                      className="w-full rounded-sm border border-[#D6AE55]/25 bg-[#10182B] px-4 py-3 text-sm text-[#F5F3ED] placeholder:text-[#A6ADC0]/55 focus:border-[#D6AE55] focus:outline-none focus:ring-1 focus:ring-[#D6AE55]"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-400" role="alert">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[#D6AE55]/15">
                  <p className="text-xs text-[#A6ADC0]">
                    Each enrollment number may register once per competition.
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2.5 rounded-sm bg-[#D6AE55] px-8 py-3.5 text-sm font-semibold tracking-wider text-[#080D1B] uppercase transition-all hover:bg-[#e2be6c] disabled:cursor-not-allowed disabled:opacity-65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080D1B]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting Registration...
                      </>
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
