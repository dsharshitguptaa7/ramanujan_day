"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, Building2, Calendar } from "lucide-react";
import { EDITORIAL_EASE } from "@/lib/animations";
import { RegistrationCountdown } from "@/components/RegistrationCountdown";
import { useRegistrationStatus } from "@/components/RegistrationStatusProvider";

const HERO_EQUATIONS = [
  {
    id: "eq-pi",
    formula: "1/π = (2√2/9801) ∑ (4k)!(1103+26390k) / ((k!)⁴ 396⁴ᵏ)",
    label: "Ramanujan–Sato π Series",
    position: "top-6 -left-3 lg:-left-10",
    delay: 0.55,
    floatDuration: 7,
  },
  {
    id: "eq-1729",
    formula: "1729 = 1³ + 12³ = 9³ + 10³",
    label: "Hardy–Ramanujan Number",
    position: "bottom-24 -left-2 lg:-left-12",
    delay: 0.7,
    floatDuration: 8.5,
  },
  {
    id: "eq-partition",
    formula: "p(5k + 4) ≡ 0 (mod 5)",
    label: "Partition Congruence",
    position: "bottom-6 right-0 lg:-right-6",
    delay: 0.85,
    floatDuration: 7.5,
  },
];

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const { isClosed } = useRegistrationStatus();
  const { scrollY } = useScroll();
  const portraitY = useTransform(scrollY, [0, 600], [0, 40]);

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col justify-center pt-24 sm:pt-28 pb-14 px-4 sm:px-6 lg:px-10 overflow-x-hidden"
    >
      {/* Subtle background mathematical watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <span className="hidden lg:block absolute top-28 right-[42%] font-mono text-xs tracking-widest text-[#D6AE55]/[0.07]">
          R(q) = q^(1/5) / (1 + q / (1 + q² / ⋯))
        </span>
        <span className="hidden lg:block absolute bottom-28 left-[38%] font-mono text-xs tracking-widest text-[#D6AE55]/[0.07]">
          p(n) ~ (1 / 4n√3) · exp(π√(2n/3))
        </span>
      </div>

      <div className="mx-auto w-full max-w-7xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Institutional Identity + Event Title + CTAs */}
          <div className="lg:col-span-7 space-y-6">
            {/* Institutional Identity Block */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
              className="space-y-2 border-l-2 border-[#D6AE55] pl-4"
            >
              <p className="font-mono text-xs sm:text-[13px] font-medium tracking-[0.26em] text-[#D6AE55] uppercase">
                DEPARTMENT OF MATHEMATICS
              </p>
              <div className="space-y-0.5 text-xs sm:text-sm font-medium tracking-[0.14em] text-[#F5F3ED]/90 uppercase">
                <p>SCHOOL OF BASIC SCIENCES</p>
                <p className="text-[#A6ADC0]">
                  CHHATRAPATI SHAHU JI MAHARAJ UNIVERSITY, KANPUR
                </p>
              </div>
            </motion.div>

            {/* Thin Gold Divider */}
            <motion.div
              initial={prefersReducedMotion ? false : { scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EDITORIAL_EASE }}
              className="h-px w-full max-w-lg origin-left bg-[#D6AE55]/30"
            />

            {/* Celebration Announcement */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: EDITORIAL_EASE }}
              className="font-mono text-xs tracking-[0.22em] text-[#65B8FF] uppercase"
            >
              PROUDLY CELEBRATING NATIONAL MATHEMATICS DAY 2026
            </motion.p>

            {/* Main Heading */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.2, ease: EDITORIAL_EASE }}
            >
              <h1 className="font-serif text-[2.45rem] sm:text-6xl md:text-7xl xl:text-[5.25rem] font-semibold leading-[0.98] tracking-tight text-[#F5F3ED]">
                RAMANUJAN{" "}
                <span className="block text-[#D6AE55]">DAY 2026</span>
              </h1>
            </motion.div>

            {/* Tagline */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.28, ease: EDITORIAL_EASE }}
              className="font-serif text-2xl sm:text-3xl italic text-[#D6AE55]/95"
            >
              &ldquo;Where Imagination Meets Infinity.&rdquo;
            </motion.p>

            {/* Supporting Text */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.34, ease: EDITORIAL_EASE }}
              className="max-w-xl text-base sm:text-lg leading-relaxed text-[#A6ADC0]"
            >
              Celebrating the extraordinary legacy and mathematical
              contributions of Srinivasa Ramanujan.
            </motion.p>

            {/* Event Date & Organizer Strip */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4, ease: EDITORIAL_EASE }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[#D6AE55]/25 max-w-2xl"
            >
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-[#D6AE55] shrink-0 mt-0.5" />
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase">
                    Event Date
                  </p>
                  <p className="font-serif text-lg sm:text-xl font-semibold text-[#F5F3ED] tracking-wide">
                    22 DECEMBER 2026 (TUESDAY)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building2 className="h-5 w-5 text-[#D6AE55] shrink-0 mt-0.5" />
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase">
                    Organizer
                  </p>
                  <p className="text-sm leading-snug text-[#F5F3ED]">
                    Department of Mathematics, School of Basic Sciences, CSJM
                    University, Kanpur.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Live Registration Countdown */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.43, ease: EDITORIAL_EASE }}
            >
              <RegistrationCountdown variant="hero" />
            </motion.div>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.46, ease: EDITORIAL_EASE }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2"
            >
              {isClosed ? (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-sm border border-[#D6AE55]/35 bg-[#10182B]/70 px-7 py-3.5 text-sm font-semibold tracking-wide text-[#A6ADC0] cursor-not-allowed opacity-75"
                >
                  Registration Closed
                </button>
              ) : (
                <a
                  href="#register"
                  className="group inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-sm bg-[#D6AE55] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#080D1B] transition-all hover:bg-[#e2be6c] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080D1B]"
                >
                  Register for Competitions
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
              )}

              <a
                href="#competitions"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-[#D6AE55]/50 bg-[#10182B]/70 px-7 py-3.5 text-sm font-medium text-[#F5F3ED] transition-colors hover:border-[#D6AE55] hover:text-[#D6AE55] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE55]"
              >
                Explore Competitions
              </a>
            </motion.div>
          </div>

          {/* Right Column: Framed Portrait of Srinivasa Ramanujan */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            <motion.div
              style={prefersReducedMotion ? undefined : { y: portraitY }}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.2, ease: EDITORIAL_EASE }}
              className="relative w-full max-w-[400px]"
            >
              {/* Subtle Infinity Lemniscate Motif */}
              <svg
                aria-hidden="true"
                viewBox="0 0 400 180"
                className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[112%] opacity-30"
              >
                <motion.path
                  d="M 200 90 C 145 20, 40 20, 40 90 C 40 160, 145 160, 200 90 C 255 20, 360 20, 360 90 C 360 160, 255 160, 200 90 Z"
                  fill="none"
                  stroke="#D6AE55"
                  strokeWidth="1.1"
                  strokeDasharray="6 6"
                  initial={
                    prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }
                  }
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 2.0, delay: 0.35, ease: "easeInOut" }}
                />
              </svg>

              {/* Double-line Gold Architectural Frame */}
              <div className="relative rounded-sm border border-[#D6AE55]/45 bg-[#10182B] p-3 shadow-2xl">
                <span className="absolute -top-1.5 -left-1.5 h-3 w-3 border-t border-l border-[#D6AE55]" />
                <span className="absolute -top-1.5 -right-1.5 h-3 w-3 border-t border-r border-[#D6AE55]" />
                <span className="absolute -bottom-1.5 -left-1.5 h-3 w-3 border-b border-l border-[#D6AE55]" />
                <span className="absolute -bottom-1.5 -right-1.5 h-3 w-3 border-b border-r border-[#D6AE55]" />

                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm border border-[#D6AE55]/20 bg-[#080D1B]">
                  <Image
                    src="/images/ramanujan-portrait.jpg"
                    alt="Editorial portrait of Indian mathematical genius Srinivasa Ramanujan"
                    fill
                    priority
                    sizes="(max-width: 768px) 90vw, 400px"
                    className="object-cover object-top"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#080D1B] via-[#080D1B]/65 to-transparent" />
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between">
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.22em] text-[#D6AE55] uppercase">
                        1887 — 1920
                      </p>
                      <p className="font-serif text-lg font-medium text-[#F5F3ED]">
                        Srinivasa Ramanujan, FRS
                      </p>
                    </div>
                    <span className="font-serif text-lg text-[#D6AE55]">∞</span>
                  </div>
                </div>
              </div>

              {/* Tasteful Floating Mathematical Formula Labels */}
              {HERO_EQUATIONS.map((eq) => (
                <motion.div
                  key={eq.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1, y: 0 }
                      : {
                          opacity: 1,
                          y: [0, -5, 0],
                        }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.5, delay: eq.delay }
                      : {
                          opacity: {
                            duration: 0.7,
                            delay: eq.delay,
                            ease: EDITORIAL_EASE,
                          },
                          y: {
                            duration: eq.floatDuration,
                            delay: eq.delay,
                            repeat: Infinity,
                            ease: "easeInOut",
                          },
                        }
                  }
                  className={`hidden sm:block absolute ${eq.position} z-10 max-w-[260px] rounded-sm border border-[#D6AE55]/35 bg-[#080D1B]/92 backdrop-blur-md px-3.5 py-2 shadow-lg`}
                >
                  <p className="font-mono text-[10px] tracking-[0.15em] text-[#D6AE55] uppercase">
                    {eq.label}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#F5F3ED] leading-snug">
                    {eq.formula}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Bottom Scroll Indicator */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-14 flex items-center justify-between border-t border-[#D6AE55]/20 pt-6"
        >
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#A6ADC0] uppercase">
            CSJM University · Kanpur
          </p>
          <a
            href="#about"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#D6AE55] uppercase transition-opacity hover:opacity-80"
          >
            Scroll to Explore
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
