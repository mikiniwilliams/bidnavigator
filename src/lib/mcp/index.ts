import { defineMcp } from "@lovable.dev/mcp-js";
import listContractorProfiles from "./tools/list-contractor-profiles";
import getContractorProfile from "./tools/get-contractor-profile";
import listAssessments from "./tools/list-assessments";
import getAssessment from "./tools/get-assessment";
import getJurisdictionRules from "./tools/get-jurisdiction-rules";

export default defineMcp({
  name: "bid-navigator-ai",
  title: "Bid Navigator AI",
  version: "0.1.0",
  instructions:
    "Tools for Contract Navigator, a government contract bid / no-bid decision platform. Use `list_contractor_profiles` and `get_contractor_profile` for contractor capability data, `list_assessments` and `get_assessment` for opportunity scoring and decision records, and `get_jurisdiction_rules` for jurisdiction-specific evaluation factors, risks and scoring cues.",
  tools: [
    listContractorProfiles,
    getContractorProfile,
    listAssessments,
    getAssessment,
    getJurisdictionRules,
  ],
});
