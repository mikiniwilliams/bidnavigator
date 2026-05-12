import { createFileRoute, Link } from "@tanstack/react-router";
import { PROFILES } from "@/data/seed";
import { SectionHeader, ScoreBar, Tag } from "@/components/primitives";
import { Plus, Star } from "lucide-react";
import { fmtDate } from "@/lib/format";

export const Route = createFileRoute("/_app/profiles")({
  head: () => ({
    meta: [
      { title: "Contractor Profiles — Contract Navigator" },
      { name: "description", content: "Manage contractor profiles used in opportunity assessments." },
    ],
  }),
  component: ProfilesPage,
});

function ProfilesPage() {
  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Contractor profiles"
        title="Profiles"
        description="Reusable capability, certification, and compliance profiles for each contracting entity in your organization."
        actions={
          <button className="inline-flex items-center gap-2 rounded-sm bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4" /> New profile
          </button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {PROFILES.map((p) => (
          <Link
            key={p.id}
            to="/profiles/$id"
            params={{ id: p.id }}
            className="panel group flex flex-col gap-3 p-5 transition-colors hover:border-primary/40"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[11px] text-muted-foreground">UEI · {p.uei}</span>
                  {p.isDefault && (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-foreground">
                      <Star className="h-2.5 w-2.5" /> Default
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-display text-lg font-semibold leading-tight">{p.legalName}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{p.businessType} · {p.employees} FTE · {p.revenueRange}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {p.certifications.slice(0, 4).map((c) => (
                <Tag key={c}>{c}</Tag>
              ))}
            </div>

            <p className="line-clamp-2 text-xs text-muted-foreground">{p.pastPerformance}</p>

            <div className="mt-auto pt-2">
              <ScoreBar value={p.completeness} label="Profile completeness" />
              <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Updated {fmtDate(p.updatedAt)}</span>
                <span className="font-mono">{p.naics.length} NAICS · {p.vehicles.length} vehicles</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
