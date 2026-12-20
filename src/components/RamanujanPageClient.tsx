"use client";

import { useState } from "react";
import type { CompetitionTitle } from "@/types/event";
import type { RegistrationSuccessResponse } from "@/lib/validation";
import { RegistrationStatusProvider } from "@/components/RegistrationStatusProvider";
import { MathCanvas } from "@/components/MathCanvas";
import { MathCursor } from "@/components/MathCursor";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { CompetitionsSection } from "@/components/CompetitionsSection";
import { RewardsSection } from "@/components/RewardsSection";
import { HighlightsAndWhySection } from "@/components/HighlightsAndWhySection";
import { ScheduleSection } from "@/components/ScheduleSection";
import { RegistrationSection } from "@/components/RegistrationSection";
import { TeamSection } from "@/components/TeamSection";
import { WhatsAppContactSection } from "@/components/WhatsAppContactSection";
import { Footer } from "@/components/Footer";

interface RamanujanPageClientProps {
  initialServerTimeMs: number;
  initialIsClosed: boolean;
}

export function RamanujanPageClient({
  initialServerTimeMs,
  initialIsClosed,
}: RamanujanPageClientProps) {
  const [selectedCompetition, setSelectedCompetition] = useState<
    CompetitionTitle | ""
  >("");
  const [submittedData, setSubmittedData] = useState<
    RegistrationSuccessResponse["data"] | null
  >(null);

  const handleSelectCompetition = (title: CompetitionTitle) => {
    setSelectedCompetition(title);
    setSubmittedData(null);
  };

  return (
    <RegistrationStatusProvider
      initialServerTimeMs={initialServerTimeMs}
      initialIsClosed={initialIsClosed}
    >
      <div className="relative min-h-screen flex flex-col bg-[#080D1B] text-[#F5F3ED]">
      <MathCanvas />
      <MathCursor />
      <Navbar />

      <main id="main-content" className="relative z-10 flex-1">
        <HeroSection />
        <AboutSection />
        <CompetitionsSection onSelectCompetition={handleSelectCompetition} />
        <RewardsSection />
        <HighlightsAndWhySection />
        <ScheduleSection />
        <RegistrationSection
          selectedCompetition={selectedCompetition}
          onCompetitionChange={setSelectedCompetition}
          submittedData={submittedData}
          onSubmissionSuccess={setSubmittedData}
        />
        <TeamSection />
        <WhatsAppContactSection />
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
    </RegistrationStatusProvider>
  );
}
