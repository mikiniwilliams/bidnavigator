import { cn } from "@/lib/utils";
import type { ProfileHealth, DimensionResult } from "@/lib/profile-health";
import { AlertTriangle, CheckCircle2, Info, ShieldCheck, Sparkles } from "lucide-react";

export function CompletenessRing({ value, size = 56 }: { value: number; size?: number }) {
  const tone =
    value >= 85 ? "text-go" : value >= 70 ? "text-caution-foreground" : "text-nogo";
  const stroke =
    value >= 85 ? "var(--go)" : value >= 70 ? "var(--caution)" : "var(--nogo)";
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const dash = (value / 100) * c;
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--border)" strokeWidth={4} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={stroke}
          strokeWidth={4}
          fill="none"
          strokeDasharray={`${dash} ${c}`}
          strokeLinecap="round"
        />
      </svg>
      <div className={cn("absolute font-mono text-[11px] font-semibold tabular-nums", tone)}>{value}%</div>
    </div>
  );
}

export function DimensionBar({ d }: { d: DimensionResult }) {
  const bar =
    d.value >= 85 ? "bg-go" : d.value >= 65 ? "bg-caution" : "bg-nogo";
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-foreground">{d.label}</div>
          <div className="truncate text-[11px] text-muted-foreground">{d.description}</div>
        </div>
        <div className="font-mono text-xs tabular-nums text-foreground">{d.value}%</div>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full", bar)} style={{ width: `${d.value}%` }} />
      </div>
      {d.missing.length > 0 && (
        <div className="mt-1 text-[11px] text-muted-foreground">
          Missing: <span className="text-foreground/80">{d.missing.slice(0, 2).join(" · ")}</span>
          {d.missing.length > 2 && <span className="text-muted-foreground"> · +{d.missing.length - 2} more</span>}
        </div>
      )}
    </div>
  );
}

export function ConfidenceBanner({ health }: { health: ProfileHealth }) {
  const map = {
    none: { cls: "border-go/40 bg-go-soft text-go", icon: CheckCircle2, label: "Profile is decision-ready" },
    minor: { cls: "border-border bg-surface-muted text-foreground", icon: Info, label: "Minor profile gaps" },
    moderate: { cls: "border-caution/40 bg-caution-soft text-caution-foreground", icon: AlertTriangle, label: "Moderate profile gaps" },
    major: { cls: "border-nogo/40 bg-nogo-soft text-nogo", icon: AlertTriangle, label: "Material profile gaps" },
  } as const;
  const m = map[health.confidenceImpact];
  const Icon = m.icon;
  return (
    <div className={cn("flex items-start gap-2.5 rounded-sm border px-3.5 py-2.5", m.cls)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="text-xs leading-relaxed">
        <span className="font-semibold">{m.label}.</span>{" "}
        <span className="opacity-90">{health.confidenceNote}</span>
      </div>
    </div>
  );
}

export function GapsPanel({ gaps }: { gaps: ProfileHealth["gaps"] }) {
  if (gaps.length === 0) {
    return (
      <div className="rounded-sm border border-go/30 bg-go-soft px-4 py-3 text-xs text-go">
        <CheckCircle2 className="mr-1.5 -mt-0.5 inline h-3.5 w-3.5" />
        No critical data gaps. Profile is ready for high-confidence assessments.
      </div>
    );
  }
  const sevTone = {
    critical: "border-nogo/40 bg-nogo-soft text-nogo",
    warn: "border-caution/40 bg-caution-soft text-caution-foreground",
    info: "border-border bg-surface-muted text-muted-foreground",
  } as const;
  return (
    <ul className="space-y-1.5">
      {gaps.map((g, i) => (
        <li
          key={i}
          className={cn(
            "flex items-start gap-2.5 rounded-sm border px-3 py-2 text-xs",
            sevTone[g.severity],
          )}
        >
          <span
            className={cn(
              "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
              g.severity === "critical" ? "bg-nogo" : g.severity === "warn" ? "bg-caution" : "bg-muted-foreground",
            )}
          />
          <div>
            <div className="font-medium text-foreground">{g.item}</div>
            <div className="text-[11px] opacity-80">{g.dimension}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function StrengthsPanel({ strengths }: { strengths: string[] }) {
  if (strengths.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        No standout strengths surfaced yet. Add capabilities, past projects, and certifications to build the profile’s decision baseline.
      </p>
    );
  }
  return (
    <ul className="space-y-1.5">
      {strengths.map((s) => (
        <li key={s} className="flex items-start gap-2 text-xs">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-go" />
          <span className="text-foreground/90">{s}</span>
        </li>
      ))}
    </ul>
  );
}

export function ReadinessBadge({ health }: { health: ProfileHealth }) {
  const map = {
    none: "border-go/40 bg-go-soft text-go",
    minor: "border-border bg-surface-muted text-foreground",
    moderate: "border-caution/40 bg-caution-soft text-caution-foreground",
    major: "border-nogo/40 bg-nogo-soft text-nogo",
  } as const;
  const label =
    health.confidenceImpact === "none"
      ? "Decision-ready"
      : health.confidenceImpact === "minor"
      ? "Mostly ready"
      : health.confidenceImpact === "moderate"
      ? "Refresh recommended"
      : "Needs attention";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
        map[health.confidenceImpact],
      )}
    >
      <ShieldCheck className="h-3 w-3" />
      {label}
    </span>
  );
}

export function ProfileSection({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="panel">
      <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
          {description && <p className="mt-0.5 text-[11px] text-muted-foreground">{description}</p>}
        </div>
        {actions}
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

export function KV({ label, value, mono }: { label: string; value?: React.ReactNode; mono?: boolean }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn("mt-0.5 text-sm text-foreground", mono && "font-mono")}>{value || <span className="text-muted-foreground">—</span>}</div>
    </div>
  );
}
