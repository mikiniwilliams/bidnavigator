import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowUpCircle,
  CheckCircle2,
  CircleDot,
  ClipboardCheck,
  FileCheck2,
  FilePlus2,
  Flag,
  MessageSquareText,
  Send,
  ShieldAlert,
  UserCircle2,
  XCircle,
  Sparkles,
  Clock3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  type ActivityEvent,
  type Assessment,
  type DecisionRecord,
  type FlagStatus,
  type ReviewComment,
  type ReviewFlag,
  type ReviewStatus,
  CURRENT_USER,
} from "@/data/seed";
import { fmtDate, daysUntil } from "@/lib/format";

/* ------------------------------------------------------------------ */
/* Status meta + pill                                                  */
/* ------------------------------------------------------------------ */

const REVIEW_STATUS_META: Record<
  ReviewStatus,
  { dot: string; cls: string; short: string }
> = {
  Draft: { dot: "bg-muted-foreground", cls: "border-border bg-surface-muted text-muted-foreground", short: "Draft" },
  "Assessment Complete": { dot: "bg-primary", cls: "border-primary/30 bg-primary/10 text-primary", short: "Complete" },
  "Pending Review": { dot: "bg-caution", cls: "border-caution/40 bg-caution-soft text-caution-foreground", short: "Pending" },
  "In Review": { dot: "bg-primary", cls: "border-primary/30 bg-primary/10 text-primary", short: "In Review" },
  "Needs Clarification": { dot: "bg-caution", cls: "border-caution/40 bg-caution-soft text-caution-foreground", short: "Needs Clarification" },
  Escalated: { dot: "bg-nogo", cls: "border-nogo/40 bg-nogo-soft text-nogo", short: "Escalated" },
  "Approved to Pursue": { dot: "bg-go", cls: "border-go/40 bg-go-soft text-go", short: "Approved" },
  Declined: { dot: "bg-nogo", cls: "border-nogo/40 bg-nogo-soft text-nogo", short: "Declined" },
  Archived: { dot: "bg-muted-foreground", cls: "border-border bg-surface-muted text-muted-foreground", short: "Archived" },
};

export function ReviewStatusPill({
  status,
  short,
  className,
}: {
  status: ReviewStatus;
  short?: boolean;
  className?: string;
}) {
  const m = REVIEW_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        m.cls,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", m.dot)} />
      {short ? m.short : status}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Review workspace (top governance panel)                             */
/* ------------------------------------------------------------------ */

export function ReviewWorkspace({ a }: { a: Assessment }) {
  const due = a.reviewDueDate ? daysUntil(a.reviewDueDate) : null;
  const dueTone =
    due === null
      ? "text-muted-foreground"
      : due < 0
      ? "text-nogo"
      : due <= 3
      ? "text-caution-foreground"
      : "text-muted-foreground";

  const decision = a.decision;

  return (
    <section className="panel">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-primary" />
          <h3 className="font-display text-base font-semibold">Internal review workspace</h3>
        </div>
        <ReviewStatusPill status={a.reviewStatus ?? "Draft"} />
      </header>

      <div className="grid gap-4 px-5 py-4 md:grid-cols-4">
        <Field label="Owner" value={a.owner ?? "—"} icon={<UserCircle2 className="h-3.5 w-3.5" />} />
        <Field
          label="Assigned reviewer"
          value={a.assignedTo ?? "Unassigned"}
          highlight={a.assignedTo === CURRENT_USER}
          icon={<UserCircle2 className="h-3.5 w-3.5" />}
        />
        <Field
          label="Review due"
          value={a.reviewDueDate ? `${fmtDate(a.reviewDueDate)}${due !== null && due >= 0 ? ` · ${due}d` : due !== null ? ` · ${Math.abs(due)}d overdue` : ""}` : "—"}
          tone={dueTone}
          icon={<Clock3 className="h-3.5 w-3.5" />}
        />
        <Field
          label="AI recommendation"
          value={a.recommendation}
          icon={<Sparkles className="h-3.5 w-3.5" />}
          mono
        />
      </div>

      {decision && decision.outcome !== "Pending" && <DecisionBlock d={decision} />}

      <div className="flex flex-wrap items-center gap-1.5 border-t border-border bg-surface-muted/40 px-5 py-3">
        <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Decision actions
        </span>
        <ActionBtn icon={<Send className="h-3.5 w-3.5" />} label="Send for review" />
        <ActionBtn icon={<UserCircle2 className="h-3.5 w-3.5" />} label="Assign reviewer" />
        <ActionBtn icon={<MessageSquareText className="h-3.5 w-3.5" />} label="Needs clarification" />
        <ActionBtn icon={<ArrowUpCircle className="h-3.5 w-3.5" />} label="Escalate" tone="caution" />
        <ActionBtn icon={<CheckCircle2 className="h-3.5 w-3.5" />} label="Approve to pursue" tone="go" />
        <ActionBtn icon={<XCircle className="h-3.5 w-3.5" />} label="Decline" tone="nogo" />
      </div>
    </section>
  );
}

function Field({
  label,
  value,
  icon,
  tone,
  mono,
  highlight,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  tone?: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className={cn("mt-1 text-sm", tone, mono && "font-mono text-[13px]")}>
        {value}
        {highlight && (
          <span className="ml-1.5 rounded-sm border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
            You
          </span>
        )}
      </div>
    </div>
  );
}

function ActionBtn({
  icon,
  label,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  tone?: "go" | "caution" | "nogo";
}) {
  const cls =
    tone === "go"
      ? "border-go/40 text-go hover:bg-go-soft"
      : tone === "nogo"
      ? "border-nogo/40 text-nogo hover:bg-nogo-soft"
      : tone === "caution"
      ? "border-caution/40 text-caution-foreground hover:bg-caution-soft"
      : "border-border text-foreground hover:bg-surface-muted";
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border bg-surface px-2.5 py-1 text-[11px] font-medium",
        cls,
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function DecisionBlock({ d }: { d: DecisionRecord }) {
  const isApproved = d.outcome === "Approved to Pursue";
  return (
    <div
      className={cn(
        "mx-5 mb-4 rounded-sm border p-4",
        isApproved ? "border-go/40 bg-go-soft/50" : "border-nogo/40 bg-nogo-soft/50",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isApproved ? (
            <FileCheck2 className="h-4 w-4 text-go" />
          ) : (
            <XCircle className="h-4 w-4 text-nogo" />
          )}
          <span className="text-sm font-semibold">Final internal decision · {d.outcome}</span>
        </div>
        <span className="text-[11px] text-muted-foreground">
          {d.by ? `${d.by}` : "—"} {d.at && `· ${fmtDate(d.at.slice(0, 10))}`}
        </span>
      </div>
      {d.rationale && <p className="mt-2 text-sm text-foreground/90">{d.rationale}</p>}
      {d.conditions && d.conditions.length > 0 && (
        <div className="mt-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Conditions
          </div>
          <ul className="mt-1 space-y-1">
            {d.conditions.map((c) => (
              <li key={c} className="flex items-start gap-2 text-xs text-foreground/90">
                <CircleDot className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Comments thread                                                     */
/* ------------------------------------------------------------------ */

const COMMENT_KIND_META: Record<ReviewComment["kind"], { label: string; cls: string }> = {
  note: { label: "Note", cls: "border-border bg-surface-muted text-muted-foreground" },
  comment: { label: "Reviewer comment", cls: "border-primary/30 bg-primary/10 text-primary" },
  clarification: {
    label: "Clarification",
    cls: "border-caution/40 bg-caution-soft text-caution-foreground",
  },
  rationale: { label: "Decision rationale", cls: "border-go/40 bg-go-soft text-go" },
};

const ROLE_META: Record<ReviewComment["role"], string> = {
  Analyst: "bg-primary/15 text-primary",
  Reviewer: "bg-primary/15 text-primary",
  Approver: "bg-go/15 text-go",
  "Capture Lead": "bg-accent/40 text-accent-foreground",
  Compliance: "bg-caution-soft text-caution-foreground",
};

export function CommentsPanel({ comments }: { comments: ReviewComment[] }) {
  const [draft, setDraft] = useState("");
  return (
    <section className="panel">
      <header className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-2">
          <MessageSquareText className="h-4 w-4 text-primary" />
          <div>
            <h3 className="text-sm font-semibold">Reviewer comments & internal notes</h3>
            <p className="text-[11px] text-muted-foreground">
              Human review layer — kept distinct from AI-generated assessment output.
            </p>
          </div>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
          {comments.length}
        </span>
      </header>

      <ol className="divide-y divide-border">
        {comments.length === 0 && (
          <li className="px-5 py-8 text-center text-xs text-muted-foreground">
            No internal comments yet. Reviewer notes will appear here as governance progresses.
          </li>
        )}
        {comments.map((c) => {
          const km = COMMENT_KIND_META[c.kind];
          return (
            <li key={c.id} className="grid grid-cols-[32px_1fr] gap-3 px-5 py-4">
              <div
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-full text-[11px] font-semibold",
                  ROLE_META[c.role],
                )}
              >
                {c.author
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">{c.author}</span>
                  <span className="text-[11px] text-muted-foreground">{c.role}</span>
                  <span
                    className={cn(
                      "rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                      km.cls,
                    )}
                  >
                    {km.label}
                  </span>
                  {c.linkedStatus && (
                    <span className="text-[10px] text-muted-foreground">
                      · status → <span className="font-medium text-foreground">{c.linkedStatus}</span>
                    </span>
                  )}
                  <span className="ml-auto text-[11px] text-muted-foreground">
                    {fmtDate(c.at.slice(0, 10))}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{c.body}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="border-t border-border bg-surface-muted/40 px-5 py-3">
        <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Add internal note or reviewer comment
        </label>
        <textarea
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Capture review reasoning, dissents, or conditional pursuit terms…"
          className="mt-1.5 w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <select className="h-7 rounded-sm border border-border bg-surface px-2 text-[11px]">
            <option>Reviewer comment</option>
            <option>Internal note</option>
            <option>Clarification request</option>
            <option>Decision rationale</option>
          </select>
          <button className="ml-auto inline-flex items-center gap-1.5 rounded-sm bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
            <Send className="h-3.5 w-3.5" /> Post
          </button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Flagged issues                                                      */
/* ------------------------------------------------------------------ */

const FLAG_STATUS_META: Record<FlagStatus, string> = {
  Open: "border-nogo/40 bg-nogo-soft text-nogo",
  "In Progress": "border-caution/40 bg-caution-soft text-caution-foreground",
  Resolved: "border-go/40 bg-go-soft text-go",
  Waived: "border-border bg-surface-muted text-muted-foreground",
};

export function FlagsPanel({ flags }: { flags: ReviewFlag[] }) {
  const open = flags.filter((f) => f.status === "Open" || f.status === "In Progress");
  return (
    <section className="panel">
      <header className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Flag className="h-4 w-4 text-caution-foreground" />
          <div>
            <h3 className="text-sm font-semibold">Flagged issues & follow-ups</h3>
            <p className="text-[11px] text-muted-foreground">
              Operational items that must be addressed before commit-to-bid.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span>
            <span className="font-mono font-semibold text-foreground">{open.length}</span> open
          </span>
          <span>·</span>
          <span>
            <span className="font-mono font-semibold text-foreground">{flags.length}</span> total
          </span>
          <button className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface px-2 py-1 text-[11px] font-medium hover:bg-surface-muted">
            <FilePlus2 className="h-3.5 w-3.5" /> New flag
          </button>
        </div>
      </header>

      {flags.length === 0 ? (
        <div className="flex items-center gap-3 px-5 py-6">
          <CheckCircle2 className="h-5 w-5 text-go" />
          <div>
            <div className="text-sm font-semibold">No outstanding flags</div>
            <p className="text-xs text-muted-foreground">
              Open a flag when an item requires follow-up before a final business decision.
            </p>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {flags.map((f) => {
            const sevIcon =
              f.severity === "high" ? (
                <ShieldAlert className="h-4 w-4 text-nogo" />
              ) : f.severity === "med" ? (
                <AlertTriangle className="h-4 w-4 text-caution-foreground" />
              ) : (
                <CircleDot className="h-4 w-4 text-muted-foreground" />
              );
            const dueDays = f.dueDate ? daysUntil(f.dueDate) : null;
            const dueTone =
              dueDays === null
                ? "text-muted-foreground"
                : f.status === "Resolved" || f.status === "Waived"
                ? "text-muted-foreground"
                : dueDays < 0
                ? "text-nogo"
                : dueDays <= 3
                ? "text-caution-foreground"
                : "text-muted-foreground";
            return (
              <li key={f.id} className="grid grid-cols-[24px_1fr_auto] gap-3 px-5 py-3.5">
                <div className="mt-0.5">{sevIcon}</div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">{f.title}</span>
                    <span
                      className={cn(
                        "rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                        FLAG_STATUS_META[f.status],
                      )}
                    >
                      {f.status}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Severity · {f.severity}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-foreground/90">{f.description}</p>
                  {f.resolution && (
                    <p className="mt-1 text-xs italic text-go">Resolution: {f.resolution}</p>
                  )}
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                    <span>Owner: <span className="font-medium text-foreground">{f.owner}</span></span>
                    {f.dueDate && (
                      <span className={dueTone}>
                        Due {fmtDate(f.dueDate)}
                        {dueDays !== null && f.status !== "Resolved" && f.status !== "Waived" &&
                          (dueDays < 0 ? ` · ${Math.abs(dueDays)}d overdue` : ` · ${dueDays}d`)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {(f.status === "Open" || f.status === "In Progress") && (
                    <button className="rounded-sm border border-border bg-surface px-2 py-1 text-[11px] font-medium hover:bg-surface-muted">
                      Resolve
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Activity timeline                                                   */
/* ------------------------------------------------------------------ */

const ACTIVITY_ICON: Record<ActivityEvent["kind"], React.ReactNode> = {
  system: <CircleDot className="h-3 w-3" />,
  created: <FilePlus2 className="h-3 w-3" />,
  uploaded: <FilePlus2 className="h-3 w-3" />,
  scored: <Sparkles className="h-3 w-3" />,
  report: <FileCheck2 className="h-3 w-3" />,
  sent: <Send className="h-3 w-3" />,
  assigned: <UserCircle2 className="h-3 w-3" />,
  note: <MessageSquareText className="h-3 w-3" />,
  flag: <Flag className="h-3 w-3" />,
  escalated: <ArrowUpCircle className="h-3 w-3" />,
  approved: <CheckCircle2 className="h-3 w-3" />,
  declined: <XCircle className="h-3 w-3" />,
  resolved: <CheckCircle2 className="h-3 w-3" />,
};

const ACTIVITY_TONE: Record<ActivityEvent["kind"], string> = {
  system: "bg-surface-muted text-muted-foreground",
  created: "bg-surface-muted text-muted-foreground",
  uploaded: "bg-surface-muted text-muted-foreground",
  scored: "bg-primary/15 text-primary",
  report: "bg-primary/15 text-primary",
  sent: "bg-primary/15 text-primary",
  assigned: "bg-primary/15 text-primary",
  note: "bg-surface-muted text-foreground",
  flag: "bg-caution-soft text-caution-foreground",
  escalated: "bg-nogo-soft text-nogo",
  approved: "bg-go-soft text-go",
  declined: "bg-nogo-soft text-nogo",
  resolved: "bg-go-soft text-go",
};

export function ActivityTimeline({ events }: { events: ActivityEvent[] }) {
  const sorted = [...events].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <section className="panel">
      <header className="border-b border-border px-5 py-3.5">
        <h3 className="text-sm font-semibold">Decision history</h3>
        <p className="text-[11px] text-muted-foreground">
          Chronological log of governance events on this assessment.
        </p>
      </header>
      <ol className="divide-y divide-border">
        {sorted.map((e) => (
          <li key={e.id} className="grid grid-cols-[28px_1fr_auto] items-start gap-3 px-5 py-3">
            <span className={cn("mt-0.5 grid h-6 w-6 place-items-center rounded-full", ACTIVITY_TONE[e.kind])}>
              {ACTIVITY_ICON[e.kind]}
            </span>
            <div className="min-w-0">
              <div className="text-sm">
                <span className="font-medium">{e.actor}</span>{" "}
                <span className="text-muted-foreground">·</span>{" "}
                <span>{e.action}</span>
              </div>
              {e.detail && <div className="text-xs text-muted-foreground">{e.detail}</div>}
            </div>
            <span className="whitespace-nowrap font-mono text-[11px] tabular-nums text-muted-foreground">
              {fmtDate(e.at.slice(0, 10))}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Queue widget (dashboard)                                            */
/* ------------------------------------------------------------------ */

export function ReviewQueueWidget({
  title,
  hint,
  items,
  emptyText,
  accent,
}: {
  title: string;
  hint?: string;
  items: Assessment[];
  emptyText: string;
  accent?: "primary" | "caution" | "nogo" | "go";
}) {
  const accentCls =
    accent === "caution"
      ? "text-caution-foreground"
      : accent === "nogo"
      ? "text-nogo"
      : accent === "go"
      ? "text-go"
      : "text-primary";
  return (
    <div className="panel">
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div>
          <h2 className={cn("text-sm font-semibold", accentCls)}>{title}</h2>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <div className="px-5 py-6 text-xs text-muted-foreground">{emptyText}</div>
      ) : (
        <ul className="divide-y divide-border">
          {items.slice(0, 4).map((a) => {
            const due = a.reviewDueDate ? daysUntil(a.reviewDueDate) : null;
            const dueTone =
              due === null
                ? "text-muted-foreground"
                : due < 0
                ? "text-nogo"
                : due <= 3
                ? "text-caution-foreground"
                : "text-muted-foreground";
            return (
              <li key={a.id}>
                <Link
                  to="/reviews/$id"
                  params={{ id: a.id }}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-surface-muted/60"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="font-mono">{a.solicitation}</span>
                      <span>·</span>
                      <span>{a.jurisdiction}</span>
                    </div>
                    <div className="mt-0.5 truncate text-sm font-medium">
                      {a.title.split("—")[0].trim()}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                      <ReviewStatusPill status={a.reviewStatus ?? "Draft"} short />
                      {a.reviewDueDate && (
                        <span className={dueTone}>
                          Due {fmtDate(a.reviewDueDate)}
                          {due !== null && (due < 0 ? ` · ${Math.abs(due)}d late` : ` · ${due}d`)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
