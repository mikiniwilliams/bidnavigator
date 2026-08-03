import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { ASSESSMENTS } from "@/data/seed";

export default defineTool({
  name: "get_assessment",
  title: "Get bid assessment",
  description:
    "Return the complete decision record for one assessment: category scores with rationale and evidence, strengths, weaknesses, disqualifiers, missing information, risk flags, next actions and internal review state.",
  inputSchema: {
    assessment_id: z.string().describe("Assessment id, e.g. from list_assessments."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ assessment_id }) => {
    const assessment = ASSESSMENTS.find((a) => a.id === assessment_id);
    if (!assessment) throw new ToolError(`No assessment with id "${assessment_id}".`);
    return {
      content: [{ type: "text", text: JSON.stringify(assessment, null, 2) }],
      structuredContent: { assessment },
    };
  },
});
