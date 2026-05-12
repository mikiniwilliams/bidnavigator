import { createFileRoute, Link } from "@tanstack/react-router";
import { getAssessment, getProfile, type Assessment } from "@/data/seed";
import { SectionHeader, RecPill, ScoreBar, RiskFlag, Tag } from "@/components/primitives";
import { ArrowLeft, Download, Send, Copy, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/reviews/$id")({
  head: () => ({ meta: [{ title: "Assessment — Contract Navigator" }] }),
  component: ReviewDetail,
});

function ReviewDetail() {
  const { id } = Route.useParams();
  const a: Assessment | undefined = getAssessment(id);
  if (!a) return <div className="p-10 text-center text-sm text-muted-foreground">Assessment not found.</div>;
  const profile = getProfile(a.profileId);

  const tone = a.recommendation === "GO" ? "border-go/40 bg-go-soft" : a.recommendation === "NO-GO" ? "border-nogo/40 bg-nogo-soft" : "border-caution/40 bg-caution-soft";

  return (
    <div className="space-y-6">
      <Link to="/reviews" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> All reviews
      </Link>

      <SectionHeader
        eyebrow={`${a.solicitation} · ${a.jurisdiction} · ${a.type}`}
        title={a.title}
        description={`${a.agency} · Due ${a.dueDate} · ${a.estValue} · ${a.pursuitRole}${a.incumbent ? ` · Incumbent: ${a.incumbent}` : ""}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted"><Copy className="h-3.5 w-3.5" /> Duplicate</button>
            <button className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted"><Send className="h-3.5 w-3.5" /> Send for review</button>
            <button className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"><Download className="h-3.5 w-3.5" /> Export report</button>
          </div>
        }
      />

      <div className={cn("panel border-2 p-6", tone)}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Recommendation</div>
            <div className="mt-1 flex items-center gap-3">
              {a.recommendation === "GO" && <CheckCircle2 className="h-7 w-7 text-go" />}
              {a.recommendation === "NO-GO" && <XCircle className="h-7 w-7 text-nogo" />}
              {a.recommendation === "PURSUE WITH CAUTION" && <AlertTriangle className="h-7 w-7 text-caution" />}
              <span className="font-display text-3xl font-bold tracking-tight">{a.recommendation}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed">{a.summary}</p>
            {profile && (
              <div className="mt-3 text-xs text-muted-foreground">
                Assessed for <Link to="/profiles/$id" params={{ id: profile.id }} className="font-medium text-foreground hover:underline">{profile.legalName}</Link>
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-2">
            <Metric label="Overall" v={a.overall} />
            <Metric label="Confidence" v={a.confidence} />
            <Metric label="Readiness" v={a.readiness} />
            <Metric label="Compliance" v={a.compliance} />
            <Metric label="Capability" v={a.capability} />
            <Metric label="Risk" v={a.risk} invert />
          </div>
        </div>
        {a.riskFlags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-1.5">
            {a.riskFlags.map((f) => <RiskFlag key={f.label} severity={f.severity} label={f.label} />)}
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ListCard title="Key strengths" items={a.strengths} tone="go" />
        <ListCard title="Key weaknesses" items={a.weaknesses} tone="caution" />
        <ListCard title="Disqualifiers" items={a.disqualifiers.length ? a.disqualifiers : ["None identified."]} tone="nogo" />
        <ListCard title="Missing information" items={a.missing} tone="default" />
      </div>

      <div className="panel">
        <div className="border-b border-border px-5 py-3.5">
          <h3 className="text-sm font-semibold">Scoring framework</h3>
        </div>
        <div className="divide-y divide-border">
          {a.categories.map((c) => (
            <div key={c.category} className="grid gap-3 px-5 py-4 sm:grid-cols-[1fr_180px_120px]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{c.category}</span>
                  {c.flag && <RiskFlag severity={c.flag} label={c.flag === "high" ? "Risk" : "Watch"} />}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{c.rationale}</p>
                {c.evidence.length > 0 && (
                  <ul className="mt-1.5 space-y-0.5">
                    {c.evidence.map((e) => (
                      <li key={e} className="text-[11px] text-muted-foreground"><span className="font-mono">↳</span> {e}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="self-center"><ScoreBar value={c.score} /></div>
              <div className="self-center text-right font-mono text-sm tabular-nums">
                <div className="font-semibold">{c.score}</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Wt {c.weight}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="border-b border-border px-5 py-3.5">
          <h3 className="text-sm font-semibold">Recommended next actions</h3>
        </div>
        <ol className="divide-y divide-border">
          {a.nextActions.map((n, i) => (
            <li key={i} className="flex items-start gap-3 px-5 py-3">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{i + 1}</span>
              <span className="text-sm">{n}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="panel p-5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Audit metadata</div>
        <dl className="mt-2 grid gap-2 text-xs sm:grid-cols-4">
          <div><dt className="text-muted-foreground">Created</dt><dd className="font-mono">{a.createdAt}</dd></div>
          <div><dt className="text-muted-foreground">Updated</dt><dd className="font-mono">{a.updatedAt}</dd></div>
          <div><dt className="text-muted-foreground">Reviewer</dt><dd>{a.reviewer ?? "—"}</dd></div>
          <div><dt className="text-muted-foreground">Status</dt><dd><Tag>{a.status}</Tag></dd></div>
        </dl>
      </div>
    </div>
  );
}

function Metric({ label, v, invert }: { label: string; v: number; invert?: boolean }) {
  const good = invert ? v < 35 : v >= 75;
  const mid = invert ? v < 55 : v >= 55;
  const tone = good ? "text-go" : mid ? "text-caution-foreground" : "text-nogo";
  return (
    <div className="rounded-sm bg-surface/70 px-3 py-2 text-right">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn("font-display text-xl font-semibold tabular-nums", tone)}>{v}</div>
    </div>
  );
}

function ListCard({ title, items, tone }: { title: string; items: string[]; tone: "go" | "caution" | "nogo" | "default" }) {
  const dot = tone === "go" ? "bg-go" : tone === "nogo" ? "bg-nogo" : tone === "caution" ? "bg-caution" : "bg-muted-foreground";
  return (
    <div className="panel">
      <div className="border-b border-border px-5 py-3"><h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3></div>
      <ul className="space-y-2 px-5 py-4">
        {items.map((i) => <li key={i} className="flex items-start gap-2 text-sm"><span className={cn("mt-1.5 h-1 w-1 shrink-0 rounded-full", dot)} /><span>{i}</span></li>)}
      </ul>
    </div>
  );
}
