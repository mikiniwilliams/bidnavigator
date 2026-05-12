// Multi-dimensional profile completeness, gap analysis, and staleness.
// Designed to make profile quality directly visible to the decision engine.

import type { ContractorProfile, ProfileExtended } from "@/data/seed";
import { PROFILE_EXTENDED, getAssessmentsForProfile } from "@/data/seed";
import { daysUntil } from "@/lib/format";

export type DimensionKey =
  | "identity"
  | "classification"
  | "capability"
  | "pastPerformance"
  | "operational"
  | "compliance"
  | "strategic";

export interface DimensionResult {
  key: DimensionKey;
  label: string;
  description: string;
  value: number; // 0-100
  missing: string[];
}

export interface ProfileHealth {
  overall: number;
  dimensions: DimensionResult[];
  gaps: { dimension: string; item: string; severity: "info" | "warn" | "critical" }[];
  strengths: string[];
  stale: boolean;
  staleDays: number;
  confidenceImpact: "none" | "minor" | "moderate" | "major";
  confidenceNote: string;
}

const filled = (v: unknown) =>
  Array.isArray(v) ? v.length > 0 : typeof v === "string" ? v.trim().length > 0 : v != null;

function score(checks: { ok: boolean; missing?: string }[]): { value: number; missing: string[] } {
  const passed = checks.filter((c) => c.ok).length;
  const value = Math.round((passed / checks.length) * 100);
  const missing = checks.filter((c) => !c.ok && c.missing).map((c) => c.missing!);
  return { value, missing };
}

export function computeProfileHealth(p: ContractorProfile): ProfileHealth {
  const ext: ProfileExtended | undefined = PROFILE_EXTENDED[p.id];

  const identity = score([
    { ok: filled(p.legalName), missing: "Legal business name" },
    { ok: filled(p.uei), missing: "UEI" },
    { ok: filled(p.cage), missing: "CAGE code" },
    { ok: filled(ext?.hqLocation), missing: "Headquarters location" },
    { ok: filled(ext?.website), missing: "Website" },
    { ok: !!ext && ext.yearsInBusiness > 0, missing: "Years in business" },
  ]);

  const classification = score([
    { ok: filled(p.businessType), missing: "Business type" },
    { ok: filled(p.certifications), missing: "Socioeconomic certifications" },
    { ok: filled(p.naics), missing: "NAICS codes" },
    { ok: filled(p.psc), missing: "PSC codes" },
  ]);

  const capability = score([
    { ok: filled(p.capabilities), missing: "Core capabilities" },
    { ok: filled(ext?.serviceLines), missing: "Service lines" },
    { ok: filled(ext?.industryFocus), missing: "Industry focus" },
    { ok: filled(ext?.targetAgencies), missing: "Target agencies" },
    { ok: filled(p.differentiators), missing: "Differentiators" },
  ]);

  const pastPerformance = score([
    { ok: (ext?.pastProjects?.length ?? 0) >= 1, missing: "At least one past project reference" },
    { ok: (ext?.pastProjects?.length ?? 0) >= 3, missing: "Three or more past project references" },
    { ok: filled(p.pastPerformance), missing: "Past performance narrative" },
    { ok: filled(ext?.agenciesServed), missing: "Agencies served" },
  ]);

  const operational = score([
    { ok: p.employees > 0, missing: "Employee count" },
    { ok: filled(p.revenueRange), missing: "Revenue range" },
    { ok: filled(p.geography), missing: "Geographic coverage" },
    { ok: (ext?.keyPersonnel?.length ?? 0) >= 1, missing: "Key personnel roster" },
    { ok: filled(ext?.staffingPosture), missing: "Staffing posture" },
    { ok: filled(ext?.surgeCapacity), missing: "Surge capacity statement" },
  ]);

  const compliance = score([
    { ok: filled(p.licenses), missing: "Licenses" },
    { ok: filled(p.clearances), missing: "Security clearances" },
    { ok: filled(ext?.bonding), missing: "Bonding capacity" },
    { ok: filled(ext?.insurance), missing: "Insurance coverage" },
    { ok: filled(p.complianceNotes), missing: "Compliance notes" },
    { ok: filled(p.vehicles), missing: "Contract vehicles" },
  ]);

  const strategic = score([
    { ok: filled(ext?.primaryJurisdictions), missing: "Primary jurisdictions" },
    { ok: filled(ext?.preferredContractSize), missing: "Preferred contract size" },
    { ok: filled(ext?.preferredOpportunityTypes), missing: "Preferred opportunity types" },
    { ok: filled(ext?.avoidWorkTypes), missing: "Avoid / non-target work types" },
    { ok: filled(ext?.bidStrategyNotes), missing: "Bid strategy notes" },
    { ok: filled(p.teamingPreferences), missing: "Teaming preferences" },
  ]);

  const dimensions: DimensionResult[] = [
    { key: "identity", label: "Identity", description: "Legal, registration, and contact baselines.", value: identity.value, missing: identity.missing },
    { key: "classification", label: "Classification", description: "Business type, set-aside posture, NAICS/PSC.", value: classification.value, missing: classification.missing },
    { key: "capability", label: "Capability", description: "Service lines, industry focus, differentiation.", value: capability.value, missing: capability.missing },
    { key: "pastPerformance", label: "Past performance", description: "Recency, breadth, and depth of contract history.", value: pastPerformance.value, missing: pastPerformance.missing },
    { key: "operational", label: "Operational capacity", description: "Staffing, key personnel, surge readiness.", value: operational.value, missing: operational.missing },
    { key: "compliance", label: "Compliance & credentials", description: "Licenses, clearances, bonding, insurance.", value: compliance.value, missing: compliance.missing },
    { key: "strategic", label: "Strategic positioning", description: "Pursuit criteria and target alignment.", value: strategic.value, missing: strategic.missing },
  ];

  const overall = Math.round(dimensions.reduce((s, d) => s + d.value, 0) / dimensions.length);

  // Surface top gaps, severity-weighted by dimension
  const dimSeverity: Record<DimensionKey, "info" | "warn" | "critical"> = {
    identity: "critical",
    classification: "critical",
    capability: "warn",
    pastPerformance: "warn",
    operational: "info",
    compliance: "warn",
    strategic: "info",
  };
  const gaps = dimensions
    .flatMap((d) => d.missing.map((m) => ({ dimension: d.label, item: m, severity: dimSeverity[d.key] })))
    .sort((a, b) =>
      a.severity === b.severity ? 0 : a.severity === "critical" ? -1 : b.severity === "critical" ? 1 : a.severity === "warn" ? -1 : 1,
    )
    .slice(0, 8);

  const strengths: string[] = [];
  if (capability.value >= 80) strengths.push("Capability profile is well-defined.");
  if (pastPerformance.value >= 80) strengths.push("Past performance is documented and current.");
  if (compliance.value >= 80) strengths.push("Compliance and credential posture is complete.");
  if ((ext?.keyPersonnel?.length ?? 0) >= 2) strengths.push(`${ext!.keyPersonnel.length} key personnel documented.`);
  if (p.certifications.length >= 3) strengths.push("Multiple active socioeconomic certifications.");
  if (p.clearances.length > 0) strengths.push("Cleared personnel on roster.");

  const stDays = -daysUntil(p.updatedAt);
  const stale = stDays > 90;

  let confidenceImpact: ProfileHealth["confidenceImpact"] = "none";
  if (overall < 60) confidenceImpact = "major";
  else if (overall < 75) confidenceImpact = "moderate";
  else if (overall < 88 || stale) confidenceImpact = "minor";

  const confidenceNote =
    confidenceImpact === "major"
      ? "Profile is materially incomplete. Recommendation confidence will be capped until critical gaps are closed."
      : confidenceImpact === "moderate"
      ? "Several decision-relevant fields are missing. Confidence will be reduced on this profile."
      : confidenceImpact === "minor"
      ? stale
        ? "Profile has not been refreshed in over 90 days. Verify before next pursuit."
        : "Profile is largely complete with minor gaps that may affect confidence."
      : "Profile is decision-ready.";

  return { overall, dimensions, gaps, strengths, stale, staleDays: stDays, confidenceImpact, confidenceNote };
}

export function getProfileAssessmentStats(profileId: string) {
  const list = getAssessmentsForProfile(profileId);
  return {
    total: list.length,
    go: list.filter((a) => a.recommendation === "GO").length,
    caution: list.filter((a) => a.recommendation === "PURSUE WITH CAUTION").length,
    nogo: list.filter((a) => a.recommendation === "NO-GO").length,
    lastJurisdictions: Array.from(new Set(list.map((a) => a.jurisdiction))),
  };
}
