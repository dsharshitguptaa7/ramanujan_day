"use client";

import { motion, useReducedMotion } from "framer-motion";
import { GraduationCap, Trophy } from "lucide-react";
import {
  cardRevealVariant,
  EDITORIAL_EASE,
  fadeUpVariant,
  staggerContainerVariant,
} from "@/lib/animations";

export function RewardsSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="rewards"
      aria-labelledby="rewards-heading"
      className="relative py-24 sm:py-28 px-6 lg:px-10 border-t border-[#D6AE55]/15 bg-[#080D1B] overflow-hidden"
    >
      {/* Subtle radial gold aura & mathematical watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 45% at 50% 35%, rgba(214, 174, 85, 0.06) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 math-grid-fine opacity-45"
      />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Centered Header */}
        <motion.div
          variants={fadeUpVariant}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="text-center space-y-4 max-w-2xl mx-auto"
        >
          <p className="font-mono text-xs tracking-[0.26em] text-[#D6AE55] uppercase">
            REWARDS &amp; RECOGNITION
          </p>
          <h2
            id="rewards-heading"
            className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#F5F3ED]"
          >
            COMPETE. CREATE. CELEBRATE.
          </h2>
          <p className="font-serif text-2xl sm:text-3xl italic text-[#D6AE55]">
            Exciting Rewards Await!
          </p>
          <p className="text-base sm:text-lg leading-relaxed text-[#A6ADC0]">
            Showcase your talent, challenge your creativity, and celebrate the
            genius of mathematics!
          </p>
        </motion.div>

        {/* Two Distinct Reward Highlights */}
        <motion.div
          variants={staggerContainerVariant}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
        >
          {/* Highlight 1: Winners */}
          <motion.article
            variants={cardRevealVariant}
            whileHover={
              prefersReducedMotion
                ? undefined
                : { y: -5, transition: { duration: 0.25, ease: EDITORIAL_EASE } }
            }
            className="group relative rounded-sm border border-[#D6AE55]/35 bg-[#10182B]/90 p-8 sm:p-9 transition-colors hover:border-[#D6AE55]/75"
          >
            <span className="absolute -top-1.5 -left-1.5 h-3 w-3 border-t border-l border-[#D6AE55]" />
            <span className="absolute -bottom-1.5 -right-1.5 h-3 w-3 border-b border-r border-[#D6AE55]" />

            <div className="flex items-center justify-between gap-4">
              <motion.div
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { scale: 1.06, rotate: -3 }
                }
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                className="flex h-14 w-14 items-center justify-center rounded-sm border border-[#D6AE55]/45 bg-[#080D1B] text-[#D6AE55] shadow-[0_0_24px_rgba(214,174,85,0.12)]"
              >
                <Trophy className="h-7 w-7" aria-hidden="true" />
              </motion.div>
              <span className="font-mono text-[11px] tracking-[0.22em] text-[#D6AE55]/80 uppercase">
                Merit Honor
              </span>
            </div>

            <h3 className="mt-6 font-serif text-2xl sm:text-3xl font-semibold tracking-wide text-[#F5F3ED]">
              EXCITING PRIZES FOR WINNERS
            </h3>

            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A6ADC0]">
              Outstanding performers and competition winners will be honored
              with exciting prizes in recognition of their mathematical insight,
              originality, and presentation excellence.
            </p>
          </motion.article>

          {/* Highlight 2: Participants */}
          <motion.article
            variants={cardRevealVariant}
            whileHover={
              prefersReducedMotion
                ? undefined
                : { y: -5, transition: { duration: 0.25, ease: EDITORIAL_EASE } }
            }
            className="group relative rounded-sm border border-[#D6AE55]/35 bg-[#10182B]/90 p-8 sm:p-9 transition-colors hover:border-[#D6AE55]/75"
          >
            <span className="absolute -top-1.5 -right-1.5 h-3 w-3 border-t border-r border-[#D6AE55]" />
            <span className="absolute -bottom-1.5 -left-1.5 h-3 w-3 border-b border-l border-[#D6AE55]" />

            <div className="flex items-center justify-between gap-4">
              <motion.div
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { scale: 1.06, rotate: 3 }
                }
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                className="flex h-14 w-14 items-center justify-center rounded-sm border border-[#65B8FF]/45 bg-[#080D1B] text-[#65B8FF] shadow-[0_0_24px_rgba(101,184,255,0.1)]"
              >
                <GraduationCap className="h-7 w-7" aria-hidden="true" />
              </motion.div>
              <span className="font-mono text-[11px] tracking-[0.22em] text-[#65B8FF]/85 uppercase">
                Official Recognition
              </span>
            </div>

            <h3 className="mt-6 font-serif text-2xl sm:text-3xl font-semibold tracking-wide text-[#F5F3ED]">
              CERTIFICATES OF PARTICIPATION
            </h3>

            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A6ADC0]">
              All competition participants will receive official Certificates of
              Participation acknowledging their active contribution to
              National Mathematics Day 2026.
            </p>
          </motion.article>
        </motion.div>

        {/* Closing Statement & Event Label */}
        <motion.div
          variants={fadeUpVariant}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-12 border-t border-[#D6AE55]/20 pt-8 text-center space-y-3"
        >
          <p className="font-serif text-xl sm:text-2xl italic text-[#F5F3ED]">
            Every idea deserves recognition. Every talent deserves a stage!
          </p>
          <p className="font-mono text-xs tracking-[0.24em] text-[#D6AE55] uppercase">
            RAMANUJAN DAY 2026 · 22 DECEMBER
          </p>
        </motion.div>
      </div>
    </section>
  );
}
