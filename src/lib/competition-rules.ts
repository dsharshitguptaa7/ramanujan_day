import type { CompetitionTitle } from "@/types/event";
import { REGISTRATION_DEADLINE_DISPLAY } from "@/lib/registration-deadline";

export type CompetitionSlug =
  | "ai-film-making"
  | "poster-making"
  | "mathematics-quiz"
  | "ppt-presentation";

export interface RuleTableRow {
  label: string;
  value: string;
}

export interface JudgingCriterionRow {
  criterion: string;
  marks: number | string;
}

export interface QuizRoundRow {
  round: string;
  title: string;
  questions: string;
  marks: string;
  timePerQuestion: string;
  roundTime: string;
}

export interface CompetitionRuleBook {
  slug: CompetitionSlug;
  competitionTitle: CompetitionTitle;
  officialTitle: string;
  sectionLabel: string;
  themeOrSubtitle: string;
  strictNotice?: {
    title: string;
    body: string;
  };
  quickHighlights: {
    eligibility: string;
    participation: string;
    teamSize: string;
    registrationFee: string;
    submissionMode: string;
    language?: string;
    evaluationSummary: string;
  };
  eligibilityAndParticipation: string[];
  suggestedTopicsHeading?: string;
  suggestedTopics?: string[];
  suggestedTopicsNote?: string;
  specsTableHeading?: string;
  specsTableHeaders?: [string, string];
  specsRows?: RuleTableRow[];
  recommendedStructureHeading?: string;
  recommendedStructure?: string[];
  rulesHeading?: string;
  rulesList?: string[];
  judgingHeading?: string;
  judgingCriteria?: JudgingCriterionRow[];
  judgingFootnote?: string;
  // Quiz-specific structured data
  quizAtAGlance?: {
    rounds: string;
    totalQuestions: string;
    maximumMarks: string;
    indicativeDuration: string;
  };
  quizRounds?: QuizRoundRow[];
  quizRoundNote?: string;
  quizElimination?: string[];
  quizBuzzerRules?: string[];
  quizGrandFinale?: string[];
  quizProhibitedItems?: string[];
}

export const GENERAL_INSTRUCTIONS: string[] = [
  "Registration must be completed within the deadline announced by the organizing committee.",
  "Participants must provide accurate personal, academic and institutional details.",
  "No advance PPT or AI Film file submission is required. Carry the final file on a pen drive.",
  "Participants must bring their own pen drive and ensure that files are ready to play.",
  "Participants must report at the venue and follow the schedule and instructions issued by event coordinators.",
  "Participants are responsible for ensuring that submitted files are complete, playable and in the required format.",
  "All external sources, quotations, data and third-party materials must be appropriately acknowledged.",
  "Plagiarism, impersonation, misrepresentation, misconduct or violation of the rules may result in disqualification.",
  "The organizing committee may make reasonable changes to the schedule, venue or operational arrangements. Changes will be communicated to participants.",
  "The decision of the judges, quizmaster and organizing committee, within their respective roles, shall be final.",
];

export const OFFICIAL_EVENT_INFO: RuleTableRow[] = [
  { label: "Event Date", value: "22 December 2026 (Tuesday)" },
  {
    label: "Registration Deadline",
    value: REGISTRATION_DEADLINE_DISPLAY,
  },
  {
    label: "Venue",
    value:
      "Mini Auditorium, School of Basic Sciences, Chhatrapati Shahu Ji Maharaj University, Kanpur",
  },
  {
    label: "PPT & AI Film Files",
    value:
      "No separate advance submission deadline. Participants must bring their final PPT presentation or AI Film in their own pen drive, tested and ready to play.",
  },
];

export const COMPETITION_RULES: Record<CompetitionSlug, CompetitionRuleBook> = {
  "ppt-presentation": {
    slug: "ppt-presentation",
    competitionTitle: "PPT Presentation Competition",
    officialTitle: "Mathematical PPT Presentation",
    sectionLabel: "SECTION 01",
    themeOrSubtitle:
      "Theme: Mathematics – From Ramanujan to Artificial Intelligence",
    quickHighlights: {
      eligibility: "CSJMU UG & PG students",
      participation: "Individual or Team",
      teamSize: "Maximum 2 students",
      registrationFee: "Completely FREE",
      submissionMode: "Carry final .ppt / .pptx on own pen drive (no advance upload)",
      language: "Hindi or English",
      evaluationSummary: "100 Marks across 6 judging criteria",
    },
    eligibilityAndParticipation: [
      "Open to undergraduate (UG) and postgraduate (PG) students (CSJMU students only).",
      "Participation may be individual or in a team of maximum two members.",
      "Each participant/team may submit only one presentation.",
      "The presentation must address a mathematical concept, discovery, application or research-oriented topic.",
      "The work must be original. Plagiarism or unattributed material may lead to disqualification.",
    ],
    suggestedTopicsHeading: "Suggested Mathematical Topics",
    suggestedTopics: [
      "Contributions of Srinivasa Ramanujan to Mathematics",
      "Applications of Mathematics in Artificial Intelligence",
      "Mathematics in Cryptography and Cybersecurity",
      "Number Theory and real-world applications",
      "Mathematics in Space Science and Astronomy",
      "Mathematics in Data Science and Machine Learning",
      "Patterns, Symmetry and Infinity",
      "Mathematics in Everyday Life",
      "Ancient Indian Mathematics",
      "The Future of Mathematics in Science and Technology",
    ],
    suggestedTopicsNote:
      "Participants may propose another relevant topic, subject to approval by the organizing committee.",
    specsTableHeading: "Format and Technical Specifications",
    specsTableHeaders: ["PARAMETER", "INSTRUCTION"],
    specsRows: [
      {
        label: "File format",
        value: "PowerPoint (.ppt / .pptx); PDF backup recommended.",
      },
      {
        label: "Slide limit",
        value: "Minimum 6 and maximum 12 slides, including title and references.",
      },
      {
        label: "Presentation time",
        value: "7 minutes + 2 minutes for Q&A.",
      },
      { label: "Language", value: "Hindi or English." },
      { label: "Slide ratio", value: "16:9 widescreen." },
      {
        label: "Font size",
        value: "20 pt minimum recommended for main content.",
      },
      {
        label: "File carriage",
        value:
          "No advance file submission is required. Carry the final presentation on your own pen drive.",
      },
    ],
    recommendedStructureHeading: "Recommended Slide Structure",
    recommendedStructure: [
      "Title: Topic, participant name(s), department and institution.",
      "Introduction: Topic background and purpose.",
      "Background: Relevant mathematical concepts and fundamentals.",
      "Main content: Explanation, analysis or discussion.",
      "Mathematical demonstration: Equations, models, diagrams or examples.",
      "Applications: Practical or real-world uses.",
      "Innovation/analysis: Observations or unique perspective.",
      "Conclusion: Key findings.",
      "References: Books, research papers, websites and other sources used.",
    ],
    rulesHeading: "Presentation-Day Rules & AI Usage Guidelines",
    rulesList: [
      "Report at least 30 minutes before the scheduled presentation.",
      "Carry the PPT on a USB drive (pen drive) and keep a backup copy.",
      "The committee will arrange the presentation system and projector, subject to venue availability.",
      "Each team receives 7 minutes to present and 2 minutes for questions. A warning may be given one minute before time ends.",
      "All team members must understand the work and be prepared to answer questions.",
      "Present in your own words; reading directly from slides throughout is discouraged.",
      "AI tools may be used for research assistance, language improvement or slide design. Participants are responsible for verifying all mathematical content.",
      "Fabricated data, false mathematical claims, plagiarism or misrepresentation may result in disqualification.",
      "The judging panel and organizing committee's decision will be final.",
    ],
    judgingHeading: "Judging Criteria – 100 Marks",
    judgingCriteria: [
      { criterion: "Subject knowledge and mathematical accuracy", marks: 25 },
      { criterion: "Content quality and research", marks: 20 },
      { criterion: "Presentation and communication", marks: 20 },
      { criterion: "Creativity and originality", marks: 15 },
      { criterion: "Practical applications / innovation", marks: 10 },
      { criterion: "Question-and-answer session", marks: 10 },
      { criterion: "TOTAL", marks: 100 },
    ],
  },

  "poster-making": {
    slug: "poster-making",
    competitionTitle: "Poster Making Competition",
    officialTitle: "Mathematical Poster Making (Handmade Only)",
    sectionLabel: "SECTION 02",
    themeOrSubtitle:
      "Theme: The Beauty, Creativity and Power of Mathematics",
    strictNotice: {
      title: "STRICT REQUIREMENT: HANDMADE POSTERS ONLY",
      body: "This is strictly a handmade poster competition. Digital posters, computer-generated designs, computer-printed text, digitally printed images, and digitally printed artwork are not permitted and will not be considered.",
    },
    quickHighlights: {
      eligibility: "CSJMU UG & PG students",
      participation: "Individual or Team",
      teamSize: "Maximum 2 students",
      registrationFee: "Completely FREE",
      submissionMode:
        "Bring an A2 handmade poster (outline or up to 50% pre-completed) and finish at least 50% at the venue",
      language: "Hindi or English",
      evaluationSummary: "100 Marks across 6 judging criteria",
    },
    eligibilityAndParticipation: [
      "Open to undergraduate (UG) and postgraduate (PG) students (CSJMU students only).",
      "Participation is individual or in a team of maximum two members; each participant may submit one poster.",
      "Only handmade posters will be accepted. Digital posters, computer-generated designs and digitally printed artwork are not permitted.",
      "The poster must communicate a mathematical concept, theory, discovery or application.",
      "The work must be original and prepared by the participant.",
    ],
    suggestedTopicsHeading: "Suggested Themes",
    suggestedTopics: [
      "Srinivasa Ramanujan: The Man Who Knew Infinity",
      "Mathematics – The Language of the Universe",
      "Mathematics in Artificial Intelligence",
      "The Magic of Numbers and Number Theory",
      "Mathematics in Nature and Everyday Life",
      "Geometry, Symmetry and Patterns",
      "Mathematics and Space Exploration",
      "Mathematics in Cryptography and Cybersecurity",
      "Infinity, Pi and the Golden Ratio",
      "Mathematics: The Foundation of Modern Technology",
    ],
    suggestedTopicsNote:
      "Participants may propose another relevant mathematics-related theme.",
    specsTableHeading: "Poster Specifications",
    specsTableHeaders: ["PARAMETER", "INSTRUCTION"],
    specsRows: [
      {
        label: "Poster type",
        value: "Handmade only; created manually by the participant.",
      },
      { label: "Paper size", value: "A2 – 42.0 × 59.4 cm." },
      { label: "Orientation", value: "Portrait or landscape." },
      { label: "Language", value: "Hindi or English." },
      {
        label: "Permitted materials",
        value:
          "Drawing/chart paper, pencils, colors, markers, paints and other hand-applied art materials.",
      },
      {
        label: "Submission",
        value:
          "Physical poster (pre-drawn outline or up to 50% pre-completed; never fully completed) to be brought to the venue by the announced reporting time and finished on-site.",
      },
    ],
    rulesHeading: "Preparation and Submission Rules",
    rulesList: [
      "Prepare the poster independently by hand.",
      "Include a clear and meaningful title related to the selected theme.",
      "All mathematical formulas, diagrams, labels, facts and illustrations must be accurate.",
      "Keep the content concise, readable and logically arranged; avoid overcrowding.",
      "Mention participant name, department, institution and selected theme on the poster or on an identification slip as instructed.",
      "Mention sources for external facts, quotations or ideas.",
      "Computer-printed text, digitally printed images, photographs or computer-generated poster layouts are not permitted as the main poster content. Use hand-drawn illustrations and lettering.",
      "Rulers, geometry instruments and ordinary art materials may be used. The overall design and content must be created manually.",
      "Do not submit previously published, copied or third-party posters as original work.",
      "Participants are allowed to bring a pre-drawn outline or basic sketch of their poster, or a poster that is up to 50% completed before the competition.",
      "Bringing a fully completed poster is strictly not permitted; at least 50% of the poster's creative work must be completed at the competition venue.",
      "Final colouring, detailing, finishing and creative presentation must be done during the competition at the venue.",
      "The committee may reject entries that do not meet these specifications.",
    ],
    judgingHeading: "Judging Criteria – 100 Marks",
    judgingCriteria: [
      { criterion: "Mathematical accuracy and relevance", marks: 25 },
      { criterion: "Creativity and originality", marks: 25 },
      { criterion: "Visual design and presentation", marks: 20 },
      { criterion: "Clarity of message", marks: 15 },
      { criterion: "Innovation and practical application", marks: 10 },
      { criterion: "Overall impact", marks: 5 },
      { criterion: "TOTAL", marks: 100 },
    ],
    judgingFootnote:
      "Important: This is a handmade poster competition only. Digital poster files and digitally printed poster submissions will not be considered. The committee may clarify acceptable materials before the event.",
  },

  "ai-film-making": {
    slug: "ai-film-making",
    competitionTitle: "AI Film Making Competition",
    officialTitle: "AI Film Making Competition – The Infinite Mind",
    sectionLabel: "SECTION 03 • AI CINEMA SHOWCASE",
    themeOrSubtitle:
      "The Life, Legacy & Mathematical Genius of Srinivasa Ramanujan",
    quickHighlights: {
      eligibility: "CSJMU students only",
      participation: "Individual or Team",
      teamSize: "Maximum 2 students",
      registrationFee: "Completely FREE",
      submissionMode:
        "Carry final playable MP4 (8–10 min, 16:9, 1080p) on own pen drive",
      language: "Hindi or English",
      evaluationSummary: "100 Marks across 5 judging criteria",
    },
    eligibilityAndParticipation: [
      "The competition is open to CSJMU students only.",
      "Participation may be individual or in a team of maximum two students.",
      "Each participant/team may submit one film entry.",
      "The film must be based on Srinivasa Ramanujan's life, mathematical contributions, legacy or relevance in the AI era.",
    ],
    specsTableHeading: "Film Format and Technical Requirements",
    specsTableHeaders: ["PARAMETER", "SPECIFICATION"],
    specsRows: [
      { label: "Duration", value: "8–10 minutes." },
      { label: "Language", value: "Hindi or English." },
      { label: "File format", value: "MP4." },
      { label: "Orientation", value: "Landscape, 16:9." },
      { label: "Resolution", value: "Minimum 1080p recommended." },
      { label: "AI-generated visuals", value: "Compulsory." },
      { label: "AI-generated narration", value: "Compulsory." },
      { label: "Editing", value: "Manual editing is permitted." },
      {
        label: "File carriage",
        value:
          "No advance file submission is required. Carry the final playable MP4 file on your own pen drive.",
      },
    ],
    suggestedTopicsHeading: "Suggested Topics",
    suggestedTopics: [
      "The life and journey of Srinivasa Ramanujan",
      "Ramanujan's mathematical contributions",
      "The story and significance of 1729",
      "Ramanujan's legacy and influence on modern mathematics",
      "Ramanujan in the age of Artificial Intelligence",
      "How Ramanujan's ideas connect with present-day mathematical research",
    ],
    rulesHeading: "Rules and Production Guidelines",
    rulesList: [
      "The film must have a clear storyline, central idea and meaningful connection to the stated theme.",
      "AI-generated visuals and AI-generated narration are mandatory. Both must be meaningfully incorporated into the final film.",
      "Manual editing, transitions, subtitles, sound mixing and post-production are permitted.",
      "Participants may use AI tools for script development, visual generation, voice generation and editing assistance.",
      "All historical facts, dates, mathematical statements, equations and explanations must be checked for accuracy. Particular care should be taken while presenting Ramanujan's life and the mathematical story of 1729.",
      "The submitted film must be the team's original creative work. Reusing another creator's complete film or submitting an uncredited work is not allowed.",
      "Use only music, images, footage, fonts and other assets that the participant has created, has permission to use, or may lawfully use. Give credits where required.",
      "The film must not contain offensive, discriminatory, defamatory or otherwise inappropriate content.",
      "Participants should retain the original project files and be prepared to explain their creative process and use of AI tools if requested.",
      "Bring a playable MP4 file. Participants should keep a backup copy and ensure that audio and visuals work correctly before the event.",
    ],
    judgingHeading: "Judging Criteria – 100 Marks",
    judgingCriteria: [
      { criterion: "Creativity and originality", marks: 25 },
      { criterion: "Storytelling and concept", marks: 20 },
      { criterion: "Effective use of AI tools", marks: 20 },
      { criterion: "Mathematical accuracy and relevance", marks: 20 },
      { criterion: "Video quality, editing and presentation", marks: 15 },
      { criterion: "TOTAL", marks: 100 },
    ],
  },

  "mathematics-quiz": {
    slug: "mathematics-quiz",
    competitionTitle: "Mathematics Quiz Competition",
    officialTitle: "Ramanujan Mathematical Quiz 2026",
    sectionLabel: "SECTION 04",
    themeOrSubtitle:
      "Format: Elimination-Based Competition — 5 Rounds • 30 Questions • 150 Marks",
    quickHighlights: {
      eligibility: "CSJMU students only",
      participation: "Individual (single-member) or Team",
      teamSize: "Maximum 2 students",
      registrationFee: "Completely FREE",
      submissionMode: "On-site 5-round quiz (official answer & rough sheets provided)",
      evaluationSummary: "150 Marks cumulative across 5 rounds (Winner & Runner-up)",
    },
    quizAtAGlance: {
      rounds: "5",
      totalQuestions: "30",
      maximumMarks: "150",
      indicativeDuration: "50–55 minutes",
    },
    quizRounds: [
      {
        round: "I",
        title: "The Ramanujan Legacy",
        questions: "6",
        marks: "30",
        timePerQuestion: "30 sec",
        roundTime: "6 min",
      },
      {
        round: "II",
        title: "Mathematical Quest",
        questions: "6",
        marks: "30",
        timePerQuestion: "45 sec",
        roundTime: "8 min",
      },
      {
        round: "III",
        title: "Computational Challenge",
        questions: "6",
        marks: "30",
        timePerQuestion: "90 sec",
        roundTime: "10 min",
      },
      {
        round: "IV",
        title: "The Ultimate Buzzer",
        questions: "7",
        marks: "35",
        timePerQuestion: "15 sec*",
        roundTime: "8 min",
      },
      {
        round: "V",
        title: "Brain Booster – Grand Finale",
        questions: "5",
        marks: "25",
        timePerQuestion: "90 sec",
        roundTime: "10 min",
      },
    ],
    quizRoundNote:
      "*In Round IV, the 15-second answer time begins after the participant is recognized by the quizmaster.",
    eligibilityAndParticipation: [
      "Individual entries (single-member teams) and teams of up to two members are allowed (CSJMU students only). Each team must appoint a captain. No member changes are permitted after the quiz begins.",
      "In Rounds I, II, III and V, participants answer simultaneously on official answer sheets. The organizing committee will provide rough sheets for calculations; participants may not use their own rough sheets.",
      "Quiet discussion within a team is permitted in the simultaneous-answer rounds.",
      "Submit one final answer within the time limit. Correct answer: +5 marks. Incorrect, late or unattempted answer: 0 marks. There is no negative marking in these rounds.",
    ],
    quizElimination: [
      "After Round III, the overall top 50% of entries (rounded up, with at least four if available) advance to Round IV, based on the first 90 marks.",
      "After Round IV, the overall top four teams/entries qualify for Brain Booster, based on cumulative marks out of 125. All earlier marks carry forward.",
      "Ties at a qualification cutoff or in the final ranking are resolved through sudden-death questions. Tie-breaker scores do not count towards the total.",
    ],
    quizBuzzerRules: [
      "Buzz only when permitted by the quizmaster.",
      "The first recognized participant must answer within 15 seconds.",
      "Correct answer: +5 marks. Incorrect answer or timeout after buzzing: −3 marks. No buzz: 0 marks.",
      "The quizmaster may reopen an unanswered or incorrectly answered question for the remaining eligible entries. Buzzer-priority decisions are final.",
    ],
    quizGrandFinale: [
      "Brain Booster consists of five challenging but time-bound calculation and reasoning questions. Each question carries 5 marks.",
      "Finalists answer simultaneously.",
      "Final rankings are based on cumulative marks out of 150.",
      "Gifts will be awarded to the top two entries: Winner and Runner-up. The organizing committee's decision is final.",
    ],
    quizProhibitedItems: [
      "Calculators, mobile phones, smartwatches, personal notes and outside assistance are not permitted during the quiz.",
      "Misconduct or attempts to obtain outside assistance may result in disqualification.",
      "Participants must follow the quizmaster's instructions.",
    ],
  },
};

export function getRuleBookBySlug(
  slug: string
): CompetitionRuleBook | undefined {
  if (slug in COMPETITION_RULES) {
    return COMPETITION_RULES[slug as CompetitionSlug];
  }
  return undefined;
}

export function getRuleSlugByTitle(
  title: CompetitionTitle | string
): CompetitionSlug | undefined {
  const entry = Object.values(COMPETITION_RULES).find(
    (r) => r.competitionTitle === title
  );
  return entry?.slug;
}
