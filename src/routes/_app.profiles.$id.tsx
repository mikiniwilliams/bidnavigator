import { createFileRoute, Link } from "@tanstack/react-router";
import {
  getProfile,
  getProfileExtended,
  getAssessmentsForProfile,
  JURISDICTION_NOTES,
  type ContractorProfile,
  type Jurisdiction,
} from "@/data/seed";
import { computeProfileHealth, getProfileAssessmentStats } from "@/lib/profile-health";
import { SectionHeader, Tag, RecPill } from "@/components/primitives";
import {
  CompletenessRing,
  DimensionBar,
  ConfidenceBanner,
  GapsPanel,
  StrengthsPanel,
  ReadinessBadge,
  ProfileSection,
  KV,
} from "@/components/profile";
import {
  ArrowLeft,
  Edit3,
  Star,
  FilePlus2,
  Copy,
  Globe,
  MapPin,
  Building2,
  Users,
  Calendar,
} from "lucide-react";
import { fmtDate } from "@/lib/format";

export const Route = createFileRoute("/_app/profiles/$id")({
  head: () => ({ meta: [{ title: "Profile — Contract Navigator" }] }),
  notFoundComponent: () => (
    <div className="p-10 text-center text-sm text-muted-foreground">Profile not found.</div>
  ),
  component: ProfileDetail,
});

function ProfileDetail() {
  const { id } = Route.useParams();
  const p: ContractorProfile | undefined = getProfile(id);
  if (!p) {
    return <div className="p-10 text-center text-sm text-muted-foreground">Profile not found.</div>;
  }
  const ext = getProfileExtended(p.id);
  const health = computeProfileHealth(p);
  const stats = getProfileAssessmentStats(p.id);
  const related = getAssessmentsForProfile(p.id);

  return (
    <div className="space-y-6">
      <Link
        to="/profiles"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All profiles
      </Link>

      {/* Header */}
      <div className="panel">
        <div className="flex flex-col gap-4 px-6 py-5 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
              <span className="font-mono">UEI · {p.uei}</span>
              <span>·</span>
              <span className="font-mono">CAGE · {p.cage}</span>
              {p.isDefault && (
                <span className="inline-flex items-center gap-1 rounded-sm bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-foreground">
                  <Star className="h-2.5 w-2.5" /> Default
                </span>
              )}
              <ReadinessBadge health={health} />
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-semibold leading-tight sm:text-[28px]">
              {p.legalName}
            </h1>
            {p.dba && (
              <div className="mt-0.5 text-xs text-muted-foreground">DBA "{p.dba}"</div>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>{p.businessType}</span>
              {ext?.hqLocation && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {ext.hqLocation}
                </span>
              )}
              {ext?.website && (
                <span className="inline-flex items-center gap-1">
                  <Globe className="h-3 w-3" /> {ext.website}
                </span>
              )}
              {ext?.yearsInBusiness ? <span>{ext.yearsInBusiness} yrs in business</span> : null}
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3" /> {p.employees} FTE · {p.revenueRange}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Updated {fmtDate(p.updatedAt)}
                {ext?.updatedBy && ` · ${ext.updatedBy}`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/assessments/new"
              className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <FilePlus2 className="h-3.5 w-3.5" /> Start assessment
            </Link>
            <Link
              to="/profiles/$id/edit"
              params={{ id: p.id }}
              className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-2 text-xs font-medium hover:bg-surface-muted"
            >
              <Edit3 className="h-3.5 w-3.5" /> Edit
            </Link>
            <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-2 text-xs font-medium hover:bg-surface-muted">
              <Copy className="h-3.5 w-3.5" /> Duplicate
            </button>
            {!p.isDefault && (
              <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-2 text-xs font-medium hover:bg-surface-muted">
                <Star className="h-3.5 w-3.5" /> Set default
              </button>
            )}
          </div>
        </div>

        {/* Readiness snapshot strip */}
        <div className="grid grid-cols-2 gap-px border-t border-border bg-border md:grid-cols-4">
          <Snapshot label="Profile health" big={`${health.overall}%`} hint={readinessLabel(health.overall)} />
          <Snapshot label="Past assessments" big={stats.total} hint={`${stats.go} GO · ${stats.caution} caution · ${stats.nogo} NO-GO`} />
          <Snapshot
            label="Critical gaps"
            big={health.gaps.filter((g) => g.severity === "critical").length}
            hint={`${health.gaps.length} total flagged items`}
          />
          <Snapshot
            label="Jurisdictions in play"
            big={ext?.primaryJurisdictions?.length ?? 0}
            hint={(ext?.primaryJurisdictions ?? []).slice(0, 3).join(" · ") || "—"}
          />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Left column */}
        <div className="space-y-5">
          <ConfidenceBanner health={health} />

          {/* Dimensional completeness */}
          <ProfileSection
            title="Profile completeness"
            description="How decision-ready this contractor’s data is, by dimension."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {health.dimensions.map((d) => (
                <DimensionBar key={d.key} d={d} />
              ))}
            </div>
          </ProfileSection>

          {/* Capability profile */}
          <ProfileSection title="Capability profile" description="Service lines, domains, and the company’s positioning in the market.">
            <div className="grid gap-4 sm:grid-cols-2">
              <KV label="Core capabilities" value={p.capabilities.length ? (
                <ul className="space-y-1">{p.capabilities.map((c) => <li key={c}>· {c}</li>)}</ul>
              ) : undefined} />
              <KV label="Service lines" value={ext?.serviceLines.length ? (
                <ul className="space-y-1">{ext.serviceLines.map((c) => <li key={c}>· {c}</li>)}</ul>
              ) : undefined} />
              <KV label="Industry focus" value={ext?.industryFocus.join(" · ")} />
              <KV label="Target agencies" value={ext?.targetAgencies.join(" · ")} />
              <KV label="Differentiators" value={p.differentiators.length ? (
                <ul className="space-y-1">{p.differentiators.map((c) => <li key={c}>· {c}</li>)}</ul>
              ) : undefined} />
              <KV label="NAICS / PSC" value={
                <div className="space-y-1">
                  <div className="flex flex-wrap gap-1">{p.naics.map((n) => <Tag key={n}>{n}</Tag>)}</div>
                  <div className="flex flex-wrap gap-1">{p.psc.map((n) => <Tag key={n}>{n}</Tag>)}</div>
                </div>
              } />
            </div>
          </ProfileSection>

          {/* Past performance */}
          <ProfileSection
            title="Past performance"
            description="Representative contract references used for performance scoring."
            actions={
              <Link
                to="/profiles/$id/edit"
                params={{ id: p.id }}
                className="text-[11px] font-medium text-primary hover:underline"
              >
                Add reference
              </Link>
            }
          >
            {ext?.pastProjects?.length ? (
              <ul className="space-y-3">
                {ext.pastProjects.map((proj) => (
                  <li key={proj.id} className="rounded-sm border border-border bg-surface px-4 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">{proj.title}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {proj.client} · {proj.role} · {proj.periodStart} → {proj.periodEnd}
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        {proj.valueRange}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-foreground/90">{proj.scope}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {proj.relevanceTags.map((t) => <Tag key={t}>{t}</Tag>)}
                    </div>
                    <div className="mt-2 text-[11px] text-muted-foreground">
                      <span className="font-semibold text-foreground/80">Outcome:</span> {proj.outcome}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">
                No past project references on file. Past performance is a core scoring input — add at least three references.
              </p>
            )}
            {p.pastPerformance && (
              <div className="mt-4 rounded-sm border border-border bg-surface-muted/40 px-3 py-2 text-xs leading-relaxed text-foreground/85">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Narrative summary
                </div>
                {p.pastPerformance}
              </div>
            )}
          </ProfileSection>

          {/* Operational capacity */}
          <ProfileSection title="Operational capacity" description="Staffing depth, key personnel, and surge readiness.">
            <div className="grid gap-4 sm:grid-cols-2">
              <KV label="Headcount" value={`${p.employees} FTE`} />
              <KV label="Revenue range" value={p.revenueRange} />
              <KV label="Geographic coverage" value={p.geography.join(" · ")} />
              <KV label="Staffing posture" value={ext?.staffingPosture} />
              <KV label="Surge capacity" value={ext?.surgeCapacity} />
              <KV label="Teaming preferences" value={p.teamingPreferences} />
            </div>

            {ext?.keyPersonnel?.length ? (
              <div className="mt-5">
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Key personnel
                </div>
                <ul className="divide-y divide-border rounded-sm border border-border">
                  {ext.keyPersonnel.map((k) => (
                    <li key={k.id} className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                      <div className="min-w-0">
                        <div className="truncate font-semibold">{k.name}</div>
                        <div className="truncate text-muted-foreground">{k.title} · {k.yearsExperience} yrs</div>
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-1">
                        {k.clearance && <Tag>{k.clearance}</Tag>}
                        {k.certifications?.slice(0, 2).map((c) => <Tag key={c}>{c}</Tag>)}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </ProfileSection>

          {/* Compliance & credentials */}
          <ProfileSection title="Compliance & credentials" description="Licenses, clearances, bonding, and contract vehicles.">
            <div className="grid gap-4 sm:grid-cols-2">
              <KV label="Socioeconomic certifications" value={
                <div className="flex flex-wrap gap-1">{p.certifications.map((c) => <Tag key={c}>{c}</Tag>)}</div>
              } />
              <KV label="Contract vehicles" value={
                <div className="flex flex-wrap gap-1">{p.vehicles.map((c) => <Tag key={c}>{c}</Tag>)}</div>
              } />
              <KV label="Licenses" value={p.licenses.join(" · ")} />
              <KV label="Clearances" value={p.clearances.join(" · ")} />
              <KV label="Bonding capacity" value={ext?.bonding} />
              <KV label="Insurance" value={ext?.insurance} />
              <KV label="Compliance notes" value={p.complianceNotes} />
            </div>
          </ProfileSection>

          {/* Strategic positioning */}
          <ProfileSection title="Strategic positioning" description="Pursuit criteria and bid strategy. Used to test fit at intake.">
            <div className="grid gap-4 sm:grid-cols-2">
              <KV label="Primary jurisdictions" value={ext?.primaryJurisdictions.join(" · ")} />
              <KV label="Preferred contract size" value={ext?.preferredContractSize} />
              <KV label="Preferred opportunity types" value={ext?.preferredOpportunityTypes.join(" · ")} />
              <KV label="Avoid / non-target" value={ext?.avoidWorkTypes.join(" · ")} />
              <KV label="Internal bid strategy" value={ext?.bidStrategyNotes} />
              <KV label="Internal notes" value={p.internalNotes} />
            </div>
          </ProfileSection>
        </div>

        {/* Right column */}
        <aside className="space-y-5">
          <div className="panel px-5 py-4 text-center">
            <CompletenessRing value={health.overall} size={88} />
            <div className="mt-2 font-display text-base font-semibold">Profile readiness</div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{health.confidenceNote}</p>
          </div>

          <ProfileSection title="Strengths">
            <StrengthsPanel strengths={health.strengths} />
          </ProfileSection>

          <ProfileSection
            title="Data gaps / update needed"
            description="High-priority items affecting recommendation confidence."
          >
            <GapsPanel gaps={health.gaps} />
          </ProfileSection>

          <ProfileSection
            title="Recent assessments"
            description={`${related.length} review${related.length === 1 ? "" : "s"} used this profile.`}
          >
            {related.length === 0 ? (
              <p className="text-xs text-muted-foreground">No assessments use this profile yet.</p>
            ) : (
              <ul className="space-y-2">
                {related.map((a) => (
                  <li key={a.id}>
                    <Link
                      to="/reviews/$id"
                      params={{ id: a.id }}
                      className="flex items-center justify-between gap-2 rounded-sm border border-border bg-surface px-3 py-2 hover:bg-surface-muted"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-medium">{a.title.split("—")[0].trim()}</div>
                        <div className="text-[11px] text-muted-foreground">{a.jurisdiction} · {a.solicitation}</div>
                      </div>
                      <RecPill rec={a.recommendation} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </ProfileSection>

          <ProfileSection
            title="Jurisdictions most aligned"
            description="Where this contractor’s profile shows the strongest fit."
          >
            {(ext?.primaryJurisdictions ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Set primary jurisdictions in Strategic Positioning to surface fit signals.
              </p>
            ) : (
              <ul className="space-y-2">
                {ext!.primaryJurisdictions.map((j) => (
                  <JurisdictionRow key={j} j={j} />
                ))}
              </ul>
            )}
          </ProfileSection>
        </aside>
      </div>
    </div>
  );
}

function Snapshot({ label, big, hint }: { label: string; big: string | number; hint: string }) {
  return (
    <div className="bg-surface px-5 py-3">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-xl font-semibold tabular-nums">{big}</div>
      <div className="truncate text-[11px] text-muted-foreground">{hint}</div>
    </div>
  );
}

function JurisdictionRow({ j }: { j: Jurisdiction }) {
  const note = JURISDICTION_NOTES[j];
  return (
    <li className="rounded-sm border border-border bg-surface px-3 py-2">
      <div className="flex items-center gap-1.5 text-xs font-semibold">
        <Building2 className="h-3 w-3 text-muted-foreground" />
        {j}
      </div>
      <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">{note.overview}</p>
    </li>
  );
}

function readinessLabel(v: number) {
  if (v >= 88) return "Decision-ready";
  if (v >= 75) return "Mostly complete";
  if (v >= 60) return "Refresh recommended";
  return "Material gaps";
}
