import { createFileRoute } from "@tanstack/react-router";
import { ASSESSMENTS, JURISDICTIONS } from "@/data/seed";
import { SectionHeader, StatCard } from "@/components/primitives";
import { Download } from "lucide-react";

export const Route = createFileRoute("/_app/reports")({
  head: () => ({ meta: [{ title: "Reports — Contract Navigator" }] }),
  component: ReportsPage,
});

function ReportsPage() {
  const total = ASSESSMENTS.length;
  const go = ASSESSMENTS.filter((a) => a.recommendation === "GO").length;
  const noGo = ASSESSMENTS.filter((a) => a.recommendation === "NO-GO").length;
  const caution = total - go - noGo;
  const avgRisk = Math.round(ASSESSMENTS.reduce((s, a) => s + a.risk, 0) / total);

  const noGoReasons: Record<string, number> = {};
  ASSESSMENTS.filter((a) => a.recommendation !== "GO").forEach((a) =>
    a.riskFlags.forEach((f) => { noGoReasons[f.label] = (noGoReasons[f.label] || 0) + 1; })
  );
  const topReasons = Object.entries(noGoReasons).sort((a, b) => b[1] - a[1]).slice(0, 6);

  const byJur = JURISDICTIONS.map((j) => ({ j, n: ASSESSMENTS.filter((a) => a.jurisdiction === j).length }));

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Reports"
        title="Pipeline & decision analytics"
        description="Saved reports and management views for executive review."
        actions={
          <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-2 text-xs font-medium hover:bg-surface-muted">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Decisions this period" value={total} hint="Trailing 90 days" />
        <StatCard label="Go rate" value={`${Math.round((go / total) * 100)}%`} accent="go" />
        <StatCard label="No-go rate" value={`${Math.round((noGo / total) * 100)}%`} accent="nogo" />
        <StatCard label="Avg. risk index" value={avgRisk} hint="Lower is better" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Recommendation distribution">
          <div className="space-y-3">
            {[
              { label: "GO", n: go, color: "bg-go" },
              { label: "PURSUE WITH CAUTION", n: caution, color: "bg-caution" },
              { label: "NO-GO", n: noGo, color: "bg-nogo" },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex justify-between text-xs"><span>{row.label}</span><span className="font-mono tabular-nums text-muted-foreground">{row.n}</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted"><div className={`h-full ${row.color}`} style={{ width: `${(row.n / total) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Jurisdiction mix">
          <div className="space-y-3">
            {byJur.map((row) => (
              <div key={row.j}>
                <div className="flex justify-between text-xs"><span>{row.j}</span><span className="font-mono tabular-nums text-muted-foreground">{row.n}</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${(row.n / total) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Most frequent risk categories">
          <ul className="divide-y divide-border">
            {topReasons.map(([label, n]) => (
              <li key={label} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span>{label}</span>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">{n} occurrences</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Most frequent readiness gaps">
          <ul className="space-y-2 text-sm">
            {["Past performance recency mismatch", "Jurisdiction-specific certification missing", "Cleared staffing surge capacity", "Local presence / POP coverage", "Prevailing wage compliance documentation"].map((g) => (
              <li key={g} className="flex items-center justify-between rounded-sm border border-border bg-surface px-3 py-2"><span>{g}</span><span className="text-xs text-muted-foreground">across {Math.floor(Math.random() * 3) + 2} assessments</span></li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Saved reports">
        <ul className="divide-y divide-border">
          {[
            { name: "Q2 2026 Bid/No-Bid Summary", date: "2026-05-01", author: "D. Okafor" },
            { name: "Federal vs State Win Themes", date: "2026-04-12", author: "A. Park" },
            { name: "Risk Concentration by Jurisdiction", date: "2026-03-22", author: "M. Reyes" },
          ].map((r) => (
            <li key={r.name} className="flex items-center justify-between py-3">
              <div>
                <div className="text-sm font-medium">{r.name}</div>
                <div className="text-xs text-muted-foreground">{r.author} · {r.date}</div>
              </div>
              <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1 text-xs hover:bg-surface-muted">
                <Download className="h-3 w-3" /> PDF
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="panel">
      <div className="border-b border-border px-5 py-3"><h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3></div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}
