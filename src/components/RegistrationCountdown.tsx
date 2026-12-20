"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarClock, Infinity as InfinityIcon, Sparkles } from "lucide-react";
import {
  REGISTRATION_CLOSED_CONTENT,
  REGISTRATION_DEADLINE_DISPLAY,
} from "@/lib/registration-deadline";
import { EDITORIAL_EASE } from "@/lib/animations";
import { useRegistrationStatus } from "@/components/RegistrationStatusProvider";

function padTwo(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

interface DigitCardProps {
  value: number;
  label: string;
  compact?: boolean;
}

function DigitCard({ value, label, compact = false }: DigitCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const formatted = padTwo(value);

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-sm border border-[#D6AE55]/35 bg-[#080D1B]/95 shadow-inner ${
        compact
          ? "px-2.5 py-2 sm:px-3.5 sm:py-2.5 min-w-[56px] sm:min-w-[68px]"
          : "px-3 py-3 sm:px-5 sm:py-4 min-w-[64px] sm:min-w-[88px]"
      }`}
    >
      <span className="absolute top-0 left-0 h-1.5 w-1.5 border-t border-l border-[#D6AE55]/70" />
      <span className="absolute top-0 right-0 h-1.5 w-1.5 border-t border-r border-[#D6AE55]/70" />
      <span className="absolute bottom-0 left-0 h-1.5 w-1.5 border-b border-l border-[#D6AE55]/70" />
      <span className="absolute bottom-0 right-0 h-1.5 w-1.5 border-b border-r border-[#D6AE55]/70" />

      <div className="relative overflow-hidden flex items-center justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            initial={
              prefersReducedMotion ? false : { y: -8, opacity: 0 }
            }
            animate={{ y: 0, opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { y: 8, opacity: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className={`font-mono font-semibold tabular-nums tracking-tight text-[#D6AE55] ${
              compact
                ? "text-xl sm:text-2xl leading-none"
                : "text-2xl sm:text-4xl leading-none"
            }`}
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </div>

      <span
        className={`mt-1.5 font-mono uppercase tracking-[0.18em] text-[#A6ADC0] ${
          compact ? "text-[9px] sm:text-[10px]" : "text-[10px] sm:text-[11px]"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

function ColonSeparator({ compact = false }: { compact?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`font-mono font-semibold text-[#D6AE55]/65 select-none self-center pb-4 ${
        compact ? "text-lg sm:text-xl px-0.5" : "text-xl sm:text-3xl px-1"
      }`}
    >
      :
    </span>
  );
}

export function RegistrationClosedCard({
  compact = false,
}: {
  compact?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (compact) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-sm border border-[#D6AE55]/45 bg-[#10182B]/85 px-4 py-4 sm:px-5 sm:py-4 shadow-lg"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#D6AE55]/45 bg-[#080D1B] text-[#D6AE55]">
            <InfinityIcon className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <p className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#D6AE55] uppercase">
              {REGISTRATION_CLOSED_CONTENT.heading}
            </p>
            <p className="text-xs sm:text-sm text-[#F5F3ED]/90 leading-relaxed">
              Thank you for your wonderful interest in Ramanujan Day 2026!
              Participation closed on{" "}
              <span className="text-[#65B8FF] font-medium">
                {REGISTRATION_DEADLINE_DISPLAY}
              </span>
              .
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
      className="relative py-8 sm:py-10 px-4 sm:px-8 text-center space-y-6"
    >
      {/* Subtle mathematical celebratory icon */}
      <div className="mx-auto flex items-center justify-center gap-3">
        <span className="h-px w-10 bg-[#D6AE55]/40" aria-hidden="true" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-[#D6AE55]/50 bg-[#10182B] text-[#D6AE55] shadow-lg">
          <InfinityIcon className="h-7 w-7" />
          <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-[#65B8FF]" />
        </div>
        <span className="h-px w-10 bg-[#D6AE55]/40" aria-hidden="true" />
      </div>

      <div className="space-y-2">
        <p className="font-mono text-xs tracking-[0.24em] text-[#65B8FF] uppercase">
          Ramanujan Day 2026 · {REGISTRATION_DEADLINE_DISPLAY}
        </p>
        <h3 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#D6AE55]">
          {REGISTRATION_CLOSED_CONTENT.heading}
        </h3>
      </div>

      <div className="mx-auto max-w-2xl space-y-4 text-sm sm:text-base leading-relaxed text-[#F5F3ED]/90">
        {REGISTRATION_CLOSED_CONTENT.paragraphs.map((paragraph, idx) => (
          <p
            key={idx}
            className={
              idx === 0
                ? "font-serif text-xl sm:text-2xl italic text-[#F5F3ED]"
                : "text-[#A6ADC0]"
            }
          >
            {paragraph}
          </p>
        ))}
      </div>

      <div className="pt-2">
        <p className="font-mono text-[11px] tracking-[0.18em] text-[#D6AE55]/80 uppercase">
          ∑ · ∞ · Celebrating the Spirit of Mathematics Together
        </p>
      </div>
    </motion.div>
  );
}

interface RegistrationCountdownProps {
  variant?: "hero" | "banner" | "full";
}

export function RegistrationCountdown({
  variant = "full",
}: RegistrationCountdownProps) {
  const { isClosed, remaining } = useRegistrationStatus();
  const compact = variant !== "full";

  if (isClosed) {
    return <RegistrationClosedCard compact={compact} />;
  }

  return (
    <div
      role="region"
      aria-label="Participation registration closing countdown"
      className={`rounded-sm border border-[#D6AE55]/35 bg-[#10182B]/80 backdrop-blur-sm shadow-xl ${
        variant === "hero"
          ? "p-4 sm:p-5 max-w-xl"
          : variant === "banner"
          ? "p-4 sm:p-6"
          : "p-5 sm:p-7"
      }`}
    >
      <div
        className={`flex flex-col ${
          variant === "banner"
            ? "lg:flex-row lg:items-center lg:justify-between gap-5"
            : "gap-4"
        }`}
      >
        <div
          className={`space-y-1 ${
            variant === "full" ? "text-center" : "text-left"
          }`}
        >
          <div
            className={`inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.22em] text-[#D6AE55] uppercase ${
              variant === "full" ? "justify-center" : ""
            }`}
          >
            <CalendarClock className="h-3.5 w-3.5 text-[#D6AE55] shrink-0" />
            <span>PARTICIPATION REGISTRATION CLOSES IN</span>
          </div>
          <p className="font-mono text-xs text-[#65B8FF]">
            Deadline: {REGISTRATION_DEADLINE_DISPLAY}
          </p>
        </div>

        <div
          className={`flex items-center flex-wrap ${
            variant === "full" ? "justify-center" : "justify-start"
          }`}
        >
          <DigitCard value={remaining.days} label="Days" compact={compact} />
          <ColonSeparator compact={compact} />
          <DigitCard value={remaining.hours} label="Hours" compact={compact} />
          <ColonSeparator compact={compact} />
          <DigitCard
            value={remaining.minutes}
            label="Minutes"
            compact={compact}
          />
          <ColonSeparator compact={compact} />
          <DigitCard
            value={remaining.seconds}
            label="Seconds"
            compact={compact}
          />
        </div>
      </div>
    </div>
  );
}
