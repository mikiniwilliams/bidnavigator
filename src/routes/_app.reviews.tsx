import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { ASSESSMENTS, JURISDICTIONS, recColor, REVIEW_STATUS_ORDER, type Recommendation, type Jurisdiction, type ReviewStatus, getOpenFlagCount } from "@/data/seed";
import { SectionHeader, RecPill, ScoreBar } from "@/components/primitives";
import { ReviewStatusPill } from "@/components/review";
import { Filter, Flag, Search } from "lucide-react";

export const Route = createFileRoute("/_app/reviews")({
  head: () => ({ meta: [{ title: "Opportunity Reviews — Contract Navigator" }] }),
  component: ReviewsPage,
});

function ReviewsPage() {
  const [q, setQ] = useState("");
  const [rec, setRec] = useState<"All" | Recommendation>("All");
  const [jur, setJur] = useState<"All" | Jurisdiction>("All");
  const [status, setStatus] = useState<"All" | ReviewStatus>("All");

  const filtered = useMemo(() => {
    return ASSESSMENTS.filter((a) => {
      if (rec !== "All" && a.recommendation !== rec) return false;
      if (jur !== "All" && a.jurisdiction !== jur) return false;
      if (status !== "All" && (a.reviewStatus ?? "Draft") !== status) return false;
      if (q && !`${a.title} ${a.agency} ${a.solicitation}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
  }, [q, rec, jur, status]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Opportunity reviews"
        title="All assessments"
        description="Browse, filter, and revisit every bid/no-bid recommendation made in your workspace."
        actions={
          <Link to="/assessments/new" className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            + New assessment
          </Link>
        }
      />

      <div className="panel p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, agency, solicitation…"
              className="h-9 w-full rounded-sm border border-border bg-surface pl-9 pr-3 text-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select label="Recommendation" value={rec} onChange={(v) => setRec(v as "All" | Recommendation)} options={["All", "GO", "PURSUE WITH CAUTION", "NO-GO"]} />
          <Select label="Jurisdiction" value={jur} onChange={(v) => setJur(v as "All" | Jurisdiction)} options={["All", ...JURISDICTIONS]} />
          <Select label="Review status" value={status} onChange={(v) => setStatus(v as "All" | ReviewStatus)} options={["All", ...REVIEW_STATUS_ORDER]} />
        </div>
      </div>

      <div className="panel overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-muted text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3">Opportunity</th>
              <th className="px-5 py-3">Jurisdiction</th>
              <th className="px-5 py-3">Due</th>
              <th className="px-5 py-3">Score</th>
              <th className="px-5 py-3">Recommendation</th>
              <th className="px-5 py-3">Review status</th>
              <th className="px-5 py-3">Flags</th>
              <th className="px-5 py-3">Reviewer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((a) => {
              const openFlags = getOpenFlagCount(a);
              return (
                <tr key={a.id} className="hover:bg-surface-muted/60">
                  <td className="px-5 py-3">
                    <Link to="/reviews/$id" params={{ id: a.id }} className="block">
                      <div className="font-mono text-[11px] text-muted-foreground">{a.solicitation}</div>
                      <div className="font-medium text-foreground">{a.title}</div>
                      <div className="text-xs text-muted-foreground">{a.agency}</div>
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-xs">{a.jurisdiction}</td>
                  <td className="px-5 py-3 font-mono text-xs tabular-nums">{a.dueDate}</td>
                  <td className="px-5 py-3">
                    <div className="w-24">
                      <ScoreBar value={a.overall} tone={recColor(a.recommendation) as "go" | "caution" | "nogo"} />
                      <div className="mt-1 text-right font-mono text-[10px] text-muted-foreground">{a.overall}</div>
                    </div>
                  </td>
                  <td className="px-5 py-3"><RecPill rec={a.recommendation} /></td>
                  <td className="px-5 py-3"><ReviewStatusPill status={a.reviewStatus ?? "Draft"} short /></td>
                  <td className="px-5 py-3">
                    {openFlags > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-sm border border-caution/40 bg-caution-soft px-1.5 py-0.5 text-[11px] font-medium text-caution-foreground">
                        <Flag className="h-3 w-3" /> {openFlags} open
                      </span>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{a.assignedTo ?? "Unassigned"}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-5 py-12 text-center text-sm text-muted-foreground">No assessments match your filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="flex items-center gap-1.5 text-xs">
      <span className="text-muted-foreground">{label}:</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-8 rounded-sm border border-border bg-surface px-2 text-xs focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring">
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}
