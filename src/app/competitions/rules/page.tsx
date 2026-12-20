import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, MapPin } from "lucide-react";
import {
  COMPETITION_RULES,
  GENERAL_INSTRUCTIONS,
  OFFICIAL_EVENT_INFO,
  type CompetitionSlug,
} from "@/lib/competition-rules";
import { EVENT_CONFIG } from "@/types/event";
import { REGISTRATION_DEADLINE_DISPLAY } from "@/lib/registration-deadline";

export const metadata: Metadata = {
  title: "Competition Rules & Guidelines | Ramanujan Day 2026 — CSJMU Kanpur",
  description:
    "Official competition rules, eligibility, technical specifications, and judging criteria for Ramanujan Day 2026 at CSJMU Kanpur.",
};

const ORDERED_SLUGS: CompetitionSlug[] = [
  "ppt-presentation",
  "poster-making",
  "ai-film-making",
  "mathematics-quiz",
];

export default function CompetitionRulesOverviewPage() {
  return (
    <div className="min-h-screen bg-[#080D1B] text-[#F5F3ED] py-14 sm:py-20 px-6 lg:px-10">
      <div className="mx-auto max-w-5xl space-y-14">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D6AE55]/20 pb-5">
          <Link
            href="/#competitions"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-[#D6AE55] uppercase hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Competitions
          </Link>

          <Link
            href="/#register"
            className="inline-flex items-center gap-2 rounded-sm bg-[#D6AE55] px-4 py-2 font-mono text-xs font-semibold tracking-wider text-[#080D1B] uppercase hover:bg-[#e2be6c]"
          >
            Register Now
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Header */}
        <header className="space-y-5">
          <p className="font-mono text-xs tracking-[0.25em] text-[#D6AE55] uppercase">
            {EVENT_CONFIG.name} · {EVENT_CONFIG.date}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#F5F3ED]">
            OFFICIAL COMPETITION RULES &amp; GUIDELINES
          </h1>
          <p className="text-base sm:text-lg text-[#A6ADC0] max-w-3xl leading-relaxed">
            Organized by the{" "}
            <span className="text-[#F5F3ED] font-medium">
              {EVENT_CONFIG.organizer.department},{" "}
              {EVENT_CONFIG.organizer.school},{" "}
              {EVENT_CONFIG.organizer.university}, Kanpur
            </span>
            . Open to all eligible CSJMU campus students. Registration is
            completely <span className="text-[#D6AE55] font-semibold">FREE</span>.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-4 flex items-start gap-3">
              <Calendar className="h-5 w-5 text-[#D6AE55] shrink-0 mt-0.5" />
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase">
                  Event Date &amp; Registration Deadline
                </p>
                <p className="text-sm font-semibold text-[#F5F3ED] mt-0.5">
                  22 December 2026 (Tuesday)
                </p>
                <p className="font-mono text-xs text-[#65B8FF] mt-0.5">
                  Deadline: {REGISTRATION_DEADLINE_DISPLAY}
                </p>
              </div>
            </div>

            <div className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-4 flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[#D6AE55] shrink-0 mt-0.5" />
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-[#A6ADC0] uppercase">
                  Venue
                </p>
                <p className="text-sm text-[#F5F3ED] mt-0.5">
                  Mini Auditorium, School of Basic Sciences, CSJMU, Kanpur
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Four Competitions List */}
        <section aria-labelledby="competitions-list-heading" className="space-y-6">
          <h2
            id="competitions-list-heading"
            className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED] border-b border-[#D6AE55]/20 pb-3"
          >
            Select a Competition to Read Official Rules
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ORDERED_SLUGS.map((slug, idx) => {
              const rule = COMPETITION_RULES[slug];
              return (
                <article
                  key={slug}
                  className="rounded-sm border border-[#D6AE55]/30 bg-[#10182B] p-6 flex flex-col justify-between space-y-5 hover:border-[#D6AE55]/65 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] tracking-[0.2em] text-[#D6AE55] uppercase">
                        0{idx + 1} · {rule.sectionLabel}
                      </span>
                      <span className="font-mono text-[10px] text-[#65B8FF] uppercase">
                        {rule.quickHighlights.teamSize}
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl font-semibold text-[#F5F3ED]">
                      {rule.competitionTitle}
                    </h3>
                    <p className="font-mono text-xs text-[#A6ADC0]">
                      Official Title: {rule.officialTitle}
                    </p>
                    <p className="text-sm italic text-[#D6AE55]">
                      {rule.themeOrSubtitle}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#D6AE55]/15 flex flex-wrap items-center justify-between gap-3">
                    <Link
                      href={`/competitions/rules/${slug}`}
                      className="inline-flex items-center gap-2 rounded-sm bg-[#D6AE55] px-4 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#080D1B] uppercase hover:bg-[#e2be6c]"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      VIEW RULES &amp; GUIDELINES
                    </Link>

                    <Link
                      href="/#register"
                      className="font-mono text-xs text-[#65B8FF] hover:underline"
                    >
                      Register →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* General Instructions (Section 05) */}
        <section className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B]/70 p-6 sm:p-8 space-y-4">
          <p className="font-mono text-xs tracking-[0.2em] text-[#D6AE55] uppercase">
            Section 05 · Common Provisions
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
            General Instructions &amp; Administrative Details
          </h2>
          <ol className="list-decimal pl-5 space-y-2.5 text-sm sm:text-base text-[#A6ADC0] leading-relaxed">
            {GENERAL_INSTRUCTIONS.map((item) => (
              <li key={item} className="pl-1">
                {item}
              </li>
            ))}
          </ol>
        </section>

        {/* Registration & Event Information Table (Section 06) */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
            Registration &amp; Event Information
          </h2>
          <div className="overflow-x-auto rounded-sm border border-[#D6AE55]/25 bg-[#10182B]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#D6AE55]/20 bg-[#080D1B] font-mono text-xs uppercase tracking-wider text-[#D6AE55]">
                <tr>
                  <th className="px-5 py-3.5">Detail</th>
                  <th className="px-5 py-3.5">Official Information</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D6AE55]/15">
                {OFFICIAL_EVENT_INFO.map((row) => (
                  <tr key={row.label}>
                    <td className="px-5 py-3.5 font-medium text-[#F5F3ED] whitespace-nowrap">
                      {row.label}
                    </td>
                    <td className="px-5 py-3.5 text-[#A6ADC0]">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
