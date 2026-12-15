"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, Compass, Infinity as InfinityIcon } from "lucide-react";
import {
  EDITORIAL_EASE,
  fadeUpVariant,
  staggerContainerVariant,
} from "@/lib/animations";

interface MathPlate {
  id: string;
  domain: string;
  title: string;
  formula: string;
  explanation: string;
}

const MATH_PLATES: MathPlate[] = [
  {
    id: "infinite-series",
    domain: "INFINITE SERIES",
    title: "Rapidly Converging Series for 1/π",
    formula: "1/π = (2√2 / 9801) ∑ [k=0→∞] (4k)!(1103 + 26390k) / ((k!)⁴ 396⁴ᵏ)",
    explanation:
      "Discovered in 1914, each additional term yields roughly eight extra decimal digits of π—forming the basis of modern high-precision π algorithms.",
  },
  {
    id: "partition-function",
    domain: "PARTITION FUNCTIONS",
    title: "Hardy–Ramanujan Asymptotic & Congruences",
    formula: "p(n) ~ (1 / 4n√3) · exp(π√(2n/3)),   p(5k + 4) ≡ 0 (mod 5)",
    explanation:
      "Together with G. H. Hardy, Ramanujan pioneered the circle method to approximate integer partitions and uncovered deep modular congruences modulo 5, 7, and 11.",
  },
  {
    id: "continued-fractions",
    domain: "CONTINUED FRACTIONS",
    title: "Rogers–Ramanujan Continued Fraction",
    formula: "R(q) = q^(1/5) / (1 + q / (1 + q² / (1 + q³ / (1 + ⋯))))",
    explanation:
      "Evaluated at singular moduli with astonishing closed-form radical values that baffled his contemporaries at Cambridge.",
  },
  {
    id: "number-theory",
    domain: "NUMBER THEORY",
    title: "The Hardy–Ramanujan Taxicab Number",
    formula: "1729 = 1³ + 12³ = 9³ + 10³",
    explanation:
      "The smallest positive integer expressible as the sum of two positive cubes in two distinct ways—a testament to his intimate familiarity with numbers.",
  },
];

export function AboutSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="about"
      className="relative py-24 sm:py-32 px-6 lg:px-10 border-t border-[#D6AE55]/15 bg-[#080D1B]"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <motion.div
          variants={fadeUpVariant}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="max-w-3xl space-y-4"
        >
          <p className="font-mono text-xs tracking-[0.25em] text-[#D6AE55] uppercase">
            01 · Legacy &amp; Discovery
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#F5F3ED]">
            THE GENIUS BEHIND THE NUMBERS
          </h2>
          <p className="text-base sm:text-lg leading-relaxed text-[#A6ADC0]">
            Born on 22 December 1887 in Erode and raised in Kumbakonam,{" "}
            <span className="text-[#F5F3ED] font-medium">
              Srinivasa Ramanujan
            </span>{" "}
            reshaped twentieth-century mathematics with little formal training
            and an extraordinary intuitive command of numbers.
          </p>
        </motion.div>

        {/* Editorial Biography + Intuition Cards */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <motion.div
            variants={staggerContainerVariant}
            initial={prefersReducedMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="lg:col-span-5 space-y-6"
          >
            <motion.div
              variants={fadeUpVariant}
              className="rounded-sm border border-[#D6AE55]/20 bg-[#10182B]/70 p-6 sm:p-8 space-y-4"
            >
              <div className="flex items-center gap-3 text-[#D6AE55]">
                <Compass className="h-5 w-5" />
                <h3 className="font-serif text-2xl font-semibold text-[#F5F3ED]">
                  From Kumbakonam to Cambridge
                </h3>
              </div>
              <p className="text-sm sm:text-base leading-relaxed text-[#A6ADC0]">
                Working as a clerk at the Madras Port Trust, Ramanujan filled
                notebooks with thousands of original theorems on infinite
                series, continued fractions, and prime distribution. In 1913, a
                letter containing 120 formulas reached{" "}
                <span className="text-[#F5F3ED]">G. H. Hardy</span> at Trinity
                College, Cambridge—initiating one of history&apos;s most
                celebrated mathematical collaborations and leading to
                Ramanujan&apos;s election as a Fellow of the Royal Society in
                1918.
              </p>
            </motion.div>

            <motion.div
              variants={fadeUpVariant}
              className="rounded-sm border border-[#65B8FF]/20 bg-[#10182B]/50 p-6 sm:p-8 space-y-4"
            >
              <div className="flex items-center gap-3 text-[#65B8FF]">
                <BookOpen className="h-5 w-5" />
                <h3 className="font-serif text-2xl font-semibold text-[#F5F3ED]">
                  Pure Mathematical Intuition
                </h3>
              </div>
              <p className="text-sm sm:text-base leading-relaxed text-[#A6ADC0]">
                Ramanujan&apos;s discoveries—spanning{" "}
                <span className="text-[#F5F3ED]">
                  number theory, modular forms, theta functions, and his
                  &ldquo;Lost Notebook&rdquo; mock theta functions
                </span>
                —continue to illuminate modern research in analytic number
                theory, combinatorics, cryptography, and theoretical physics.
              </p>
            </motion.div>

            <motion.blockquote
              variants={fadeUpVariant}
              className="border-l-2 border-[#D6AE55] pl-5 py-1"
            >
              <p className="font-serif text-xl italic text-[#F5F3ED]">
                &ldquo;An equation for me has no meaning unless it expresses a
                thought of God.&rdquo;
              </p>
              <footer className="mt-2 font-mono text-xs tracking-widest text-[#D6AE55] uppercase">
                — Srinivasa Ramanujan
              </footer>
            </motion.blockquote>
          </motion.div>

          {/* Mathematical Plates Grid */}
          <motion.div
            variants={staggerContainerVariant}
            initial={prefersReducedMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5"
          >
            {MATH_PLATES.map((plate) => (
              <motion.article
                key={plate.id}
                variants={fadeUpVariant}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { y: -4, transition: { duration: 0.25, ease: EDITORIAL_EASE } }
                }
                className="group relative flex flex-col justify-between rounded-sm border border-[#D6AE55]/20 bg-[#10182B] p-6 transition-colors hover:border-[#D6AE55]/55"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] tracking-[0.2em] text-[#D6AE55] uppercase">
                      {plate.domain}
                    </span>
                    <InfinityIcon className="h-4 w-4 text-[#65B8FF]/60 group-hover:text-[#65B8FF] transition-colors" />
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-[#F5F3ED]">
                    {plate.title}
                  </h3>
                  <div className="mt-4 rounded-sm border border-[#65B8FF]/20 bg-[#080D1B]/90 px-3.5 py-3">
                    <code className="block font-mono text-xs leading-relaxed text-[#65B8FF] break-words">
                      {plate.formula}
                    </code>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#A6ADC0]">
                  {plate.explanation}
                </p>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
