import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { JURISDICTIONS, JURISDICTION_NOTES, type Jurisdiction } from "@/data/seed";
import { SectionHeader } from "@/components/primitives";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/jurisdictions")({
  head: () => ({ meta: [{ title: "Jurisdiction Rules — Contract Navigator" }] }),
  component: JurisdictionsPage,
});

function JurisdictionsPage() {
  const [active, setActive] = useState<Jurisdiction>("Federal");
  const j = JURISDICTION_NOTES[active];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Jurisdiction rules"
        title="Procurement context & watch-outs"
        description="Structured guidance and configurable notes per jurisdiction. Applied automatically during assessments. Not legal advice."
      />

      <div className="panel overflow-x-auto">
        <div className="flex gap-1 p-1">
          {JURISDICTIONS.map((jr) => (
            <button
              key={jr}
              onClick={() => setActive(jr)}
              className={cn(
                "whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-colors",
                jr === active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-surface-muted",
              )}
            >
              {jr}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card title="Overview"><p className="text-sm leading-relaxed">{j.overview}</p></Card>
          <Card title="Procurement context"><p className="text-sm leading-relaxed">{j.context}</p></Card>
          <Card title="Eligibility considerations"><Bullets items={j.eligibility} /></Card>
          <Card title="Preference & certification programs"><Bullets items={j.preferences} /></Card>
        </div>
        <div className="space-y-5">
          <Card title="Risk reminders" tone="caution"><Bullets items={j.risks} /></Card>
          <Card title="Common watch-outs"><Bullets items={j.watchOuts} /></Card>
          <Card title="Rule packs">
            <p className="text-xs text-muted-foreground">Configurable rule packs let your organization codify additional jurisdiction-specific checks applied during every assessment.</p>
            <div className="mt-3 space-y-1.5">
              {["Set-aside eligibility checks", "Preference-scoring uplift", "Compliance overlay"].map((p) => (
                <div key={p} className="flex items-center justify-between rounded-sm border border-border bg-surface px-3 py-2 text-xs">
                  <span>{p}</span><span className="text-muted-foreground">Default</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Card({ title, children, tone }: { title: string; children: React.ReactNode; tone?: "caution" }) {
  return (
    <div className={cn("panel", tone === "caution" && "border-caution/30")}>
      <div className="border-b border-border px-5 py-3"><h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3></div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}
function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 text-sm">
      {items.map((i) => <li key={i} className="flex items-start gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" /><span>{i}</span></li>)}
    </ul>
  );
}
