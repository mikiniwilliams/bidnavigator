import { cn } from "@/lib/utils";
import type { Recommendation } from "@/data/seed";

export function RecPill({ rec, className }: { rec: Recommendation; className?: string }) {
  const map = {
    GO: "bg-go-soft text-go border-go/30",
    "NO-GO": "bg-nogo-soft text-nogo border-nogo/30",
    "PURSUE WITH CAUTION": "bg-caution-soft text-caution-foreground border-caution/40",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide tabular-nums",
        map[rec],
        className,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          rec === "GO" && "bg-go",
          rec === "NO-GO" && "bg-nogo",
          rec === "PURSUE WITH CAUTION" && "bg-caution",
        )}
      />
      {rec}
    </span>
  );
}

export function ScoreBar({ value, label, tone = "default" }: { value: number; label?: string; tone?: "default" | "go" | "caution" | "nogo" }) {
  const color =
    tone === "go" ? "bg-go" : tone === "nogo" ? "bg-nogo" : tone === "caution" ? "bg-caution" : value >= 75 ? "bg-go" : value >= 55 ? "bg-caution" : "bg-nogo";
  return (
    <div className="space-y-1">
      {label && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">{label}</span>
          <span className="font-mono tabular-nums text-foreground">{value}</span>
        </div>
      )}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full", color)} style={{ width: `${Math.max(2, Math.min(100, value))}%` }} />
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "go" | "nogo" | "caution" | "default";
}) {
  const tone =
    accent === "go" ? "text-go" : accent === "nogo" ? "text-nogo" : accent === "caution" ? "text-caution-foreground" : "text-foreground";
  return (
    <div className="panel p-5">
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn("mt-2 font-display text-3xl font-semibold tabular-nums", tone)}>{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{eyebrow}</div>
        )}
        <h1 className="font-display text-2xl font-semibold text-foreground sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function RiskFlag({ severity, label }: { severity: "low" | "med" | "high"; label: string }) {
  const map = {
    low: "border-border bg-muted text-muted-foreground",
    med: "border-caution/40 bg-caution-soft text-caution-foreground",
    high: "border-nogo/40 bg-nogo-soft text-nogo",
  } as const;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs", map[severity])}>
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          severity === "low" && "bg-muted-foreground",
          severity === "med" && "bg-caution",
          severity === "high" && "bg-nogo",
        )}
      />
      {label}
    </span>
  );
}

export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
      {children}
    </span>
  );
}
