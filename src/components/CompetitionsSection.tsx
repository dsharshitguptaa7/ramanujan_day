"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Film,
  Palette,
  Presentation,
  X,
} from "lucide-react";
import {
  COMPETITIONS,
  type CompetitionItem,
  type CompetitionTitle,
} from "@/types/event";
import {
  cardRevealVariant,
  EDITORIAL_EASE,
  fadeUpVariant,
  staggerContainerVariant,
} from "@/lib/animations";
import { RegistrationCountdown } from "@/components/RegistrationCountdown";
import { useRegistrationStatus } from "@/components/RegistrationStatusProvider";

interface CompetitionsSectionProps {
  onSelectCompetition: (title: CompetitionTitle) => void;
}

function CompetitionIcon({
  name,
}: {
  name: CompetitionItem["iconName"];
}) {
  const iconProps = { className: "h-6 w-6 text-[#D6AE55]" };
  switch (name) {
    case "film":
      return <Film {...iconProps} />;
    case "palette":
      return <Palette {...iconProps} />;
    case "brain":
      return <Brain {...iconProps} />;
    case "presentation":
      return <Presentation {...iconProps} />;
  }
}

export function CompetitionsSection({
  onSelectCompetition,
}: CompetitionsSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const { isCompetitionClosed } = useRegistrationStatus();
  const [activeModal, setActiveModal] = useState<CompetitionItem | null>(null);

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveModal(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeModal]);

  const handleRegister = (title: CompetitionTitle) => {
    setActiveModal(null);
    onSelectCompetition(title);
    const registerEl = document.getElementById("register");
    if (registerEl) {
      registerEl.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  };

  return (
    <section
      id="competitions"
      className="relative py-24 sm:py-32 px-6 lg:px-10 border-t border-[#D6AE55]/15 bg-[#080D1B]"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <motion.div
          variants={fadeUpVariant}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-6"
        >
          <div className="max-w-2xl space-y-4">
            <p className="font-mono text-xs tracking-[0.25em] text-[#D6AE55] uppercase">
              02 · Intellectual &amp; Creative Arenas
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#F5F3ED]">
              FOUR WAYS TO CELEBRATE MATHEMATICS
            </h2>
          </div>
          <p className="font-serif text-xl sm:text-2xl italic text-[#65B8FF]">
            &ldquo;Think. Create. Innovate. Compete.&rdquo;
          </p>
        </motion.div>

        {/* Competition Registration Countdown Banner */}
        <div className="mt-10">
          <RegistrationCountdown variant="banner" />
        </div>

        {/* 4 Competition Cards */}
        <motion.div
          variants={staggerContainerVariant}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
        >
          {COMPETITIONS.map((comp) => {
            const compClosed = isCompetitionClosed(comp.title);
            return (
              <motion.article
              key={comp.id}
              variants={cardRevealVariant}
              whileHover={
                prefersReducedMotion
                  ? undefined
                  : { y: -6, transition: { duration: 0.25, ease: EDITORIAL_EASE } }
              }
              className="group relative flex flex-col justify-between rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-7 sm:p-8 transition-colors hover:border-[#D6AE55]/65"
            >
              {/* Subtle corner formula watermark */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-[#D6AE55]/35 bg-[#080D1B]">
                    <CompetitionIcon name={comp.iconName} />
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono text-xs tracking-[0.22em] text-[#D6AE55] uppercase">
                      COMPETITION {comp.number}
                    </span>
                    <h3 className="mt-0.5 font-serif text-xl sm:text-3xl font-semibold text-[#F5F3ED]">
                      {comp.title}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span
                    className={`rounded-sm border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                      compClosed
                        ? "border-rose-500/35 bg-rose-500/10 text-rose-300"
                        : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    }`}
                  >
                    {compClosed ? "Closed" : "Open · 21 Dec, 11:59 PM"}
                  </span>
                  <span className="hidden sm:inline-block font-serif text-4xl font-semibold text-[#D6AE55]/15 group-hover:text-[#D6AE55]/30 transition-colors select-none">
                    {comp.number}
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div className="rounded-sm border-l-2 border-[#65B8FF] bg-[#080D1B]/60 px-4 py-2.5">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#65B8FF] uppercase block">
                    Theme
                  </span>
                  <p className="font-serif text-lg italic text-[#F5F3ED]">
                    &ldquo;{comp.theme}&rdquo;
                  </p>
                </div>

                <p className="text-sm sm:text-base leading-relaxed text-[#A6ADC0]">
                  {comp.description}
                </p>

                <p className="font-mono text-[11px] text-[#D6AE55]/70 truncate">
                  {comp.accentFormula}
                </p>
              </div>

              {/* Card Actions */}
              <div className="mt-7 pt-5 border-t border-[#D6AE55]/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/competitions/rules/${comp.id}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-[#65B8FF]/40 bg-[#080D1B] px-3.5 py-2.5 font-mono text-[11px] font-medium tracking-wider text-[#65B8FF] uppercase transition-colors hover:border-[#65B8FF] hover:bg-[#65B8FF]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#65B8FF]"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    VIEW RULES &amp; GUIDELINES
                  </Link>

                  <button
                    type="button"
                    onClick={() => setActiveModal(comp)}
                    className="inline-flex min-h-[44px] items-center gap-1 px-2 font-mono text-xs tracking-[0.14em] text-[#A6ADC0] uppercase transition-colors hover:text-[#F5F3ED] focus:outline-none focus-visible:text-[#D6AE55]"
                  >
                    Quick Overview
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={compClosed}
                  onClick={() => handleRegister(comp.title)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-[#D6AE55] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#080D1B] uppercase transition-all hover:bg-[#e2be6c] disabled:cursor-not-allowed disabled:bg-[#10182B] disabled:text-[#A6ADC0] disabled:border disabled:border-[#D6AE55]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10182B]"
                >
                  {compClosed ? "Registration Closed" : "Register Now"}
                </button>
              </div>
            </motion.article>
            );
          })}
        </motion.div>
      </div>

      {/* Learn More Accessible Modal */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModal(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#080D1B]/85 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-competition-title"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl rounded-sm border border-[#D6AE55]/45 bg-[#10182B] p-7 sm:p-8 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close competition details"
                className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-sm border border-[#D6AE55]/25 text-[#A6ADC0] transition-colors hover:border-[#D6AE55] hover:text-[#F5F3ED]"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="font-mono text-xs tracking-[0.22em] text-[#D6AE55] uppercase">
                COMPETITION {activeModal.number}
              </span>
              <h3
                id="modal-competition-title"
                className="mt-1 font-serif text-3xl font-semibold text-[#F5F3ED] pr-8"
              >
                {activeModal.title}
              </h3>

              <p className="mt-2 font-serif text-lg italic text-[#65B8FF]">
                Theme: &ldquo;{activeModal.theme}&rdquo;
              </p>

              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A6ADC0]">
                {activeModal.description}
              </p>

              <div className="mt-6 space-y-2.5">
                <p className="font-mono text-xs tracking-[0.2em] text-[#D6AE55] uppercase">
                  Focus Areas
                </p>
                <ul className="space-y-2">
                  {activeModal.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#F5F3ED]"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#D6AE55] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-5 rounded-sm border border-[#D6AE55]/20 bg-[#080D1B]/70 px-4 py-2.5 text-xs text-[#A6ADC0]">
                Detailed rules, timings, and venue instructions will be shared by
                the Department of Mathematics, School of Basic Sciences, CSJMU.
              </p>

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="rounded-sm border border-[#D6AE55]/30 px-4 py-2.5 text-xs font-medium text-[#A6ADC0] hover:text-[#F5F3ED]"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={isCompetitionClosed(activeModal.title)}
                  onClick={() => handleRegister(activeModal.title)}
                  className="rounded-sm bg-[#D6AE55] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#080D1B] uppercase hover:bg-[#e2be6c] disabled:cursor-not-allowed disabled:bg-[#080D1B] disabled:text-[#A6ADC0] disabled:border disabled:border-[#D6AE55]/25"
                >
                  {isCompetitionClosed(activeModal.title)
                    ? "Registration Closed"
                    : `Register for ${activeModal.title}`}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
