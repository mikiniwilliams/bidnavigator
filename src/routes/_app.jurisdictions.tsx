import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { JURISDICTIONS, type Jurisdiction } from "@/data/seed";
import { JURISDICTION_PROFILES, RULE_NOTES, rulesFor, type JurisdictionProfile } from "@/data/jurisdiction-rules";
import { SectionHeader } from "@/components/primitives";
import {
  RuleNoteLibrary,
  JurisdictionPostureGrid,
  JurisdictionChip,
  accentFor,
} from "@/components/jurisdiction";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ClipboardList,
  Info,
  MapPin,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  HelpCircle,
} from "lucide-react";

export const Route = createFileRoute("/_app/jurisdictions")({
  head: () => ({ meta: [{ title: "Jurisdiction Rules — Contract Navigator" }] }),
  component: JurisdictionsPage,
});

type Tab = "overview" | "factors" | "risk" | "impact" | "notes" | "reminders";

function JurisdictionsPage() {
  const [active, setActive] = useState<Jurisdiction>("Federal");
  const [tab, setTab] = useState<Tab>("overview");
  const p = JURISDICTION_PROFILES[active];
  const notes = rulesFor(active);
  const highCount = notes.filter((n) => n.relevance === "high").length;
  const reviewNeeded = notes.filter((n) => n.reviewNeeded).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Jurisdiction rules"
        title="Multi-jurisdiction decision-support layer"
        description="Structured, analyst-maintained rule notes per jurisdiction. Applied to every assessment. Decision support — not legal advice."
      />

      <JurisdictionPostureGrid active={active} onSelect={setActive} />

      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        {/* Sidebar nav */}
        <aside className="space-y-4">
          <nav className="panel overflow-hidden">
            <div className="border-b border-border px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Jurisdictions
            </div>
            <ul>
              {JURISDICTIONS.map((j) => {
                const jp = JURISDICTION_PROFILES[j];
                const isActive = j === active;
                return (
                  <li key={j}>
                    <button
                      onClick={() => setActive(j)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 border-l-2 px-3 py-2 text-left text-[12px] transition-colors",
                        isActive
                          ? "border-primary bg-surface-muted/60 font-medium text-foreground"
                          : "border-transparent text-muted-foreground hover:bg-surface-muted/40 hover:text-foreground",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <span className={cn("font-mono text-[10px]", isActive ? "text-primary" : "text-muted-foreground")}>
                          {jp.short}
                        </span>
                        <span>{j}</span>
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {RULE_NOTES.filter((n) => n.jurisdiction === j).length}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="panel px-3 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Rule pack</div>
            <div className="mt-1.5 space-y-1 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Version</span>
                <span>{p.ruleSetVersion}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Reviewed</span>
                <span>{p.ruleSetReviewed}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Notes</span>
                <span>{notes.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">High relevance</span>
                <span className="text-nogo">{highCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Review needed</span>
                <span className={cn(reviewNeeded > 0 && "text-caution-foreground")}>{reviewNeeded}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="space-y-5">
          {/* Header band */}
          <div className="panel relative overflow-hidden">
            <span className={cn("absolute inset-x-0 top-0 h-0.5", accentFor(active).bar)} />
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <JurisdictionChip value={active} />
                  <span className="inline-flex items-center rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                    {p.tier}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl font-semibold tracking-tight">{active}</h2>
                <p className="mt-1 max-w-3xl text-[13px] leading-relaxed text-foreground/85">{p.posture}</p>
              </div>
            </div>

            <nav className="flex flex-wrap gap-1 border-b border-border px-3 py-2">
              {(
                [
                  ["overview", "Overview"],
                  ["factors", "Evaluation factors"],
                  ["risk", "Risk watchlist"],
                  ["impact", "Assessment impact"],
                  ["notes", `Rule notes (${notes.length})`],
                  ["reminders", "Reminders"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setTab(id as Tab)}
                  className={cn(
                    "rounded-sm px-2.5 py-1 text-[12px] font-medium transition-colors",
                    tab === id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </nav>

            <div className="px-5 py-5">
              {tab === "overview" && <Overview p={p} />}
              {tab === "factors" && <Factors p={p} />}
              {tab === "risk" && <RiskTab p={p} />}
              {tab === "impact" && <Impact p={p} />}
              {tab === "notes" && <RuleNoteLibrary jurisdiction={active} />}
              {tab === "reminders" && <Reminders p={p} />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Overview({ p }: { p: JurisdictionProfile }) {
  return (
    <div className="space-y-4">
      <Section icon={Info} title="Jurisdiction overview">
        <p className="text-[13px] leading-relaxed">{p.overview}</p>
      </Section>
      <Section icon={Building2} title="Procurement context">
        <p className="text-[13px] leading-relaxed">{p.context}</p>
      </Section>
      <div className="rounded-sm border border-primary/30 bg-primary/[0.04] p-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-primary">In-assessment callout</h4>
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed">{p.intakeCallout}</p>
      </div>
      <div className="rounded-sm border border-border bg-surface-muted/40 p-3">
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-muted-foreground" />
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">MVP coverage note</h4>
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-foreground/85">{p.coverageNote}</p>
      </div>
    </div>
  );
}

function Factors({ p }: { p: any }) {
  return (
    <div className="space-y-2">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
        Common evaluation factors — eligibility, registration, certification, preference, and compliance signals frequently observed in {p.id}.
      </div>
      <ul className="divide-y divide-border rounded-sm border border-border bg-surface">
        {p.evaluationFactors.map((f: any) => (
          <li key={f.label} className="grid gap-2 px-3 py-2.5 sm:grid-cols-[1fr_110px]">
            <div>
              <div className="text-[13px] font-medium">{f.label}</div>
              <div className="mt-0.5 text-[12px] text-muted-foreground">{f.detail}</div>
            </div>
            <SensitivityPill value={f.sensitivity} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function RiskTab({ p }: { p: any }) {
  return (
    <div className="space-y-3">
      <p className="text-[12px] text-muted-foreground">
        Common reasons an otherwise promising opportunity may become higher risk in {p.id}. Treat as caution patterns — not predictions.
      </p>
      <ul className="space-y-2">
        {p.riskWatchlist.map((r: any) => (
          <li key={r.label} className="rounded-sm border border-border bg-surface px-3 py-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className={cn(
                  "mt-0.5 h-4 w-4 shrink-0",
                  r.severity === "high" ? "text-nogo" : r.severity === "med" ? "text-caution-foreground" : "text-muted-foreground",
                )} />
                <div>
                  <div className="text-[13px] font-medium">{r.label}</div>
                  <div className="mt-0.5 text-[12px] text-muted-foreground">{r.detail}</div>
                </div>
              </div>
              <SeverityPill value={r.severity} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Impact({ p }: { p: any }) {
  const rows: { icon: any; title: string; body: string; tone?: string }[] = [
    { icon: CheckCircle2, title: "Eligibility fit", body: p.assessmentImpact.eligibility },
    { icon: ShieldCheck, title: "Compliance readiness", body: p.assessmentImpact.compliance },
    { icon: TrendingUp, title: "Competitiveness", body: p.assessmentImpact.competitiveness },
    { icon: HelpCircle, title: "Confidence level", body: p.assessmentImpact.confidence },
  ];
  return (
    <div className="space-y-4">
      <div className="grid gap-2 md:grid-cols-2">
        {rows.map((r) => (
          <div key={r.title} className="rounded-sm border border-border bg-surface p-3">
            <div className="flex items-center gap-2">
              <r.icon className="h-3.5 w-3.5 text-muted-foreground" />
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{r.title}</h4>
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed">{r.body}</p>
          </div>
        ))}
      </div>

      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Scoring cues applied automatically
        </h4>
        <ul className="mt-2 divide-y divide-border rounded-sm border border-border bg-surface">
          {p.scoringCues.map((c: any, i: number) => {
            const meta =
              c.direction === "uplift"
                ? { Icon: TrendingUp, tone: "text-go" }
                : c.direction === "drag"
                ? { Icon: TrendingDown, tone: "text-nogo" }
                : { Icon: HelpCircle, tone: "text-caution-foreground" };
            return (
              <li key={i} className="grid gap-2 px-3 py-2.5 sm:grid-cols-[200px_1fr]">
                <div className="flex items-center gap-2 text-[12px] font-medium">
                  <meta.Icon className={cn("h-3.5 w-3.5", meta.tone)} />
                  {c.category}
                </div>
                <p className="text-[12px] leading-relaxed text-foreground/85">{c.cue}</p>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Recommended next actions
        </h4>
        <ul className="mt-2 space-y-1.5">
          {p.assessmentImpact.nextActions.map((a: string) => (
            <li key={a} className="flex items-start gap-2 text-[12px]">
              <ClipboardList className="mt-0.5 h-3.5 w-3.5 text-muted-foreground" />
              <span>{a}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Reminders({ p }: { p: any }) {
  return (
    <div className="space-y-3">
      <ul className="space-y-1.5">
        {p.reminders.map((r: string) => (
          <li key={r} className="flex items-start gap-2 rounded-sm border border-border bg-surface px-3 py-2 text-[12px]">
            <Info className="mt-0.5 h-3.5 w-3.5 text-muted-foreground" />
            <span>{r}</span>
          </li>
        ))}
      </ul>
      <div className="rounded-sm border border-caution/30 bg-caution-soft/60 p-3 text-[12px] text-caution-foreground">
        <div className="flex items-center gap-2 font-semibold">
          <AlertTriangle className="h-3.5 w-3.5" />
          Decision support — not legal advice
        </div>
        <p className="mt-1 leading-relaxed text-foreground/85">
          Jurisdiction rule notes are maintained as analyst guidance. They vary by issuing entity, agency,
          and solicitation-specific facts. Confirm with counsel and contracting officers before relying on
          them for binding decisions.
        </p>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</h4>
      </div>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function SensitivityPill({ value }: { value: "high" | "moderate" | "low" }) {
  const map = {
    high: "border-nogo/30 bg-nogo/10 text-nogo",
    moderate: "border-caution/40 bg-caution-soft text-caution-foreground",
    low: "border-border bg-surface-muted text-muted-foreground",
  };
  return (
    <span className={cn("self-start inline-flex items-center rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider", map[value])}>
      {value} sensitivity
    </span>
  );
}

function SeverityPill({ value }: { value: "high" | "med" | "low" }) {
  const map = {
    high: "border-nogo/30 bg-nogo/10 text-nogo",
    med: "border-caution/40 bg-caution-soft text-caution-foreground",
    low: "border-border bg-surface-muted text-muted-foreground",
  };
  return (
    <span className={cn("shrink-0 inline-flex items-center rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider", map[value])}>
      {value === "high" ? "High" : value === "med" ? "Medium" : "Low"}
    </span>
  );
}
