import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PROFILES, JURISDICTIONS, ASSESSMENTS } from "@/data/seed";
import { SectionHeader, Tag, ScoreBar, RecPill, RiskFlag } from "@/components/primitives";
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Upload,
  FileText,
  Loader2,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Download,
  Send,
  Save,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/assessments/new")({
  head: () => ({ meta: [{ title: "New Assessment — Contract Navigator" }] }),
  component: NewAssessment,
});

const STEPS = [
  { n: 1, title: "Contractor profile", short: "Profile" },
  { n: 2, title: "Opportunity intake", short: "Opportunity" },
  { n: 3, title: "Solicitation input", short: "Solicitation" },
  { n: 4, title: "Extracted review", short: "Review" },
  { n: 5, title: "Assessment output", short: "Decision" },
];

function NewAssessment() {
  const [step, setStep] = useState(1);
  const [profileId, setProfileId] = useState(PROFILES[0].id);
  const [profileQuery, setProfileQuery] = useState("");
  const [opp, setOpp] = useState({
    title: "Cybersecurity Operations Support Services",
    solicitation: "VA-VITA-2026-CSOS",
    agency: "Virginia Information Technologies Agency",
    jurisdiction: "Virginia" as (typeof JURISDICTIONS)[number],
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
  const [uploaded, setUploaded] = useState<string[]>([]);
  const [pasted, setPasted] = useState("");
  const [extracted, setExtracted] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const navigate = useNavigate();

  const selectedProfile = PROFILES.find((p) => p.id === profileId)!;
  const filteredProfiles = PROFILES.filter((p) =>
    p.legalName.toLowerCase().includes(profileQuery.toLowerCase()),
  );

  const canNext =
    (step === 1 && profileId) ||
    (step === 2 && opp.title && opp.solicitation && opp.agency && opp.dueDate) ||
    (step === 3 && (uploaded.length > 0 || pasted.length > 30)) ||
    (step === 4 && extracted) ||
    step === 5;

  function runExtract() {
    setExtracting(true);
    setTimeout(() => {
      setExtracting(false);
      setExtracted(true);
    }, 1400);
  }

  function handleFiles(files: FileList | null) {
    if (!files) return;
    setUploaded((u) => [...u, ...Array.from(files).map((f) => f.name)]);
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="New assessment"
        title="Build a bid / no-bid recommendation"
        description="A guided workflow: select a contractor profile, capture the opportunity, ingest the solicitation, review extracted requirements, and produce a defensible recommendation."
      />

      {/* Stepper */}
      <div className="panel overflow-hidden">
        <ol className="grid grid-cols-2 divide-x divide-border sm:grid-cols-5">
          {STEPS.map((s) => {
            const done = s.n < step;
            const active = s.n === step;
            return (
              <li key={s.n} className={cn("flex items-center gap-3 px-4 py-3", active && "bg-surface-muted")}>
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
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Step {s.n}</div>
                  <div className={cn("truncate text-sm font-medium", active ? "text-foreground" : "text-muted-foreground")}>
                    <span className="hidden sm:inline">{s.title}</span>
                    <span className="sm:hidden">{s.short}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          {step === 1 && (
            <StepCard title="Select a contractor profile" subtitle="Choose which entity will pursue this opportunity.">
              <div className="space-y-3">
                <input
                  type="search"
                  placeholder="Search profiles by legal name…"
                  value={profileQuery}
                  onChange={(e) => setProfileQuery(e.target.value)}
                  className={inputCls}
                />
                <div className="space-y-2">
                  {filteredProfiles.map((p) => {
                    const selected = p.id === profileId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setProfileId(p.id)}
                        className={cn(
                          "w-full rounded-sm border px-4 py-3 text-left transition-colors",
                          selected ? "border-primary bg-surface-muted" : "border-border bg-surface hover:bg-surface-muted",
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-medium">{p.legalName}</div>
                            <div className="mt-0.5 text-xs text-muted-foreground">
                              {p.businessType} · {p.employees} FTE · UEI {p.uei}
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1">
                              {p.certifications.slice(0, 3).map((c) => <Tag key={c}>{c}</Tag>)}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Complete</div>
                            <div className="font-mono text-sm font-semibold tabular-nums">{p.completeness}%</div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <button type="button" className="text-xs font-medium text-primary hover:underline">
                  + Create a new profile inline
                </button>
              </div>
            </StepCard>
          )}

          {step === 2 && (
            <StepCard title="Opportunity intake" subtitle="Capture the structured facts about this solicitation.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Opportunity title" wide>
                  <input className={inputCls} value={opp.title} onChange={(e) => setOpp({ ...opp, title: e.target.value })} />
                </Field>
                <Field label="Solicitation number">
                  <input className={inputCls} value={opp.solicitation} onChange={(e) => setOpp({ ...opp, solicitation: e.target.value })} />
                </Field>
                <Field label="Agency / issuing entity">
                  <input className={inputCls} value={opp.agency} onChange={(e) => setOpp({ ...opp, agency: e.target.value })} />
                </Field>
                <Field label="Jurisdiction">
                  <select className={inputCls} value={opp.jurisdiction} onChange={(e) => setOpp({ ...opp, jurisdiction: e.target.value as (typeof JURISDICTIONS)[number] })}>
                    {JURISDICTIONS.map((j) => <option key={j}>{j}</option>)}
                  </select>
                </Field>
                <Field label="Opportunity type">
                  <select className={inputCls} value={opp.type} onChange={(e) => setOpp({ ...opp, type: e.target.value })}>
                    {["RFP", "RFQ", "RFI", "Sources Sought", "IFB"].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </Field>
                <Field label="Contract type">
                  <input className={inputCls} value={opp.contractType} onChange={(e) => setOpp({ ...opp, contractType: e.target.value })} />
                </Field>
                <Field label="Set-aside / preferences">
                  <input className={inputCls} value={opp.setAside} onChange={(e) => setOpp({ ...opp, setAside: e.target.value })} />
                </Field>
                <Field label="Estimated value">
                  <input className={inputCls} value={opp.estValue} onChange={(e) => setOpp({ ...opp, estValue: e.target.value })} />
                </Field>
                <Field label="Proposal due date">
                  <input type="date" className={inputCls} value={opp.dueDate} onChange={(e) => setOpp({ ...opp, dueDate: e.target.value })} />
                </Field>
                <Field label="Place of performance">
                  <input className={inputCls} value={opp.pop} onChange={(e) => setOpp({ ...opp, pop: e.target.value })} />
                </Field>
                <Field label="Pursuit role">
                  <div className="flex gap-2">
                    {(["Prime", "Subcontractor"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setOpp({ ...opp, pursuitRole: r })}
                        className={cn(
                          "flex-1 rounded-sm border px-3 py-2 text-sm",
                          opp.pursuitRole === r ? "border-primary bg-surface-muted" : "border-border bg-surface hover:bg-surface-muted",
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
                <Field label="Required certifications">
                  <input className={inputCls} value={opp.certs} onChange={(e) => setOpp({ ...opp, certs: e.target.value })} />
                </Field>
                <Field label="Required clearance">
                  <input className={inputCls} value={opp.clearance} onChange={(e) => setOpp({ ...opp, clearance: e.target.value })} />
                </Field>
                <Field label="Brief summary" wide>
                  <textarea rows={3} className={inputCls} value={opp.summary} onChange={(e) => setOpp({ ...opp, summary: e.target.value })} />
                </Field>
                <Field label="Internal notes" wide>
                  <textarea rows={2} className={inputCls} value={opp.notes} onChange={(e) => setOpp({ ...opp, notes: e.target.value })} placeholder="Capture color from BD calls, incumbent intel, etc." />
                </Field>
              </div>
            </StepCard>
          )}

          {step === 3 && (
            <StepCard title="Solicitation input" subtitle="Upload solicitation documents or paste relevant scope text.">
              <label
                htmlFor="file-input"
                className="flex cursor-pointer flex-col items-center gap-2 rounded-sm border-2 border-dashed border-border bg-surface-muted/40 px-6 py-10 text-center hover:bg-surface-muted"
              >
                <Upload className="h-6 w-6 text-muted-foreground" />
                <div className="text-sm font-medium">Drop solicitation files here or click to browse</div>
                <div className="text-xs text-muted-foreground">PDF, DOC, DOCX, TXT — up to 25 MB each</div>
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
                <ul className="mt-3 space-y-1.5">
                  {uploaded.map((name, i) => (
                    <li key={i} className="flex items-center justify-between gap-3 rounded-sm border border-border bg-surface px-3 py-2 text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="truncate">{name}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs text-go">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Processed
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Or paste scope of work / Section C text
                </div>
                <textarea
                  rows={6}
                  className={inputCls}
                  value={pasted}
                  onChange={(e) => setPasted(e.target.value)}
                  placeholder="Paste solicitation language, evaluation criteria, or compliance matrix excerpts…"
                />
              </div>

              <p className="mt-3 text-xs text-muted-foreground">
                You can continue with partial data; the system will flag unknowns and confidence at the review step.
              </p>
            </StepCard>
          )}

          {step === 4 && (
            <StepCard
              title="Extracted requirements review"
              subtitle="Analyst workbench. Each item below is supported by evidence and can be edited before scoring."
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
                    <CheckCircle2 className="h-3 w-3" /> Extracted
                  </span>
                )
              }
            >
              {!extracted ? (
                <div className="rounded-sm border border-dashed border-border bg-surface-muted/40 p-6 text-center text-sm text-muted-foreground">
                  Run extraction to populate eligibility, scope, compliance, and risk indicators from the solicitation.
                </div>
              ) : (
                <div className="space-y-4">
                  <ExtractGroup
                    title="Eligibility requirements"
                    items={[
                      { label: "Active eVA registration required", evidence: "Section L.1.2 — vendor must be active in eVA prior to award." },
                      { label: "SWaM certification incentivized but not mandatory", evidence: "Solicitation §M evaluation factor 4: SWaM participation.", flag: "med" as const },
                    ]}
                  />
                  <ExtractGroup
                    title="Capability & scope fit"
                    items={[
                      { label: "24x7 SOC operations (Tier 1–3)", evidence: "PWS §3.1 — continuous monitoring with documented MTTR." },
                      { label: "Zero-trust architecture roadmap", evidence: "PWS §3.4 — develop and execute ZTA milestones by Y2." },
                      { label: "Threat hunting & incident response", evidence: "PWS §3.6 — staffed threat hunting capability required." },
                    ]}
                  />
                  <ExtractGroup
                    title="Mandatory compliance"
                    items={[
                      { label: "VITA SEC501 control alignment", evidence: "Attachment D — control-by-control compliance matrix required.", flag: "high" as const },
                      { label: "CJIS where applicable", evidence: "PWS §5.2 — agencies with CJIS data in scope." },
                    ]}
                  />
                  <ExtractGroup
                    title="Staffing & past performance"
                    items={[
                      { label: "Minimum 5 relevant past performance citations (last 5 yrs)", evidence: "Section L.4 — minimum citation count." },
                      { label: "Key personnel: SOC Manager, IR Lead, ZTA Architect", evidence: "Section L.5 — letters of commitment required." },
                    ]}
                  />
                  <ExtractGroup
                    title="Unknowns / needs human review"
                    items={[
                      { label: "Page count for Volume 1 — conflicting references", evidence: "L.2.1 says 40 pages; amendment 0002 references 50.", flag: "med" as const },
                      { label: "Whether incumbent transition labor is reimbursable", evidence: "Not explicitly addressed in PWS §7." },
                    ]}
                  />
                </div>
              )}
            </StepCard>
          )}

          {step === 5 && <OutputStep profile={selectedProfile} opp={opp} />}
        </div>

        {/* Sidebar context panel */}
        <aside className="space-y-4">
          <div className="panel p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Selected profile</div>
            <div className="mt-1 font-medium">{selectedProfile.legalName}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{selectedProfile.businessType}</div>
            <div className="mt-3 flex flex-wrap gap-1">
              {selectedProfile.certifications.slice(0, 4).map((c) => <Tag key={c}>{c}</Tag>)}
            </div>
          </div>

          {step >= 2 && (
            <div className="panel p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Opportunity snapshot</div>
              <div className="mt-1 text-sm font-medium leading-snug">{opp.title}</div>
              <dl className="mt-3 space-y-1.5 text-xs">
                <Row k="Agency" v={opp.agency} />
                <Row k="Solicitation" v={opp.solicitation} mono />
                <Row k="Jurisdiction" v={opp.jurisdiction} />
                <Row k="Due" v={opp.dueDate} mono />
                <Row k="Value" v={opp.estValue} />
                <Row k="Role" v={opp.pursuitRole} />
              </dl>
            </div>
          )}

          <div className="panel p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Methodology</div>
            <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
              <li>· 9 weighted scoring categories</li>
              <li>· Evidence cited for each finding</li>
              <li>· Jurisdiction overlay applied</li>
              <li>· Confidence reflects information completeness</li>
            </ul>
            <p className="mt-3 text-[11px] text-muted-foreground">
              This is decision support — not legal advice or a guaranteed win prediction.
            </p>
          </div>
        </aside>
      </div>

      {/* Footer actions */}
      <div className="sticky bottom-0 -mx-4 mt-4 flex items-center justify-between gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1}
          className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-2 text-sm font-medium hover:bg-surface-muted disabled:opacity-50"
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </button>
        <div className="hidden text-xs text-muted-foreground sm:block">
          Step {step} of {STEPS.length} · Draft auto-saved {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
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
            <Save className="h-4 w-4" /> Save assessment
          </button>
        )}
      </div>
    </div>
  );
}

const inputCls =
  "h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring";

function StepCard({ title, subtitle, right, children }: { title: string; subtitle?: string; right?: React.ReactNode; children: React.ReactNode }) {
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

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

function Row({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className={cn("text-right text-foreground", mono && "font-mono")}>{v}</dd>
    </div>
  );
}

function ExtractGroup({
  title,
  items,
}: {
  title: string;
  items: { label: string; evidence: string; flag?: "low" | "med" | "high" }[];
}) {
  return (
    <details open className="group rounded-sm border border-border bg-surface">
      <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</span>
        <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-90" />
      </summary>
      <ul className="divide-y divide-border border-t border-border">
        {items.map((it, i) => (
          <li key={i} className="flex items-start gap-3 px-4 py-3">
            <div className="mt-0.5">
              {it.flag === "high" ? <AlertTriangle className="h-4 w-4 text-nogo" /> :
                it.flag === "med" ? <AlertTriangle className="h-4 w-4 text-caution" /> :
                <CheckCircle2 className="h-4 w-4 text-go" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{it.label}</div>
              <div className="mt-0.5 text-xs text-muted-foreground">Evidence: {it.evidence}</div>
            </div>
            {it.flag && <RiskFlag severity={it.flag} label={it.flag.toUpperCase()} />}
          </li>
        ))}
      </ul>
    </details>
  );
}

function OutputStep({ profile, opp }: { profile: typeof PROFILES[number]; opp: { jurisdiction: string; pursuitRole: string } }) {
  // Use a representative assessment for demo (matched by jurisdiction)
  const demo = ASSESSMENTS.find((a) => a.jurisdiction === opp.jurisdiction) ?? ASSESSMENTS[0];

  const tone = demo.recommendation === "GO" ? "border-go/40 bg-go-soft" : demo.recommendation === "NO-GO" ? "border-nogo/40 bg-nogo-soft" : "border-caution/40 bg-caution-soft";

  return (
    <div className="space-y-5">
      <div className={cn("panel border-2 p-6", tone)}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Recommendation
            </div>
            <div className="mt-1 flex items-center gap-3">
              {demo.recommendation === "GO" && <CheckCircle2 className="h-7 w-7 text-go" />}
              {demo.recommendation === "NO-GO" && <XCircle className="h-7 w-7 text-nogo" />}
              {demo.recommendation === "PURSUE WITH CAUTION" && <AlertTriangle className="h-7 w-7 text-caution" />}
              <span className="font-display text-3xl font-bold tracking-tight">{demo.recommendation}</span>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed">{demo.summary}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <Metric label="Overall" v={demo.overall} />
            <Metric label="Confidence" v={demo.confidence} />
            <Metric label="Risk" v={demo.risk} invert />
            <Metric label="Readiness" v={demo.readiness} />
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
            <Save className="h-3.5 w-3.5" /> Save assessment
          </button>
          <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted">
            <Download className="h-3.5 w-3.5" /> Export report
          </button>
          <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted">
            <Send className="h-3.5 w-3.5" /> Send for internal review
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ListCard title="Key strengths" items={demo.strengths} tone="go" />
        <ListCard title="Key weaknesses" items={demo.weaknesses} tone="caution" />
        <ListCard
          title="Disqualifiers / potential disqualifiers"
          items={demo.disqualifiers.length ? demo.disqualifiers : ["None identified at current information completeness."]}
          tone="nogo"
        />
        <ListCard title="Missing information" items={demo.missing} tone="default" />
      </div>

      <div className="panel">
        <div className="border-b border-border px-5 py-3.5">
          <h3 className="text-sm font-semibold">Scoring framework</h3>
          <p className="text-xs text-muted-foreground">Weighted category scores supporting the recommendation. Each category cites evidence.</p>
        </div>
        <div className="divide-y divide-border">
          {demo.categories.map((c) => (
            <div key={c.category} className="grid gap-3 px-5 py-4 sm:grid-cols-[1fr_180px_120px]">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{c.category}</span>
                  {c.flag && <RiskFlag severity={c.flag} label={c.flag === "high" ? "Risk" : "Watch"} />}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{c.rationale}</p>
                {c.evidence.length > 0 && (
                  <ul className="mt-1.5 space-y-0.5">
                    {c.evidence.map((e) => (
                      <li key={e} className="text-[11px] text-muted-foreground">
                        <span className="font-mono">↳</span> {e}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="self-center">
                <ScoreBar value={c.score} />
              </div>
              <div className="self-center text-right font-mono text-sm tabular-nums">
                <div className="font-semibold">{c.score}</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Wt {c.weight}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="border-b border-border px-5 py-3.5">
          <h3 className="text-sm font-semibold">Recommended next actions</h3>
        </div>
        <ol className="divide-y divide-border">
          {demo.nextActions.map((n, i) => (
            <li key={i} className="flex items-start gap-3 px-5 py-3">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {i + 1}
              </span>
              <span className="text-sm">{n}</span>
            </li>
          ))}
        </ol>
      </div>

      <p className="text-xs text-muted-foreground">
        Generated for <span className="font-medium text-foreground">{profile.legalName}</span> as {opp.pursuitRole.toLowerCase()}. This output is decision support based on the profile, opportunity intake, and solicitation evidence provided.
      </p>
    </div>
  );
}

function Metric({ label, v, invert }: { label: string; v: number; invert?: boolean }) {
  const good = invert ? v < 35 : v >= 75;
  const mid = invert ? v < 55 : v >= 55;
  const tone = good ? "text-go" : mid ? "text-caution-foreground" : "text-nogo";
  return (
    <div className="rounded-sm bg-surface/70 px-3 py-2 text-right">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn("font-display text-xl font-semibold tabular-nums", tone)}>{v}</div>
    </div>
  );
}

function ListCard({ title, items, tone }: { title: string; items: string[]; tone: "go" | "caution" | "nogo" | "default" }) {
  const dot =
    tone === "go" ? "bg-go" : tone === "nogo" ? "bg-nogo" : tone === "caution" ? "bg-caution" : "bg-muted-foreground";
  return (
    <div className="panel">
      <div className="border-b border-border px-5 py-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      </div>
      <ul className="space-y-2 px-5 py-4">
        {items.map((i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <span className={cn("mt-1.5 h-1 w-1 shrink-0 rounded-full", dot)} />
            <span>{i}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
