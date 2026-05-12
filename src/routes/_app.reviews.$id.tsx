import { createFileRoute, Link } from "@tanstack/react-router";
import { getAssessment, getProfile, type Assessment } from "@/data/seed";
import { SectionHeader, Tag } from "@/components/primitives";
import {
  DecisionHero,
  ScoringFramework,
  ExecutiveNarrative,
  MemoListPanel,
  RedFlagsPanel,
  NextActionsPanel,
  MemoActions,
  RequirementsWorkbench,
  buildRequirements,
} from "@/components/assessment";
import { JurisdictionScoringCues, JurisdictionReportSection } from "@/components/jurisdiction";
import {
  ReviewWorkspace,
  CommentsPanel,
  FlagsPanel,
  ActivityTimeline,
} from "@/components/review";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/_app/reviews/$id")({
  head: () => ({ meta: [{ title: "Decision report — Contract Navigator" }] }),
  component: ReviewDetail,
});

function ReviewDetail() {
  const { id } = Route.useParams();
  const a: Assessment | undefined = getAssessment(id);
  if (!a) return <div className="p-10 text-center text-sm text-muted-foreground">Assessment not found.</div>;
  const profile = getProfile(a.profileId);
  const requirements = buildRequirements(a.jurisdiction, {
    contractType: a.contractType,
    setAside: a.setAside,
    pursuitRole: a.pursuitRole,
    agency: a.agency,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/reviews" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> All reviews
        </Link>
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span>Created {a.createdAt}</span><span>·</span>
          <span>Updated {a.updatedAt}</span><span>·</span>
          <Tag>{a.status}</Tag>
        </div>
      </div>

      <ReviewWorkspace a={a} />

      <DecisionHero
        recommendation={a.recommendation}
        overall={a.overall}
        confidence={a.confidence}
        risk={a.risk}
        readiness={a.readiness}
        title={a.title}
        solicitation={a.solicitation}
        agency={a.agency}
        jurisdiction={a.jurisdiction}
        pursuitRole={a.pursuitRole}
        dueDate={a.dueDate}
        estValue={a.estValue}
        contractor={profile}
        summary={a.summary}
        riskFlags={a.riskFlags}
        actions={<MemoActions />}
      />

      <SectionHeader
        eyebrow="Decision memo"
        title="Decision architecture"
        description="A structured, evidence-backed view designed for internal commit-to-bid review."
      />

      <ExecutiveNarrative assessment={a} contractor={profile} />

      <ScoringFramework categories={a.categories} />

      <JurisdictionScoringCues jurisdiction={a.jurisdiction} />

      <div className="grid gap-4 lg:grid-cols-2">
        <MemoListPanel title="Strengths" description="Why this opportunity may be worth pursuing." items={a.strengths} tone="go" icon="check" />
        <MemoListPanel title="Weaknesses / gaps" description="What reduces competitiveness or readiness." items={a.weaknesses} tone="caution" icon="alert" />
      </div>

      <RedFlagsPanel items={a.disqualifiers} />

      <MemoListPanel
        title="Missing information"
        description="Outstanding items to confirm before a final business decision."
        items={a.missing}
        tone="default"
        icon="info"
        emptyText="No outstanding information items at current evidence level."
      />

      <details className="panel group">
        <summary className="flex cursor-pointer items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold">Extracted requirements review</h3>
            <p className="text-[11px] text-muted-foreground">
              Underlying evidence map — open to inspect what each score is anchored to.
            </p>
          </div>
          <span className="text-[11px] font-medium text-primary group-open:hidden">Open workbench</span>
          <span className="text-[11px] font-medium text-primary hidden group-open:inline">Collapse</span>
        </summary>
        <div className="px-5 py-4">
          <RequirementsWorkbench groups={requirements} />
        </div>
      </details>

      <JurisdictionReportSection jurisdiction={a.jurisdiction} agency={a.agency} />

      <NextActionsPanel actions={a.nextActions} />

      {a.flags && <FlagsPanel flags={a.flags} />}
      {a.comments && <CommentsPanel comments={a.comments} />}
      {a.activity && <ActivityTimeline events={a.activity} />}
    </div>
  );
}
