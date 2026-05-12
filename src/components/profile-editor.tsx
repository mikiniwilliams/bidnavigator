import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  JURISDICTIONS,
  type ContractorProfile,
  type Jurisdiction,
  type KeyPerson,
  type PastProject,
  type ProfileExtended,
} from "@/data/seed";
import { computeProfileHealth } from "@/lib/profile-health";
import { SectionHeader, Tag } from "@/components/primitives";
import { CompletenessRing, ConfidenceBanner, DimensionBar, ProfileSection } from "@/components/profile";
import { cn } from "@/lib/utils";
import { Save, Trash2, Plus, X, ArrowLeft, Building2, ShieldCheck, Briefcase, Users, ScrollText, Target } from "lucide-react";

const inputCls =
  "h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring";
const taCls = cn(inputCls, "h-auto py-2");

export interface ProfileFormData {
  base: ContractorProfile;
  ext: ProfileExtended;
}

export function emptyForm(id: string): ProfileFormData {
  return {
    base: {
      id,
      legalName: "",
      uei: "",
      cage: "",
      businessType: "Small Business",
      certifications: [],
      naics: [],
      psc: [],
      capabilities: [],
      pastPerformance: "",
      differentiators: [],
      teamingPreferences: "",
      geography: [],
      employees: 0,
      revenueRange: "",
      vehicles: [],
      licenses: [],
      clearances: [],
      complianceNotes: "",
      internalNotes: "",
      completeness: 0,
      updatedAt: new Date().toISOString().slice(0, 10),
    },
    ext: {
      hqLocation: "",
      website: "",
      yearsInBusiness: 0,
      serviceLines: [],
      targetAgencies: [],
      industryFocus: [],
      agenciesServed: [],
      bonding: "",
      insurance: "",
      staffingPosture: "",
      surgeCapacity: "",
      primaryJurisdictions: [],
      avoidWorkTypes: [],
      preferredContractSize: "",
      preferredOpportunityTypes: [],
      bidStrategyNotes: "",
      updatedBy: "",
      keyPersonnel: [],
      pastProjects: [],
    },
  };
}

export function ProfileEditor({
  initial,
  mode,
}: {
  initial: ProfileFormData;
  mode: "create" | "edit";
}) {
  const [data, setData] = useState<ProfileFormData>(initial);
  const navigate = useNavigate();
  const health = useMemo(() => computeProfileHealth(injectExtended(data)), [data]);

  function patchBase<K extends keyof ContractorProfile>(k: K, v: ContractorProfile[K]) {
    setData((d) => ({ ...d, base: { ...d.base, [k]: v } }));
  }
  function patchExt<K extends keyof ProfileExtended>(k: K, v: ProfileExtended[K]) {
    setData((d) => ({ ...d, ext: { ...d.ext, [k]: v } }));
  }

  function save() {
    // MVP: no persistence — return to detail or list
    if (mode === "edit") navigate({ to: "/profiles/$id", params: { id: data.base.id } });
    else navigate({ to: "/profiles" });
  }

  return (
    <div className="space-y-6">
      <Link
        to={mode === "edit" ? "/profiles/$id" : "/profiles"}
        params={mode === "edit" ? { id: data.base.id } : undefined}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {mode === "edit" ? "Back to profile" : "All profiles"}
      </Link>

      <SectionHeader
        eyebrow={mode === "edit" ? "Edit contractor profile" : "New contractor profile"}
        title={mode === "edit" ? data.base.legalName || "Edit profile" : "Build a contractor profile"}
        description="Structured contractor intelligence. The richer this profile, the higher the confidence of every assessment built on top of it."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate({ to: mode === "edit" ? "/profiles/$id" : "/profiles", params: mode === "edit" ? { id: data.base.id } : undefined })}
              className="rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted"
            >
              Cancel
            </button>
            <button
              onClick={save}
              className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Save className="h-3.5 w-3.5" /> Save profile
            </button>
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <Group title="Company identity" icon={Building2} description="Legal baseline. Required for SAM and most state vendor registries.">
            <Field label="Legal business name" required>
              <input className={inputCls} value={data.base.legalName} onChange={(e) => patchBase("legalName", e.target.value)} placeholder="Acme Federal Solutions, LLC" />
            </Field>
            <Field label="DBA">
              <input className={inputCls} value={data.base.dba ?? ""} onChange={(e) => patchBase("dba", e.target.value)} />
            </Field>
            <Field label="UEI" required>
              <input className={cn(inputCls, "font-mono")} value={data.base.uei} onChange={(e) => patchBase("uei", e.target.value)} placeholder="12-char" />
            </Field>
            <Field label="CAGE code">
              <input className={cn(inputCls, "font-mono")} value={data.base.cage} onChange={(e) => patchBase("cage", e.target.value)} placeholder="5-char" />
            </Field>
            <Field label="Headquarters">
              <input className={inputCls} value={data.ext.hqLocation} onChange={(e) => patchExt("hqLocation", e.target.value)} placeholder="City, State" />
            </Field>
            <Field label="Website">
              <input className={inputCls} value={data.ext.website} onChange={(e) => patchExt("website", e.target.value)} placeholder="example.com" />
            </Field>
            <Field label="Years in business">
              <input type="number" className={inputCls} value={data.ext.yearsInBusiness || ""} onChange={(e) => patchExt("yearsInBusiness", Number(e.target.value))} />
            </Field>
            <Field label="Geographic coverage" hint="States, regions, or 'CONUS'." wide>
              <ChipInput value={data.base.geography} onChange={(v) => patchBase("geography", v)} placeholder="Add region and press Enter" />
            </Field>
          </Group>

          <Group title="Business classification" icon={ShieldCheck} description="Drives set-aside eligibility and socioeconomic scoring.">
            <Field label="Business type">
              <select className={inputCls} value={data.base.businessType} onChange={(e) => patchBase("businessType", e.target.value)}>
                {["Small Business", "Woman-Owned Small Business", "Service-Disabled Veteran-Owned Small Business", "8(a)", "HUBZone", "Large Business", "Other"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Certifications" hint="SBA, state, and accreditation certifications." wide>
              <ChipInput value={data.base.certifications} onChange={(v) => patchBase("certifications", v)} placeholder="e.g. SBA 8(a), WOSB, ISO 9001:2015" />
            </Field>
            <Field label="NAICS codes">
              <ChipInput value={data.base.naics} onChange={(v) => patchBase("naics", v)} mono placeholder="6-digit" />
            </Field>
            <Field label="PSC codes">
              <ChipInput value={data.base.psc} onChange={(v) => patchBase("psc", v)} mono placeholder="4-char" />
            </Field>
          </Group>

          <Group title="Capability profile" icon={Target} description="Core service lines and how this company differentiates.">
            <Field label="Core capabilities" wide>
              <ChipInput value={data.base.capabilities} onChange={(v) => patchBase("capabilities", v)} placeholder="Add capability and press Enter" />
            </Field>
            <Field label="Service lines" wide>
              <ChipInput value={data.ext.serviceLines} onChange={(v) => patchExt("serviceLines", v)} />
            </Field>
            <Field label="Industry focus">
              <ChipInput value={data.ext.industryFocus} onChange={(v) => patchExt("industryFocus", v)} />
            </Field>
            <Field label="Target agencies" hint="Buyers this contractor actively pursues.">
              <ChipInput value={data.ext.targetAgencies} onChange={(v) => patchExt("targetAgencies", v)} />
            </Field>
            <Field label="Differentiators" wide hint="Why this contractor wins.">
              <ChipInput value={data.base.differentiators} onChange={(v) => patchBase("differentiators", v)} />
            </Field>
          </Group>

          <Group title="Past performance" icon={ScrollText} description="Representative contract references. Recency, breadth, and depth all drive past-performance scoring.">
            <div className="sm:col-span-2 space-y-3">
              {data.ext.pastProjects.map((proj, i) => (
                <ProjectRow
                  key={proj.id}
                  proj={proj}
                  onChange={(p) =>
                    patchExt("pastProjects", data.ext.pastProjects.map((x, idx) => (idx === i ? p : x)))
                  }
                  onRemove={() => patchExt("pastProjects", data.ext.pastProjects.filter((_, idx) => idx !== i))}
                />
              ))}
              <button
                type="button"
                onClick={() =>
                  patchExt("pastProjects", [
                    ...data.ext.pastProjects,
                    {
                      id: `pp-${Math.random().toString(36).slice(2, 7)}`,
                      client: "",
                      title: "",
                      scope: "",
                      valueRange: "",
                      periodStart: "",
                      periodEnd: "",
                      role: "Prime",
                      jurisdictions: [],
                      relevanceTags: [],
                      outcome: "",
                    } satisfies PastProject,
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-sm border border-dashed border-border bg-surface-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-surface-muted hover:text-foreground"
              >
                <Plus className="h-3.5 w-3.5" /> Add past performance reference
              </button>
            </div>
            <Field label="Past performance narrative" wide hint="High-level summary used in proposal narratives.">
              <textarea rows={3} className={taCls} value={data.base.pastPerformance} onChange={(e) => patchBase("pastPerformance", e.target.value)} />
            </Field>
            <Field label="Agencies served" wide>
              <ChipInput value={data.ext.agenciesServed} onChange={(v) => patchExt("agenciesServed", v)} />
            </Field>
          </Group>

          <Group title="Operational capacity" icon={Users} description="Staffing depth, key personnel, and surge readiness.">
            <Field label="Employees (FTE)">
              <input type="number" className={inputCls} value={data.base.employees || ""} onChange={(e) => patchBase("employees", Number(e.target.value))} />
            </Field>
            <Field label="Revenue range">
              <input className={inputCls} value={data.base.revenueRange} onChange={(e) => patchBase("revenueRange", e.target.value)} placeholder="$5M – $10M" />
            </Field>
            <Field label="Staffing posture" wide>
              <textarea rows={2} className={taCls} value={data.ext.staffingPosture} onChange={(e) => patchExt("staffingPosture", e.target.value)} />
            </Field>
            <Field label="Surge capacity" wide>
              <textarea rows={2} className={taCls} value={data.ext.surgeCapacity} onChange={(e) => patchExt("surgeCapacity", e.target.value)} placeholder="What this team can scale in 30/60/90 days." />
            </Field>
            <div className="sm:col-span-2 space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Key personnel</div>
              {data.ext.keyPersonnel.map((k, i) => (
                <PersonRow
                  key={k.id}
                  k={k}
                  onChange={(np) => patchExt("keyPersonnel", data.ext.keyPersonnel.map((x, idx) => (idx === i ? np : x)))}
                  onRemove={() => patchExt("keyPersonnel", data.ext.keyPersonnel.filter((_, idx) => idx !== i))}
                />
              ))}
              <button
                type="button"
                onClick={() =>
                  patchExt("keyPersonnel", [
                    ...data.ext.keyPersonnel,
                    { id: `kp-${Math.random().toString(36).slice(2, 7)}`, name: "", title: "", certifications: [], yearsExperience: 0 } satisfies KeyPerson,
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-sm border border-dashed border-border bg-surface-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-surface-muted hover:text-foreground"
              >
                <Plus className="h-3.5 w-3.5" /> Add key person
              </button>
            </div>
          </Group>

          <Group title="Compliance & credentials" icon={ShieldCheck} description="Licenses, clearances, bonding, and standing.">
            <Field label="Licenses" wide>
              <ChipInput value={data.base.licenses} onChange={(v) => patchBase("licenses", v)} />
            </Field>
            <Field label="Security clearances">
              <ChipInput value={data.base.clearances} onChange={(v) => patchBase("clearances", v)} />
            </Field>
            <Field label="Contract vehicles">
              <ChipInput value={data.base.vehicles} onChange={(v) => patchBase("vehicles", v)} />
            </Field>
            <Field label="Bonding capacity">
              <input className={inputCls} value={data.ext.bonding} onChange={(e) => patchExt("bonding", e.target.value)} placeholder="Single / aggregate" />
            </Field>
            <Field label="Insurance coverage">
              <input className={inputCls} value={data.ext.insurance} onChange={(e) => patchExt("insurance", e.target.value)} />
            </Field>
            <Field label="Compliance notes" wide hint="Renewals, pending audits, known gaps.">
              <textarea rows={2} className={taCls} value={data.base.complianceNotes} onChange={(e) => patchBase("complianceNotes", e.target.value)} />
            </Field>
          </Group>

          <Group title="Strategic positioning" icon={Briefcase} description="Pursuit criteria. These shape bid/no-bid fit before scoring runs.">
            <Field label="Primary jurisdictions" wide>
              <JurisdictionPicker
                value={data.ext.primaryJurisdictions}
                onChange={(v) => patchExt("primaryJurisdictions", v)}
              />
            </Field>
            <Field label="Preferred contract size">
              <input className={inputCls} value={data.ext.preferredContractSize} onChange={(e) => patchExt("preferredContractSize", e.target.value)} placeholder="$1M – $10M" />
            </Field>
            <Field label="Preferred opportunity types">
              <ChipInput value={data.ext.preferredOpportunityTypes} onChange={(v) => patchExt("preferredOpportunityTypes", v)} />
            </Field>
            <Field label="Avoid / non-target work">
              <ChipInput value={data.ext.avoidWorkTypes} onChange={(v) => patchExt("avoidWorkTypes", v)} />
            </Field>
            <Field label="Teaming preferences" wide>
              <textarea rows={2} className={taCls} value={data.base.teamingPreferences} onChange={(e) => patchBase("teamingPreferences", e.target.value)} />
            </Field>
            <Field label="Internal bid strategy notes" wide hint="Visible to your team only.">
              <textarea rows={2} className={taCls} value={data.ext.bidStrategyNotes} onChange={(e) => patchExt("bidStrategyNotes", e.target.value)} />
            </Field>
          </Group>

          <Group title="Internal notes" icon={ScrollText} description="Confidence notes about this profile’s quality.">
            <Field label="Notes" wide>
              <textarea rows={3} className={taCls} value={data.base.internalNotes} onChange={(e) => patchBase("internalNotes", e.target.value)} />
            </Field>
          </Group>
        </div>

        {/* Right rail */}
        <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
          <div className="panel px-5 py-4 text-center">
            <CompletenessRing value={health.overall} size={80} />
            <div className="mt-2 font-display text-sm font-semibold">Live profile readiness</div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{health.confidenceNote}</p>
          </div>
          <ConfidenceBanner health={health} />
          <ProfileSection title="Section completeness" description="Updates here update the score in real time.">
            <div className="space-y-3">
              {health.dimensions.map((d) => <DimensionBar key={d.key} d={d} />)}
            </div>
          </ProfileSection>
        </aside>
      </div>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-2 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <span className="mr-auto text-[11px] text-muted-foreground">
          {mode === "edit" ? "Editing existing profile" : "Creating a new profile"} · changes preview live above
        </span>
        <button
          onClick={() => navigate({ to: "/profiles" })}
          className="rounded-sm border border-border bg-surface px-3 py-2 text-sm font-medium hover:bg-surface-muted"
        >
          Cancel
        </button>
        <button
          onClick={save}
          className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <Save className="h-4 w-4" /> Save profile
        </button>
      </div>
    </div>
  );
}

/* Profile -> compute health requires base + ext merged via PROFILE_EXTENDED.
   When editing in-memory, fold ext into a temporary record so the helper can read it. */
import { PROFILE_EXTENDED } from "@/data/seed";
function injectExtended(d: ProfileFormData) {
  PROFILE_EXTENDED[d.base.id] = d.ext;
  return d.base;
}

/* ------------------ small primitives ------------------ */

function Group({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description?: string;
  icon: typeof Building2;
  children: React.ReactNode;
}) {
  return (
    <section className="panel">
      <header className="flex items-center gap-2 border-b border-border px-5 py-3">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {description && <p className="text-[11px] text-muted-foreground">{description}</p>}
        </div>
      </header>
      <div className="grid gap-3 px-5 py-4 sm:grid-cols-2">{children}</div>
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
          {!required && <span className="ml-1 font-normal normal-case text-muted-foreground/70">recommended</span>}
        </label>
      </div>
      {children}
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ChipInput({
  value,
  onChange,
  placeholder,
  mono,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  mono?: boolean;
}) {
  const [draft, setDraft] = useState("");
  function commit() {
    const t = draft.trim();
    if (!t) return;
    if (!value.includes(t)) onChange([...value, t]);
    setDraft("");
  }
  return (
    <div className="rounded-sm border border-border bg-surface px-2 py-1.5">
      <div className="flex flex-wrap items-center gap-1">
        {value.map((v) => (
          <span key={v} className={cn("inline-flex items-center gap-1 rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 text-[11px]", mono && "font-mono")}>
            {v}
            <button
              type="button"
              onClick={() => onChange(value.filter((x) => x !== v))}
              className="text-muted-foreground hover:text-foreground"
              aria-label={`Remove ${v}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              commit();
            } else if (e.key === "Backspace" && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={commit}
          placeholder={value.length === 0 ? placeholder : ""}
          className={cn("min-w-[8ch] flex-1 bg-transparent px-1 py-1 text-sm placeholder:text-muted-foreground focus:outline-none", mono && "font-mono")}
        />
      </div>
    </div>
  );
}

function JurisdictionPicker({
  value,
  onChange,
}: {
  value: Jurisdiction[];
  onChange: (v: Jurisdiction[]) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {JURISDICTIONS.map((j) => {
        const on = value.includes(j);
        return (
          <button
            key={j}
            type="button"
            onClick={() => onChange(on ? value.filter((x) => x !== j) : [...value, j])}
            className={cn(
              "rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors",
              on
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-foreground hover:bg-surface-muted",
            )}
          >
            {j}
          </button>
        );
      })}
    </div>
  );
}

function ProjectRow({
  proj,
  onChange,
  onRemove,
}: {
  proj: PastProject;
  onChange: (p: PastProject) => void;
  onRemove: () => void;
}) {
  function patch<K extends keyof PastProject>(k: K, v: PastProject[K]) {
    onChange({ ...proj, [k]: v });
  }
  return (
    <div className="rounded-sm border border-border bg-surface-muted/40 p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Past performance reference</div>
        <button onClick={onRemove} className="text-muted-foreground hover:text-nogo">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <input className={inputCls} value={proj.client} onChange={(e) => patch("client", e.target.value)} placeholder="Client / agency" />
        <input className={inputCls} value={proj.title} onChange={(e) => patch("title", e.target.value)} placeholder="Contract title" />
        <textarea rows={2} className={cn(taCls, "sm:col-span-2")} value={proj.scope} onChange={(e) => patch("scope", e.target.value)} placeholder="Scope summary" />
        <input className={inputCls} value={proj.valueRange} onChange={(e) => patch("valueRange", e.target.value)} placeholder="Value range (e.g. $1M – $3M)" />
        <select className={inputCls} value={proj.role} onChange={(e) => patch("role", e.target.value as "Prime" | "Subcontractor")}>
          <option>Prime</option>
          <option>Subcontractor</option>
        </select>
        <input className={inputCls} value={proj.periodStart} onChange={(e) => patch("periodStart", e.target.value)} placeholder="Start (yyyy-mm)" />
        <input className={inputCls} value={proj.periodEnd} onChange={(e) => patch("periodEnd", e.target.value)} placeholder="End (yyyy-mm or present)" />
        <div className="sm:col-span-2">
          <ChipInput value={proj.relevanceTags} onChange={(v) => patch("relevanceTags", v)} placeholder="Relevance tags" />
        </div>
        <input className={cn(inputCls, "sm:col-span-2")} value={proj.outcome} onChange={(e) => patch("outcome", e.target.value)} placeholder="Outcome / CPARS / quality note" />
      </div>
    </div>
  );
}

function PersonRow({
  k,
  onChange,
  onRemove,
}: {
  k: KeyPerson;
  onChange: (k: KeyPerson) => void;
  onRemove: () => void;
}) {
  function patch<K extends keyof KeyPerson>(key: K, v: KeyPerson[K]) {
    onChange({ ...k, [key]: v });
  }
  return (
    <div className="grid items-center gap-2 rounded-sm border border-border bg-surface px-3 py-2 sm:grid-cols-[1fr_1fr_120px_140px_24px]">
      <input className={inputCls} value={k.name} onChange={(e) => patch("name", e.target.value)} placeholder="Name" />
      <input className={inputCls} value={k.title} onChange={(e) => patch("title", e.target.value)} placeholder="Title" />
      <input className={inputCls} value={k.clearance ?? ""} onChange={(e) => patch("clearance", e.target.value)} placeholder="Clearance" />
      <input className={inputCls} type="number" value={k.yearsExperience || ""} onChange={(e) => patch("yearsExperience", Number(e.target.value))} placeholder="Years" />
      <button onClick={onRemove} className="grid h-8 w-8 place-items-center text-muted-foreground hover:text-nogo">
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
