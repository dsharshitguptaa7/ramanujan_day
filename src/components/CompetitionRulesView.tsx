import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import {
  GENERAL_INSTRUCTIONS,
  OFFICIAL_EVENT_INFO,
  type CompetitionRuleBook,
} from "@/lib/competition-rules";
import { EVENT_CONFIG } from "@/types/event";
import { REGISTRATION_DEADLINE_DISPLAY } from "@/lib/registration-deadline";

export function CompetitionRulesView({ rule }: { rule: CompetitionRuleBook }) {
  return (
    <div className="min-h-screen bg-[#080D1B] text-[#F5F3ED] py-14 sm:py-20 px-6 lg:px-10">
      <article className="mx-auto max-w-4xl space-y-12">
        {/* Top Navigation */}
        <nav
          aria-label="Rules Breadcrumb"
          className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D6AE55]/20 pb-5"
        >
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/#competitions"
              className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-[#D6AE55] uppercase hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Competitions
            </Link>
            <Link
              href="/competitions/rules"
              className="font-mono text-xs tracking-wider text-[#A6ADC0] uppercase hover:text-[#F5F3ED]"
            >
              All Rules
            </Link>
          </div>

          <Link
            href="/#register"
            className="inline-flex items-center gap-2 rounded-sm bg-[#D6AE55] px-4 py-2 font-mono text-xs font-semibold tracking-wider text-[#080D1B] uppercase hover:bg-[#e2be6c]"
          >
            Register Now
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </nav>

        {/* Header */}
        <header className="space-y-4">
          <p className="font-mono text-xs tracking-[0.24em] text-[#D6AE55] uppercase">
            {EVENT_CONFIG.name} · {rule.sectionLabel}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#F5F3ED]">
            {rule.competitionTitle}
          </h1>
          <p className="font-mono text-xs sm:text-sm text-[#65B8FF]">
            Official Title: {rule.officialTitle}
          </p>
          <p className="font-serif text-xl sm:text-2xl italic text-[#D6AE55]">
            {rule.themeOrSubtitle}
          </p>
          <p className="text-sm text-[#A6ADC0]">
            {EVENT_CONFIG.date} · {EVENT_CONFIG.organizer.department},{" "}
            {EVENT_CONFIG.organizer.school},{" "}
            {EVENT_CONFIG.organizer.university}, Kanpur. Open to all eligible
            CSJMU campus students. Registration is completely{" "}
            <span className="text-[#D6AE55] font-semibold">FREE</span>.
          </p>
        </header>

        {/* Strict Requirement Notice (if present, e.g. Handmade Posters Only) */}
        {rule.strictNotice && (
          <div className="rounded-sm border border-[#D6AE55] bg-[#10182B] p-5 sm:p-6 flex items-start gap-3.5">
            <AlertTriangle className="h-5 w-5 text-[#D6AE55] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-mono text-xs tracking-[0.18em] text-[#D6AE55] uppercase font-semibold">
                {rule.strictNotice.title}
              </p>
              <p className="text-sm sm:text-base text-[#F5F3ED] leading-relaxed">
                {rule.strictNotice.body}
              </p>
            </div>
          </div>
        )}

        {/* Quick Highlights Grid */}
        <section
          aria-labelledby="highlights-heading"
          className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B] p-6 space-y-4"
        >
          <h2
            id="highlights-heading"
            className="font-mono text-xs tracking-[0.2em] text-[#D6AE55] uppercase"
          >
            Key Highlights
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <dt className="font-mono text-[10px] text-[#A6ADC0] uppercase">
                Eligibility
              </dt>
              <dd className="text-[#F5F3ED] font-medium mt-0.5">
                {rule.quickHighlights.eligibility}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] text-[#A6ADC0] uppercase">
                Participation &amp; Team Size
              </dt>
              <dd className="text-[#F5F3ED] font-medium mt-0.5">
                {rule.quickHighlights.participation} ·{" "}
                {rule.quickHighlights.teamSize}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] text-[#A6ADC0] uppercase">
                Registration Fee
              </dt>
              <dd className="text-[#D6AE55] font-semibold mt-0.5">
                {rule.quickHighlights.registrationFee}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] text-[#A6ADC0] uppercase">
                Registration Deadline
              </dt>
              <dd className="text-[#65B8FF] font-medium mt-0.5">
                {REGISTRATION_DEADLINE_DISPLAY}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] text-[#A6ADC0] uppercase">
                Submission / Format
              </dt>
              <dd className="text-[#F5F3ED] mt-0.5">
                {rule.quickHighlights.submissionMode}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] text-[#A6ADC0] uppercase">
                Evaluation
              </dt>
              <dd className="text-[#F5F3ED] mt-0.5">
                {rule.quickHighlights.evaluationSummary}
              </dd>
            </div>
          </dl>
        </section>

        {/* Quiz-Specific Tables & Elimination Diagram */}
        {rule.quizAtAGlance && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
              A. Quiz at a Glance
            </h2>
            <div className="overflow-x-auto rounded-sm border border-[#D6AE55]/25 bg-[#10182B]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#D6AE55]/20 bg-[#080D1B] font-mono text-xs uppercase tracking-wider text-[#D6AE55]">
                  <tr>
                    <th className="px-4 py-3">Rounds</th>
                    <th className="px-4 py-3">Total Questions</th>
                    <th className="px-4 py-3">Maximum Marks</th>
                    <th className="px-4 py-3">Indicative Duration</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="font-medium text-[#F5F3ED]">
                    <td className="px-4 py-3">{rule.quizAtAGlance.rounds}</td>
                    <td className="px-4 py-3">
                      {rule.quizAtAGlance.totalQuestions}
                    </td>
                    <td className="px-4 py-3">
                      {rule.quizAtAGlance.maximumMarks}
                    </td>
                    <td className="px-4 py-3">
                      {rule.quizAtAGlance.indicativeDuration}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        {rule.quizRounds && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
              B. Round-Wise Structure &amp; Scoring
            </h2>
            <div className="overflow-x-auto rounded-sm border border-[#D6AE55]/25 bg-[#10182B]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#D6AE55]/20 bg-[#080D1B] font-mono text-xs uppercase tracking-wider text-[#D6AE55]">
                  <tr>
                    <th className="px-4 py-3">Round</th>
                    <th className="px-4 py-3">Round Title</th>
                    <th className="px-4 py-3">Questions</th>
                    <th className="px-4 py-3">Marks</th>
                    <th className="px-4 py-3">Time / Q</th>
                    <th className="px-4 py-3">Round Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D6AE55]/15">
                  {rule.quizRounds.map((r) => (
                    <tr key={r.round}>
                      <td className="px-4 py-3 font-mono text-[#D6AE55]">
                        {r.round}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#F5F3ED]">
                        {r.title}
                      </td>
                      <td className="px-4 py-3 text-[#A6ADC0]">{r.questions}</td>
                      <td className="px-4 py-3 text-[#A6ADC0]">{r.marks}</td>
                      <td className="px-4 py-3 text-[#A6ADC0]">
                        {r.timePerQuestion}
                      </td>
                      <td className="px-4 py-3 text-[#A6ADC0]">{r.roundTime}</td>
                    </tr>
                  ))}
                  <tr className="bg-[#080D1B]/60 font-semibold text-[#D6AE55]">
                    <td className="px-4 py-3 font-mono">TOTAL</td>
                    <td className="px-4 py-3">Cumulative Championship Score</td>
                    <td className="px-4 py-3">30</td>
                    <td className="px-4 py-3">150</td>
                    <td className="px-4 py-3">—</td>
                    <td className="px-4 py-3">42 min</td>
                  </tr>
                </tbody>
              </table>
            </div>
            {rule.quizRoundNote && (
              <p className="text-xs italic text-[#A6ADC0]">
                {rule.quizRoundNote}
              </p>
            )}

            {/* Figure 1: Elimination & Qualification Flow */}
            <div className="rounded-sm border border-[#65B8FF]/30 bg-[#10182B]/70 p-5 sm:p-6 space-y-4">
              <p className="font-mono text-xs tracking-[0.16em] text-[#65B8FF] uppercase">
                Figure 1 · Elimination &amp; Qualification Flow
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch text-center">
                <div className="rounded-sm border border-[#D6AE55]/35 bg-[#080D1B] p-4 space-y-1">
                  <p className="font-mono text-xs text-[#D6AE55] uppercase">
                    Rounds I, II &amp; III
                  </p>
                  <p className="text-sm font-semibold text-[#F5F3ED]">
                    Simultaneous Written
                  </p>
                  <p className="text-xs text-[#A6ADC0]">
                    18 Questions | 90 Marks
                  </p>
                  <p className="font-mono text-xs text-[#65B8FF]">
                    +5 Correct | 0 Wrong
                  </p>
                  <p className="pt-1 font-mono text-[11px] text-[#D6AE55]">
                    → Top 50% (min 4) advance
                  </p>
                </div>

                <div className="rounded-sm border border-[#65B8FF]/45 bg-[#080D1B] p-4 space-y-1">
                  <p className="font-mono text-xs text-[#65B8FF] uppercase">
                    Round IV: Buzzer
                  </p>
                  <p className="text-sm font-semibold text-[#F5F3ED]">
                    The Ultimate Buzzer
                  </p>
                  <p className="text-xs text-[#A6ADC0]">
                    7 Questions | 35 Marks
                  </p>
                  <p className="font-mono text-xs text-[#65B8FF]">
                    +5 Correct | −3 Wrong
                  </p>
                  <p className="pt-1 font-mono text-[11px] text-[#D6AE55]">
                    → Top 4 (/ 125 pts) advance
                  </p>
                </div>

                <div className="rounded-sm border border-[#D6AE55]/45 bg-[#080D1B] p-4 space-y-1">
                  <p className="font-mono text-xs text-[#D6AE55] uppercase">
                    Round V: Finale
                  </p>
                  <p className="text-sm font-semibold text-[#F5F3ED]">
                    Brain Booster
                  </p>
                  <p className="text-xs text-[#A6ADC0]">
                    5 Questions | 25 Marks
                  </p>
                  <p className="font-mono text-xs text-[#65B8FF]">
                    Final Rank / 150 Marks
                  </p>
                </div>
              </div>
              <p className="text-center text-xs text-[#A6ADC0]">
                All earlier marks carry forward • Ties resolved via sudden-death
                tie-breaker questions
              </p>
            </div>
          </section>
        )}

        {/* Eligibility & Participation */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
            Eligibility &amp; Participation Guidelines
          </h2>
          <ol className="list-decimal pl-5 space-y-2.5 text-sm sm:text-base text-[#A6ADC0] leading-relaxed">
            {rule.eligibilityAndParticipation.map((item) => (
              <li key={item} className="pl-1">
                {item}
              </li>
            ))}
          </ol>
        </section>

        {/* Suggested Topics / Themes */}
        {rule.suggestedTopics && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
              {rule.suggestedTopicsHeading}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#A6ADC0]">
              {rule.suggestedTopics.map((topic) => (
                <li
                  key={topic}
                  className="flex items-start gap-2 rounded-sm border border-[#D6AE55]/15 bg-[#10182B]/60 px-3.5 py-2.5"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#D6AE55] shrink-0 mt-0.5" />
                  <span>{topic}</span>
                </li>
              ))}
            </ul>
            {rule.suggestedTopicsNote && (
              <p className="text-sm italic text-[#A6ADC0]">
                {rule.suggestedTopicsNote}
              </p>
            )}
          </section>
        )}

        {/* Format & Technical Specifications Table */}
        {rule.specsRows && rule.specsTableHeaders && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
              {rule.specsTableHeading}
            </h2>
            <div className="overflow-x-auto rounded-sm border border-[#D6AE55]/25 bg-[#10182B]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#D6AE55]/20 bg-[#080D1B] font-mono text-xs uppercase tracking-wider text-[#D6AE55]">
                  <tr>
                    <th className="px-5 py-3.5">{rule.specsTableHeaders[0]}</th>
                    <th className="px-5 py-3.5">{rule.specsTableHeaders[1]}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D6AE55]/15">
                  {rule.specsRows.map((row) => (
                    <tr key={row.label}>
                      <td className="px-5 py-3.5 font-medium text-[#F5F3ED] whitespace-nowrap">
                        {row.label}
                      </td>
                      <td className="px-5 py-3.5 text-[#A6ADC0]">
                        {row.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Recommended Slide Structure (PPT) */}
        {rule.recommendedStructure && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
              {rule.recommendedStructureHeading}
            </h2>
            <ol className="list-decimal pl-5 space-y-2 text-sm sm:text-base text-[#A6ADC0] leading-relaxed">
              {rule.recommendedStructure.map((item) => (
                <li key={item} className="pl-1">
                  {item}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Competition-Specific Rules */}
        {rule.rulesList && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
              {rule.rulesHeading}
            </h2>
            <ol className="list-decimal pl-5 space-y-2.5 text-sm sm:text-base text-[#A6ADC0] leading-relaxed">
              {rule.rulesList.map((item) => (
                <li key={item} className="pl-1">
                  {item}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Quiz-Specific Sections (Elimination, Buzzer, Grand Finale, Prohibited Items) */}
        {rule.quizElimination && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
              D. Elimination and Qualification
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#A6ADC0] leading-relaxed">
              {rule.quizElimination.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {rule.quizBuzzerRules && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
              E. Buzzer Rules – Round IV
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#A6ADC0] leading-relaxed">
              {rule.quizBuzzerRules.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {rule.quizGrandFinale && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
              F. Grand Finale and Results
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#A6ADC0] leading-relaxed">
              {rule.quizGrandFinale.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {rule.quizProhibitedItems && (
          <section className="rounded-sm border border-red-500/35 bg-red-950/20 p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-red-300">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="font-serif text-2xl font-semibold text-[#F5F3ED]">
                G. Prohibited Items and Conduct
              </h2>
            </div>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#A6ADC0]">
              {rule.quizProhibitedItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Judging Criteria Table */}
        {rule.judgingCriteria && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F3ED]">
              {rule.judgingHeading}
            </h2>
            <div className="overflow-x-auto rounded-sm border border-[#D6AE55]/25 bg-[#10182B]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#D6AE55]/20 bg-[#080D1B] font-mono text-xs uppercase tracking-wider text-[#D6AE55]">
                  <tr>
                    <th className="px-5 py-3.5">Evaluation Criterion</th>
                    <th className="px-5 py-3.5 text-right">Marks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D6AE55]/15">
                  {rule.judgingCriteria.map((row) => {
                    const isTotal = row.criterion === "TOTAL";
                    return (
                      <tr
                        key={row.criterion}
                        className={
                          isTotal
                            ? "bg-[#080D1B]/70 font-semibold text-[#D6AE55]"
                            : ""
                        }
                      >
                        <td className="px-5 py-3.5">{row.criterion}</td>
                        <td className="px-5 py-3.5 text-right font-mono">
                          {row.marks}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {rule.judgingFootnote && (
              <p className="text-xs italic text-[#A6ADC0]">
                {rule.judgingFootnote}
              </p>
            )}
          </section>
        )}

        {/* Common General Instructions & Official Event Info */}
        <section className="rounded-sm border border-[#D6AE55]/25 bg-[#10182B]/70 p-6 sm:p-8 space-y-4">
          <p className="font-mono text-xs tracking-[0.2em] text-[#D6AE55] uppercase">
            General Instructions &amp; Administrative Details
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-[#A6ADC0] leading-relaxed">
            {GENERAL_INSTRUCTIONS.map((item) => (
              <li key={item} className="pl-1">
                {item}
              </li>
            ))}
          </ol>

          <div className="pt-4 border-t border-[#D6AE55]/15 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {OFFICIAL_EVENT_INFO.map((row) => (
              <div key={row.label} className="space-y-0.5">
                <p className="font-mono text-[10px] text-[#D6AE55] uppercase">
                  {row.label}
                </p>
                <p className="text-[#F5F3ED]">{row.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D6AE55]/20 pt-8">
          <Link
            href="/#competitions"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-[#A6ADC0] uppercase hover:text-[#D6AE55]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Competitions
          </Link>

          <Link
            href="/#register"
            className="inline-flex items-center gap-2 rounded-sm bg-[#D6AE55] px-6 py-3 font-mono text-xs font-semibold tracking-wider text-[#080D1B] uppercase hover:bg-[#e2be6c]"
          >
            Proceed to Registration
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </article>
    </div>
  );
}
