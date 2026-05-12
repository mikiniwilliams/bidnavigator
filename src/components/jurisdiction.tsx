// Jurisdiction-aware UI primitives.
// Decision support only — copy is careful, non-definitive.

import { useState, useMemo } from "react";
import {
  MapPin,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  HelpCircle,
  CheckCircle2,
  Info,
  ChevronDown,
  ClipboardList,
  Sparkles,
  Building2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Jurisdiction } from "@/data/seed";
import {
  JURISDICTION_PROFILES,
  RULE_NOTES,
  RULE_CATEGORY_LABEL,
  rulesFor,
  type RuleNote,
  type RuleCategory,
  type Relevance,
  type Maturity,
  type ScoringCue,
} from "@/data/jurisdiction-rules";

/* ------------------------------------------------------------------ */
/*  Small badges                                                       */
/* ------------------------------------------------------------------ */

export function RelevanceBadge({ value }: { value: Relevance }) {
  const tone =
    value === "high"
      ? "border-nogo/30 bg-nogo/10 text-nogo"
      : value === "medium"
      ? "border-caution/40 bg-caution-soft text-caution-foreground"
      : "border-border bg-surface-muted text-muted-foreground";
  return (
    <span className={cn("inline-flex items-center rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider", tone)}>
      {value === "high" ? "High relevance" : value === "medium" ? "Medium" : "Low"}
    </span>
  );
}

export function MaturityBadge({ value }: { value: Maturity }) {
  const map: Record<Maturity, { label: string; cls: string; dot: string }> = {
    vetted: { label: "Vetted", cls: "border-go/30 text-go", dot: "bg-go" },
    curated: { label: "Curated", cls: "border-primary/40 text-primary", dot: "bg-primary" },
    draft: { label: "Draft", cls: "border-caution/40 text-caution-foreground", dot: "bg-caution" },
  };
  const m = map[value];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-sm border bg-surface px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider", m.cls)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", m.dot)} />
      {m.label}
    </span>
  );
}

export function CategoryTag({ value }: { value: RuleCategory }) {
  return (
    <span className="inline-flex items-center rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
      {RULE_CATEGORY_LABEL[value]}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Per-jurisdiction accent (visual differentiation)                    */
/* ------------------------------------------------------------------ */

type AccentTone = {
  ring: string;
  bar: string;
  chipBg: string;
  chipText: string;
  chipBorder: string;
  glyphBg: string;
};

const ACCENT: Record<Jurisdiction, AccentTone> = {
  Federal: {
    ring: "border-[oklch(0.42_0.16_265)]",
    bar: "bg-[oklch(0.42_0.16_265)]",
    chipBg: "bg-[oklch(0.96_0.03_265)]",
    chipText: "text-[oklch(0.32_0.16_265)]",
    chipBorder: "border-[oklch(0.42_0.16_265)]/40",
    glyphBg: "bg-[oklch(0.42_0.16_265)]",
  },
  Ohio: {
    ring: "border-[oklch(0.52_0.17_30)]",
    bar: "bg-[oklch(0.52_0.17_30)]",
    chipBg: "bg-[oklch(0.97_0.04_30)]",
    chipText: "text-[oklch(0.36_0.16_30)]",
    chipBorder: "border-[oklch(0.52_0.17_30)]/40",
    glyphBg: "bg-[oklch(0.52_0.17_30)]",
  },
  "New York": {
    ring: "border-[oklch(0.40_0.04_260)]",
    bar: "bg-[oklch(0.30_0.03_260)]",
    chipBg: "bg-[oklch(0.96_0.01_260)]",
    chipText: "text-[oklch(0.25_0.03_260)]",
    chipBorder: "border-[oklch(0.40_0.04_260)]/40",
    glyphBg: "bg-[oklch(0.30_0.03_260)]",
  },
  Maryland: {
    ring: "border-[oklch(0.50_0.13_25)]",
    bar: "bg-[oklch(0.50_0.13_25)]",
    chipBg: "bg-[oklch(0.97_0.03_25)]",
    chipText: "text-[oklch(0.34_0.13_25)]",
    chipBorder: "border-[oklch(0.50_0.13_25)]/40",
    glyphBg: "bg-[oklch(0.50_0.13_25)]",
  },
  "District of Columbia": {
    ring: "border-[oklch(0.46_0.14_330)]",
    bar: "bg-[oklch(0.46_0.14_330)]",
    chipBg: "bg-[oklch(0.97_0.03_330)]",
    chipText: "text-[oklch(0.34_0.14_330)]",
    chipBorder: "border-[oklch(0.46_0.14_330)]/40",
    glyphBg: "bg-[oklch(0.46_0.14_330)]",
  },
  Virginia: {
    ring: "border-[oklch(0.42_0.10_150)]",
    bar: "bg-[oklch(0.42_0.10_150)]",
    chipBg: "bg-[oklch(0.96_0.04_150)]",
    chipText: "text-[oklch(0.30_0.10_150)]",
    chipBorder: "border-[oklch(0.42_0.10_150)]/40",
    glyphBg: "bg-[oklch(0.42_0.10_150)]",
  },
};

export function accentFor(j: Jurisdiction): AccentTone {
  return ACCENT[j];
}

export function JurisdictionChip({ value, dim }: { value: Jurisdiction; dim?: boolean }) {
  const p = JURISDICTION_PROFILES[value];
  const a = ACCENT[value];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[11px] font-medium",
        dim ? "bg-surface text-muted-foreground border-border" : cn(a.chipBg, a.chipText, a.chipBorder),
      )}
      title={p.posture}
    >
      <MapPin className="h-3 w-3" />
      <span className="font-mono text-[10px]">{p.short}</span>
      <span className="hidden sm:inline">· {value}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Intake context strip (assessment wizard)                            */
/* ------------------------------------------------------------------ */

export function JurisdictionContextStrip({ jurisdiction }: { jurisdiction: Jurisdiction }) {
  const p = JURISDICTION_PROFILES[jurisdiction];
  const highRules = rulesFor(jurisdiction).filter((r) => r.relevance === "high").slice(0, 3);
  return (
    <div className="rounded-sm border border-primary/30 bg-primary/[0.04] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-primary/40 bg-surface text-[10px] font-mono font-semibold text-primary">
            {p.short}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display text-sm font-semibold">{jurisdiction} context applied</h4>
              <span className="inline-flex items-center rounded-sm border border-border bg-surface px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                {p.tier}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">rules {p.ruleSetVersion}</span>
            </div>
            <p className="mt-1 text-[12px] leading-relaxed text-foreground/85">{p.posture}</p>
          </div>
        </div>
        <div className="text-[10px] text-muted-foreground">Reviewed {p.ruleSetReviewed}</div>
      </div>
      <div className="mt-3 rounded-sm border border-border bg-surface px-3 py-2 text-[12px] leading-relaxed text-foreground/85">
        <span className="mr-1.5 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
          <Sparkles className="h-3 w-3" /> Pay attention to
        </span>
        {p.intakeCallout}
      </div>
      {highRules.length > 0 && (
        <ul className="mt-3 grid gap-1.5 sm:grid-cols-3">
          {highRules.map((r) => (
            <li key={r.id} className="flex items-start gap-1.5 rounded-sm border border-border bg-surface px-2 py-1.5 text-[11px] leading-snug">
              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-caution-foreground" />
              <span className="text-foreground/90">{r.title}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2.5 text-[10px] text-muted-foreground">
        Decision-support context — rules vary by solicitation, agency, and facts. Not legal advice.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Scoring cues (under score panel)                                   */
/* ------------------------------------------------------------------ */

export function JurisdictionScoringCues({ jurisdiction }: { jurisdiction: Jurisdiction }) {
  const p = JURISDICTION_PROFILES[jurisdiction];
  return (
    <section className="panel">
      <header className="flex items-center justify-between border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          <div>
            <h3 className="text-sm font-semibold">Jurisdiction lens on scoring</h3>
            <p className="text-[11px] text-muted-foreground">
              How {jurisdiction} context shapes the underlying score categories.
            </p>
          </div>
        </div>
        <JurisdictionChip value={jurisdiction} />
      </header>
      <ul className="divide-y divide-border">
        {p.scoringCues.map((c, i) => (
          <CueRow key={i} cue={c} />
        ))}
      </ul>
    </section>
  );
}

function CueRow({ cue }: { cue: ScoringCue }) {
  const meta =
    cue.direction === "uplift"
      ? { Icon: TrendingUp, tone: "text-go", label: "Uplift" }
      : cue.direction === "drag"
      ? { Icon: TrendingDown, tone: "text-nogo", label: "Drag" }
      : { Icon: HelpCircle, tone: "text-caution-foreground", label: "Uncertainty" };
  return (
    <li className="grid gap-2 px-5 py-3 sm:grid-cols-[200px_90px_1fr] sm:items-center">
      <div className="text-[12px] font-medium">{cue.category}</div>
      <div className={cn("inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider", meta.tone)}>
        <meta.Icon className="h-3.5 w-3.5" /> {meta.label}
      </div>
      <p className="text-[12px] leading-relaxed text-foreground/85">{cue.cue}</p>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/*  Final report: jurisdiction reasoning section                       */
/* ------------------------------------------------------------------ */

export function JurisdictionReportSection({
  jurisdiction,
  agency,
}: {
  jurisdiction: Jurisdiction;
  agency?: string;
}) {
  const p = JURISDICTION_PROFILES[jurisdiction];
  const notes = rulesFor(jurisdiction);
  const highNotes = notes.filter((n) => n.relevance === "high");

  // Split impacts into "fit / compliance / strategy / unknowns" buckets
  const buckets: { title: string; items: string[]; tone: "go" | "caution" | "nogo" | "default"; icon: any }[] = [
    {
      title: "Likely fit considerations",
      items: [p.assessmentImpact.eligibility],
      tone: "default",
      icon: CheckCircle2,
    },
    {
      title: "Likely compliance considerations",
      items: [p.assessmentImpact.compliance],
      tone: "caution",
      icon: ShieldCheck,
    },
    {
      title: "Likely strategy considerations",
      items: [p.assessmentImpact.competitiveness],
      tone: "default",
      icon: TrendingUp,
    },
    {
      title: "Unknowns needing review",
      items: [p.assessmentImpact.confidence, p.coverageNote],
      tone: "caution",
      icon: HelpCircle,
    },
  ];

  return (
    <section className="panel">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <JurisdictionChip value={jurisdiction} />
            <span className="inline-flex items-center rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
              {p.tier}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">rules {p.ruleSetVersion} · reviewed {p.ruleSetReviewed}</span>
          </div>
          <h3 className="mt-1.5 font-display text-base font-semibold">Jurisdiction reasoning — {jurisdiction}</h3>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            Why {jurisdiction} context matters for {agency ?? "this opportunity"} and how it shapes recommendation confidence.
          </p>
        </div>
      </header>

      <div className="space-y-4 px-5 py-4">
        <div className="rounded-sm border border-border bg-surface-muted/40 p-3 text-[12px] leading-relaxed text-foreground/90">
          {p.reportCallout}
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {buckets.map((b) => (
            <div key={b.title} className="rounded-sm border border-border bg-surface p-3">
              <div className="flex items-center gap-2">
                <b.icon className={cn("h-3.5 w-3.5", b.tone === "caution" ? "text-caution-foreground" : "text-muted-foreground")} />
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{b.title}</h4>
              </div>
              <ul className="mt-2 space-y-1.5">
                {b.items.map((i, k) => (
                  <li key={k} className="text-[12px] leading-relaxed text-foreground/90">
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Recommended follow-up actions
          </h4>
          <ul className="mt-2 space-y-1.5">
            {p.assessmentImpact.nextActions.map((a) => (
              <li key={a} className="flex items-start gap-2 text-[12px]">
                <ClipboardList className="mt-0.5 h-3.5 w-3.5 text-muted-foreground" />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>

        {highNotes.length > 0 && (
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Jurisdiction-specific risk reminders
            </h4>
            <ul className="mt-2 space-y-1.5">
              {highNotes.map((n) => (
                <li key={n.id} className="flex items-start gap-2 rounded-sm border border-border bg-surface px-2.5 py-2 text-[12px]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-caution-foreground" />
                  <div>
                    <div className="font-medium">{n.title}</div>
                    <div className="text-muted-foreground">{n.summary}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex items-start gap-2 rounded-sm border border-border bg-surface-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Jurisdiction reasoning is decision support and reflects MVP rule coverage. Rules vary by issuing entity,
            agency, and solicitation-specific facts. Not legal advice.
          </span>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Rule note card                                                      */
/* ------------------------------------------------------------------ */

export function RuleNoteCard({ note }: { note: RuleNote }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="panel">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start justify-between gap-3 border-b border-border px-4 py-3 text-left hover:bg-surface-muted/40"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <CategoryTag value={note.category} />
            <RelevanceBadge value={note.relevance} />
            <MaturityBadge value={note.maturity} />
            {note.reviewNeeded && (
              <span className="inline-flex items-center gap-1 rounded-sm border border-caution/40 bg-caution-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-caution-foreground">
                Review recommended
              </span>
            )}
          </div>
          <h4 className="mt-1.5 text-sm font-semibold text-foreground">{note.title}</h4>
          <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{note.summary}</p>
        </div>
        <ChevronDown className={cn("mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-3 px-4 py-3">
          {note.caution && (
            <div className="flex items-start gap-2 rounded-sm border border-caution/40 bg-caution-soft px-3 py-2 text-[12px] text-caution-foreground">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{note.caution}</span>
            </div>
          )}
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Assessment impact</div>
            <p className="mt-1 text-[12px] leading-relaxed text-foreground/90">{note.assessmentImpact}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2 text-[10px] text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/15 text-[9px] font-semibold text-primary">
                {note.reviewedInitials}
              </div>
              <span>Maintained by {note.reviewedBy}</span>
            </div>
            <div className="font-mono">
              {note.version} · reviewed {note.lastReviewed}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  Rule note library (with filters)                                   */
/* ------------------------------------------------------------------ */

export function RuleNoteLibrary({ jurisdiction }: { jurisdiction: Jurisdiction }) {
  const all = useMemo(() => rulesFor(jurisdiction), [jurisdiction]);
  const cats = useMemo(() => {
    const s = new Set<RuleCategory>();
    all.forEach((n) => s.add(n.category));
    return Array.from(s);
  }, [all]);
  const [active, setActive] = useState<"all" | RuleCategory>("all");
  const [onlyHigh, setOnlyHigh] = useState(false);
  const filtered = all.filter(
    (n) => (active === "all" || n.category === active) && (!onlyHigh || n.relevance === "high"),
  );
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          <FilterChip active={active === "all"} onClick={() => setActive("all")}>
            All ({all.length})
          </FilterChip>
          {cats.map((c) => (
            <FilterChip key={c} active={active === c} onClick={() => setActive(c)}>
              {RULE_CATEGORY_LABEL[c]}
            </FilterChip>
          ))}
        </div>
        <label className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <input
            type="checkbox"
            checked={onlyHigh}
            onChange={(e) => setOnlyHigh(e.target.checked)}
            className="h-3 w-3 accent-primary"
          />
          High relevance only
        </label>
      </div>

      <div className="grid gap-2.5 md:grid-cols-2">
        {filtered.map((n) => (
          <RuleNoteCard key={n.id} note={n} />
        ))}
        {filtered.length === 0 && (
          <div className="rounded-sm border border-dashed border-border px-4 py-6 text-center text-[12px] text-muted-foreground md:col-span-2">
            No rule notes for this filter.
          </div>
        )}
      </div>
    </section>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-sm border px-2 py-1 text-[11px] font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-surface text-muted-foreground hover:bg-surface-muted hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Comparison strip — used on the rules landing                       */
/* ------------------------------------------------------------------ */

export function JurisdictionPostureGrid({
  active,
  onSelect,
}: {
  active: Jurisdiction;
  onSelect: (j: Jurisdiction) => void;
}) {
  return (
    <div className="grid gap-2 md:grid-cols-3">
      {(Object.values(JURISDICTION_PROFILES) as ReturnType<typeof Object.values>).map((p: any) => {
        const isActive = p.id === active;
        const noteCount = RULE_NOTES.filter((n) => n.jurisdiction === p.id).length;
        const highCount = RULE_NOTES.filter((n) => n.jurisdiction === p.id && n.relevance === "high").length;
        const a = ACCENT[p.id as Jurisdiction];
        return (
          <button
            key={p.id}
            onClick={() => onSelect(p.id)}
            className={cn(
              "group relative overflow-hidden rounded-sm border p-3 pl-3.5 text-left transition-all",
              isActive
                ? cn(a.ring, "bg-surface ring-1 ring-offset-0", "shadow-[0_1px_0_0_rgba(0,0,0,0.02)]")
                : "border-border bg-surface hover:border-foreground/20 hover:bg-surface-muted/50",
            )}
          >
            <span className={cn("absolute inset-y-0 left-0 w-1", a.bar, isActive ? "opacity-100" : "opacity-40 group-hover:opacity-70")} />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-sm text-[10px] font-mono font-semibold text-white",
                  a.glyphBg,
                  !isActive && "opacity-85",
                )}>
                  {p.short}
                </div>
                <div>
                  <div className="text-[13px] font-semibold leading-tight">{p.id}</div>
                  <div className={cn("text-[10px] uppercase tracking-wider", isActive ? a.chipText : "text-muted-foreground")}>{p.tier}</div>
                </div>
              </div>
              <div className="text-right font-mono text-[10px] text-muted-foreground">
                <div>{noteCount} notes</div>
                <div className="text-nogo">{highCount} high</div>
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-foreground/85 line-clamp-3">{p.posture}</p>
          </button>
        );
      })}
    </div>
  );
}
