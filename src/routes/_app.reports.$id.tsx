import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getAssessment, getProfile, type Assessment } from "@/data/seed";
import { profileFor, rulesFor } from "@/data/jurisdiction-rules";
import { RecPill, RiskFlag, ScoreBar, SectionHeader, Tag } from "@/components/primitives";
import { fmtDate } from "@/lib/format";
import { formatCurrencyCompact, parseEstValueLower } from "@/lib/portfolio-analytics";
import {
  AlertTriangle, ArrowLeft, BadgeCheck, Building2, CheckCircle2, ClipboardList,
  Compass, FileWarning, Gavel, Printer, ScrollText, Shield, Target, Users,
} from "lucide-react";

export const Route = createFileRoute("/_app/reports/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Executive Memo — ${params.id} | Contract Navigator` },
      { name: "description", content: "Decision memo summarizing recommendation, internal review status, and jurisdiction-aware reasoning." },
    ],
  }),
  loader: ({ params }) => {
    const a = getAssessment(params.id);
    if (!a) throw notFound();
    return { assessment: a };
  },
  notFoundComponent: () => (
    <div className="panel p-8 text-center">
      <h2 className="font-display text-lg font-semibold">Report not found</h2>
      <p className="mt-1 text-sm text-muted-foreground">This assessment ID does not exist.</p>
      <Link to="/reports" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">Back to reports</Link>
    </div>
  ),
  component: ReportDetail,
});

function ReportDetail() {
  const { assessment } = Route.useLoaderData();
  const a = assessment as Assessment;
  const profile = getProfile(a.profileId);
  const jp = profileFor(a.jurisdiction);
  const jurRules = rulesFor(a.jurisdiction).filter((r) => r.relevance !== "low").slice(0, 4);

  const openFlags = (a.flags ?? []).filter((f) => f.status === "Open" || f.status === "In Progress");
  const totalWeight = a.categories.reduce((s, c) => s + c.weight, 0) || 1;

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <Link to="/reports" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to reports
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/reviews/$id"
            params={{ id: a.id }}
            className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted"
          >
            Open review workspace
          </Link>
          <button
            type="button"
            onClick={() => typeof window !== "undefined" && window.print()}
            className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Memo header */}
      <SectionHeader
        eyebrow={`Decision Memo · ${a.solicitation}`}
        title={a.title}
        description={`${a.agency} · ${a.jurisdiction} · ${a.type} · ${a.contractType}`}
        actions={
          <div className="flex flex-col items-end gap-1.5">
            <RecPill rec={a.recommendation} />
            {a.reviewStatus && <Tag>{a.reviewStatus}</Tag>}
          </div>
        }
      />

      {/* Facts strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
        <Fact label="Estimated value" value={a.estValue} sub={`≥ ${formatCurrencyCompact(parseEstValueLower(a.estValue))} lower bound`} />
        <Fact label="Proposal due" value={fmtDate(a.dueDate)} />
        <Fact label="Pursuit role" value={a.pursuitRole} sub={a.setAside} />
        <Fact label="Place of performance" value={a.pop} />
        <Fact label="Overall score" value={`${a.overall} / 100`} sub={`Confidence ${a.confidence}%`} />
        <Fact label="Risk index" value={String(a.risk)} sub={a.risk >= 60 ? "High" : a.risk >= 35 ? "Moderate" : "Low"} />
      </div>

      {/* Executive summary */}
      <Section title="Executive summary" icon={<ScrollText className="h-3.5 w-3.5" />}>
        <p className="text-[15px] leading-relaxed text-foreground">{a.summary}</p>
        {a.decision?.outcome && (
          <div className="mt-4 rounded-sm border border-border bg-surface-muted/60 px-3.5 py-3 text-sm">
            <div className="flex items-center gap-2">
              <Gavel className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Internal decision</span>
              <Tag>{a.decision.outcome}</Tag>
              {a.decision.by && <span className="text-xs text-muted-foreground">by {a.decision.by}{a.decision.at ? ` · ${fmtDate(a.decision.at)}` : ""}</span>}
            </div>
            {a.decision.rationale && <p className="mt-1.5 text-sm">{a.decision.rationale}</p>}
            {a.decision.conditions && a.decision.conditions.length > 0 && (
              <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">
                {a.decision.conditions.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            )}
          </div>
        )}
      </Section>

      {/* Score breakdown */}
      <Section title="Score breakdown" icon={<Target className="h-3.5 w-3.5" />} subtitle="Weighted category scoring used to derive the recommendation">
        <div className="grid gap-3 md:grid-cols-2">
          {a.categories.map((c) => (
            <div key={c.category} className="rounded-sm border border-border bg-surface px-3.5 py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{c.category}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">Weight {Math.round((c.weight / totalWeight) * 100)}%</div>
                </div>
                <div className="font-mono text-sm tabular-nums">{c.score}</div>
              </div>
              <div className="mt-2">
                <ScoreBar value={c.score} tone={c.score >= 80 ? "go" : c.score >= 60 ? "caution" : "nogo"} />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{c.rationale}</p>
              {c.flag && (
                <div className="mt-1.5">
                  <RiskFlag severity={c.flag} label={`${c.category} risk`} />
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* Strengths & weaknesses */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Major strengths" icon={<CheckCircle2 className="h-3.5 w-3.5 text-go" />}>
          <ul className="space-y-1.5 text-sm">
            {a.strengths.map((s, i) => (
              <li key={i} className="flex gap-2"><BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-go" /><span>{s}</span></li>
            ))}
            {a.strengths.length === 0 && <Empty>No strengths captured.</Empty>}
          </ul>
        </Section>
        <Section title="Major weaknesses" icon={<AlertTriangle className="h-3.5 w-3.5 text-caution" />}>
          <ul className="space-y-1.5 text-sm">
            {a.weaknesses.map((w, i) => (
              <li key={i} className="flex gap-2"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-caution" /><span>{w}</span></li>
            ))}
            {a.weaknesses.length === 0 && <Empty>No weaknesses captured.</Empty>}
          </ul>
        </Section>
      </div>

      {/* Risk flags & disqualifiers */}
      {(a.riskFlags.length > 0 || a.disqualifiers.length > 0) && (
        <Section title="Red flags & disqualifiers" icon={<FileWarning className="h-3.5 w-3.5 text-nogo" />}>
          {a.disqualifiers.length > 0 && (
            <div className="mb-3 rounded-sm border border-nogo/30 bg-nogo-soft/60 px-3 py-2.5 text-sm text-nogo">
              <div className="text-[11px] font-semibold uppercase tracking-wider">Disqualifiers</div>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {a.disqualifiers.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {a.riskFlags.map((f, i) => <RiskFlag key={i} severity={f.severity} label={f.label} />)}
          </div>
        </Section>
      )}

      {/* Missing info */}
      {a.missing.length > 0 && (
        <Section title="Missing information" icon={<ClipboardList className="h-3.5 w-3.5" />} subtitle="Inputs that suppressed scoring confidence">
          <ul className="grid gap-2 sm:grid-cols-2">
            {a.missing.map((m, i) => (
              <li key={i} className="rounded-sm border border-dashed border-border bg-surface px-3 py-2 text-sm">{m}</li>
            ))}
          </ul>
        </Section>
      )}

      {/* Jurisdiction-aware notes */}
      <Section title={`Jurisdiction-aware notes — ${a.jurisdiction}`} icon={<Compass className="h-3.5 w-3.5" />} subtitle={jp.posture}>
        <div className="grid gap-3 md:grid-cols-2">
          {jurRules.map((r) => (
            <div key={r.id} className="rounded-sm border border-border bg-surface px-3.5 py-3">
              <div className="flex items-center gap-2">
                <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{r.category}</span>
                <Tag>{r.relevance}</Tag>
              </div>
              <div className="mt-1.5 text-sm font-medium">{r.title}</div>
              <p className="mt-1 text-xs text-muted-foreground">{r.summary}</p>
              {r.caution && <p className="mt-1.5 text-xs text-caution-foreground">⚠ {r.caution}</p>}
            </div>
          ))}
          {jurRules.length === 0 && <Empty>No jurisdiction-specific notes for this pursuit.</Empty>}
        </div>
      </Section>

      {/* Open follow-ups */}
      {openFlags.length > 0 && (
        <Section title="Open follow-ups" icon={<AlertTriangle className="h-3.5 w-3.5" />}>
          <ul className="space-y-2">
            {openFlags.map((f) => (
              <li key={f.id} className="flex items-start justify-between gap-3 rounded-sm border border-border bg-surface px-3.5 py-2.5 text-sm">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <RiskFlag severity={f.severity} label={f.title} />
                    <Tag>{f.status}</Tag>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{f.description}</p>
                </div>
                <div className="text-[11px] text-muted-foreground">{f.owner}{f.dueDate ? ` · due ${fmtDate(f.dueDate)}` : ""}</div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Next actions */}
      <Section title="Next recommended actions" icon={<Target className="h-3.5 w-3.5" />}>
        <ol className="space-y-1.5 text-sm">
          {a.nextActions.map((n, i) => (
            <li key={i} className="flex gap-2.5">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-[10px] text-primary">{i + 1}</span>
              <span>{n}</span>
            </li>
          ))}
          {a.nextActions.length === 0 && <Empty>No follow-up actions recorded.</Empty>}
        </ol>
      </Section>

      {/* Profile & assignment */}
      <div className="grid gap-5 lg:grid-cols-2">
        {profile && (
          <Section title="Contractor profile" icon={<Building2 className="h-3.5 w-3.5" />}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link to="/profiles/$id" params={{ id: profile.id }} className="text-sm font-medium hover:underline">
                  {profile.legalName}
                </Link>
                <div className="text-xs text-muted-foreground">{profile.businessType} · {profile.employees} employees</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {profile.certifications.slice(0, 4).map((c) => <Tag key={c}>{c}</Tag>)}
                </div>
              </div>
              <div className="w-28 shrink-0">
                <ScoreBar value={profile.completeness} label="Profile" />
              </div>
            </div>
          </Section>
        )}
        <Section title="Assignment & reviewer" icon={<Users className="h-3.5 w-3.5" />}>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <dt className="text-xs text-muted-foreground">Owner</dt>
            <dd>{a.owner ?? "—"}</dd>
            <dt className="text-xs text-muted-foreground">Assigned to</dt>
            <dd>{a.assignedTo ?? "—"}</dd>
            <dt className="text-xs text-muted-foreground">Reviewer</dt>
            <dd>{a.reviewer ?? "—"}</dd>
            <dt className="text-xs text-muted-foreground">Review due</dt>
            <dd>{a.reviewDueDate ? fmtDate(a.reviewDueDate) : "—"}</dd>
            <dt className="text-xs text-muted-foreground">Created</dt>
            <dd>{fmtDate(a.createdAt)}</dd>
            <dt className="text-xs text-muted-foreground">Last update</dt>
            <dd>{fmtDate(a.updatedAt)}</dd>
          </dl>
        </Section>
      </div>

      <div className="border-t border-border pt-4 text-[11px] text-muted-foreground print:text-[10px]">
        Generated by Contract Navigator · Decision support only — not legal advice. This memo summarizes AI scoring and internal review. Final pursuit authority rests with the reviewing approver.
      </div>
    </div>
  );
}

function Section({
  title, subtitle, icon, children,
}: { title: string; subtitle?: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="panel break-inside-avoid">
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {icon}
          {title}
        </h2>
        {subtitle && <p className="mt-0.5 text-[11px] text-muted-foreground/80">{subtitle}</p>}
      </div>
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}

function Fact({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="panel p-3.5">
      <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 truncate text-sm font-semibold text-foreground" title={value}>{value}</div>
      {sub && <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{sub}</div>}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="text-xs text-muted-foreground">{children}</div>;
}
