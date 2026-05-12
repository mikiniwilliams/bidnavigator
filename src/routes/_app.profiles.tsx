import { createFileRoute, Link } from "@tanstack/react-router";
import { PROFILES, PROFILE_EXTENDED, getAssessmentsForProfile } from "@/data/seed";
import { SectionHeader, Tag } from "@/components/primitives";
import { CompletenessRing, ReadinessBadge } from "@/components/profile";
import { computeProfileHealth } from "@/lib/profile-health";
import { Plus, Star, MapPin, Clock, Briefcase, AlertTriangle } from "lucide-react";
import { fmtDate } from "@/lib/format";

export const Route = createFileRoute("/_app/profiles")({
  head: () => ({
    meta: [
      { title: "Contractor Profiles — Contract Navigator" },
      { name: "description", content: "Reusable contractor intelligence powering bid / no-bid decisions." },
    ],
  }),
  component: ProfilesPage,
});

function ProfilesPage() {
  const enriched = PROFILES.map((p) => {
    const ext = PROFILE_EXTENDED[p.id];
    const health = computeProfileHealth(p);
    const assessments = getAssessmentsForProfile(p.id);
    return { p, ext, health, assessments };
  });

  const totalProfiles = enriched.length;
  const decisionReady = enriched.filter((e) => e.health.confidenceImpact === "none").length;
  const needsAttention = enriched.filter(
    (e) => e.health.confidenceImpact === "moderate" || e.health.confidenceImpact === "major",
  ).length;
  const staleCount = enriched.filter((e) => e.health.stale).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Contractor intelligence"
        title="Contractor profiles"
        description="Reusable capability, compliance, and past-performance profiles. Profile quality directly affects the confidence of every assessment you generate."
        actions={
          <Link
            to="/profiles/new"
            className="inline-flex items-center gap-2 rounded-sm bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" /> New profile
          </Link>
        }
      />

      {/* Portfolio health strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Profiles" value={totalProfiles} hint="Active baselines" />
        <Stat label="Decision-ready" value={decisionReady} hint="No material gaps" accent="go" />
        <Stat label="Needs attention" value={needsAttention} hint="Moderate or material gaps" accent={needsAttention ? "caution" : "default"} />
        <Stat label="Stale (>90d)" value={staleCount} hint="Refresh before next pursuit" accent={staleCount ? "caution" : "default"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {enriched.map(({ p, ext, health, assessments }) => {
          const primaryJ = ext?.primaryJurisdictions?.[0] ?? p.geography[0] ?? "—";
          return (
            <Link
              key={p.id}
              to="/profiles/$id"
              params={{ id: p.id }}
              className="panel group flex flex-col gap-3.5 p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] text-muted-foreground">UEI · {p.uei}</span>
                    {p.isDefault && (
                      <span className="inline-flex items-center gap-1 rounded-sm bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-foreground">
                        <Star className="h-2.5 w-2.5" /> Default
                      </span>
                    )}
                    {health.stale && (
                      <span className="inline-flex items-center gap-1 rounded-sm border border-caution/40 bg-caution-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-caution-foreground">
                        <Clock className="h-2.5 w-2.5" /> Stale
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-semibold leading-tight">{p.legalName}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {p.businessType} · {p.employees} FTE · {p.revenueRange}
                  </p>
                </div>
                <CompletenessRing value={health.overall} />
              </div>

              <div className="flex flex-wrap gap-1">
                {p.certifications.slice(0, 4).map((c) => (
                  <Tag key={c}>{c}</Tag>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <Meta icon={<MapPin className="h-3 w-3" />} label="Primary jurisdiction" value={primaryJ} />
                <Meta icon={<Briefcase className="h-3 w-3" />} label="Assessments" value={`${assessments.length} total`} />
              </div>

              {health.gaps.length > 0 && health.confidenceImpact !== "none" && (
                <div className="flex items-start gap-2 rounded-sm border border-caution/30 bg-caution-soft/60 px-2.5 py-1.5 text-[11px] text-caution-foreground">
                  <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                  <span className="truncate">
                    {health.gaps.length} data gap{health.gaps.length === 1 ? "" : "s"} · top: {health.gaps[0].item}
                  </span>
                </div>
              )}

              <div className="mt-auto flex items-center justify-between pt-1">
                <ReadinessBadge health={health} />
                <span className="text-[11px] text-muted-foreground">Updated {fmtDate(p.updatedAt)}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: number;
  hint: string;
  accent?: "go" | "caution" | "default";
}) {
  const tone = accent === "go" ? "text-go" : accent === "caution" ? "text-caution-foreground" : "text-foreground";
  return (
    <div className="panel px-4 py-3.5">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 font-display text-2xl font-semibold tabular-nums ${tone}`}>{value}</div>
      <div className="text-[11px] text-muted-foreground">{hint}</div>
    </div>
  );
}

function Meta({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="truncate text-xs font-medium text-foreground">{value}</div>
    </div>
  );
}
