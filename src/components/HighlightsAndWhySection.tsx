"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Award, Compass, Lightbulb, Sparkles, Trophy } from "lucide-react";
import {
  EDITORIAL_EASE,
  fadeUpVariant,
  staggerContainerVariant,
} from "@/lib/animations";

const HIGHLIGHTS = [
  {
    title: "Celebrating National Mathematics Day",
    description:
      "Commemorating the birth anniversary of Srinivasa Ramanujan across the academic community at CSJMU, Kanpur.",
  },
  {
    title: "Honoring Srinivasa Ramanujan",
    description:
      "Reflecting on his enduring theorems in number theory, infinite series, and partition functions.",
  },
  {
    title: "Student Creativity & Innovation",
    description:
      "Bridging classical mathematical beauty with contemporary tools like AI filmmaking and visual design.",
  },
  {
    title: "Mathematical Exploration",
    description:
      "Encouraging curiosity beyond rote computation into pattern discovery, proof, and inquiry.",
  },
  {
    title: "Academic Excellence",
    description:
      "Hosted by the Department of Mathematics, School of Basic Sciences, fostering intellectual rigor.",
  },
];

const WHY_PARTICIPATE = [
  {
    number: "01",
    title: "Showcase Your Talent",
    description:
      "Present your analytical sharpness, storytelling craft, or visual creativity before faculty and peers.",
    icon: Trophy,
  },
  {
    number: "02",
    title: "Explore Mathematical Ideas",
    description:
      "Dive deeper into Ramanujan's notebooks, discoveries, and the living beauty of pure mathematics.",
    icon: Compass,
  },
  {
    number: "03",
    title: "Express Your Creativity",
    description:
      "Translate abstract equations into compelling films, posters, and engaging presentations.",
    icon: Lightbulb,
  },
  {
    number: "04",
    title: "Celebrate Mathematical Excellence",
    description:
      "Join a university-wide tribute to one of India's greatest scientific minds.",
    icon: Award,
  },
];

export function HighlightsAndWhySection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="highlights"
      className="relative py-24 sm:py-32 px-6 lg:px-10 border-t border-[#D6AE55]/15 bg-[#10182B]/35"
    >
      <div className="mx-auto max-w-7xl space-y-24">
        {/* Part A: Event Highlights */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <motion.div
            variants={fadeUpVariant}
            initial={prefersReducedMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="lg:col-span-5 space-y-4"
          >
            <p className="font-mono text-xs tracking-[0.25em] text-[#D6AE55] uppercase">
              03 · Event Highlights
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#F5F3ED]">
              BEYOND NUMBERS. BEYOND IMAGINATION.
            </h2>
            <p className="text-base leading-relaxed text-[#A6ADC0]">
              Ramanujan Day 2026 brings together students from across
              disciplines to honor mathematical heritage through rigorous
              inquiry and imaginative expression.
            </p>
            <div className="pt-2 inline-flex items-center gap-2 font-mono text-xs text-[#65B8FF]">
              <Sparkles className="h-4 w-4" />
              <span>National Mathematics Day · 22 December 2026</span>
            </div>
          </motion.div>

          <motion.div
            variants={staggerContainerVariant}
            initial={prefersReducedMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="lg:col-span-7 divide-y divide-[#D6AE55]/15 border-y border-[#D6AE55]/15"
          >
            {HIGHLIGHTS.map((item, idx) => (
              <motion.div
                key={item.title}
                variants={fadeUpVariant}
                className="py-5 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6"
              >
                <span className="font-mono text-xs text-[#D6AE55] shrink-0">
                  0{idx + 1}
                </span>
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#F5F3ED]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#A6ADC0]">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Part B: Why Participate? */}
        <div>
          <motion.div
            variants={fadeUpVariant}
            initial={prefersReducedMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="max-w-2xl space-y-3"
          >
            <p className="font-mono text-xs tracking-[0.25em] text-[#65B8FF] uppercase">
              04 · Why Participate?
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F5F3ED]">
              FOUR PILLARS OF PARTICIPATION
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainerVariant}
            initial={prefersReducedMotion ? "visible" : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {WHY_PARTICIPATE.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.number}
                  variants={fadeUpVariant}
                  whileHover={
                    prefersReducedMotion
                      ? undefined
                      : { y: -4, transition: { duration: 0.25, ease: EDITORIAL_EASE } }
                  }
                  className="rounded-sm border border-[#D6AE55]/20 bg-[#080D1B]/90 p-6 flex flex-col justify-between transition-colors hover:border-[#D6AE55]/50"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <Icon className="h-5 w-5 text-[#D6AE55]" />
                      <span className="font-mono text-xs text-[#A6ADC0]">
                        {pillar.number}
                      </span>
                    </div>
                    <h3 className="mt-5 font-serif text-2xl font-semibold text-[#F5F3ED]">
                      {pillar.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#A6ADC0]">
                    {pillar.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
