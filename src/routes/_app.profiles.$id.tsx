import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getProfile, ASSESSMENTS, type ContractorProfile } from "@/data/seed";
import { SectionHeader, Tag, ScoreBar, RecPill } from "@/components/primitives";
import { ArrowLeft, Edit3, Star } from "lucide-react";

export const Route = createFileRoute("/_app/profiles/$id")({
  loader: ({ params }): { profile: ContractorProfile } => {
    const p = getProfile(params.id);
    if (!p) throw notFound();
    return { profile: p };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.profile.legalName ?? "Profile"} — Contract Navigator` },
    ],
  }),
  notFoundComponent: () => (
    <div className="p-10 text-center text-sm text-muted-foreground">Profile not found.</div>
  ),
  component: ProfileDetail,
});

function ProfileDetail() {
  const { profile: p } = Route.useLoaderData();
  const related = ASSESSMENTS.filter((a) => a.profileId === p.id);

  return (
    <div className="space-y-6">
      <Link to="/profiles" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> All profiles
      </Link>

      <SectionHeader
        eyebrow={`UEI ${p.uei} · CAGE ${p.cage}`}
        title={p.legalName}
        description={`${p.businessType} · ${p.employees} employees · Revenue ${p.revenueRange}${p.dba ? ` · DBA "${p.dba}"` : ""}`}
        actions={
          <div className="flex items-center gap-2">
            {p.isDefault ? (
              <span className="inline-flex items-center gap-1 rounded-sm bg-accent px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-accent-foreground">
                <Star className="h-3 w-3" /> Default profile
              </span>
            ) : (
              <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted">
                <Star className="h-3.5 w-3.5" /> Set as default
              </button>
            )}
            <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted">
              <Edit3 className="h-3.5 w-3.5" /> Edit profile
            </button>
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Section title="Capabilities">
            <ul className="grid gap-2 sm:grid-cols-2">
              {p.capabilities.map((c) => (
                <li key={c} className="flex items-start gap-2 text-sm">
                  <span className="mt-1.5 h-1 w-1 rounded-full bg-primary" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Past performance summary">
            <p className="text-sm leading-relaxed text-foreground/90">{p.pastPerformance}</p>
          </Section>

          <Section title="Differentiators">
            <ul className="space-y-1.5 text-sm">
              {p.differentiators.map((d) => (
                <li key={d} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 rounded-full bg-accent" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Codes & classifications">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="NAICS codes">
                <div className="flex flex-wrap gap-1">{p.naics.map((c) => <Tag key={c}>{c}</Tag>)}</div>
              </Field>
              <Field label="PSC codes">
                <div className="flex flex-wrap gap-1">{p.psc.map((c) => <Tag key={c}>{c}</Tag>)}</div>
              </Field>
              <Field label="Certifications">
                <div className="flex flex-wrap gap-1">{p.certifications.map((c) => <Tag key={c}>{c}</Tag>)}</div>
              </Field>
              <Field label="Contract vehicles">
                <div className="flex flex-wrap gap-1">{p.vehicles.map((c) => <Tag key={c}>{c}</Tag>)}</div>
              </Field>
            </div>
          </Section>

          <Section title="Compliance & credentials">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Licenses">
                <ul className="space-y-1 text-sm">
                  {p.licenses.length ? p.licenses.map((l) => <li key={l}>{l}</li>) : <li className="text-muted-foreground">None on file.</li>}
                </ul>
              </Field>
              <Field label="Security clearances">
                <ul className="space-y-1 text-sm">
                  {p.clearances.length ? p.clearances.map((l) => <li key={l}>{l}</li>) : <li className="text-muted-foreground">None on file.</li>}
                </ul>
              </Field>
              <Field label="Compliance notes" wide>
                <p className="text-sm leading-relaxed">{p.complianceNotes}</p>
              </Field>
            </div>
          </Section>

          <Section title="Teaming preferences">
            <p className="text-sm leading-relaxed">{p.teamingPreferences}</p>
          </Section>

          <Section title="Internal notes">
            <p className="text-sm leading-relaxed text-muted-foreground">{p.internalNotes}</p>
          </Section>
        </div>

        <div className="space-y-5">
          <div className="panel p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Completeness</div>
            <div className="mt-2 font-display text-3xl font-semibold tabular-nums">{p.completeness}%</div>
            <ScoreBar value={p.completeness} />
            <p className="mt-3 text-xs text-muted-foreground">
              Add missing documents and re-attest reps & certs to reach 100%.
            </p>
          </div>

          <Section title="Geography">
            <div className="flex flex-wrap gap-1">{p.geography.map((g) => <Tag key={g}>{g}</Tag>)}</div>
          </Section>

          <Section title="Recent assessments">
            {related.length === 0 ? (
              <p className="text-sm text-muted-foreground">No assessments use this profile yet.</p>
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
                        <div className="truncate text-sm font-medium">{a.title.split("—")[0].trim()}</div>
                        <div className="text-[11px] text-muted-foreground">{a.jurisdiction} · {a.solicitation}</div>
                      </div>
                      <RecPill rec={a.recommendation} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="panel">
      <div className="border-b border-border px-5 py-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      {children}
    </div>
  );
}
