"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { EDITORIAL_EASE } from "@/lib/animations";
import { EVENT_CONFIG } from "@/types/event";

export function Footer() {
  return (
    <footer className="relative border-t border-[#D6AE55]/20 bg-[#080D1B] py-14 px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#D6AE55]/15">
          {/* Institutional Attribution */}
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#D6AE55]/45 bg-[#10182B] font-serif text-base text-[#D6AE55]">
                ∞
              </span>
              <span className="font-serif text-xl font-semibold tracking-wider text-[#F5F3ED]">
                {EVENT_CONFIG.name}
              </span>
            </div>
            <p className="font-serif text-lg italic text-[#65B8FF]">
              &ldquo;{EVENT_CONFIG.theme}&rdquo;
            </p>
            <div className="pt-2 text-sm leading-relaxed text-[#A6ADC0]">
              <p className="font-medium text-[#F5F3ED]">
                {EVENT_CONFIG.organizer.department}
              </p>
              <p>{EVENT_CONFIG.organizer.school}</p>
              <p>{EVENT_CONFIG.organizer.university}</p>
              <p>{EVENT_CONFIG.organizer.location}</p>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-3 space-y-3">
            <p className="font-mono text-xs tracking-[0.2em] text-[#D6AE55] uppercase">
              Navigation
            </p>
            <ul className="space-y-2 text-sm text-[#A6ADC0]">
              <li>
                <a href="#about" className="hover:text-[#F5F3ED] transition-colors">
                  About Ramanujan
                </a>
              </li>
              <li>
                <a
                  href="#competitions"
                  className="hover:text-[#F5F3ED] transition-colors"
                >
                  Competitions
                </a>
              </li>
              <li>
                <a
                  href="#highlights"
                  className="hover:text-[#F5F3ED] transition-colors"
                >
                  Event Highlights
                </a>
              </li>
              <li>
                <a
                  href="#schedule"
                  className="hover:text-[#F5F3ED] transition-colors"
                >
                  Event Timeline
                </a>
              </li>
              <li>
                <a
                  href="#register"
                  className="hover:text-[#F5F3ED] transition-colors"
                >
                  Participation Registration
                </a>
              </li>
              <li>
                <Link
                  href="/certificate"
                  className="hover:text-[#D6AE55] transition-colors"
                >
                  Download Certificate
                </Link>
              </li>
              <li>
                <Link
                  href="/verify-certificate"
                  className="hover:text-[#D6AE55] transition-colors"
                >
                  Verify Certificate
                </Link>
              </li>
            </ul>
          </div>

          {/* Event Summary */}
          <div className="md:col-span-3 space-y-3">
            <p className="font-mono text-xs tracking-[0.2em] text-[#D6AE55] uppercase">
              Observance
            </p>
            <p className="text-sm text-[#F5F3ED] font-medium">
              {EVENT_CONFIG.date} ({EVENT_CONFIG.day})
            </p>
            <p className="text-xs leading-relaxed text-[#A6ADC0]">
              {EVENT_CONFIG.occasion}
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A6ADC0]">
          <p>
            © 2026 Department of Mathematics, School of Basic Sciences, CSJMU
            Kanpur.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <p className="font-mono text-[11px] tracking-widest text-[#D6AE55]/80">
              1729 · BEYOND NUMBERS. BEYOND IMAGINATION.
            </p>
            <span aria-hidden="true" className="text-[#D6AE55]/30">
              |
            </span>
            <Link
              href="/admin/login"
              className="font-mono text-[11px] tracking-wider text-[#A6ADC0]/70 hover:text-[#D6AE55] transition-colors focus:outline-none focus-visible:text-[#D6AE55]"
            >
              Admin Login
            </Link>
          </div>
        </div>

        {/* Developer Credit */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
          className="mt-8 pt-6 border-t border-[#D6AE55]/10 flex flex-col items-center justify-center text-center space-y-1.5"
        >
          <p className="text-xs tracking-wide text-[#A6ADC0]/85">
            Designed &amp; Developed with ❤️ by
          </p>
          <motion.span
            whileHover={{ y: -1, scale: 1.02 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            className="inline-block font-serif text-base sm:text-lg font-semibold tracking-wider text-[#D6AE55] transition-colors hover:text-[#e6c473] cursor-default"
          >
            Harshit Gupta
          </motion.span>
          <div className="flex flex-col items-center space-y-0.5 text-[11px] sm:text-xs text-[#A6ADC0]/75">
            <p className="font-medium tracking-wide text-[#F5F3ED]/80">
              M.Sc. Mathematics with AI &amp; DS
            </p>
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[#A6ADC0]/70">
              2nd Year
            </p>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
