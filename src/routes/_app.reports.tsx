import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  ASSESSMENTS, JURISDICTIONS, PROFILES, REVIEW_STATUS_ORDER,
  type Jurisdiction, type Recommendation, type ReviewStatus,
} from "@/data/seed";
import { SectionHeader, StatCard, RecPill, RiskFlag, Tag } from "@/components/primitives";
import {
  applyFilters, computeMetrics, generateInsights,
  jurisdictionDistribution, monthlyTrend, profilePerformance,
  recommendationDistribution, recommendationVsDecision,
  reviewStatusDistribution, topMissingItems, topNoGoReasons, topOpenReviewFlags,
  formatCurrencyCompact,
} from "@/lib/portfolio-analytics";
import { fmtDate } from "@/lib/format";
import {
  AlertTriangle, ArrowRight, ArrowUpRight, BarChart3, Compass, Download,
  FileText, Lightbulb, Printer, ShieldAlert, Sparkles, Target,
} from "lucide-react";

interface ReportsSearch {
  j?: Jurisdiction | "all";
  rec?: Recommendation | "all";
  rev?: ReviewStatus | "all";
  p?: string | "all";
  since?: "30" | "90" | "180" | "all";
}

export const Route = createFileRoute("/_app/reports")({
  head: () => ({
    meta: [
      { title: "Reports & Portfolio Analytics — Contract Navigator" },
      { name: "description", content: "Executive analytics across the bid/no-bid portfolio: recommendation patterns, jurisdiction risk, review throughput, and readiness gaps." },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): ReportsSearch => ({
    j: (s.j as ReportsSearch["j"]) ?? "all",
    rec: (s.rec as ReportsSearch["rec"]) ?? "all",
    rev: (s.rev as ReportsSearch["rev"]) ?? "all",
    p: (s.p as ReportsSearch["p"]) ?? "all",
    since: (s.since as ReportsSearch["since"]) ?? "all",
  }),
  component: ReportsPage,
});

const SINCE_MAP: Record<NonNullable<ReportsSearch["since"]>, string | undefined> = {
  "30": "2026-04-12",
  "90": "2026-02-11",
  "180": "2025-11-13",
  "all": undefined,
};

function ReportsPage() {
  const search = useSearch({ from: "/_app/reports" });

  const filtered = useMemo(
    () =>
      applyFilters(ASSESSMENTS, {
        jurisdiction: search.j,
        recommendation: search.rec,
        reviewStatus: search.rev,
        profileId: search.p,
        since: SINCE_MAP[(search.since ?? "all") as keyof typeof SINCE_MAP],
      }),
    [search],
  );

  const m = useMemo(() => computeMetrics(filtered), [filtered]);
  const recDist = useMemo(() => recommendationDistribution(filtered), [filtered]);
  const jurDist = useMemo(() => jurisdictionDistribution(filtered), [filtered]);
  const revDist = useMemo(() => reviewStatusDistribution(filtered), [filtered]);
  const trend = useMemo(() => monthlyTrend(filtered), [filtered]);
  const noGoReasons = useMemo(() => topNoGoReasons(filtered), [filtered]);
  const openFlags = useMemo(() => topOpenReviewFlags(filtered), [filtered]);
  const gaps = useMemo(() => topMissingItems(filtered), [filtered]);
  const perf = useMemo(() => profilePerformance(filtered), [filtered]);
  const align = useMemo(() => recommendationVsDecision(filtered), [filtered]);
  const insights = useMemo(() => generateInsights(filtered), [filtered]);

  const recentlyDecided = useMemo(
    () =>
      [...filtered]
        .filter((a) => a.status === "Final" || a.reviewStatus === "Approved to Pursue" || a.reviewStatus === "Declined")
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 6),
    [filtered],
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Reports"
        title="Portfolio analytics & executive reporting"
        description="Decision patterns across pursuits, jurisdictions, and contractor profiles. Distinguishes AI recommendations from operational review outcomes."
        actions={
          <>
            <button
              type="button"
              onClick={() => typeof window !== "undefined" && window.print()}
              className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-2 text-xs font-medium hover:bg-surface-muted"
            >
              <Printer className="h-3.5 w-3.5" /> Print view
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-2 text-xs font-medium hover:bg-surface-muted">
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </>
        }
      />

      <FilterBar search={search} />

      {/* Top metric strip — separates recommendation, review, decision */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
        <StatCard label="Assessments" value={m.total} hint="In selected window" />
        <StatCard label="Go" value={m.go} accent="go" hint={`${pct(m.go, m.total)}% recommended`} />
        <StatCard label="Caution" value={m.caution} accent="caution" hint={`${pct(m.caution, m.total)}% conditional`} />
        <StatCard label="No-go" value={m.noGo} accent="nogo" hint={`${pct(m.noGo, m.total)}% declined by AI`} />
        <StatCard label="Approved to pursue" value={m.approved} accent="go" hint="Final internal decision" />
        <StatCard label="Pipeline value" value={formatCurrencyCompact(m.bidValue)} hint="GO + approved (lower bound)" />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
        <StatCard label="Pending review" value={m.pendingReview} hint="Awaiting reviewer action" />
        <StatCard label="Escalated" value={m.escalated} accent="nogo" hint="Approver decision needed" />
        <StatCard label="Declined" value={m.declined} hint="Final internal decline" />
        <StatCard label="Open flags" value={m.unresolvedFlags} accent="caution" hint="Across all assessments" />
        <StatCard label="Avg score" value={m.avgScore} hint="Composite 0–100" />
        <StatCard label="Avg risk" value={m.avgRisk} hint="Lower is better" />
      </div>

      {/* Insights */}
      <Panel title="Management insights" icon={<Lightbulb className="h-3.5 w-3.5" />} subtitle="Plain-language patterns derived from the filtered window">
        {insights.length === 0 ? (
          <div className="text-sm text-muted-foreground">No insights available for this view.</div>
        ) : (
          <ul className="space-y-2">
            {insights.map((s, i) => (
              <li key={i} className="flex items-start gap-2.5 rounded-sm border border-border bg-surface-muted/50 px-3 py-2.5 text-sm leading-relaxed">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* Distributions + trend */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Recommendation distribution" icon={<Target className="h-3.5 w-3.5" />}>
          <div className="space-y-3">
            {recDist.map((r) => (
              <DistRow
                key={r.key}
                label={r.key}
                count={r.count}
                pct={r.pct}
                tone={r.key === "GO" ? "bg-go" : r.key === "NO-GO" ? "bg-nogo" : "bg-caution"}
              />
            ))}
          </div>
        </Panel>

        <Panel title="Review status mix" icon={<Compass className="h-3.5 w-3.5" />} subtitle="Operational lifecycle, separate from AI recommendation">
          <div className="space-y-2.5">
            {revDist.filter((r) => r.count > 0).map((r) => (
              <DistRow key={r.key} label={r.key} count={r.count} pct={r.pct} tone="bg-primary" />
            ))}
          </div>
        </Panel>

        <Panel title="Jurisdiction mix" icon={<BarChart3 className="h-3.5 w-3.5" />}>
          <div className="space-y-2.5">
            {jurDist.filter((r) => r.count > 0).map((r) => (
              <DistRow key={r.key} label={r.key} count={r.count} pct={r.pct} tone="bg-foreground/70" />
            ))}
          </div>
        </Panel>
      </div>

      {/* Trend */}
      <Panel title="Pursuits over time" subtitle="Assessments created by month, by recommendation">
        {trend.length === 0 ? (
          <div className="text-sm text-muted-foreground">Not enough data to plot a trend.</div>
        ) : (
          <TrendChart data={trend} />
        )}
      </Panel>

      {/* Alignment matrix */}
      <Panel
        title="Recommendation vs. final decision"
        icon={<ShieldAlert className="h-3.5 w-3.5" />}
        subtitle="Where AI guidance and operational outcomes agree — and where they diverge"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="py-2 pr-3 font-medium">AI recommendation</th>
                <th className="px-3 py-2 text-right font-medium">Approved to pursue</th>
                <th className="px-3 py-2 text-right font-medium">Declined</th>
                <th className="px-3 py-2 text-right font-medium">In/Pending review</th>
                <th className="px-3 py-2 text-right font-medium">Draft</th>
                <th className="py-2 pl-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {align.map((row) => (
                <tr key={row.rec}>
                  <td className="py-2.5 pr-3"><RecPill rec={row.rec} /></td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-go">{row.approved || "—"}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-nogo">{row.declined || "—"}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums">{row.inReview || "—"}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-muted-foreground">{row.draft || "—"}</td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* Reasons + flags + gaps */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Top no-go / caution drivers" icon={<AlertTriangle className="h-3.5 w-3.5" />} subtitle="Recurring risk flags on non-GO assessments">
          {noGoReasons.length === 0 ? (
            <Empty>No no-go drivers in this window.</Empty>
          ) : (
            <ul className="space-y-2">
              {noGoReasons.map((r) => (
                <li key={r.label} className="flex items-center justify-between gap-3">
                  <RiskFlag severity={r.severity} label={r.label} />
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">×{r.count}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Open review flags" subtitle="Unresolved follow-ups across assessments">
          {openFlags.length === 0 ? (
            <Empty>No open flags in this window.</Empty>
          ) : (
            <ul className="space-y-2">
              {openFlags.map((r) => (
                <li key={r.label} className="flex items-center justify-between gap-3">
                  <RiskFlag severity={r.severity} label={r.label} />
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">×{r.count}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Most common readiness gaps" subtitle="Missing inputs that suppressed scoring confidence">
          {gaps.length === 0 ? (
            <Empty>No recurring readiness gaps.</Empty>
          ) : (
            <ul className="space-y-1.5">
              {gaps.map((g) => (
                <li key={g.label} className="flex items-center justify-between gap-3 rounded-sm border border-border bg-surface px-3 py-2 text-sm">
                  <span className="min-w-0 truncate">{g.label}</span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">×{g.count}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {/* Profile performance */}
      <Panel title="Contractor profile performance" subtitle="Pursuit volume, scoring strength, and decision outcomes by profile">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="py-2 pr-3 font-medium">Profile</th>
                <th className="px-3 py-2 text-right font-medium">Pursuits</th>
                <th className="px-3 py-2 text-right font-medium">Go rate</th>
                <th className="px-3 py-2 text-right font-medium">Avg score</th>
                <th className="px-3 py-2 text-right font-medium">Confidence</th>
                <th className="px-3 py-2 text-right font-medium">Approved</th>
                <th className="px-3 py-2 text-right font-medium">Declined</th>
                <th className="px-3 py-2 text-right font-medium">Open flags</th>
                <th className="px-3 py-2 text-right font-medium">Profile %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {perf.map((p) => (
                <tr key={p.profile.id}>
                  <td className="py-2.5 pr-3">
                    <Link to="/profiles/$id" params={{ id: p.profile.id }} className="font-medium hover:underline">
                      {p.profile.legalName}
                    </Link>
                    <div className="text-[11px] text-muted-foreground">{p.profile.businessType}</div>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums">{p.count || "—"}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums">{p.count ? `${p.goRate}%` : "—"}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums">{p.count ? p.avgScore : "—"}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums">{p.count ? p.avgConfidence : "—"}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-go">{p.approved || "—"}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-nogo">{p.declined || "—"}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums">{p.openFlags || "—"}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-muted-foreground">{p.profile.completeness}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* Saved / recent reports */}
      <Panel
        title="Recent executive reports"
        icon={<FileText className="h-3.5 w-3.5" />}
        subtitle="Decision memos generated from completed assessments"
      >
        <ul className="divide-y divide-border">
          {recentlyDecided.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-muted-foreground">{a.solicitation}</span>
                  <span className="text-[11px] text-muted-foreground">·</span>
                  <span className="text-[11px] text-muted-foreground">{a.jurisdiction}</span>
                  <span className="text-[11px] text-muted-foreground">·</span>
                  <span className="text-[11px] text-muted-foreground">{fmtDate(a.updatedAt)}</span>
                </div>
                <div className="mt-0.5 truncate text-sm font-medium">{a.title}</div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <RecPill rec={a.recommendation} />
                  {a.reviewStatus && <Tag>{a.reviewStatus}</Tag>}
                </div>
              </div>
              <Link
                to="/reports/$id"
                params={{ id: a.id }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-xs font-medium hover:bg-surface-muted"
              >
                Open memo <ArrowRight className="h-3 w-3" />
              </Link>
            </li>
          ))}
          {recentlyDecided.length === 0 && <Empty>No decided pursuits in this window.</Empty>}
        </ul>
      </Panel>
    </div>
  );
}

function pct(n: number, d: number) {
  if (!d) return 0;
  return Math.round((n / d) * 100);
}

function FilterBar({ search }: { search: ReportsSearch }) {
  const base = { className: "h-8 rounded-sm border border-border bg-surface px-2 text-xs" } as const;
  return (
    <form
      method="get"
      className="flex flex-wrap items-center gap-2 rounded-sm border border-border bg-surface px-3 py-2.5"
    >
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Filters</span>
      <select name="j" defaultValue={search.j} {...base}>
        <option value="all">All jurisdictions</option>
        {JURISDICTIONS.map((j) => <option key={j} value={j}>{j}</option>)}
      </select>
      <select name="rec" defaultValue={search.rec} {...base}>
        <option value="all">All recommendations</option>
        <option value="GO">GO</option>
        <option value="PURSUE WITH CAUTION">Pursue with caution</option>
        <option value="NO-GO">No-go</option>
      </select>
      <select name="rev" defaultValue={search.rev} {...base}>
        <option value="all">All review statuses</option>
        {REVIEW_STATUS_ORDER.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <select name="p" defaultValue={search.p} {...base}>
        <option value="all">All profiles</option>
        {PROFILES.map((p) => <option key={p.id} value={p.id}>{p.legalName}</option>)}
      </select>
      <select name="since" defaultValue={search.since} {...base}>
        <option value="all">All time</option>
        <option value="30">Last 30 days</option>
        <option value="90">Last 90 days</option>
        <option value="180">Last 180 days</option>
      </select>
      <button type="submit" className="rounded-sm bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90">
        Apply
      </button>
      <Link to="/reports" className="ml-auto text-xs text-muted-foreground hover:underline">Reset</Link>
    </form>
  );
}

function Panel({
  title, subtitle, icon, children,
}: { title: string; subtitle?: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="panel">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div className="min-w-0">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {icon}
            {title}
          </h3>
          {subtitle && <p className="mt-0.5 truncate text-[11px] text-muted-foreground/80">{subtitle}</p>}
        </div>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

function DistRow({ label, count, pct, tone }: { label: string; count: number; pct: number; tone: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="truncate">{label}</span>
        <span className="ml-2 shrink-0 font-mono tabular-nums text-muted-foreground">{count} · {pct}%</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className={`h-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-sm border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">{children}</div>;
}

function TrendChart({ data }: { data: { key: string; label: string; total: number; go: number; caution: number; noGo: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.total));
  return (
    <div className="space-y-3">
      <div className="flex items-end gap-3 overflow-x-auto pb-2">
        {data.map((d) => (
          <div key={d.key} className="flex w-14 shrink-0 flex-col items-center gap-1.5">
            <div className="flex h-32 w-full items-end gap-0.5">
              <Bar value={d.go} max={max} tone="bg-go" title={`${d.go} GO`} />
              <Bar value={d.caution} max={max} tone="bg-caution" title={`${d.caution} Caution`} />
              <Bar value={d.noGo} max={max} tone="bg-nogo" title={`${d.noGo} No-go`} />
            </div>
            <div className="text-[10px] text-muted-foreground">{d.label}</div>
            <div className="font-mono text-[10px] tabular-nums text-foreground">{d.total}</div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
        <Legend swatch="bg-go" label="GO" />
        <Legend swatch="bg-caution" label="Pursue with caution" />
        <Legend swatch="bg-nogo" label="No-go" />
      </div>
    </div>
  );
}

function Bar({ value, max, tone, title }: { value: number; max: number; tone: string; title: string }) {
  const h = value === 0 ? 0 : Math.max(8, (value / max) * 100);
  return (
    <div className="flex flex-1 items-end justify-center">
      <div title={title} className={`w-full rounded-t-sm ${tone}`} style={{ height: `${h}%` }} />
    </div>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-sm ${swatch}`} />
      {label}
    </span>
  );
}
