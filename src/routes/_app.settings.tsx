import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SectionHeader } from "@/components/primitives";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: "Settings — Contract Navigator" }] }),
  component: SettingsPage,
});

const TABS = ["Organization", "User profile", "Notifications", "Defaults", "Branding", "Integrations", "Security"] as const;

function SettingsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Organization");
  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Settings" title="Workspace configuration" description="Manage organization, user, defaults, branding, and integrations." />
      <div className="grid gap-5 lg:grid-cols-[200px_1fr]">
        <nav className="panel h-fit p-2">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={cn("flex w-full items-center justify-start rounded-sm px-3 py-2 text-left text-sm", t === tab ? "bg-primary text-primary-foreground" : "hover:bg-surface-muted")}>
              {t}
            </button>
          ))}
        </nav>
        <div className="panel p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold">{tab}</h2>
          {tab === "Organization" && <Form fields={[["Organization name", "Altura Federal Solutions, LLC"], ["Primary domain", "alturafs.com"], ["Default jurisdiction", "Federal"], ["Time zone", "America/New_York"]]} />}
          {tab === "User profile" && <Form fields={[["Full name", "Dayo Okafor"], ["Email", "dayo@alturafs.com"], ["Role", "Admin"], ["Phone", "+1 (202) 555-0142"]]} />}
          {tab === "Notifications" && <Toggles items={["Email me when an assessment is finalized", "Alert on high-severity risk flags", "Weekly pipeline digest", "Reminder 7 days before proposal due dates"]} />}
          {tab === "Defaults" && <Form fields={[["Default contractor profile", "Altura Federal Solutions, LLC"], ["Default jurisdiction", "Federal"], ["Default scoring template", "Standard 9-category"], ["Auto-flag threshold (risk)", "60"]]} />}
          {tab === "Branding" && <div className="space-y-3 text-sm"><p className="text-muted-foreground">White-label readiness — upload logo, set accent color, and configure report headers. (Pro feature)</p><div className="rounded-sm border border-dashed border-border p-6 text-center text-xs text-muted-foreground">Drop logo here · SVG or PNG</div></div>}
          {tab === "Integrations" && <div className="space-y-2">{["SAM.gov pipeline sync", "GovWin opportunity import", "DocuSign for internal approvals", "Slack notifications"].map((i) => <div key={i} className="flex items-center justify-between rounded-sm border border-border bg-surface px-4 py-3 text-sm"><span>{i}</span><span className="rounded-sm bg-muted px-2 py-0.5 text-xs text-muted-foreground">Coming soon</span></div>)}</div>}
          {tab === "Security" && <div className="space-y-3 text-sm"><Row k="Two-factor authentication" v="Enabled (TOTP)" /><Row k="Session timeout" v="8 hours" /><Row k="SSO" v="Not configured" /><Row k="Audit log retention" v="365 days" /></div>}
        </div>
      </div>
    </div>
  );
}

function Form({ fields }: { fields: [string, string][] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map(([label, value]) => (
        <label key={label} className="block">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
          <input defaultValue={value} className="h-9 w-full rounded-sm border border-border bg-surface px-3 text-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring" />
        </label>
      ))}
    </div>
  );
}
function Toggles({ items }: { items: string[] }) {
  return (
    <ul className="divide-y divide-border">
      {items.map((i, idx) => (
        <li key={i} className="flex items-center justify-between py-3 text-sm">
          <span>{i}</span>
          <span className={cn("inline-flex h-5 w-9 items-center rounded-full p-0.5", idx % 2 === 0 ? "bg-go" : "bg-muted")}>
            <span className={cn("h-4 w-4 rounded-full bg-white transition", idx % 2 === 0 && "translate-x-4")} />
          </span>
        </li>
      ))}
    </ul>
  );
}
function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex items-center justify-between border-b border-border py-2"><span className="text-muted-foreground">{k}</span><span>{v}</span></div>;
}
