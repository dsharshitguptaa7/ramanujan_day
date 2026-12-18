import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  COMPETITION_RULES,
  getRuleBookBySlug,
} from "@/lib/competition-rules";
import { CompetitionRulesView } from "@/components/CompetitionRulesView";

export function generateStaticParams() {
  return Object.keys(COMPETITION_RULES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const rule = getRuleBookBySlug(slug);
  if (!rule) {
    return { title: "Competition Rules | Ramanujan Day 2026" };
  }
  return {
    title: `${rule.competitionTitle} Rules & Guidelines | Ramanujan Day 2026`,
    description: `${rule.officialTitle} — ${rule.themeOrSubtitle}. Official rules, eligibility, and evaluation criteria for Ramanujan Day 2026 at CSJMU Kanpur.`,
  };
}

export default async function CompetitionRuleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const rule = getRuleBookBySlug(slug);

  if (!rule) {
    notFound();
  }

  return <CompetitionRulesView rule={rule} />;
}
