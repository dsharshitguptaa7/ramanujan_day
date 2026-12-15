"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CalendarCheck, Clock } from "lucide-react";
import { SCHEDULE_ITEMS } from "@/types/event";
import { fadeUpVariant, staggerContainerVariant } from "@/lib/animations";

export function ScheduleSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="schedule"
      className="relative py-24 sm:py-28 px-6 lg:px-10 border-t border-[#D6AE55]/15 bg-[#080D1B]"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          variants={fadeUpVariant}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="max-w-2xl space-y-3"
        >
          <p className="font-mono text-xs tracking-[0.25em] text-[#D6AE55] uppercase">
            05 · Event Timeline
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F5F3ED]">
            NATIONAL MATHEMATICS DAY CELEBRATION
          </h2>
          <p className="text-base text-[#A6ADC0]">
            Mark your calendar for 22 December 2026. Additional session
            timings, venue room numbers, and guidelines will be updated here by
            the organizing department.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainerVariant}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {SCHEDULE_ITEMS.map((item) => {
            const isConfirmed = item.status === "confirmed";
            return (
              <motion.div
                key={item.id}
                variants={fadeUpVariant}
                className={`rounded-sm border p-6 flex flex-col justify-between ${
                  isConfirmed
                    ? "border-[#D6AE55]/60 bg-[#10182B]"
                    : "border-[#D6AE55]/20 bg-[#10182B]/50"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[10px] tracking-[0.2em] uppercase ${
                        isConfirmed ? "text-[#D6AE55]" : "text-[#65B8FF]"
                      }`}
                    >
                      {item.label}
                    </span>
                    {isConfirmed ? (
                      <CalendarCheck className="h-4 w-4 text-[#D6AE55]" />
                    ) : (
                      <Clock className="h-4 w-4 text-[#A6ADC0]" />
                    )}
                  </div>

                  <h3 className="mt-4 font-serif text-2xl font-semibold text-[#F5F3ED]">
                    {item.title}
                  </h3>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#A6ADC0]">
                  {item.detail}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
