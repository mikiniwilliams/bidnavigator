import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { ASSESSMENTS, JURISDICTIONS } from "@/data/seed";

export default defineTool({
  name: "list_assessments",
  title: "List bid assessments",
  description:
    "List opportunity assessments with their GO / NO-GO recommendation, overall score, review status and key solicitation metadata. Optionally filter by jurisdiction or recommendation.",
  inputSchema: {
    jurisdiction: z
      .enum(JURISDICTIONS as [string, ...string[]])
      .optional()
      .describe("Restrict results to one jurisdiction."),
    recommendation: z
      .enum(["GO", "NO-GO", "PURSUE WITH CAUTION"])
      .optional()
      .describe("Restrict results to one recommendation outcome."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ jurisdiction, recommendation }) => {
    const rows = ASSESSMENTS.filter(
      (a) =>
        (!jurisdiction || a.jurisdiction === jurisdiction) &&
        (!recommendation || a.recommendation === recommendation),
    ).map((a) => ({
      id: a.id,
      title: a.title,
      solicitation: a.solicitation,
      agency: a.agency,
      jurisdiction: a.jurisdiction,
      setAside: a.setAside,
      estValue: a.estValue,
      dueDate: a.dueDate,
      profileId: a.profileId,
      recommendation: a.recommendation,
      overall: a.overall,
      confidence: a.confidence,
      status: a.status,
      reviewStatus: a.reviewStatus,
      updatedAt: a.updatedAt,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(rows, null, 2) }],
      structuredContent: { assessments: rows },
    };
  },
});
