import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Circle,
  CircleDashed,
  Download,
  HelpCircle,
  MinusCircle,
  Send,
  ShieldAlert,
  Save,
  Copy,
  ScrollText,
  Building2,
  Calendar,
  MapPin,
  Scale,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  type Assessment,
  type CategoryScore,
  type ContractorProfile,
  type Jurisdiction,
  type Recommendation,
  JURISDICTION_NOTES,
} from "@/data/seed";
import { fmtDate, daysUntil } from "@/lib/format";
import { RecPill, RiskFlag, ScoreBar, Tag } from "@/components/primitives";

/* ------------------------------------------------------------------ */
/* Decision hero                                                       */
/* ------------------------------------------------------------------ */

export function DecisionHero({
  recommendation,
  overall,
  confidence,
  risk,
  readiness,
  title,
  solicitation,
  agency,
  jurisdiction,
  pursuitRole,
  dueDate,
  estValue,
  contractor,
  summary,
  riskFlags,
  actions,
}: {
  recommendation: Recommendation;
  overall: number;
  confidence: number;
  risk: number;
  readiness: number;
  title: string;
  solicitation: string;
  agency: string;
  jurisdiction: Jurisdiction;
  pursuitRole: string;
  dueDate: string;
  estValue: string;
  contractor?: ContractorProfile;
  summary: string;
  riskFlags?: { label: string; severity: "low" | "med" | "high" }[];
  actions?: React.ReactNode;
}) {
  const tone =
    recommendation === "GO"
      ? "border-go/40"
      : recommendation === "NO-GO"
      ? "border-nogo/40"
      : "border-caution/40";

  const accent =
    recommendation === "GO"
      ? "bg-go"
      : recommendation === "NO-GO"
      ? "bg-nogo"
      : "bg-caution";

  const days = daysUntil(dueDate);
  const dueTone =
    days < 0 ? "text-nogo" : days <= 14 ? "text-caution-foreground" : "text-muted-foreground";

  return (
    <section className={cn("panel relative overflow-hidden border-2", tone)}>
      <div className={cn("absolute inset-x-0 top-0 h-1", accent)} />
      <div className="grid gap-6 p-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <RecPill rec={recommendation} />
            <Tag>{solicitation}</Tag>
            <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 text-[11px] text-foreground">
              <MapPin className="h-3 w-3" /> {jurisdiction}
            </span>
            <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 text-[11px] text-foreground">
              <Scale className="h-3 w-3" /> {pursuitRole}
            </span>
          </div>

          <h1 className="mt-3 font-display text-[26px] font-semibold leading-tight tracking-tight text-foreground">
            {title}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Building2 className="h-3.5 w-3.5" /> {agency}
            </span>
            <span className={cn("inline-flex items-center gap-1 font-medium", dueTone)}>
              <Calendar className="h-3.5 w-3.5" />
              Due {fmtDate(dueDate)}
              {days >= 0 && days <= 30 && (
                <span className="ml-1 font-mono">({days}d)</span>
              )}
            </span>
            <span>· {estValue}</span>
            {contractor && (
              <span>
                · For{" "}
                <Link
                  to="/profiles/$id"
                  params={{ id: contractor.id }}
                  className="font-medium text-foreground hover:underline"
                >
                  {contractor.legalName}
                </Link>
              </span>
            )}
          </div>

          <p className="mt-4 max-w-2xl text-[13.5px] leading-relaxed text-foreground/90">
            {summary}
          </p>

          {riskFlags && riskFlags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {riskFlags.map((f) => (
                <RiskFlag key={f.label} severity={f.severity} label={f.label} />
              ))}
            </div>
          )}

          {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
        </div>

        <div className="grid grid-cols-2 gap-2 self-start">
          <MetricTile label="Overall score" value={overall} large />
          <MetricTile label="Confidence" value={confidence} />
          <MetricTile label="Readiness" value={readiness} />
          <MetricTile label="Risk index" value={risk} invert />
        </div>
      </div>
    </section>
  );
}

function MetricTile({
  label,
  value,
  invert,
  large,
}: {
  label: string;
  value: number;
  invert?: boolean;
  large?: boolean;
}) {
  const good = invert ? value < 35 : value >= 75;
  const mid = invert ? value < 55 : value >= 55;
  const tone = good ? "text-go" : mid ? "text-caution-foreground" : "text-nogo";
  const barTone = good ? "go" : mid ? "caution" : "nogo";
  return (
    <div className="rounded-sm border border-border bg-surface px-3 py-2.5">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div
        className={cn(
          "font-display font-semibold tabular-nums",
          large ? "text-3xl" : "text-2xl",
          tone,
        )}
      >
        {value}
      </div>
      <div className="mt-1.5">
        <ScoreBar value={invert ? 100 - value : value} tone={barTone as "go" | "caution" | "nogo"} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scoring framework                                                   */
/* ------------------------------------------------------------------ */

export function ScoringFramework({ categories }: { categories: CategoryScore[] }) {
  const weighted = categories.reduce((s, c) => s + (c.score * c.weight) / 100, 0);
  const totalWeight = categories.reduce((s, c) => s + c.weight, 0);

  return (
    <section className="panel">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h3 className="font-display text-base font-semibold">Scoring framework</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Nine weighted dimensions. Each score is anchored to evidence and may be expanded for rationale.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <Legend dot="bg-go" label="Strong" />
          <Legend dot="bg-caution" label="Watch" />
          <Legend dot="bg-nogo" label="Drag" />
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface-muted px-2 py-1 font-mono">
            Σ weight {totalWeight}% · weighted {Math.round(weighted)}
          </span>
        </div>
      </header>
      <ul className="divide-y divide-border">
        {categories.map((c) => (
          <ScoringRow key={c.category} c={c} />
        ))}
      </ul>
    </section>
  );
}

function Legend({ dot, label }: { dot: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span className={cn("h-1.5 w-1.5 rounded-full", dot)} /> {label}
    </span>
  );
}

function ScoringRow({ c }: { c: CategoryScore }) {
  const [open, setOpen] = useState(false);
  const tone: "go" | "caution" | "nogo" =
    c.score >= 75 ? "go" : c.score >= 55 ? "caution" : "nogo";
  const sev =
    c.flag === "high"
      ? { label: "Major risk", cls: "border-nogo/40 bg-nogo-soft text-nogo" }
      : c.flag === "med"
      ? { label: "Moderate concern", cls: "border-caution/40 bg-caution-soft text-caution-foreground" }
      : c.flag === "low"
      ? { label: "Monitor", cls: "border-border bg-surface-muted text-muted-foreground" }
      : null;

  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="grid w-full grid-cols-[1fr_140px_88px_20px] items-center gap-4 px-5 py-3.5 text-left hover:bg-surface-muted/60"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{c.category}</span>
            {sev && (
              <span className={cn("rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider", sev.cls)}>
                {sev.label}
              </span>
            )}
          </div>
          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{c.rationale}</p>
        </div>
        <div>
          <ScoreBar value={c.score} tone={tone} />
        </div>
        <div className="text-right font-mono text-sm tabular-nums">
          <div className="font-semibold">{c.score}</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Wt {c.weight}%</div>
        </div>
        <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="grid gap-4 border-t border-border bg-surface-muted/40 px-5 py-4 md:grid-cols-2">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              What helped
            </div>
            <p className="mt-1 text-xs text-foreground/90">
              {c.score >= 70
                ? c.rationale
                : tone === "caution"
                ? "Partial alignment with the category — some positive evidence but not decisive."
                : "Limited positive evidence in this dimension."}
            </p>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              What hurt
            </div>
            <p className="mt-1 text-xs text-foreground/90">
              {c.score < 70
                ? c.rationale
                : c.flag
                ? "Residual risk noted; monitor through proposal development."
                : "No material drag identified at current information level."}
            </p>
          </div>
          {c.evidence.length > 0 && (
            <div className="md:col-span-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Evidence cited
              </div>
              <ul className="mt-1 space-y-1">
                {c.evidence.map((e) => (
                  <li key={e} className="flex items-start gap-2 text-xs text-foreground/90">
                    <ScrollText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span>{e}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Requirements workbench                                              */
/* ------------------------------------------------------------------ */

export type ReqStatus = "matched" | "partial" | "unclear" | "missing" | "risk";

export interface RequirementItem {
  label: string;
  source: string;
  status: ReqStatus;
  confidence: number;
  detail?: string;
  userNote?: boolean;
}

export interface RequirementGroup {
  title: string;
  description?: string;
  items: RequirementItem[];
}

const STATUS_META: Record<ReqStatus, { label: string; cls: string; icon: typeof CheckCircle2 }> = {
  matched: { label: "Matched", cls: "border-go/40 bg-go-soft text-go", icon: CheckCircle2 },
  partial: { label: "Partial", cls: "border-caution/40 bg-caution-soft text-caution-foreground", icon: CircleDashed },
  unclear: { label: "Unclear", cls: "border-border bg-surface-muted text-muted-foreground", icon: HelpCircle },
  missing: { label: "Missing", cls: "border-nogo/40 bg-nogo-soft text-nogo", icon: MinusCircle },
  risk: { label: "High risk", cls: "border-nogo/40 bg-nogo-soft text-nogo", icon: ShieldAlert },
};

export function RequirementsWorkbench({ groups }: { groups: RequirementGroup[] }) {
  const counts = groups
    .flatMap((g) => g.items)
    .reduce<Record<ReqStatus, number>>(
      (a, it) => ({ ...a, [it.status]: (a[it.status] ?? 0) + 1 }),
      { matched: 0, partial: 0, unclear: 0, missing: 0, risk: 0 },
    );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {(Object.keys(STATUS_META) as ReqStatus[]).map((s) => {
          const m = STATUS_META[s];
          const Icon = m.icon;
          return (
            <div key={s} className={cn("flex items-center gap-2 rounded-sm border px-3 py-2", m.cls)}>
              <Icon className="h-4 w-4" />
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider opacity-80">{m.label}</div>
                <div className="font-mono text-sm font-semibold tabular-nums">{counts[s]}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-3">
        {groups.map((g) => (
          <RequirementGroupCard key={g.title} group={g} />
        ))}
      </div>
    </div>
  );
}

function RequirementGroupCard({ group }: { group: RequirementGroup }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="panel">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 border-b border-border px-5 py-3 text-left hover:bg-surface-muted/60"
      >
        <div>
          <h4 className="text-sm font-semibold">{group.title}</h4>
          {group.description && (
            <p className="mt-0.5 text-xs text-muted-foreground">{group.description}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {group.items.length} item{group.items.length === 1 ? "" : "s"}
          </span>
          <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")} />
        </div>
      </button>
      {open && (
        <ul className="divide-y divide-border">
          {group.items.map((it, i) => (
            <RequirementRow key={i} it={it} />
          ))}
        </ul>
      )}
    </section>
  );
}

function RequirementRow({ it }: { it: RequirementItem }) {
  const [open, setOpen] = useState(false);
  const m = STATUS_META[it.status];
  const Icon = m.icon;
  const confTone =
    it.confidence >= 75 ? "text-go" : it.confidence >= 50 ? "text-caution-foreground" : "text-nogo";
  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="grid w-full grid-cols-[24px_1fr_auto_20px] items-start gap-3 px-5 py-3 text-left hover:bg-surface-muted/40"
      >
        <Icon className={cn("mt-0.5 h-4 w-4", m.cls.split(" ").find((c) => c.startsWith("text-")))} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">{it.label}</span>
            <span className={cn("rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider", m.cls)}>
              {m.label}
            </span>
            {it.userNote && (
              <span className="rounded-sm border border-accent/60 bg-accent/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent-foreground">
                Analyst note
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
            <ScrollText className="h-3 w-3" />
            <span className="truncate">{it.source}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Confidence
          </div>
          <div className={cn("font-mono text-sm font-semibold tabular-nums", confTone)}>{it.confidence}%</div>
        </div>
        <ChevronDown className={cn("mt-1 h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && it.detail && (
        <div className="border-t border-border bg-surface-muted/40 px-5 py-3 text-xs leading-relaxed text-foreground/90">
          {it.detail}
        </div>
      )}
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Build mock requirements from opportunity + jurisdiction              */
/* ------------------------------------------------------------------ */

export function buildRequirements(
  jurisdiction: Jurisdiction,
  opts: { contractType?: string; setAside?: string; pursuitRole?: string; agency?: string } = {},
): RequirementGroup[] {
  const j = JURISDICTION_NOTES[jurisdiction];

  return [
    {
      title: "Eligibility requirements",
      description: "Threshold conditions that gate participation.",
      items: j.eligibility.map((e, i) => ({
        label: e,
        source: `${jurisdiction} procurement framework`,
        status: i === 0 ? ("matched" as const) : i === 1 ? ("partial" as const) : ("unclear" as const),
        confidence: i === 0 ? 92 : i === 1 ? 68 : 55,
        detail:
          "Confirm currency of registration and certifications before proposal submission. Lapsed eligibility is the most common award-stage disqualifier in this jurisdiction.",
      })),
    },
    {
      title: "Mandatory compliance",
      description: "Compliance overlays that materially affect bid posture.",
      items: j.risks.map((r, i) => ({
        label: r,
        source: i === 0 ? "Solicitation §M evaluation factors" : "Jurisdictional overlay",
        status: i === 0 ? ("risk" as const) : i === 1 ? ("partial" as const) : ("unclear" as const),
        confidence: i === 0 ? 80 : 60,
        detail: "Map current contractor posture against this requirement before commit-to-bid review.",
      })),
    },
    {
      title: "Scope & capability fit",
      description: "What the solicitation appears to require operationally.",
      items: [
        {
          label: "Core technical scope aligns with contractor capability set",
          source: "PWS §3 (extracted scope statements)",
          status: "matched",
          confidence: 84,
          detail: "Three of four primary scope clusters map directly to existing service lines.",
        },
        {
          label: `${opts.contractType ?? "Contract"} structure introduces estimating complexity`,
          source: "Section B / pricing schedule",
          status: "partial",
          confidence: 70,
          detail: "Hybrid pricing CLINs require disciplined cost-build to avoid margin compression.",
        },
        {
          label: "Surge / peak-load capacity expectations",
          source: "PWS §5 staffing model",
          status: "unclear",
          confidence: 52,
          detail: "Peak FTE expectation is implied but not quantified. Flag for Q&A round.",
        },
      ],
    },
    {
      title: "Required documents & submissions",
      items: [
        { label: "Past performance citations (typ. 3–5, last 5 years)", source: "Section L past performance instructions", status: "matched", confidence: 88 },
        { label: "Key personnel resumes & letters of commitment", source: "Section L.5", status: "partial", confidence: 70 },
        { label: "Pricing template / cost narrative", source: "Section B / Attachment pricing schedule", status: "matched", confidence: 80 },
        { label: "Compliance matrix mapped to Section L/M", source: "Solicitation evaluation framework", status: "missing", confidence: 45 },
      ],
    },
    {
      title: "Staffing & personnel",
      items: [
        { label: "Named key personnel with documented experience", source: "Section L.5", status: "partial", confidence: 65 },
        { label: "Clearance/credentialing posture sufficient for scope", source: "PWS §4 personnel requirements", status: "matched", confidence: 78 },
        { label: "Geographic presence at place of performance", source: "PWS place-of-performance clause", status: "unclear", confidence: 50 },
      ],
    },
    {
      title: "Certifications & licenses",
      items: j.preferences.map((p, i) => ({
        label: p,
        source: `${jurisdiction} preference programs`,
        status: i === 0 ? ("partial" as const) : ("unclear" as const),
        confidence: i === 0 ? 60 : 45,
        detail: "Verify active certification status and recertification timeline.",
      })),
    },
    {
      title: "Security & data handling",
      items: [
        { label: "Data classification and handling requirements", source: "Attachment — security addendum", status: "partial", confidence: 62 },
        { label: "Background screening / suitability obligations", source: "PWS §6 personnel suitability", status: "matched", confidence: 80 },
      ],
    },
    {
      title: "Pricing & execution complexity",
      items: [
        { label: "Pricing structure compatible with contractor cost model", source: "Section B pricing schedule", status: "partial", confidence: 65 },
        { label: "Payment timing / milestone exposure", source: "Section G", status: "unclear", confidence: 55 },
      ],
    },
    {
      title: "Timeline pressure",
      items: [
        { label: "Proposal window vs. solicitation complexity", source: "Section L due date", status: "partial", confidence: 70, detail: "Compressed window relative to compliance overlay; consider B&P pre-stage." },
      ],
    },
    {
      title: "Jurisdiction-specific considerations",
      description: `Decision-support notes for ${jurisdiction}. Not legal advice.`,
      items: j.watchOuts.map((w, i) => ({
        label: w,
        source: `${jurisdiction} program guidance`,
        status: i === 0 ? ("risk" as const) : ("partial" as const),
        confidence: 70,
        userNote: false,
      })),
    },
    {
      title: "Unknowns / needs human review",
      items: [
        { label: "Incumbent transition labor reimbursability", source: "Not addressed in PWS §7", status: "unclear", confidence: 40, userNote: true, detail: "Raise in Q&A round 2." },
        { label: "Page-limit interpretation (Section L vs. amendment 0002)", source: "Conflicting references", status: "unclear", confidence: 45, userNote: true },
      ],
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Jurisdiction panel                                                  */
/* ------------------------------------------------------------------ */

export function JurisdictionPanel({ jurisdiction }: { jurisdiction: Jurisdiction }) {
  const j = JURISDICTION_NOTES[jurisdiction];
  return (
    <section className="panel">
      <header className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div>
          <h3 className="font-display text-base font-semibold">Jurisdiction notes — {jurisdiction}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Decision-support context. Rules vary by solicitation and agency; not legal advice.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface-muted px-2 py-1 text-[11px]">
          <MapPin className="h-3 w-3" /> {jurisdiction}
        </span>
      </header>
      <div className="grid gap-4 px-5 py-4 md:grid-cols-2">
        <div className="md:col-span-2 text-sm text-foreground/90">{j.overview}</div>
        <JList title="Eligibility anchors" items={j.eligibility} icon="check" />
        <JList title="Preference structures" items={j.preferences} icon="info" />
        <JList title="Risk overlays" items={j.risks} icon="alert" />
        <JList title="Watch-outs" items={j.watchOuts} icon="alert" />
      </div>
    </section>
  );
}

function JList({
  title,
  items,
  icon,
}: {
  title: string;
  items: string[];
  icon: "check" | "info" | "alert";
}) {
  const Icon = icon === "check" ? CheckCircle2 : icon === "alert" ? AlertTriangle : Sparkles;
  const tone = icon === "check" ? "text-go" : icon === "alert" ? "text-caution-foreground" : "text-muted-foreground";
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</div>
      <ul className="mt-1.5 space-y-1.5">
        {items.map((i) => (
          <li key={i} className="flex items-start gap-2 text-xs text-foreground/90">
            <Icon className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", tone)} />
            <span>{i}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Memo sections                                                       */
/* ------------------------------------------------------------------ */

export function MemoListPanel({
  title,
  description,
  items,
  tone,
  icon,
  emptyText,
}: {
  title: string;
  description?: string;
  items: string[];
  tone: "go" | "caution" | "nogo" | "default";
  icon?: "check" | "alert" | "x" | "info";
  emptyText?: string;
}) {
  const dot =
    tone === "go" ? "bg-go" : tone === "nogo" ? "bg-nogo" : tone === "caution" ? "bg-caution" : "bg-muted-foreground";
  const Icon = icon === "alert" ? AlertTriangle : icon === "x" ? MinusCircle : icon === "check" ? CheckCircle2 : Circle;
  const iconTone =
    tone === "go" ? "text-go" : tone === "nogo" ? "text-nogo" : tone === "caution" ? "text-caution-foreground" : "text-muted-foreground";
  return (
    <section className="panel">
      <header className="flex items-center justify-between border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <Icon className={cn("h-4 w-4", iconTone)} />
          <div>
            <h3 className="text-sm font-semibold">{title}</h3>
            {description && <p className="text-[11px] text-muted-foreground">{description}</p>}
          </div>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{items.length}</span>
      </header>
      <ul className="space-y-2 px-5 py-4">
        {items.length === 0 ? (
          <li className="text-xs text-muted-foreground">{emptyText ?? "None identified."}</li>
        ) : (
          items.map((i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <span className={cn("mt-1.5 h-1 w-1 shrink-0 rounded-full", dot)} />
              <span className="text-foreground/90">{i}</span>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}

export function RedFlagsPanel({ items }: { items: string[] }) {
  if (!items.length) {
    return (
      <section className="panel border-2 border-go/30 bg-go-soft/30">
        <div className="flex items-center gap-3 px-5 py-4">
          <CheckCircle2 className="h-5 w-5 text-go" />
          <div>
            <div className="text-sm font-semibold">No hard disqualifiers identified</div>
            <p className="text-xs text-muted-foreground">
              Confidence reflects current information; revisit if material new evidence emerges.
            </p>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="panel border-2 border-nogo/40">
      <header className="flex items-center gap-2 border-b border-nogo/30 bg-nogo-soft/60 px-5 py-3">
        <ShieldAlert className="h-4 w-4 text-nogo" />
        <h3 className="text-sm font-semibold">Red flags / possible disqualifiers</h3>
      </header>
      <ul className="divide-y divide-border">
        {items.map((it) => (
          <li key={it} className="flex items-start gap-3 px-5 py-3">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-nogo" />
            <span className="text-sm">{it}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function NextActionsPanel({ actions }: { actions: string[] }) {
  return (
    <section className="panel">
      <header className="border-b border-border px-5 py-3.5">
        <h3 className="text-sm font-semibold">Recommended next actions</h3>
        <p className="text-[11px] text-muted-foreground">
          Operational steps to validate the recommendation or close gaps before commit-to-bid.
        </p>
      </header>
      <ol className="divide-y divide-border">
        {actions.map((n, i) => (
          <li key={i} className="grid grid-cols-[28px_1fr_auto] items-start gap-3 px-5 py-3">
            <span className="grid h-6 w-6 place-items-center rounded-sm bg-primary font-mono text-[11px] font-semibold text-primary-foreground">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="text-sm">{n}</span>
            <button className="text-[11px] font-medium text-muted-foreground hover:text-foreground">Assign</button>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function InternalReviewPanel({
  reviewer,
  status,
  history,
}: {
  reviewer?: string;
  status: string;
  history?: { who: string; what: string; when: string }[];
}) {
  const hist =
    history ?? [
      { who: "System", what: "Initial recommendation generated", when: "today" },
      { who: reviewer ?? "Unassigned", what: "Pending internal review", when: "—" },
    ];
  return (
    <section className="panel">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <h3 className="text-sm font-semibold">Internal review</h3>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">Reviewer</span>
          <Tag>{reviewer ?? "Unassigned"}</Tag>
          <span className="text-muted-foreground">Status</span>
          <Tag>{status}</Tag>
        </div>
      </header>
      <div className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_280px]">
        <div>
          <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Analyst comment
          </label>
          <textarea
            rows={4}
            placeholder="Add reviewer notes, dissents, or contingent conditions for pursuit…"
            className="mt-1.5 w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <button className="rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted">
              Save comment
            </button>
            <button className="rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted">
              Approve recommendation
            </button>
            <button className="rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted">
              Request revisions
            </button>
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Activity</div>
          <ol className="mt-1.5 space-y-2 text-xs">
            {hist.map((h, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground" />
                <div>
                  <div className="text-foreground">{h.what}</div>
                  <div className="text-muted-foreground">
                    {h.who} · {h.when}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Quick action toolbar                                                */
/* ------------------------------------------------------------------ */

export function MemoActions({ primaryLabel = "Save assessment" }: { primaryLabel?: string }) {
  return (
    <>
      <button className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
        <Save className="h-3.5 w-3.5" /> {primaryLabel}
      </button>
      <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted">
        <Download className="h-3.5 w-3.5" /> Export PDF
      </button>
      <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted">
        <Send className="h-3.5 w-3.5" /> Send for review
      </button>
      <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted">
        <Copy className="h-3.5 w-3.5" /> Duplicate
      </button>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Executive narrative                                                 */
/* ------------------------------------------------------------------ */

export function ExecutiveNarrative({
  assessment,
  contractor,
}: {
  assessment: Assessment;
  contractor?: ContractorProfile;
}) {
  const topStrength = assessment.strengths[0];
  const topConcern = assessment.weaknesses[0] ?? assessment.missing[0];
  const stance =
    assessment.recommendation === "GO"
      ? "Positive, disciplined pursuit posture with manageable residual risk."
      : assessment.recommendation === "NO-GO"
      ? "Evidence-based decline. Distinguishes a hard fit gap from a strategic mismatch."
      : "Balanced, conditional pursuit. Viability depends on mitigations and confirmations below.";

  return (
    <section className="panel">
      <header className="border-b border-border px-5 py-3.5">
        <h3 className="font-display text-base font-semibold">Executive summary</h3>
        <p className="text-[11px] text-muted-foreground">
          One-paragraph narrative of why the recommendation was reached.
        </p>
      </header>
      <div className="space-y-3 px-5 py-4 text-sm leading-relaxed text-foreground/90">
        <p>{assessment.summary}</p>
        <p className="text-foreground/85">
          <span className="font-semibold">Decision stance:</span> {stance}
          {contractor && (
            <>
              {" "}Assessed for{" "}
              <span className="font-medium">{contractor.legalName}</span> as{" "}
              <span className="font-medium">{assessment.pursuitRole.toLowerCase()}</span>.
            </>
          )}
        </p>
        <div className="grid gap-3 pt-2 sm:grid-cols-2">
          <div className="rounded-sm border border-go/30 bg-go-soft/40 p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-go">Strongest positive</div>
            <div className="mt-1 text-sm">{topStrength ?? "—"}</div>
          </div>
          <div className="rounded-sm border border-caution/40 bg-caution-soft/60 p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-caution-foreground">
              Biggest concern
            </div>
            <div className="mt-1 text-sm">{topConcern ?? "—"}</div>
          </div>
        </div>
        <p className="pt-1 text-[11px] text-muted-foreground">
          Recommendation quality is bounded by available information. Confidence reflects evidence
          completeness, not win probability. This is decision support, not legal advice.
        </p>
      </div>
    </section>
  );
}
