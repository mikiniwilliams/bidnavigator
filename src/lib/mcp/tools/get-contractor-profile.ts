import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { PROFILES, PROFILE_EXTENDED } from "@/data/seed";

export default defineTool({
  name: "get_contractor_profile",
  title: "Get contractor profile",
  description:
    "Return the full contractor profile for a given profile id, including capabilities, vehicles, clearances, key personnel and past projects.",
  inputSchema: {
    profile_id: z.string().describe("Contractor profile id, e.g. from list_contractor_profiles."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ profile_id }) => {
    const profile = PROFILES.find((p) => p.id === profile_id);
    if (!profile) throw new ToolError(`No contractor profile with id "${profile_id}".`);
    const extended = PROFILE_EXTENDED[profile_id];
    const payload = { profile, extended };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    };
  },
});
