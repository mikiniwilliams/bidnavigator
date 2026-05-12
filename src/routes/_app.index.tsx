import { createFileRoute, Link } from "@tanstack/react-router";
import { ASSESSMENTS, PROFILES, JURISDICTIONS, recColor, CURRENT_USER, getOpenFlagCount } from "@/data/seed";
import { RecPill, ScoreBar, StatCard, SectionHeader, RiskFlag } from "@/components/primitives";
import { ReviewQueueWidget } from "@/components/review";
import { ArrowRight, ArrowUpRight, Calendar, Clock, FilePlus2, TrendingUp } from "lucide-react";
import { fmtDate, daysUntil } from "@/lib/format";

export const Route = createFileRoute("/_app/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Contract Navigator" },
      { name: "description", content: "Pipeline overview, recent assessments, and risk indicators." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const total = ASSESSMENTS.length;
  const go = ASSESSMENTS.filter((a) => a.recommendation === "GO").length;
  const noGo = ASSESSMENTS.filter((a) => a.recommendation === "NO-GO").length;
  const caution = ASSESSMENTS.filter((a) => a.recommendation === "PURSUE WITH CAUTION").length;
  const pending = ASSESSMENTS.filter((a) => a.status !== "Final").length;

  const pendingMine = ASSESSMENTS.filter(
    (a) =>
      a.assignedTo === CURRENT_USER &&
      (a.reviewStatus === "Pending Review" ||
        a.reviewStatus === "In Review" ||
        a.reviewStatus === "Needs Clarification" ||
        a.reviewStatus === "Escalated"),
  );
  const escalated = ASSESSMENTS.filter((a) => a.reviewStatus === "Escalated");
  const overdue = ASSESSMENTS.filter(
    (a) =>
      a.reviewDueDate &&
      a.reviewStatus !== "Approved to Pursue" &&
      a.reviewStatus !== "Declined" &&
      a.reviewStatus !== "Archived" &&
      daysUntil(a.reviewDueDate) < 0,
  );
  const unresolvedFlags = ASSESSMENTS.filter((a) => getOpenFlagCount(a) > 0).sort(
    (a, b) => getOpenFlagCount(b) - getOpenFlagCount(a),
  );

  const upcoming = [...ASSESSMENTS]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);

  const byJurisdiction = JURISDICTIONS.map((j) => ({
    j,
    count: ASSESSMENTS.filter((a) => a.jurisdiction === j).length,
  }));

  const allFlags = ASSESSMENTS.flatMap((a) => a.riskFlags);
  const flagCounts = Object.entries(
    allFlags.reduce<Record<string, { count: number; severity: "low" | "med" | "high" }>>((acc, f) => {
      const k = f.label;
      if (!acc[k]) acc[k] = { count: 0, severity: f.severity };
      acc[k].count++;
      if (f.severity === "high") acc[k].severity = "high";
      return acc;
    }, {}),
  )
    .map(([label, v]) => ({ label, ...v }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Workspace overview"
        title="Pipeline & decision activity"
        description="A live view of opportunity assessments across jurisdictions, with risk indicators and upcoming proposal deadlines."
        actions={
          <Link
            to="/assessments/new"
            className="inline-flex items-center gap-2 rounded-sm bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            <FilePlus2 className="h-4 w-4" /> Start new assessment
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatCard label="Total assessments" value={total} hint="Last 90 days" />
        <StatCard label="Go" value={go} accent="go" hint={`${Math.round((go / total) * 100)}% of decisions`} />
        <StatCard label="Caution" value={caution} accent="caution" hint="Conditional pursuits" />
        <StatCard label="No-go" value={noGo} accent="nogo" hint="Declined / disqualified" />
        <StatCard label="Pending review" value={pending} hint="In Draft or In Review" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        <ReviewQueueWidget
          title="Pending my review"
          hint={`Assigned to ${CURRENT_USER}`}
          items={pendingMine}
          emptyText="Nothing assigned to you right now."
          accent="primary"
        />
        <ReviewQueueWidget
          title="Escalated"
          hint="Require approver decision"
          items={escalated}
          emptyText="No escalations open."
          accent="nogo"
        />
        <ReviewQueueWidget
          title="Overdue reviews"
          hint="Past internal review due date"
          items={overdue}
          emptyText="All reviews on schedule."
          accent="caution"
        />
        <ReviewQueueWidget
          title="Unresolved flags"
          hint="Open or in-progress follow-ups"
          items={unresolvedFlags}
          emptyText="No outstanding follow-ups."
          accent="caution"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="panel lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold">Recent assessments</h2>
              <p className="text-xs text-muted-foreground">Most recent activity across the team</p>
            </div>
            <Link to="/reviews" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {ASSESSMENTS.slice(0, 5).map((a) => (
              <Link
                key={a.id}
                to="/reviews/$id"
                params={{ id: a.id }}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-muted"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-muted-foreground">{a.solicitation}</span>
                    <span className="text-[11px] text-muted-foreground">·</span>
                    <span className="text-[11px] text-muted-foreground">{a.jurisdiction}</span>
                  </div>
                  <div className="mt-0.5 truncate text-sm font-medium">{a.title}</div>
                  <div className="mt-0.5 truncate text-xs text-muted-foreground">{a.agency}</div>
                </div>
                <div className="hidden w-24 sm:block">
                  <ScoreBar value={a.overall} tone={recColor(a.recommendation) as "go" | "caution" | "nogo"} />
                  <div className="mt-1 text-right font-mono text-[10px] text-muted-foreground">Score {a.overall}</div>
                </div>
                <RecPill rec={a.recommendation} />
              </Link>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="border-b border-border px-5 py-3.5">
            <h2 className="text-sm font-semibold">Upcoming deadlines</h2>
            <p className="text-xs text-muted-foreground">Proposal due dates</p>
          </div>
          <ul className="divide-y divide-border">
            {upcoming.map((a) => (
              <li key={a.id} className="px-5 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{a.title.split("—")[0].trim()}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {fmtDate(a.dueDate)}
                      <span>·</span>
                      <span>{a.jurisdiction}</span>
                    </div>
                  </div>
                  <RecPill rec={a.recommendation} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="panel">
          <div className="border-b border-border px-5 py-3.5">
            <h2 className="text-sm font-semibold">Assessments by jurisdiction</h2>
            <p className="text-xs text-muted-foreground">Coverage across supported jurisdictions</p>
          </div>
          <div className="space-y-3 px-5 py-4">
            {byJurisdiction.map((row) => (
              <div key={row.j}>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-foreground">{row.j}</span>
                  <span className="font-mono tabular-nums text-muted-foreground">{row.count}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${(row.count / Math.max(1, total)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold">Common risk flags</h2>
              <p className="text-xs text-muted-foreground">Across all assessments</p>
            </div>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </div>
          <ul className="space-y-2 px-5 py-4">
            {flagCounts.map((f) => (
              <li key={f.label} className="flex items-center justify-between gap-3">
                <RiskFlag severity={f.severity} label={f.label} />
                <span className="font-mono text-xs tabular-nums text-muted-foreground">×{f.count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <div className="border-b border-border px-5 py-3.5">
            <h2 className="text-sm font-semibold">Profile completeness</h2>
            <p className="text-xs text-muted-foreground">Update before next pursuit cycle</p>
          </div>
          <ul className="divide-y divide-border">
            {PROFILES.map((p) => (
              <li key={p.id} className="px-5 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{p.legalName}</div>
                    <div className="text-xs text-muted-foreground">{p.businessType}</div>
                  </div>
                  <div className="w-24 shrink-0">
                    <ScoreBar value={p.completeness} />
                    <div className="mt-1 text-right font-mono text-[10px] text-muted-foreground">{p.completeness}%</div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-border px-5 py-3">
            <Link
              to="/profiles"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Manage profiles <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="border-b border-border px-5 py-3.5">
          <h2 className="text-sm font-semibold">Recent activity</h2>
        </div>
        <ul className="divide-y divide-border">
          {[
            { who: "A. Park", what: "moved", target: "NYC HRA WDCMP", to: "In Review", when: "2h ago" },
            { who: "D. Okafor", what: "started assessment", target: "VA OIT Cloud Modernization", to: "Step 4", when: "yesterday" },
            { who: "M. Reyes", what: "finalized", target: "ODOT D6 Bridge Inspection", to: "GO", when: "2 days ago" },
            { who: "A. Park", what: "flagged risk on", target: "VITA CSOS", to: "Prime teaming unconfirmed", when: "3 days ago" },
          ].map((row, i) => (
            <li key={i} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
              <div className="min-w-0">
                <span className="font-medium">{row.who}</span>{" "}
                <span className="text-muted-foreground">{row.what}</span>{" "}
                <span className="font-medium">{row.target}</span>{" "}
                <span className="text-muted-foreground">→</span>{" "}
                <span className="text-foreground">{row.to}</span>
              </div>
              <span className="flex items-center gap-1 whitespace-nowrap text-xs text-muted-foreground">
                <Clock className="h-3 w-3" /> {row.when}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
