import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { JURISDICTIONS } from "@/data/seed";
import { profileFor, rulesFor } from "@/data/jurisdiction-rules";
import type { Jurisdiction } from "@/data/seed";

export default defineTool({
  name: "get_jurisdiction_rules",
  title: "Get jurisdiction rules",
  description:
    "Return the jurisdiction posture, evaluation factors, risk watchlist, scoring cues and curated rule notes that shape bid / no-bid reasoning for a jurisdiction.",
  inputSchema: {
    jurisdiction: z
      .enum(JURISDICTIONS as [string, ...string[]])
      .describe("One of the supported jurisdictions."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ jurisdiction }) => {
    const j = jurisdiction as Jurisdiction;
    const profile = profileFor(j);
    if (!profile) throw new ToolError(`No rule pack for jurisdiction "${jurisdiction}".`);
    const payload = { jurisdiction: j, profile, notes: rulesFor(j) };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    };
  },
});
