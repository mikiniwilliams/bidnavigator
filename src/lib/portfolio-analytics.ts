// Pure, deterministic analytics derived from the seeded assessment data.
// SSR-safe: no Date.now(), no Math.random(), no locale-sensitive formatting.

import {
  ASSESSMENTS,
  JURISDICTIONS,
  PROFILES,
  REVIEW_STATUS_ORDER,
  getOpenFlagCount,
  type Assessment,
  type ContractorProfile,
  type Jurisdiction,
  type Recommendation,
  type ReviewStatus,
} from "@/data/seed";
import { parseISO } from "@/lib/format";

export type RecFilter = "all" | Recommendation;
export type ReviewFilter = "all" | ReviewStatus;

export interface AnalyticsFilters {
  jurisdiction?: Jurisdiction | "all";
  recommendation?: RecFilter;
  reviewStatus?: ReviewFilter;
  profileId?: string | "all";
  /** ISO yyyy-mm-dd, inclusive lower bound on createdAt */
  since?: string;
}

export function applyFilters(rows: Assessment[], f: AnalyticsFilters): Assessment[] {
  return rows.filter((a) => {
    if (f.jurisdiction && f.jurisdiction !== "all" && a.jurisdiction !== f.jurisdiction) return false;
    if (f.recommendation && f.recommendation !== "all" && a.recommendation !== f.recommendation) return false;
    if (f.reviewStatus && f.reviewStatus !== "all" && a.reviewStatus !== f.reviewStatus) return false;
    if (f.profileId && f.profileId !== "all" && a.profileId !== f.profileId) return false;
    if (f.since && a.createdAt < f.since) return false;
    return true;
  });
}

export interface PortfolioMetrics {
  total: number;
  go: number;
  caution: number;
  noGo: number;
  pendingReview: number;
  approved: number;
  declined: number;
  escalated: number;
  unresolvedFlags: number;
  avgRisk: number;
  avgScore: number;
  avgConfidence: number;
  bidValue: number; // GO + APPROVED bid value, in dollars (lower-bound parsed from estValue)
}

/** Parse the lower bound of an estValue label like "$28M ceiling / 5 yrs" into dollars. */
export function parseEstValueLower(text: string): number {
  const m = text.match(/\$([\d.]+)\s*(K|M|B)?/i);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  const unit = (m[2] || "").toUpperCase();
  const mult = unit === "B" ? 1_000_000_000 : unit === "M" ? 1_000_000 : unit === "K" ? 1_000 : 1;
  return Math.round(n * mult);
}

export function formatCurrencyCompact(n: number): string {
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n}`;
}

export function computeMetrics(rows: Assessment[]): PortfolioMetrics {
  const n = rows.length || 1;
  const go = rows.filter((a) => a.recommendation === "GO").length;
  const caution = rows.filter((a) => a.recommendation === "PURSUE WITH CAUTION").length;
  const noGo = rows.filter((a) => a.recommendation === "NO-GO").length;
  const pendingReview = rows.filter(
    (a) => a.reviewStatus === "Pending Review" || a.reviewStatus === "In Review" || a.reviewStatus === "Needs Clarification",
  ).length;
  const approved = rows.filter((a) => a.reviewStatus === "Approved to Pursue").length;
  const declined = rows.filter((a) => a.reviewStatus === "Declined").length;
  const escalated = rows.filter((a) => a.reviewStatus === "Escalated").length;
  const unresolvedFlags = rows.reduce((s, a) => s + getOpenFlagCount(a), 0);
  const avgRisk = Math.round(rows.reduce((s, a) => s + a.risk, 0) / n);
  const avgScore = Math.round(rows.reduce((s, a) => s + a.overall, 0) / n);
  const avgConfidence = Math.round(rows.reduce((s, a) => s + a.confidence, 0) / n);
  const bidValue = rows
    .filter((a) => a.recommendation === "GO" || a.reviewStatus === "Approved to Pursue")
    .reduce((s, a) => s + parseEstValueLower(a.estValue), 0);
  return {
    total: rows.length,
    go, caution, noGo,
    pendingReview, approved, declined, escalated,
    unresolvedFlags, avgRisk, avgScore, avgConfidence, bidValue,
  };
}

export interface DistItem<T extends string> { key: T; count: number; pct: number }

export function distributionBy<T extends string>(
  rows: Assessment[],
  getKey: (a: Assessment) => T,
  domain: readonly T[],
): DistItem<T>[] {
  const total = rows.length || 1;
  return domain.map((key) => {
    const count = rows.filter((a) => getKey(a) === key).length;
    return { key, count, pct: Math.round((count / total) * 100) };
  });
}

export function jurisdictionDistribution(rows: Assessment[]) {
  return distributionBy(rows, (a) => a.jurisdiction, JURISDICTIONS);
}

export function recommendationDistribution(rows: Assessment[]) {
  return distributionBy<Recommendation>(rows, (a) => a.recommendation, ["GO", "PURSUE WITH CAUTION", "NO-GO"]);
}

export function reviewStatusDistribution(rows: Assessment[]) {
  return distributionBy<ReviewStatus>(rows, (a) => (a.reviewStatus ?? "Draft") as ReviewStatus, REVIEW_STATUS_ORDER);
}

/** Top labeled occurrences across an array projection. */
export function topReasons(
  rows: Assessment[],
  pick: (a: Assessment) => { label: string; severity?: "low" | "med" | "high" }[],
  limit = 6,
): { label: string; count: number; severity: "low" | "med" | "high" }[] {
  const map = new Map<string, { count: number; severity: "low" | "med" | "high" }>();
  for (const a of rows) {
    for (const item of pick(a)) {
      const cur = map.get(item.label) ?? { count: 0, severity: "low" as const };
      cur.count += 1;
      if (item.severity === "high" || cur.severity === "high") cur.severity = "high";
      else if (item.severity === "med" || cur.severity === "med") cur.severity = "med";
      map.set(item.label, cur);
    }
  }
  return [...map.entries()]
    .map(([label, v]) => ({ label, ...v }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function topRiskFlags(rows: Assessment[], limit = 6) {
  return topReasons(rows, (a) => a.riskFlags, limit);
}

export function topNoGoReasons(rows: Assessment[], limit = 6) {
  return topReasons(rows.filter((a) => a.recommendation !== "GO"), (a) => a.riskFlags, limit);
}

export function topMissingItems(rows: Assessment[], limit = 6): { label: string; count: number }[] {
  const map = new Map<string, number>();
  for (const a of rows) for (const m of a.missing) map.set(m, (map.get(m) ?? 0) + 1);
  return [...map.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count).slice(0, limit);
}

export function topOpenReviewFlags(rows: Assessment[], limit = 6) {
  const map = new Map<string, { count: number; severity: "low" | "med" | "high" }>();
  for (const a of rows) {
    for (const f of a.flags ?? []) {
      if (f.status === "Resolved" || f.status === "Waived") continue;
      const cur = map.get(f.title) ?? { count: 0, severity: "low" as const };
      cur.count += 1;
      if (f.severity === "high" || cur.severity === "high") cur.severity = "high";
      else if (f.severity === "med" || cur.severity === "med") cur.severity = "med";
      map.set(f.title, cur);
    }
  }
  return [...map.entries()].map(([label, v]) => ({ label, ...v })).sort((a, b) => b.count - a.count).slice(0, limit);
}

export interface ProfilePerformance {
  profile: ContractorProfile;
  count: number;
  goRate: number; // 0-100
  avgScore: number;
  avgConfidence: number;
  approved: number;
  declined: number;
  openFlags: number;
}

export function profilePerformance(rows: Assessment[]): ProfilePerformance[] {
  return PROFILES.map((p) => {
    const mine = rows.filter((a) => a.profileId === p.id);
    const n = mine.length || 1;
    return {
      profile: p,
      count: mine.length,
      goRate: Math.round((mine.filter((a) => a.recommendation === "GO").length / n) * 100),
      avgScore: Math.round(mine.reduce((s, a) => s + a.overall, 0) / n),
      avgConfidence: Math.round(mine.reduce((s, a) => s + a.confidence, 0) / n),
      approved: mine.filter((a) => a.reviewStatus === "Approved to Pursue").length,
      declined: mine.filter((a) => a.reviewStatus === "Declined").length,
      openFlags: mine.reduce((s, a) => s + getOpenFlagCount(a), 0),
    };
  }).sort((a, b) => b.count - a.count);
}

/** Monthly buckets of count + GO count from createdAt. SSR-safe via parseISO. */
export interface TrendBucket { key: string; label: string; total: number; go: number; caution: number; noGo: number }

export function monthlyTrend(rows: Assessment[]): TrendBucket[] {
  const buckets = new Map<string, TrendBucket>();
  for (const a of rows) {
    const { y, m } = parseISO(a.createdAt);
    if (!y || !m) continue;
    const key = `${y}-${String(m).padStart(2, "0")}`;
    const label = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1] + ` ’${String(y).slice(2)}`;
    const b = buckets.get(key) ?? { key, label, total: 0, go: 0, caution: 0, noGo: 0 };
    b.total += 1;
    if (a.recommendation === "GO") b.go += 1;
    else if (a.recommendation === "NO-GO") b.noGo += 1;
    else b.caution += 1;
    buckets.set(key, b);
  }
  return [...buckets.values()].sort((a, b) => a.key.localeCompare(b.key));
}

/** Recommendation vs final operational decision — the "do they agree?" matrix. */
export interface AlignmentRow { rec: Recommendation; approved: number; declined: number; inReview: number; draft: number; total: number }

export function recommendationVsDecision(rows: Assessment[]): AlignmentRow[] {
  const recs: Recommendation[] = ["GO", "PURSUE WITH CAUTION", "NO-GO"];
  return recs.map((rec) => {
    const mine = rows.filter((a) => a.recommendation === rec);
    return {
      rec,
      approved: mine.filter((a) => a.reviewStatus === "Approved to Pursue").length,
      declined: mine.filter((a) => a.reviewStatus === "Declined").length,
      inReview: mine.filter(
        (a) =>
          a.reviewStatus === "Pending Review" ||
          a.reviewStatus === "In Review" ||
          a.reviewStatus === "Needs Clarification" ||
          a.reviewStatus === "Escalated",
      ).length,
      draft: mine.filter((a) => !a.reviewStatus || a.reviewStatus === "Draft").length,
      total: mine.length,
    };
  });
}

/**
 * Plain-language insight strings derived from the current filter window.
 * These are deterministic (no randomness) and only emitted when supported by data.
 */
export function generateInsights(rows: Assessment[]): string[] {
  const out: string[] = [];
  if (rows.length === 0) return ["No assessments match the current filters."];

  const noGoReasons = topNoGoReasons(rows, 3);
  if (noGoReasons.length) {
    const phrase = noGoReasons.slice(0, 3).map((r) => r.label.toLowerCase()).join(", ");
    out.push(
      `No-go and caution outcomes are most often driven by ${phrase}. Closing these gaps would unlock the next tier of pursuits.`,
    );
  }

  // Highest-risk jurisdiction by avg risk among rows w/ ≥ 1 assessment
  const byJur = JURISDICTIONS.map((j) => {
    const mine = rows.filter((a) => a.jurisdiction === j);
    return {
      j,
      count: mine.length,
      avgRisk: mine.length ? Math.round(mine.reduce((s, a) => s + a.risk, 0) / mine.length) : 0,
      cautionShare: mine.length
        ? Math.round((mine.filter((a) => a.recommendation !== "GO").length / mine.length) * 100)
        : 0,
    };
  }).filter((r) => r.count > 0);
  if (byJur.length) {
    const worst = [...byJur].sort((a, b) => b.avgRisk - a.avgRisk)[0];
    if (worst && worst.avgRisk >= 50) {
      out.push(
        `${worst.j} shows the highest risk concentration this window (avg risk ${worst.avgRisk}, ${worst.cautionShare}% non-GO). Jurisdiction-specific certification and preference programs are the dominant pattern.`,
      );
    }
  }

  // Profile with disproportionate low-confidence
  const perf = profilePerformance(rows).filter((p) => p.count > 0);
  const weakest = [...perf].sort((a, b) => a.avgConfidence - b.avgConfidence)[0];
  if (weakest && weakest.avgConfidence < 75 && perf.length > 1) {
    out.push(
      `${weakest.profile.legalName} carries the lowest average confidence (${weakest.avgConfidence}). Profile completeness is ${weakest.profile.completeness}% — strengthening past performance and jurisdiction certifications would lift downstream scoring.`,
    );
  }

  // Escalations
  const escalated = rows.filter((a) => a.reviewStatus === "Escalated");
  if (escalated.length) {
    const labels = topOpenReviewFlags(escalated, 2).map((f) => f.label.toLowerCase());
    if (labels.length) {
      out.push(
        `${escalated.length} escalation${escalated.length === 1 ? "" : "s"} are open, clustering around ${labels.join(" and ")}. These need an approver decision before the next pipeline review.`,
      );
    } else {
      out.push(`${escalated.length} escalation${escalated.length === 1 ? "" : "s"} are awaiting approver decision.`);
    }
  }

  // Recommendation vs decision divergence
  const align = recommendationVsDecision(rows);
  const goReviewing = align.find((r) => r.rec === "GO");
  if (goReviewing && goReviewing.inReview + goReviewing.draft > 0 && goReviewing.total > 0) {
    out.push(
      `${goReviewing.inReview + goReviewing.draft} GO recommendations have not yet received a final internal decision — review throughput, not analysis, is the current bottleneck.`,
    );
  }

  return out;
}

export const ALL_ASSESSMENTS = ASSESSMENTS;
