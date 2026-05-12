import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PROFILES, JURISDICTIONS, ASSESSMENTS, JURISDICTION_NOTES, type Jurisdiction } from "@/data/seed";
import { SectionHeader, Tag, ScoreBar } from "@/components/primitives";
import { computeProfileHealth } from "@/lib/profile-health";
import { GapsPanel, StrengthsPanel, ReadinessBadge } from "@/components/profile";
import {
  DecisionHero,
  ExecutiveNarrative,
  ScoringFramework,
  MemoListPanel,
  RedFlagsPanel,
  NextActionsPanel,
  JurisdictionPanel,
  InternalReviewPanel,
  MemoActions,
  RequirementsWorkbench,
  buildRequirements,
} from "@/components/assessment";
import {
  JurisdictionContextStrip,
  JurisdictionScoringCues,
  JurisdictionReportSection,
} from "@/components/jurisdiction";
import { fmtDate, daysUntil } from "@/lib/format";
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Upload,
  FileText,
  Loader2,
  Sparkles,
  CheckCircle2,
  Save,
  Search,
  Plus,
  AlertTriangle,
  Building2,
  ShieldCheck,
  MapPin,
  X,
  Briefcase,
  ClipboardList,
  CalendarClock,
  ScrollText,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/assessments/new")({
  head: () => ({ meta: [{ title: "New assessment — Contract Navigator" }] }),
  component: NewAssessment,
});

const STEPS = [
  { n: 1, title: "Contractor baseline", short: "Profile", purpose: "Select the evaluation baseline." },
  { n: 2, title: "Opportunity intake", short: "Opportunity", purpose: "Structured facts about the solicitation." },
  { n: 3, title: "Solicitation input", short: "Solicitation", purpose: "Ingest documents or scope text." },
  { n: 4, title: "Extracted requirements", short: "Review", purpose: "Analyst review of evidence." },
  { n: 5, title: "Scoring & decision", short: "Decision", purpose: "Transparent recommendation." },
];

const inputCls =
  "h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring";

function NewAssessment() {
  const [step, setStep] = useState(1);
  const [profileId, setProfileId] = useState(PROFILES[0].id);
  const [profileQuery, setProfileQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [opp, setOpp] = useState({
    title: "Cybersecurity Operations Support Services",
    solicitation: "VA-VITA-2026-CSOS",
    agency: "Virginia Information Technologies Agency",
    jurisdiction: "Virginia" as Jurisdiction,
    type: "RFP",
    contractType: "Hybrid (FFP + T&M)",
    setAside: "SWaM Encouraged",
    estValue: "$22M / 5 yrs",
    dueDate: "2026-06-18",
    pop: "Richmond, VA",
    pursuitRole: "Prime" as "Prime" | "Subcontractor",
    incumbent: "",
    certs: "SWaM, CMMC L2",
    licenses: "",
    clearance: "Public Trust",
    summary: "Modernize commonwealth SOC; zero-trust roadmap; 24x7 monitoring of state agencies.",
    notes: "",
  });
  const [uploaded, setUploaded] = useState<{ name: string; state: "received" | "processing" | "needs_review" | "complete" }[]>([]);
  const [pasted, setPasted] = useState("");
  const [extracted, setExtracted] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [scored, setScored] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const navigate = useNavigate();

  const selectedProfile = PROFILES.find((p) => p.id === profileId)!;
  const filteredProfiles = PROFILES.filter((p) =>
    p.legalName.toLowerCase().includes(profileQuery.toLowerCase()),
  );

  // hydration-safe "auto-saved" timestamp (client only)
  useEffect(() => {
    const t = setInterval(() => {
      setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    }, 30_000);
    setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    return () => clearInterval(t);
  }, []);

  // mock requirements derived from opp jurisdiction
  const requirements = useMemo(
    () => buildRequirements(opp.jurisdiction, opp),
    [opp],
  );

  // resolve a representative scored result for the decision step
  const demoResult = useMemo(
    () => ASSESSMENTS.find((a) => a.jurisdiction === opp.jurisdiction) ?? ASSESSMENTS[0],
    [opp.jurisdiction],
  );

  const canNext =
    (step === 1 && profileId) ||
    (step === 2 && opp.title && opp.solicitation && opp.agency && opp.dueDate) ||
    (step === 3 && (uploaded.length > 0 || pasted.length > 30)) ||
    (step === 4 && extracted) ||
    step === 5;

  function runExtract() {
    setExtracting(true);
    // simulate upload state transitions
    setUploaded((u) => u.map((f) => ({ ...f, state: "processing" as const })));
    setTimeout(() => {
      setUploaded((u) => u.map((f, i) => ({ ...f, state: i === 0 ? ("needs_review" as const) : ("complete" as const) })));
      setExtracting(false);
      setExtracted(true);
    }, 1400);
  }

  function runScoring() {
    setScoring(true);
    setTimeout(() => {
      setScoring(false);
      setScored(true);
    }, 1100);
  }

  function handleFiles(files: FileList | null) {
    if (!files) return;
    const incoming = Array.from(files).map((f) => ({ name: f.name, state: "received" as const }));
    setUploaded((u) => [...u, ...incoming]);
  }

  const dueDays = daysUntil(opp.dueDate);
  const selectedHealth = useMemo(() => computeProfileHealth(selectedProfile), [selectedProfile]);
  const profileWarn = selectedHealth.confidenceImpact === "moderate" || selectedHealth.confidenceImpact === "major";

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="New assessment"
        title="Build a defensible bid / no-bid recommendation"
        description="A structured review pipeline: baseline the contractor, capture the opportunity, ingest the solicitation, audit extracted requirements, and produce a transparent recommendation."
        actions={
          <Link
            to="/reviews"
            className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted"
          >
            <X className="h-3.5 w-3.5" /> Cancel & exit
          </Link>
        }
      />

      <Stepper step={step} onJump={(n) => n < step && setStep(n)} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          {step === 1 && (
            <Step1
              query={profileQuery}
              onQuery={setProfileQuery}
              profileId={profileId}
              setProfileId={setProfileId}
              filtered={filteredProfiles}
              onCreate={() => setShowCreate(true)}
              profileWarn={profileWarn}
              health={selectedHealth}
            />
          )}
          {step === 2 && <Step2 opp={opp} setOpp={setOpp} dueDays={dueDays} />}
          {step === 3 && (
            <Step3
              uploaded={uploaded}
              setUploaded={setUploaded}
              pasted={pasted}
              setPasted={setPasted}
              handleFiles={handleFiles}
            />
          )}
          {step === 4 && (
            <Step4
              extracted={extracted}
              extracting={extracting}
              runExtract={runExtract}
              groups={requirements}
            />
          )}
          {step === 5 && (
            <Step5
              scored={scored}
              scoring={scoring}
              runScoring={runScoring}
              demo={demoResult}
              opp={opp}
              profile={selectedProfile}
            />
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
          <ContextPanel step={step} opp={opp} profile={selectedProfile} dueDays={dueDays} />
        </aside>
      </div>

      {/* Footer actions */}
      <div className="sticky bottom-0 -mx-4 mt-2 flex items-center justify-between gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1}
          className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-2 text-sm font-medium hover:bg-surface-muted disabled:opacity-50"
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </button>
        <div className="hidden items-center gap-3 text-xs text-muted-foreground sm:flex">
          <span>Step {step} of {STEPS.length}</span>
          <span>·</span>
          <span>{STEPS[step - 1].purpose}</span>
          {savedAt && (
            <>
              <span>·</span>
              <span className="inline-flex items-center gap-1"><Save className="h-3 w-3" /> Draft saved {savedAt}</span>
            </>
          )}
        </div>
        {step < STEPS.length ? (
          <button
            type="button"
            disabled={!canNext}
            onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}
            className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            Continue <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate({ to: "/reviews" })}
            className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Save className="h-4 w-4" /> Save & finalize
          </button>
        )}
      </div>

      {showCreate && <QuickCreateProfile onClose={() => setShowCreate(false)} />}
    </div>
  );
}

/* ------------------------- Stepper ------------------------- */

function Stepper({ step, onJump }: { step: number; onJump: (n: number) => void }) {
  return (
    <div className="panel overflow-hidden">
      <ol className="grid grid-cols-2 divide-y divide-border sm:grid-cols-5 sm:divide-x sm:divide-y-0">
        {STEPS.map((s) => {
          const done = s.n < step;
          const active = s.n === step;
          return (
            <li key={s.n}>
              <button
                type="button"
                onClick={() => onJump(s.n)}
                className={cn(
                  "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors",
                  active && "bg-surface-muted",
                  done && "hover:bg-surface-muted/60",
                  !done && !active && "cursor-default",
                )}
              >
                <div
                  className={cn(
                    "grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs font-semibold",
                    done && "border-go bg-go text-go-foreground",
                    active && "border-primary bg-primary text-primary-foreground",
                    !done && !active && "border-border bg-surface text-muted-foreground",
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : s.n}
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Step {s.n} · {done ? "Done" : active ? "In progress" : "Pending"}
                  </div>
                  <div className={cn("truncate text-sm font-medium", active ? "text-foreground" : "text-muted-foreground")}>
                    <span className="hidden sm:inline">{s.title}</span>
                    <span className="sm:hidden">{s.short}</span>
                  </div>
                  <div className="hidden text-[11px] text-muted-foreground sm:block">{s.purpose}</div>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ------------------------- Layout helpers ------------------------- */

function StepCard({
  title,
  subtitle,
  right,
  children,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="panel">
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-3.5">
        <div>
          <h2 className="font-display text-base font-semibold">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {right}
      </div>
      <div className="px-5 py-5">{children}</div>
    </div>
  );
}

function FieldGroup({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description?: string;
  icon?: typeof Building2;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-sm border border-border bg-surface">
      <header className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-foreground">{title}</div>
          {description && <div className="text-[11px] text-muted-foreground">{description}</div>}
        </div>
      </header>
      <div className="grid gap-3 px-4 py-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
  wide,
  required,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <div className="mb-1 flex items-baseline justify-between">
        <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
          {required && <span className="ml-1 text-nogo">*</span>}
          {!required && <span className="ml-1 font-normal normal-case text-muted-foreground/70">optional</span>}
        </label>
      </div>
      {children}
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

/* ------------------------- Step 1: Contractor ------------------------- */

function Step1({
  query,
  onQuery,
  profileId,
  setProfileId,
  filtered,
  onCreate,
  profileWarn,
  health,
}: {
  query: string;
  onQuery: (v: string) => void;
  profileId: string;
  setProfileId: (id: string) => void;
  filtered: typeof PROFILES;
  onCreate: () => void;
  profileWarn: boolean;
  health: ReturnType<typeof computeProfileHealth>;
}) {
  const selected = PROFILES.find((p) => p.id === profileId)!;
  return (
    <StepCard
      title="Select the contractor baseline"
      subtitle="The selected profile is the foundation of the scoring model. Capabilities, certifications, and past performance flow directly into eligibility and fit categories."
      right={
        <button
          onClick={onCreate}
          className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-xs font-medium hover:bg-surface-muted"
        >
          <Plus className="h-3.5 w-3.5" /> Quick-create profile
        </button>
      }
    >
      <div className="space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search profiles by legal name, UEI, or capability…"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            className={cn(inputCls, "pl-8")}
          />
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {filtered.map((p) => {
            const isSel = p.id === profileId;
            const h = computeProfileHealth(p);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setProfileId(p.id)}
                className={cn(
                  "group rounded-sm border p-3 text-left transition-all",
                  isSel
                    ? "border-primary bg-surface-muted ring-1 ring-primary"
                    : "border-border bg-surface hover:border-foreground/30 hover:bg-surface-muted/60",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{p.legalName}</div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      {p.businessType} · {p.employees} FTE
                    </div>
                  </div>
                  <CompletenessRing value={h.overall} />
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {p.certifications.slice(0, 3).map((c) => (
                    <Tag key={c}>{c}</Tag>
                  ))}
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px] text-muted-foreground">
                  <div><span className="text-foreground/80">NAICS:</span> {p.naics.slice(0, 2).join(", ")}</div>
                  <div><span className="text-foreground/80">Vehicles:</span> {p.vehicles.slice(0, 1).join(", ") || "—"}</div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <ReadinessBadge health={h} />
                  {h.gaps.length > 0 && (
                    <span className="text-[10px] text-muted-foreground">{h.gaps.length} gap{h.gaps.length === 1 ? "" : "s"}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected detail */}
        <div className="rounded-sm border border-border bg-surface-muted/40 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Selected baseline
              </div>
              <div className="font-display text-base font-semibold">{selected.legalName}</div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                UEI <span className="font-mono">{selected.uei}</span> · CAGE{" "}
                <span className="font-mono">{selected.cage}</span> · {selected.businessType}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Profile health
              </div>
              <div className="font-mono text-lg font-semibold tabular-nums">{health.overall}%</div>
              <div className="mt-1 flex justify-end"><ReadinessBadge health={health} /></div>
            </div>
          </div>
          {profileWarn && (
            <div className="mt-3 flex items-start gap-2 rounded-sm border border-caution/40 bg-caution-soft px-3 py-2 text-xs text-caution-foreground">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {health.confidenceNote}
            </div>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <BaselineFact label="Certifications" items={selected.certifications} />
            <BaselineFact label="NAICS" items={selected.naics} mono />
            <BaselineFact label="Contract vehicles" items={selected.vehicles} />
            <BaselineFact label="Geography" items={selected.geography} />
            <BaselineFact label="Licenses" items={selected.licenses.length ? selected.licenses : ["—"]} />
            <BaselineFact label="Clearances" items={selected.clearances.length ? selected.clearances : ["—"]} />
            <BaselineFact label="Capacity" items={[`${selected.employees} FTE`, selected.revenueRange]} />
            <BaselineFact label="Past performance" items={[selected.pastPerformance]} clamp />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-sm border border-border bg-surface p-3">
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Profile strengths feeding scoring
              </div>
              <StrengthsPanel strengths={health.strengths} />
            </div>
            <div className="rounded-sm border border-border bg-surface p-3">
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Gaps that may reduce confidence
              </div>
              <GapsPanel gaps={health.gaps.slice(0, 4)} />
            </div>
          </div>
        </div>
      </div>
    </StepCard>
  );
}

function CompletenessRing({ value }: { value: number }) {
  const tone = value >= 85 ? "text-go" : value >= 70 ? "text-caution-foreground" : "text-nogo";
  const bar = value >= 85 ? "bg-go" : value >= 70 ? "bg-caution" : "bg-nogo";
  return (
    <div className="flex w-14 flex-col items-end gap-1">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Complete</div>
      <div className={cn("font-mono text-xs font-semibold tabular-nums", tone)}>{value}%</div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full", bar)} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function BaselineFact({ label, items, mono, clamp }: { label: string; items: string[]; mono?: boolean; clamp?: boolean }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn("mt-1 text-xs text-foreground/90", mono && "font-mono", clamp && "line-clamp-3")}>
        {items.join(mono ? ", " : " · ")}
      </div>
    </div>
  );
}

/* ------------------------- Step 2: Opportunity intake ------------------------- */

function Step2({
  opp,
  setOpp,
  dueDays,
}: {
  opp: any;
  setOpp: (v: any) => void;
  dueDays: number;
}) {
  return (
    <StepCard
      title="Opportunity intake"
      subtitle="Structured facts shape eligibility, capability, and jurisdiction scoring. Required fields drive the recommendation; optional fields refine confidence."
    >
      <div className="space-y-4">
        <FieldGroup title="Opportunity identity" icon={ScrollText}>
          <Field label="Opportunity title" wide required>
            <input className={inputCls} value={opp.title} onChange={(e) => setOpp({ ...opp, title: e.target.value })} />
          </Field>
          <Field label="Solicitation number" required>
            <input className={cn(inputCls, "font-mono")} value={opp.solicitation} onChange={(e) => setOpp({ ...opp, solicitation: e.target.value })} />
          </Field>
          <Field label="Opportunity type">
            <select className={inputCls} value={opp.type} onChange={(e) => setOpp({ ...opp, type: e.target.value })}>
              {["RFP", "RFQ", "RFI", "Sources Sought", "IFB"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
        </FieldGroup>

        <FieldGroup title="Issuing entity & jurisdiction" icon={Building2}>
          <Field label="Agency / issuing entity" required>
            <input className={inputCls} value={opp.agency} onChange={(e) => setOpp({ ...opp, agency: e.target.value })} />
          </Field>
          <Field label="Jurisdiction" required hint="Drives jurisdiction-specific scoring overlay.">
            <select
              className={inputCls}
              value={opp.jurisdiction}
              onChange={(e) => setOpp({ ...opp, jurisdiction: e.target.value as Jurisdiction })}
            >
              {JURISDICTIONS.map((j) => <option key={j}>{j}</option>)}
            </select>
          </Field>
          <Field label="Place of performance">
            <input className={inputCls} value={opp.pop} onChange={(e) => setOpp({ ...opp, pop: e.target.value })} />
          </Field>
        </FieldGroup>

        <JurisdictionContextStrip jurisdiction={opp.jurisdiction} />

        <FieldGroup title="Commercial importance" icon={Briefcase}>
          <Field label="Contract type">
            <input className={inputCls} value={opp.contractType} onChange={(e) => setOpp({ ...opp, contractType: e.target.value })} placeholder="e.g. IDIQ / T&M" />
          </Field>
          <Field label="Estimated value">
            <input className={inputCls} value={opp.estValue} onChange={(e) => setOpp({ ...opp, estValue: e.target.value })} />
          </Field>
          <Field label="Proposal due date" required>
            <div className="relative">
              <input type="date" className={inputCls} value={opp.dueDate} onChange={(e) => setOpp({ ...opp, dueDate: e.target.value })} />
              <div className="mt-1 flex items-center gap-1 text-[11px]">
                <CalendarClock className="h-3 w-3 text-muted-foreground" />
                <span
                  className={cn(
                    "font-medium",
                    dueDays < 0 ? "text-nogo" : dueDays <= 14 ? "text-caution-foreground" : "text-muted-foreground",
                  )}
                >
                  {dueDays < 0
                    ? `${Math.abs(dueDays)} days past due`
                    : dueDays === 0
                    ? "Due today"
                    : `${dueDays} days remaining`}
                </span>
                {dueDays >= 0 && dueDays <= 14 && (
                  <span className="rounded-sm border border-caution/40 bg-caution-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-caution-foreground">
                    Compressed window
                  </span>
                )}
              </div>
            </div>
          </Field>
          <Field label="Set-aside / preferences">
            <input className={inputCls} value={opp.setAside} onChange={(e) => setOpp({ ...opp, setAside: e.target.value })} />
          </Field>
        </FieldGroup>

        <FieldGroup title="Pursuit context" icon={ClipboardList}>
          <Field label="Pursuit role" required>
            <div className="flex gap-2">
              {(["Prime", "Subcontractor"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setOpp({ ...opp, pursuitRole: r })}
                  className={cn(
                    "flex-1 rounded-sm border px-3 py-2 text-sm font-medium",
                    opp.pursuitRole === r
                      ? "border-primary bg-surface-muted ring-1 ring-primary"
                      : "border-border bg-surface hover:bg-surface-muted",
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Incumbent (if known)">
            <input className={inputCls} value={opp.incumbent} onChange={(e) => setOpp({ ...opp, incumbent: e.target.value })} placeholder="e.g. Booz Allen Hamilton" />
          </Field>
        </FieldGroup>

        <FieldGroup title="Compliance signals" icon={ShieldCheck}>
          <Field label="Required certifications">
            <input className={inputCls} value={opp.certs} onChange={(e) => setOpp({ ...opp, certs: e.target.value })} />
          </Field>
          <Field label="Mandatory licenses">
            <input className={inputCls} value={opp.licenses} onChange={(e) => setOpp({ ...opp, licenses: e.target.value })} placeholder="e.g. PE — VA" />
          </Field>
          <Field label="Required clearance">
            <input className={inputCls} value={opp.clearance} onChange={(e) => setOpp({ ...opp, clearance: e.target.value })} />
          </Field>
        </FieldGroup>

        <FieldGroup title="Execution context" icon={ScrollText}>
          <Field label="Brief opportunity summary" wide>
            <textarea rows={3} className={cn(inputCls, "h-auto py-2")} value={opp.summary} onChange={(e) => setOpp({ ...opp, summary: e.target.value })} />
          </Field>
          <Field label="Internal notes" wide hint="BD intel, incumbent color, prior teaming.">
            <textarea rows={2} className={cn(inputCls, "h-auto py-2")} value={opp.notes} onChange={(e) => setOpp({ ...opp, notes: e.target.value })} />
          </Field>
        </FieldGroup>
      </div>
    </StepCard>
  );
}

/* ------------------------- Step 3: Solicitation input ------------------------- */

function Step3({
  uploaded,
  setUploaded,
  pasted,
  setPasted,
  handleFiles,
}: {
  uploaded: { name: string; state: "received" | "processing" | "needs_review" | "complete" }[];
  setUploaded: (u: any) => void;
  pasted: string;
  setPasted: (v: string) => void;
  handleFiles: (f: FileList | null) => void;
}) {
  const stateMeta = {
    received: { label: "Document received", cls: "border-border bg-surface-muted text-muted-foreground" },
    processing: { label: "Processing", cls: "border-border bg-surface-muted text-foreground" },
    needs_review: { label: "Needs review", cls: "border-caution/40 bg-caution-soft text-caution-foreground" },
    complete: { label: "Extraction complete", cls: "border-go/40 bg-go-soft text-go" },
  } as const;
  return (
    <StepCard
      title="Solicitation input"
      subtitle="Ingest the source-of-truth documents. The system supports partial extraction — unknowns will be surfaced for analyst review on the next step."
    >
      <div className="space-y-5">
        <label
          htmlFor="file-input"
          className="grid cursor-pointer place-items-center gap-2 rounded-sm border-2 border-dashed border-border bg-surface-muted/40 px-6 py-12 text-center transition-colors hover:border-primary/40 hover:bg-surface-muted"
        >
          <Upload className="h-7 w-7 text-muted-foreground" />
          <div className="text-sm font-semibold">Drop solicitation documents here</div>
          <div className="text-xs text-muted-foreground">
            PDF · DOC / DOCX · TXT — up to 25 MB each. Multiple files supported.
          </div>
          <div className="mt-1 inline-flex items-center gap-1 rounded-sm border border-border bg-surface px-2 py-1 text-[11px] font-medium">
            or click to browse
          </div>
          <input
            id="file-input"
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.txt"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </label>

        {uploaded.length > 0 && (
          <ul className="space-y-2">
            {uploaded.map((f, i) => {
              const m = stateMeta[f.state];
              return (
                <li key={i} className="flex items-center justify-between gap-3 rounded-sm border border-border bg-surface px-3 py-2.5 text-sm">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <div className="truncate font-medium">{f.name}</div>
                      <div className="text-[11px] text-muted-foreground">Section L · M · attachments will be auto-segmented</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn("rounded-sm border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider", m.cls)}>
                      {m.label}
                    </span>
                    <button
                      onClick={() => setUploaded((u: any[]) => u.filter((_, idx) => idx !== i))}
                      className="rounded-sm p-1 text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Or paste scope of work / Section C / evaluation criteria
            </div>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {pasted.length} chars
            </span>
          </div>
          <textarea
            rows={6}
            className={cn(inputCls, "h-auto py-2 font-mono text-[12.5px]")}
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            placeholder="Paste solicitation language, evaluation criteria, or compliance matrix excerpts…"
          />
        </div>

        <div className="rounded-sm border border-border bg-surface-muted/50 px-4 py-3 text-xs text-foreground/90">
          <div className="font-semibold">Document quality notes (optional)</div>
          <p className="mt-1 text-muted-foreground">
            Flag ambiguity, conflicting amendments, or missing attachments. Notes carry through to the extraction step.
          </p>
          <textarea
            rows={2}
            placeholder="e.g. Amendment 0002 supersedes Section L.2.1 page limit…"
            className={cn(inputCls, "mt-2 h-auto py-2")}
          />
        </div>
      </div>
    </StepCard>
  );
}

/* ------------------------- Step 4: Extracted review ------------------------- */

function Step4({
  extracted,
  extracting,
  runExtract,
  groups,
}: {
  extracted: boolean;
  extracting: boolean;
  runExtract: () => void;
  groups: ReturnType<typeof buildRequirements>;
}) {
  return (
    <StepCard
      title="Extracted requirements review"
      subtitle="Analyst workbench. Each requirement carries a status, source citation, and confidence. Review and adjust before scoring."
      right={
        !extracted ? (
          <button
            onClick={runExtract}
            disabled={extracting}
            className="inline-flex items-center gap-2 rounded-sm bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {extracting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {extracting ? "Extracting…" : "Run extraction"}
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-sm bg-go-soft px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-go">
            <CheckCircle2 className="h-3 w-3" /> Extraction complete
          </span>
        )
      }
    >
      {!extracted ? (
        <ExtractionEmptyState extracting={extracting} />
      ) : (
        <RequirementsWorkbench groups={groups} />
      )}
    </StepCard>
  );
}

function ExtractionEmptyState({ extracting }: { extracting: boolean }) {
  return (
    <div className="rounded-sm border border-dashed border-border bg-surface-muted/40 px-6 py-10 text-center">
      <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-surface">
        {extracting ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : (
          <Sparkles className="h-5 w-5 text-muted-foreground" />
        )}
      </div>
      <div className="mt-3 text-sm font-semibold">
        {extracting ? "Extracting requirements…" : "Run extraction to begin analyst review"}
      </div>
      <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">
        The system will segment the solicitation, identify eligibility, compliance, capability, and risk
        signals, and flag unknowns for your review. Partial information is acceptable — confidence will
        be reported per finding.
      </p>
    </div>
  );
}

/* ------------------------- Step 5: Scoring & decision ------------------------- */

function Step5({
  scored,
  scoring,
  runScoring,
  demo,
  opp,
  profile,
}: {
  scored: boolean;
  scoring: boolean;
  runScoring: () => void;
  demo: (typeof ASSESSMENTS)[number];
  opp: any;
  profile: (typeof PROFILES)[number];
}) {
  if (!scored) {
    return (
      <StepCard
        title="Scoring & decision"
        subtitle="Apply the weighted scoring framework to the reviewed evidence. Output is a transparent, evidence-anchored recommendation."
        right={
          <button
            onClick={runScoring}
            disabled={scoring}
            className="inline-flex items-center gap-2 rounded-sm bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {scoring ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {scoring ? "Scoring…" : "Generate recommendation"}
          </button>
        }
      >
        <div className="space-y-4">
          <div className="rounded-sm border border-border bg-surface-muted/40 p-5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Inputs feeding the model</div>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {[
                "Contractor baseline & completeness",
                "Solicitation scope & evaluation factors",
                "Jurisdiction overlay & preferences",
                "Compliance signals & required certifications",
                "Available evidence per requirement",
                "Unknowns & open analyst questions",
              ].map((s) => (
                <li key={s} className="flex items-start gap-2 text-xs">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 text-muted-foreground" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
          {scoring && (
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-sm border border-border bg-surface-muted/60" />
              ))}
            </div>
          )}
        </div>
      </StepCard>
    );
  }

  // Synthesize a recommendation view using the demo result but with the current opp metadata
  const a = demo;
  return (
    <div className="space-y-5">
      <DecisionHero
        recommendation={a.recommendation}
        overall={a.overall}
        confidence={a.confidence}
        risk={a.risk}
        readiness={a.readiness}
        title={opp.title || a.title}
        solicitation={opp.solicitation || a.solicitation}
        agency={opp.agency || a.agency}
        jurisdiction={opp.jurisdiction}
        pursuitRole={opp.pursuitRole}
        dueDate={opp.dueDate || a.dueDate}
        estValue={opp.estValue || a.estValue}
        contractor={profile}
        summary={a.summary}
        riskFlags={a.riskFlags}
        actions={<MemoActions />}
      />
      <ExecutiveNarrative assessment={a} contractor={profile} />
      <ScoringFramework categories={a.categories} />
      <JurisdictionScoringCues jurisdiction={opp.jurisdiction} />
      <div className="grid gap-4 lg:grid-cols-2">
        <MemoListPanel title="Strengths" items={a.strengths} tone="go" icon="check" />
        <MemoListPanel title="Weaknesses / gaps" items={a.weaknesses} tone="caution" icon="alert" />
      </div>
      <RedFlagsPanel items={a.disqualifiers} />
      <MemoListPanel
        title="Missing information"
        description="Confirm these before final commit-to-bid."
        items={a.missing}
        tone="default"
        icon="info"
      />
      <JurisdictionReportSection jurisdiction={opp.jurisdiction} agency={opp.agency} />
      <NextActionsPanel actions={a.nextActions} />
      <InternalReviewPanel reviewer={undefined} status="Draft" />
    </div>
  );
}

/* ------------------------- Context sidebar ------------------------- */

function ContextPanel({
  step,
  opp,
  profile,
  dueDays,
}: {
  step: number;
  opp: any;
  profile: (typeof PROFILES)[number];
  dueDays: number;
}) {
  const j = JURISDICTION_NOTES[opp.jurisdiction as Jurisdiction];
  return (
    <>
      <div className="panel">
        <div className="border-b border-border px-4 py-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Working context
          </div>
        </div>
        <dl className="space-y-3 px-4 py-3.5 text-xs">
          <ContextRow label="Contractor" value={profile.legalName} sub={profile.businessType} />
          {step >= 2 && (
            <>
              <ContextRow label="Opportunity" value={opp.title} sub={opp.agency} />
              <ContextRow label="Solicitation" value={opp.solicitation} mono />
              <div className="grid grid-cols-2 gap-2">
                <ContextChip label="Jurisdiction" value={opp.jurisdiction} icon={<MapPin className="h-3 w-3" />} />
                <ContextChip label="Role" value={opp.pursuitRole} icon={<Scale3 />} />
              </div>
              <ContextRow label="Due" value={fmtDate(opp.dueDate)} sub={`${dueDays} days`} mono />
              <ContextRow label="Value" value={opp.estValue} />
            </>
          )}
        </dl>
      </div>

      <div className="panel">
        <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
          <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground" />
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Profile readiness
          </div>
        </div>
        <div className="px-4 py-3.5">
          <ScoreBar value={profile.completeness} label="Completeness" />
          <ul className="mt-3 space-y-1 text-[11px] text-muted-foreground">
            <li>· {profile.certifications.length} active certifications</li>
            <li>· {profile.vehicles.length} contract vehicles</li>
            <li>· {profile.clearances.length || 0} cleared personnel groups</li>
          </ul>
        </div>
      </div>

      {step >= 2 && (
        <div className="panel">
          <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {opp.jurisdiction} overlay
            </div>
          </div>
          <div className="px-4 py-3.5">
            <p className="text-[11px] leading-relaxed text-foreground/85">{j.overview}</p>
            <div className="mt-2.5 flex flex-wrap gap-1">
              {j.preferences.slice(0, 2).map((p) => (
                <Tag key={p}>{p.split(" ").slice(0, 3).join(" ")}</Tag>
              ))}
            </div>
            <p className="mt-3 text-[10px] text-muted-foreground">
              Rules vary by solicitation and entity. Decision-support context — not legal advice.
            </p>
          </div>
        </div>
      )}

      <div className="panel">
        <div className="border-b border-border px-4 py-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Methodology
          </div>
        </div>
        <ul className="space-y-1.5 px-4 py-3.5 text-[11px] text-muted-foreground">
          <li>9 weighted scoring categories</li>
          <li>Evidence cited per finding</li>
          <li>Jurisdiction overlay applied</li>
          <li>Confidence reflects evidence completeness</li>
          <li>Disqualifiers separated from strategic concerns</li>
        </ul>
      </div>
    </>
  );
}

function Scale3() {
  // small fallback icon — Scale already imported elsewhere
  return <Briefcase className="h-3 w-3" />;
}

function ContextRow({ label, value, sub, mono }: { label: string; value: string; sub?: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className={cn("mt-0.5 text-foreground", mono && "font-mono")}>{value}</dd>
      {sub && <dd className="text-[11px] text-muted-foreground">{sub}</dd>}
    </div>
  );
}

function ContextChip({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-sm border border-border bg-surface-muted/60 px-2 py-1.5">
      <div className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-foreground">
        {icon} {value}
      </div>
    </div>
  );
}

/* ------------------------- Quick-create modal ------------------------- */

function QuickCreateProfile({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4 backdrop-blur-sm">
      <div className="panel w-full max-w-lg">
        <header className="flex items-center justify-between border-b border-border px-5 py-3">
          <h3 className="font-display text-base font-semibold">Quick-create contractor profile</h3>
          <button onClick={onClose} className="rounded-sm p-1 text-muted-foreground hover:bg-surface-muted">
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="grid gap-3 px-5 py-4 sm:grid-cols-2">
          <Field label="Legal name" wide required>
            <input className={inputCls} placeholder="Acme Federal Solutions, LLC" />
          </Field>
          <Field label="UEI"><input className={cn(inputCls, "font-mono")} placeholder="12-char UEI" /></Field>
          <Field label="CAGE"><input className={cn(inputCls, "font-mono")} placeholder="5-char" /></Field>
          <Field label="Business type" wide>
            <select className={inputCls}>
              <option>Small Business</option>
              <option>WOSB / EDWOSB</option>
              <option>SDVOSB</option>
              <option>8(a)</option>
              <option>HUBZone</option>
              <option>Large Business</option>
            </select>
          </Field>
          <Field label="Primary NAICS" wide>
            <input className={inputCls} placeholder="e.g. 541512" />
          </Field>
        </div>
        <footer className="flex items-center justify-end gap-2 border-t border-border px-5 py-3">
          <button onClick={onClose} className="rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted">
            Cancel
          </button>
          <button onClick={onClose} className="rounded-sm bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
            Create & continue
          </button>
        </footer>
      </div>
    </div>
  );
}
