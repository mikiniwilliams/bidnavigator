import { defineTool } from "@lovable.dev/mcp-js";
import { PROFILES } from "@/data/seed";

export default defineTool({
  name: "list_contractor_profiles",
  title: "List contractor profiles",
  description:
    "List the contractor profiles in Contract Navigator with identifiers, business type, certifications, NAICS codes, and profile completeness.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const rows = PROFILES.map((p) => ({
      id: p.id,
      legalName: p.legalName,
      dba: p.dba,
      uei: p.uei,
      cage: p.cage,
      businessType: p.businessType,
      certifications: p.certifications,
      naics: p.naics,
      employees: p.employees,
      revenueRange: p.revenueRange,
      completeness: p.completeness,
      updatedAt: p.updatedAt,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(rows, null, 2) }],
      structuredContent: { profiles: rows },
    };
  },
});
