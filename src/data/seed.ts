// Seed data for Contract Navigator MVP

export type Jurisdiction = "Federal" | "Ohio" | "New York" | "Maryland" | "District of Columbia" | "Virginia";
export type Recommendation = "GO" | "NO-GO" | "PURSUE WITH CAUTION";
export type Status = "Draft" | "In Review" | "Final" | "Archived";

/** Operational review lifecycle, separate from the AI recommendation. */
export type ReviewStatus =
  | "Draft"
  | "Assessment Complete"
  | "Pending Review"
  | "In Review"
  | "Needs Clarification"
  | "Escalated"
  | "Approved to Pursue"
  | "Declined"
  | "Archived";

export type DecisionOutcome = "Approved to Pursue" | "Declined" | "Pending";

export type FlagSeverity = "low" | "med" | "high";
export type FlagStatus = "Open" | "In Progress" | "Resolved" | "Waived";

export interface ReviewComment {
  id: string;
  author: string;
  role: "Analyst" | "Reviewer" | "Approver" | "Capture Lead" | "Compliance";
  kind: "note" | "comment" | "clarification" | "rationale";
  body: string;
  at: string; // ISO datetime
  linkedStatus?: ReviewStatus;
}

export interface ReviewFlag {
  id: string;
  title: string;
  description: string;
  severity: FlagSeverity;
  status: FlagStatus;
  owner: string;
  dueDate?: string;
  resolution?: string;
  openedAt: string;
}

export interface ActivityEvent {
  id: string;
  at: string;
  actor: string;
  action: string;
  detail?: string;
  kind:
    | "system"
    | "created"
    | "uploaded"
    | "scored"
    | "report"
    | "sent"
    | "assigned"
    | "note"
    | "flag"
    | "escalated"
    | "approved"
    | "declined"
    | "resolved";
}

export interface DecisionRecord {
  outcome: DecisionOutcome;
  by?: string;
  at?: string;
  rationale?: string;
  conditions?: string[];
}

/** Logged-in user used to drive "Pending my review" widgets. */
export const CURRENT_USER = "D. Okafor";

export const REVIEW_STATUS_ORDER: ReviewStatus[] = [
  "Draft",
  "Assessment Complete",
  "Pending Review",
  "In Review",
  "Needs Clarification",
  "Escalated",
  "Approved to Pursue",
  "Declined",
  "Archived",
];

export const JURISDICTIONS: Jurisdiction[] = [
  "Federal",
  "Ohio",
  "New York",
  "Maryland",
  "District of Columbia",
  "Virginia",
];

export interface ContractorProfile {
  id: string;
  legalName: string;
  dba?: string;
  uei: string;
  cage: string;
  businessType: string;
  certifications: string[];
  naics: string[];
  psc: string[];
  capabilities: string[];
  pastPerformance: string;
  differentiators: string[];
  teamingPreferences: string;
  geography: string[];
  employees: number;
  revenueRange: string;
  vehicles: string[];
  licenses: string[];
  clearances: string[];
  complianceNotes: string;
  internalNotes: string;
  completeness: number;
  isDefault?: boolean;
  updatedAt: string;
}

export const PROFILES: ContractorProfile[] = [
  {
    id: "p-altura",
    legalName: "Altura Federal Solutions, LLC",
    dba: "Altura FS",
    uei: "JK8FQ2P3MNL7",
    cage: "9HX42",
    businessType: "Small Business",
    certifications: ["SBA 8(a)", "SDVOSB", "ISO 9001:2015"],
    naics: ["541512", "541519", "541611"],
    psc: ["D307", "D399", "R425"],
    capabilities: [
      "Cloud migration (AWS GovCloud, Azure Gov)",
      "Zero-trust architecture",
      "DevSecOps & CI/CD modernization",
      "FedRAMP advisory",
    ],
    pastPerformance: "12 prime contracts across DoD, VA, and DHS over the last 5 years totaling $48M. CPARS averages 4.6/5.",
    differentiators: ["FedRAMP Moderate authorized SaaS partner", "In-house ATO engineering team"],
    teamingPreferences: "Open to primes on civilian; selective on DoD subcontracts >$2M.",
    geography: ["CONUS", "National Capital Region"],
    employees: 84,
    revenueRange: "$15M – $30M",
    vehicles: ["GSA MAS 54151S", "CIO-SP3 SB", "SeaPort-NxG"],
    licenses: ["DCSA Facility Clearance — Secret"],
    clearances: ["Secret (12)", "Top Secret (3)"],
    complianceNotes: "CMMC Level 2 self-assessment complete; awaiting C3PAO audit Q3.",
    internalNotes: "Strong fit for civilian cloud modernization. Avoid hardware integration scopes.",
    completeness: 94,
    isDefault: true,
    updatedAt: "2026-05-04",
  },
  {
    id: "p-keystone",
    legalName: "Keystone Civic Engineering, Inc.",
    uei: "M2P9HRT4XB81",
    cage: "7L0Q9",
    businessType: "Woman-Owned Small Business",
    certifications: ["WOSB", "EDWOSB", "Ohio EDGE", "Maryland MBE"],
    naics: ["541330", "237310", "541370"],
    psc: ["C219", "Y1LB"],
    capabilities: [
      "Transportation engineering",
      "Bridge inspection & rehabilitation",
      "Stormwater & MS4 compliance",
      "GIS asset management",
    ],
    pastPerformance: "ODOT District 6 on-call (3 task orders, $4.2M). MDOT SHA culvert program ($1.8M). DC DDOT design support.",
    differentiators: ["Licensed PEs in OH, MD, VA, DC", "UAS Part 107 bridge inspection team"],
    teamingPreferences: "Frequently teams as sub to nationals on NYSDOT and VDOT pursuits.",
    geography: ["Ohio", "Maryland", "DC", "Virginia", "Western Pennsylvania"],
    employees: 41,
    revenueRange: "$5M – $10M",
    vehicles: ["ODOT Pre-qualified", "MDOT SHA on-call", "VDOT LDP"],
    licenses: ["PE — OH, MD, VA, DC, PA", "PS — OH, MD"],
    clearances: [],
    complianceNotes: "Active prequalification in OH, MD, VA, DC. NY DBE renewal pending.",
    internalNotes: "Best fit for state DOT pursuits. Limited federal past performance.",
    completeness: 78,
    updatedAt: "2026-04-22",
  },
  {
    id: "p-meridian",
    legalName: "Meridian Health Staffing Group",
    uei: "T7R3KW9PLQ22",
    cage: "5BM18",
    businessType: "Service-Disabled Veteran-Owned Small Business",
    certifications: ["SDVOSB", "Joint Commission Accredited"],
    naics: ["561320", "621399", "541612"],
    psc: ["Q201", "R408"],
    capabilities: [
      "Locum tenens placement",
      "Allied health staffing (RN, LPN, RT)",
      "Telehealth clinician sourcing",
      "Credentialing & privileging support",
    ],
    pastPerformance: "VA VISN 5 nurse staffing IDIQ ($6.1M). Maryland DHS behavioral health contract ($2.4M).",
    differentiators: ["24/7 credentialing operations", "VA-specific onboarding playbook"],
    teamingPreferences: "Prefers prime on health staffing; subs on IT/health hybrids.",
    geography: ["DC", "Maryland", "Virginia", "New York"],
    employees: 28,
    revenueRange: "$3M – $5M",
    vehicles: ["VA SAC", "GSA MAS 621I"],
    licenses: ["State staffing agency licenses — MD, VA, NY, DC"],
    clearances: ["Public Trust (background-screened roster)"],
    complianceNotes: "HIPAA program audited 2025. NY DOH staffing license renewal in 60 days.",
    internalNotes: "Margins thin on large IDIQs; selective bidding recommended.",
    completeness: 71,
    updatedAt: "2026-05-01",
  },
];

export interface CategoryScore {
  category: string;
  score: number; // 0-100
  weight: number;
  rationale: string;
  evidence: string[];
  flag?: "low" | "med" | "high";
}

export interface Assessment {
  id: string;
  title: string;
  solicitation: string;
  agency: string;
  jurisdiction: Jurisdiction;
  type: string;
  contractType: string;
  setAside: string;
  estValue: string;
  dueDate: string;
  pop: string; // place of performance
  pursuitRole: "Prime" | "Subcontractor";
  incumbent?: string;
  profileId: string;
  recommendation: Recommendation;
  overall: number;
  confidence: number;
  readiness: number;
  compliance: number;
  capability: number;
  competitiveness: number;
  risk: number; // higher = more risk
  summary: string;
  strengths: string[];
  weaknesses: string[];
  disqualifiers: string[];
  missing: string[];
  nextActions: string[];
  categories: CategoryScore[];
  riskFlags: { label: string; severity: "low" | "med" | "high" }[];
  status: Status;
  createdAt: string;
  updatedAt: string;
  reviewer?: string;
  /** Operational review lifecycle. Distinct from `recommendation`. */
  reviewStatus?: ReviewStatus;
  owner?: string;
  assignedTo?: string;
  reviewDueDate?: string;
  comments?: ReviewComment[];
  flags?: ReviewFlag[];
  activity?: ActivityEvent[];
  decision?: DecisionRecord;
}

export const ASSESSMENTS: Assessment[] = [
  {
    id: "a-2026-0418",
    title: "Cloud Modernization Support Services — VA Office of Information Technology",
    solicitation: "36C10X26R0042",
    agency: "Department of Veterans Affairs",
    jurisdiction: "Federal",
    type: "RFP",
    contractType: "IDIQ / T&M",
    setAside: "SDVOSB Set-Aside",
    estValue: "$28M ceiling / 5 yrs",
    dueDate: "2026-06-12",
    pop: "Washington, DC; Austin, TX; Remote",
    pursuitRole: "Prime",
    incumbent: "Booz Allen Hamilton (partial)",
    profileId: "p-altura",
    recommendation: "GO",
    overall: 82,
    confidence: 78,
    readiness: 84,
    compliance: 88,
    capability: 86,
    competitiveness: 74,
    risk: 32,
    summary:
      "Strong capability and compliance fit. SDVOSB set-aside narrows the competitive field meaningfully. Past VA performance and FedRAMP posture are direct discriminators. Recommend pursue as prime with a credentialing-heavy proposal team.",
    strengths: [
      "Direct VA past performance (VISN 5, OIT pilot work)",
      "FedRAMP Moderate authorization in place",
      "SDVOSB status aligns with set-aside",
      "Cleared personnel pool exceeds minimums",
    ],
    weaknesses: [
      "Bench depth for surge to 40+ FTE within 90 days is uncertain",
      "Limited Austin-area presence may require partner",
    ],
    disqualifiers: [],
    missing: [
      "Confirmation of Section L page limit interpretation",
      "Cost realism floor from Q&A round 2",
    ],
    nextActions: [
      "Identify Austin-based teaming partner (cleared)",
      "Lock cleared resume pipeline for 6 key labor categories",
      "Draft past performance citations targeting VA OIT",
    ],
    categories: [
      { category: "Eligibility Fit", score: 95, weight: 15, rationale: "SDVOSB set-aside matches profile certification.", evidence: ["SBA VetCert active", "FAR 19.14 set-aside type confirmed"] },
      { category: "Capability Fit", score: 88, weight: 15, rationale: "Scope aligns with FedRAMP/cloud modernization core practice.", evidence: ["NAICS 541512 primary", "PWS sections 3.2–3.5 map to existing service lines"] },
      { category: "Past Performance Alignment", score: 84, weight: 15, rationale: "Three VA references within recency window.", evidence: ["VA VISN 5 IDIQ", "OIT pilot 2024"] },
      { category: "Compliance Readiness", score: 86, weight: 10, rationale: "FedRAMP and CMMC posture sufficient; ATO experience demonstrated.", evidence: ["FedRAMP Moderate ATO", "CMMC L2 self-assessment"] },
      { category: "Jurisdiction-Specific Fit", score: 80, weight: 5, rationale: "Federal civilian agency; no special state overlay.", evidence: [] },
      { category: "Resource / Staffing Readiness", score: 70, weight: 15, rationale: "Surge above 30 cleared FTE within 90 days is plausible but unproven.", evidence: ["Current cleared bench: 18"], flag: "med" },
      { category: "Pricing / Execution Complexity", score: 76, weight: 10, rationale: "T&M with ceiling; rate competitiveness depends on indirect rates.", evidence: [] },
      { category: "Competitive Positioning", score: 74, weight: 10, rationale: "Estimated 6–9 credible SDVOSB competitors.", evidence: ["GovWin pipeline analysis"] },
      { category: "Bid Burden vs Opportunity Value", score: 78, weight: 5, rationale: "Ceiling justifies B&P investment; LOE estimate ~$140K.", evidence: [] },
    ],
    riskFlags: [
      { label: "Cleared staffing surge", severity: "med" },
      { label: "Austin POP gap", severity: "low" },
    ],
    status: "In Review",
    createdAt: "2026-04-18",
    updatedAt: "2026-05-08",
    reviewer: "D. Okafor",
  },
  {
    id: "a-2026-0402",
    title: "ODOT District 6 — Bridge Inspection On-Call (Phase IV)",
    solicitation: "ODOT-D6-2026-BIOC4",
    agency: "Ohio Department of Transportation",
    jurisdiction: "Ohio",
    type: "RFQ",
    contractType: "On-Call / Task Order",
    setAside: "EDGE Encouraged",
    estValue: "$3.5M / 3 yrs",
    dueDate: "2026-05-29",
    pop: "ODOT District 6 (Central Ohio)",
    pursuitRole: "Prime",
    incumbent: "Keystone Civic Engineering (incumbent on Phase III)",
    profileId: "p-keystone",
    recommendation: "GO",
    overall: 88,
    confidence: 85,
    readiness: 92,
    compliance: 90,
    capability: 90,
    competitiveness: 82,
    risk: 22,
    summary:
      "Incumbent advantage, current ODOT prequalification, and direct past performance support a strong GO. EDGE certification provides scoring uplift under ODOT consultant selection.",
    strengths: [
      "Incumbent on Phase III with strong evaluations",
      "Ohio EDGE certification valid through 2027",
      "Five licensed PEs in Ohio with bridge inspection NHI 130055/130078",
    ],
    weaknesses: ["UAS crew at capacity through July"],
    disqualifiers: [],
    missing: ["Updated SF330 Part II for two new hires"],
    nextActions: ["Refresh SF330 Part II", "Confirm UAS subconsultant on standby"],
    categories: [
      { category: "Eligibility Fit", score: 95, weight: 15, rationale: "ODOT prequalified in relevant work categories.", evidence: ["ODOT PQ categories B11, B14"] },
      { category: "Capability Fit", score: 92, weight: 15, rationale: "Bridge inspection is a core service line.", evidence: ["NHI-certified inspectors on staff"] },
      { category: "Past Performance Alignment", score: 90, weight: 15, rationale: "Direct incumbent performance.", evidence: ["Phase III final eval 4.7/5"] },
      { category: "Compliance Readiness", score: 90, weight: 10, rationale: "Ohio PE licensure and NBIS compliance maintained.", evidence: [] },
      { category: "Jurisdiction-Specific Fit", score: 95, weight: 10, rationale: "Ohio EDGE scoring uplift; local presence in Columbus.", evidence: ["EDGE cert #OH-2024-1182"] },
      { category: "Resource / Staffing Readiness", score: 78, weight: 10, rationale: "UAS team capacity constrained mid-summer.", evidence: [], flag: "low" },
      { category: "Pricing / Execution Complexity", score: 85, weight: 10, rationale: "Established cost structure from Phase III.", evidence: [] },
      { category: "Competitive Positioning", score: 82, weight: 10, rationale: "3–5 likely qualified competitors.", evidence: [] },
      { category: "Bid Burden vs Opportunity Value", score: 90, weight: 5, rationale: "Low B&P given incumbency.", evidence: [] },
    ],
    riskFlags: [{ label: "UAS capacity", severity: "low" }],
    status: "Final",
    createdAt: "2026-04-02",
    updatedAt: "2026-04-30",
    reviewer: "M. Reyes",
  },
  {
    id: "a-2026-0325",
    title: "NYC HRA — Workforce Development Case Management Platform",
    solicitation: "NYC-HRA-2026-WDCMP",
    agency: "NYC Human Resources Administration",
    jurisdiction: "New York",
    type: "RFP",
    contractType: "Firm-Fixed Price",
    setAside: "M/WBE Goals (30%)",
    estValue: "$6.2M / 4 yrs",
    dueDate: "2026-06-03",
    pop: "New York, NY",
    pursuitRole: "Prime",
    profileId: "p-altura",
    recommendation: "PURSUE WITH CAUTION",
    overall: 64,
    confidence: 62,
    readiness: 60,
    compliance: 70,
    capability: 72,
    competitiveness: 55,
    risk: 58,
    summary:
      "Capability fit is moderate but jurisdiction-specific compliance is heavy: NYC MOCS PASSPort registration, VENDEX, and M/WBE subcontracting plan are required. Recommend pursue only if a qualified NY M/WBE partner can be secured within 10 business days.",
    strengths: ["Relevant case-management platform experience (VA, DoL)", "Cloud delivery posture"],
    weaknesses: [
      "No NYC HRA past performance",
      "No active NY M/WBE partner identified",
      "PASSPort vendor profile incomplete",
    ],
    disqualifiers: [],
    missing: ["NY M/WBE teaming partner", "Completed PASSPort principal questionnaire", "NYC living wage compliance affidavit"],
    nextActions: [
      "Confirm PASSPort registration status this week",
      "Identify and LOI a NY-certified M/WBE partner",
      "Validate NYC living wage and prevailing wage applicability",
    ],
    categories: [
      { category: "Eligibility Fit", score: 70, weight: 15, rationale: "Eligible subject to PASSPort and VENDEX completion.", evidence: [], flag: "med" },
      { category: "Capability Fit", score: 72, weight: 15, rationale: "Platform experience present; HRA-specific workflows new.", evidence: [] },
      { category: "Past Performance Alignment", score: 55, weight: 15, rationale: "No NYC agency PP; adjacent federal references.", evidence: [], flag: "med" },
      { category: "Compliance Readiness", score: 60, weight: 10, rationale: "NYC compliance overlay is substantial.", evidence: ["PASSPort", "VENDEX", "Living Wage Law"], flag: "high" },
      { category: "Jurisdiction-Specific Fit", score: 55, weight: 10, rationale: "NYC procurement rules differ materially from federal.", evidence: [], flag: "high" },
      { category: "Resource / Staffing Readiness", score: 70, weight: 10, rationale: "Implementation team available; local presence limited.", evidence: [] },
      { category: "Pricing / Execution Complexity", score: 65, weight: 10, rationale: "FFP with milestone payments increases cash-flow risk.", evidence: [] },
      { category: "Competitive Positioning", score: 55, weight: 10, rationale: "Incumbent and 2–3 NY-rooted primes well positioned.", evidence: [], flag: "med" },
      { category: "Bid Burden vs Opportunity Value", score: 60, weight: 5, rationale: "B&P significant relative to win probability.", evidence: [] },
    ],
    riskFlags: [
      { label: "M/WBE partner gap", severity: "high" },
      { label: "PASSPort incomplete", severity: "med" },
      { label: "No NYC past performance", severity: "med" },
    ],
    status: "In Review",
    createdAt: "2026-03-25",
    updatedAt: "2026-05-06",
    reviewer: "A. Park",
  },
  {
    id: "a-2026-0311",
    title: "MDOT SHA — Statewide Culvert Inspection Program",
    solicitation: "MDOT-SHA-2026-CIP",
    agency: "Maryland Department of Transportation — State Highway Administration",
    jurisdiction: "Maryland",
    type: "RFQ",
    contractType: "On-Call",
    setAside: "MBE Goal (25%) / DBE encouraged",
    estValue: "$4.0M / 3 yrs",
    dueDate: "2026-05-22",
    pop: "Statewide — Maryland",
    pursuitRole: "Prime",
    profileId: "p-keystone",
    recommendation: "GO",
    overall: 81,
    confidence: 80,
    readiness: 86,
    compliance: 84,
    capability: 88,
    competitiveness: 76,
    risk: 28,
    summary:
      "Direct fit with prior MDOT SHA culvert program performance. Maryland MBE certification supports goal alignment. Strong recommendation to bid.",
    strengths: ["Active MDOT SHA on-call", "Maryland MBE certification", "PEs licensed in MD"],
    weaknesses: ["DBE participation plan needs strengthening"],
    disqualifiers: [],
    missing: ["Updated MDOT eMaryland Marketplace Advantage profile"],
    nextActions: ["Refresh eMMA profile", "Identify additional DBE subconsultants"],
    categories: [
      { category: "Eligibility Fit", score: 90, weight: 15, rationale: "On-call prequalified.", evidence: [] },
      { category: "Capability Fit", score: 90, weight: 15, rationale: "Culvert inspection core service.", evidence: [] },
      { category: "Past Performance Alignment", score: 88, weight: 15, rationale: "Prior MDOT SHA culvert program.", evidence: [] },
      { category: "Compliance Readiness", score: 84, weight: 10, rationale: "MBE plan in place.", evidence: [] },
      { category: "Jurisdiction-Specific Fit", score: 88, weight: 10, rationale: "MD MBE alignment.", evidence: [] },
      { category: "Resource / Staffing Readiness", score: 82, weight: 10, rationale: "Adequate inspection crews.", evidence: [] },
      { category: "Pricing / Execution Complexity", score: 80, weight: 10, rationale: "Established unit-cost structure.", evidence: [] },
      { category: "Competitive Positioning", score: 74, weight: 10, rationale: "4–6 likely competitors.", evidence: [] },
      { category: "Bid Burden vs Opportunity Value", score: 82, weight: 5, rationale: "Reasonable B&P given fit.", evidence: [] },
    ],
    riskFlags: [{ label: "DBE plan thin", severity: "low" }],
    status: "Final",
    createdAt: "2026-03-11",
    updatedAt: "2026-04-18",
    reviewer: "M. Reyes",
  },
  {
    id: "a-2026-0228",
    title: "DC DGS — Behavioral Health Clinician Staffing IDIQ",
    solicitation: "DCAM-2026-R-0019",
    agency: "DC Department of General Services / DBH",
    jurisdiction: "District of Columbia",
    type: "RFP",
    contractType: "IDIQ",
    setAside: "CBE Preference",
    estValue: "$9.5M ceiling / 5 yrs",
    dueDate: "2026-05-26",
    pop: "Washington, DC",
    pursuitRole: "Prime",
    profileId: "p-meridian",
    recommendation: "NO-GO",
    overall: 38,
    confidence: 82,
    readiness: 42,
    compliance: 35,
    capability: 70,
    competitiveness: 30,
    risk: 78,
    summary:
      "Capability is present, but the CBE preference structure heavily favors DC-resident Certified Business Enterprises. Without active DC CBE certification, scoring uplift is unavailable and competitive position is materially weakened. Recommend NO-GO this cycle; pursue CBE certification for the next vehicle.",
    strengths: ["Existing DC clinician roster", "Joint Commission accreditation"],
    weaknesses: [
      "No DC CBE certification",
      "DSLBD preference scoring not accessible",
      "Living wage and First Source obligations add overhead",
    ],
    disqualifiers: ["Effective competitive disqualifier: no CBE certification"],
    missing: ["DC CBE certification", "First Source hiring agreement"],
    nextActions: [
      "Initiate DC CBE certification application",
      "Track next BH staffing vehicle on DSLBD calendar",
    ],
    categories: [
      { category: "Eligibility Fit", score: 55, weight: 15, rationale: "Technically eligible but loses CBE preference points.", evidence: [], flag: "high" },
      { category: "Capability Fit", score: 78, weight: 15, rationale: "Clinician sourcing capability strong.", evidence: [] },
      { category: "Past Performance Alignment", score: 60, weight: 15, rationale: "Adjacent VA and MD references only.", evidence: [], flag: "med" },
      { category: "Compliance Readiness", score: 40, weight: 10, rationale: "First Source, Living Wage, CBE program overhead.", evidence: [], flag: "high" },
      { category: "Jurisdiction-Specific Fit", score: 30, weight: 10, rationale: "DC preference structure is decisive.", evidence: [], flag: "high" },
      { category: "Resource / Staffing Readiness", score: 60, weight: 10, rationale: "Roster exists; surge unproven.", evidence: [] },
      { category: "Pricing / Execution Complexity", score: 55, weight: 10, rationale: "Living wage compresses margins.", evidence: [] },
      { category: "Competitive Positioning", score: 25, weight: 10, rationale: "CBE-certified incumbents have material scoring advantage.", evidence: [], flag: "high" },
      { category: "Bid Burden vs Opportunity Value", score: 40, weight: 5, rationale: "B&P does not justify low p(win).", evidence: [], flag: "med" },
    ],
    riskFlags: [
      { label: "No DC CBE certification", severity: "high" },
      { label: "Compressed margin under Living Wage", severity: "med" },
    ],
    status: "Final",
    createdAt: "2026-02-28",
    updatedAt: "2026-03-12",
    reviewer: "A. Park",
  },
  {
    id: "a-2026-0215",
    title: "VITA — Commonwealth Cybersecurity Operations Support",
    solicitation: "VA-VITA-2026-CSOS",
    agency: "Virginia Information Technologies Agency",
    jurisdiction: "Virginia",
    type: "RFP",
    contractType: "Hybrid (FFP + T&M CLINs)",
    setAside: "SWaM Encouraged",
    estValue: "$22M / 5 yrs",
    dueDate: "2026-06-18",
    pop: "Richmond, VA; Chester, VA",
    pursuitRole: "Subcontractor",
    incumbent: "Northrop Grumman (legacy)",
    profileId: "p-altura",
    recommendation: "PURSUE WITH CAUTION",
    overall: 66,
    confidence: 70,
    readiness: 68,
    compliance: 75,
    capability: 80,
    competitiveness: 50,
    risk: 52,
    summary:
      "Capability fit is good for SOC modernization and zero-trust scope. Pursuing as a subcontractor under a Virginia-based prime is the realistic path; direct prime competition against entrenched primes is unfavorable. Confirm prime teaming before committing B&P.",
    strengths: ["Zero-trust and SOC engineering depth", "Cleared personnel pool"],
    weaknesses: ["No SWaM certification", "No Richmond-area office", "Limited VITA-specific past performance"],
    disqualifiers: [],
    missing: ["SWaM certification status", "Confirmed prime teaming partner", "VITA SEC501 mapping"],
    nextActions: [
      "Engage two VA-based primes for teaming",
      "Initiate SWaM application",
      "Map past performance to VITA SEC501 controls",
    ],
    categories: [
      { category: "Eligibility Fit", score: 75, weight: 15, rationale: "Eligible as sub; SWaM uplift unavailable.", evidence: [], flag: "low" },
      { category: "Capability Fit", score: 85, weight: 15, rationale: "Core capability alignment.", evidence: [] },
      { category: "Past Performance Alignment", score: 60, weight: 15, rationale: "Federal PP relevant but not VA-specific.", evidence: [], flag: "med" },
      { category: "Compliance Readiness", score: 72, weight: 10, rationale: "VITA SEC501 alignment required.", evidence: [] },
      { category: "Jurisdiction-Specific Fit", score: 60, weight: 10, rationale: "SWaM and local presence gaps.", evidence: [], flag: "med" },
      { category: "Resource / Staffing Readiness", score: 70, weight: 10, rationale: "Cleared bench adequate.", evidence: [] },
      { category: "Pricing / Execution Complexity", score: 65, weight: 10, rationale: "Hybrid CLIN structure adds estimating complexity.", evidence: [] },
      { category: "Competitive Positioning", score: 50, weight: 10, rationale: "Entrenched primes; sub role realistic.", evidence: [], flag: "med" },
      { category: "Bid Burden vs Opportunity Value", score: 70, weight: 5, rationale: "Sub-role B&P manageable.", evidence: [] },
    ],
    riskFlags: [
      { label: "No SWaM certification", severity: "med" },
      { label: "Prime teaming unconfirmed", severity: "high" },
    ],
    status: "Draft",
    createdAt: "2026-02-15",
    updatedAt: "2026-05-09",
  },
];

export const JURISDICTION_NOTES: Record<Jurisdiction, {
  overview: string;
  context: string;
  eligibility: string[];
  preferences: string[];
  risks: string[];
  watchOuts: string[];
}> = {
  Federal: {
    overview:
      "Federal acquisitions governed by the FAR, with agency-specific supplements (DFARS, VAAR, HHSAR). Set-aside programs and socioeconomic categories materially affect competitive structure.",
    context: "Primary systems: SAM.gov, eBuy, FPDS, beta.SAM. Common vehicles: GSA MAS, GWACs (CIO-SP, OASIS+), agency IDIQs.",
    eligibility: [
      "Active SAM.gov registration with current reps & certs",
      "UEI assignment and CAGE code",
      "Set-aside eligibility verified in SBA DSBS / VetCert / WOSB Repository",
    ],
    preferences: [
      "8(a), HUBZone, WOSB/EDWOSB, SDVOSB set-asides",
      "Rule-of-two evaluation for small-business set-asides",
    ],
    risks: [
      "CMMC Level 2/3 obligations on DoD scopes",
      "Section 889 supply chain restrictions",
      "Cost realism and price reasonableness analysis",
    ],
    watchOuts: [
      "Late SAM renewal disqualifies award",
      "Past performance window typically 3–5 years",
      "Organizational Conflicts of Interest screening",
    ],
  },
  Ohio: {
    overview:
      "Ohio procurement is decentralized across DAS, ODOT, and agency-specific offices. Consultant selection on ODOT is QBS-driven with EDGE participation incentives.",
    context: "Key systems: Ohio Buys, ODOT Consultant Selection, OAKS. Vehicles: state term schedules, ODOT prequalification.",
    eligibility: [
      "Ohio Secretary of State good standing",
      "Vendor registration with Ohio Buys / OAKS",
      "ODOT prequalification by work category (when applicable)",
    ],
    preferences: [
      "Ohio EDGE (Encouraging Diversity, Growth, and Equity) participation",
      "Ohio Resident Bidder preference under R.C. 125.09",
    ],
    risks: [
      "Prevailing wage on public improvement projects",
      "Limited tolerance for incomplete SF330 submissions on ODOT",
    ],
    watchOuts: [
      "EDGE goal participation must be substantive, not nominal",
      "ODOT submission timing and packaging are strict",
    ],
  },
  "New York": {
    overview:
      "New York combines state OGS procurement with NYC-specific overlays (MOCS, PASSPort, VENDEX). NYC compliance overhead is materially higher than state-level.",
    context: "Key systems: NYS Contract Reporter, OGS, NYC PASSPort, MWBE Directory.",
    eligibility: [
      "Vendor Responsibility (VendRep) for state",
      "PASSPort vendor profile and VENDEX for NYC",
      "M/WBE certification through NYS DED or NYC SBS where applicable",
    ],
    preferences: [
      "30% M/WBE utilization goals on many NYC solicitations",
      "Service-Disabled Veteran-Owned Business (SDVOB) goals at state level",
    ],
    risks: [
      "NYC Living Wage Law and Prevailing Wage exposure",
      "Iran Divestment Act and prohibited entity certifications",
      "VENDEX principal questionnaire is time-intensive",
    ],
    watchOuts: [
      "Incomplete PASSPort profile blocks award",
      "M/WBE waivers are difficult; plan substantive participation early",
    ],
  },
  Maryland: {
    overview:
      "Maryland uses eMaryland Marketplace Advantage (eMMA) for solicitations. MDOT MBE goals are tracked rigorously and are a frequent protest vector.",
    context: "Key systems: eMMA, MDOT MBE Directory, BPW for large awards.",
    eligibility: [
      "Active eMMA registration and SDAT good standing",
      "MDOT MBE/DBE certification where preference applies",
    ],
    preferences: [
      "MBE goals (typical 25–29%) on state procurements",
      "Veteran-Owned Small Business (VSBE) goals",
    ],
    risks: [
      "MBE participation shortfalls invite protest",
      "Living wage on service contracts above threshold",
    ],
    watchOuts: [
      "Good-faith effort documentation required when goals not met",
      "BPW approval timing for awards above threshold",
    ],
  },
  "District of Columbia": {
    overview:
      "DC procurement centers on OCP and DSLBD-administered CBE preferences. CBE scoring uplift can be decisive on many evaluations.",
    context: "Key systems: OCP eSourcing, DSLBD CBE Portal.",
    eligibility: [
      "DC business license and corporate registration",
      "CBE certification for preference scoring (recommended)",
    ],
    preferences: [
      "CBE preference points (up to 12 in many scoring schemes)",
      "First Source hiring agreement for projects above threshold",
    ],
    risks: [
      "Living Wage Act compliance",
      "Sub-contracting plan enforcement (35% to CBEs on many vehicles)",
    ],
    watchOuts: [
      "Non-CBE bidders frequently lose on preference scoring alone",
      "First Source obligations affect staffing economics",
    ],
  },
  Virginia: {
    overview:
      "Virginia procurement is governed by the VPPA, with VITA centralizing IT acquisitions. SWaM program provides preference structure for small, women-owned, and minority firms.",
    context: "Key systems: eVA, VITA SCM, SWaM Directory.",
    eligibility: [
      "Active eVA registration with current vendor profile",
      "SWaM certification (where preference applies)",
    ],
    preferences: [
      "SWaM participation goals and set-asides",
      "Micro-business set-asides under $10K",
    ],
    risks: [
      "VITA SEC501 control mapping for IT scopes",
      "Prevailing wage on certain public works",
    ],
    watchOuts: [
      "SWaM eligibility tied to size standards; recertification timing matters",
      "eVA transaction fees affect pricing",
    ],
  },
};

// ---------- Extended profile intelligence ----------

export interface KeyPerson {
  id: string;
  name: string;
  title: string;
  clearance?: string;
  certifications?: string[];
  yearsExperience: number;
}

export interface PastProject {
  id: string;
  client: string;
  title: string;
  scope: string;
  valueRange: string;
  periodStart: string; // yyyy-mm
  periodEnd: string;   // yyyy-mm or "present"
  role: "Prime" | "Subcontractor";
  jurisdictions: Jurisdiction[];
  relevanceTags: string[];
  outcome: string;
}

export interface ProfileExtended {
  hqLocation: string;
  website: string;
  yearsInBusiness: number;
  serviceLines: string[];
  targetAgencies: string[];
  industryFocus: string[];
  agenciesServed: string[];
  bonding: string;
  insurance: string;
  staffingPosture: string;
  surgeCapacity: string;
  primaryJurisdictions: Jurisdiction[];
  avoidWorkTypes: string[];
  preferredContractSize: string;
  preferredOpportunityTypes: string[];
  bidStrategyNotes: string;
  updatedBy: string;
  keyPersonnel: KeyPerson[];
  pastProjects: PastProject[];
}

export const PROFILE_EXTENDED: Record<string, ProfileExtended> = {
  "p-altura": {
    hqLocation: "Reston, VA",
    website: "alturafs.com",
    yearsInBusiness: 11,
    serviceLines: ["Cloud modernization", "Zero-trust security", "ATO engineering", "DevSecOps", "FedRAMP advisory"],
    targetAgencies: ["VA", "DHS", "HHS/CMS", "DoD (selective)", "GSA"],
    industryFocus: ["Federal civilian IT", "Veterans health IT", "Cybersecurity modernization"],
    agenciesServed: ["VA", "DHS CISA", "DoD/DISA", "DOL", "GSA"],
    bonding: "$5M single / $15M aggregate",
    insurance: "Cyber $10M, E&O $5M, GL $2M",
    staffingPosture: "Cleared bench of 18; rapid hire pipeline through 3 staffing partners.",
    surgeCapacity: "Can add ~12 cleared FTE within 60 days; >25 requires teaming.",
    primaryJurisdictions: ["Federal", "Virginia", "Maryland", "District of Columbia"],
    avoidWorkTypes: ["Hardware integration prime", "On-site CONUS-wide field services"],
    preferredContractSize: "$3M – $30M TCV",
    preferredOpportunityTypes: ["IDIQ task orders", "BPA call orders", "Single-award FFP modernization"],
    bidStrategyNotes: "Lead with FedRAMP differentiator and SDVOSB status; team for surge labor.",
    updatedBy: "D. Okafor",
    keyPersonnel: [
      { id: "kp-a1", name: "S. Whitaker", title: "VP, Federal Delivery", clearance: "Top Secret", certifications: ["PMP", "AWS SA-Pro"], yearsExperience: 18 },
      { id: "kp-a2", name: "R. Ito", title: "Director, Cybersecurity", clearance: "Top Secret", certifications: ["CISSP", "CCSP"], yearsExperience: 15 },
      { id: "kp-a3", name: "M. Acevedo", title: "Cloud Architect (FedRAMP)", clearance: "Secret", certifications: ["AWS SA-Pro", "Azure Solutions Expert"], yearsExperience: 12 },
    ],
    pastProjects: [
      {
        id: "pp-a1", client: "Department of Veterans Affairs (VISN 5)", title: "VISN 5 Cloud Hosting & Modernization",
        scope: "Migration of 14 mission applications to VA Enterprise Cloud; ATO support; ongoing O&M.",
        valueRange: "$8M – $12M", periodStart: "2023-04", periodEnd: "present", role: "Prime",
        jurisdictions: ["Federal"], relevanceTags: ["VA past performance", "FedRAMP", "Cloud migration"],
        outcome: "CPARS 4.7/5 — exceptional in technical & schedule.",
      },
      {
        id: "pp-a2", client: "DHS CISA", title: "Zero-Trust Reference Architecture Support",
        scope: "Reference architecture, control mapping, and pilot integration for civilian agency adoption.",
        valueRange: "$2M – $4M", periodStart: "2022-09", periodEnd: "2024-08", role: "Subcontractor",
        jurisdictions: ["Federal"], relevanceTags: ["Zero-trust", "Civilian agency"],
        outcome: "Final deliverable adopted by 3 customer agencies.",
      },
      {
        id: "pp-a3", client: "DoD / DISA (sub to Leidos)", title: "DevSecOps Pipeline Hardening",
        scope: "CI/CD security gates, SBOM tooling, runtime policy enforcement across 4 program offices.",
        valueRange: "$1M – $3M", periodStart: "2024-01", periodEnd: "present", role: "Subcontractor",
        jurisdictions: ["Federal"], relevanceTags: ["DoD", "DevSecOps", "CMMC"],
        outcome: "On-track; renewal expected.",
      },
    ],
  },
  "p-keystone": {
    hqLocation: "Columbus, OH",
    website: "keystonecivic.com",
    yearsInBusiness: 17,
    serviceLines: ["Transportation engineering", "Bridge inspection", "Stormwater design", "Asset GIS"],
    targetAgencies: ["ODOT", "MDOT SHA", "DDOT", "VDOT", "Local municipal DPWs"],
    industryFocus: ["State DOT consulting", "Local public works", "Stormwater & MS4 compliance"],
    agenciesServed: ["ODOT (D5, D6)", "MDOT SHA", "DC DDOT", "City of Columbus", "Montgomery County MD"],
    bonding: "$2M single / $5M aggregate",
    insurance: "Professional Liability $3M, GL $2M, Auto $1M",
    staffingPosture: "Five Ohio PEs in-house; UAS bridge inspection crew (2); on-call subconsultant roster of 6.",
    surgeCapacity: "Limited surge mid-summer (UAS booked Jun–Jul). Can stand up 4 additional inspectors in 30 days.",
    primaryJurisdictions: ["Ohio", "Maryland", "District of Columbia", "Virginia"],
    avoidWorkTypes: ["Federal prime IT", "National geographic scopes"],
    preferredContractSize: "$500K – $5M",
    preferredOpportunityTypes: ["DOT on-call", "Task orders", "QBS / SF330 selections"],
    bidStrategyNotes: "Lean on EDGE and incumbent strength in OH; sub to nationals on NYSDOT/VDOT pursuits.",
    updatedBy: "M. Reyes",
    keyPersonnel: [
      { id: "kp-k1", name: "T. Brennan, PE", title: "Director of Engineering", certifications: ["PE — OH, MD, VA, DC", "NHI 130055"], yearsExperience: 22 },
      { id: "kp-k2", name: "L. Okonkwo, PE", title: "Bridge Team Lead", certifications: ["PE — OH", "NHI 130078"], yearsExperience: 14 },
      { id: "kp-k3", name: "J. Patel", title: "UAS Operations Lead", certifications: ["FAA Part 107"], yearsExperience: 8 },
    ],
    pastProjects: [
      {
        id: "pp-k1", client: "ODOT District 6", title: "Bridge Inspection On-Call — Phase III",
        scope: "Routine, fracture-critical, and underwater inspections for 240+ structures across 6 counties.",
        valueRange: "$1.5M – $2M", periodStart: "2022-07", periodEnd: "2025-06", role: "Prime",
        jurisdictions: ["Ohio"], relevanceTags: ["Bridge inspection", "ODOT incumbent", "NHI-certified"],
        outcome: "Final eval 4.7/5; selected for Phase IV shortlist.",
      },
      {
        id: "pp-k2", client: "MDOT SHA", title: "Statewide Culvert Inspection Program",
        scope: "Inspection, condition rating, and inventory updates for ~900 culverts statewide.",
        valueRange: "$1M – $2M", periodStart: "2023-05", periodEnd: "present", role: "Prime",
        jurisdictions: ["Maryland"], relevanceTags: ["Culvert", "MDOT SHA", "MBE"],
        outcome: "On-schedule; MBE goals exceeded.",
      },
      {
        id: "pp-k3", client: "DC DDOT", title: "Bridge Design Support Services",
        scope: "Design review and quality assurance for 4 DDOT bridge rehabilitation projects.",
        valueRange: "$250K – $500K", periodStart: "2024-02", periodEnd: "present", role: "Subcontractor",
        jurisdictions: ["District of Columbia"], relevanceTags: ["DDOT", "Bridge design"],
        outcome: "Active.",
      },
    ],
  },
  "p-meridian": {
    hqLocation: "Silver Spring, MD",
    website: "meridianhsg.com",
    yearsInBusiness: 7,
    serviceLines: ["Locum tenens", "Allied health staffing", "Telehealth sourcing", "Credentialing services"],
    targetAgencies: ["VA VISN 5", "DC DBH", "Maryland DHS", "NYC H+H (selective)"],
    industryFocus: ["Federal health staffing", "Behavioral health programs", "State Medicaid programs"],
    agenciesServed: ["VA VISN 5", "Maryland DHS", "DC DBH (sub)"],
    bonding: "$1M single",
    insurance: "Professional Liability $5M, Cyber $3M, GL $2M",
    staffingPosture: "Roster of 320 credentialed clinicians; 24/7 credentialing operations center.",
    surgeCapacity: "Can fill 25 FTE-equivalent placements within 30 days; behavioral health niche limited.",
    primaryJurisdictions: ["District of Columbia", "Maryland", "Virginia", "New York"],
    avoidWorkTypes: ["IT/health hybrids as prime", "CONUS-wide rosters"],
    preferredContractSize: "$1M – $8M",
    preferredOpportunityTypes: ["Staffing IDIQs", "Task orders under existing BPAs"],
    bidStrategyNotes: "Lead with SDVOSB and 24/7 ops; pursue DC CBE certification before next DC cycle.",
    updatedBy: "A. Park",
    keyPersonnel: [
      { id: "kp-m1", name: "C. Reyes-Holland", title: "Chief Clinical Officer", certifications: ["RN, MSN"], yearsExperience: 20 },
      { id: "kp-m2", name: "P. Singh", title: "Director, Credentialing", certifications: ["CPCS"], yearsExperience: 11 },
    ],
    pastProjects: [
      {
        id: "pp-m1", client: "VA VISN 5", title: "Nurse Staffing IDIQ",
        scope: "RN and LPN placements across 4 VA medical centers; surge support during 2024 staffing crisis.",
        valueRange: "$4M – $7M", periodStart: "2022-10", periodEnd: "present", role: "Prime",
        jurisdictions: ["Federal", "Maryland", "District of Columbia"], relevanceTags: ["VA staffing", "RN/LPN"],
        outcome: "CPARS 4.4/5.",
      },
      {
        id: "pp-m2", client: "Maryland DHS / BHA", title: "Behavioral Health Clinician Sourcing",
        scope: "Licensed clinical social workers and psychiatric NPs for state-run programs.",
        valueRange: "$2M – $3M", periodStart: "2023-06", periodEnd: "present", role: "Prime",
        jurisdictions: ["Maryland"], relevanceTags: ["Behavioral health", "Clinical sourcing"],
        outcome: "Active; renewal option year exercised.",
      },
    ],
  },
};

// ---------- Helpers ----------

export const recColor = (r: Recommendation) =>
  r === "GO" ? "go" : r === "NO-GO" ? "nogo" : "caution";

export function getProfile(id: string) {
  return PROFILES.find((p) => p.id === id);
}
export function getProfileExtended(id: string): ProfileExtended | undefined {
  return PROFILE_EXTENDED[id];
}
export function getAssessment(id: string) {
  return ASSESSMENTS.find((a) => a.id === id);
}
export function getAssessmentsForProfile(id: string) {
  return ASSESSMENTS.filter((a) => a.profileId === id);
}

// ---------- Review workflow seed ----------

const REVIEW_SEED: Record<
  string,
  {
    reviewStatus: ReviewStatus;
    owner: string;
    assignedTo?: string;
    reviewDueDate?: string;
    decision?: DecisionRecord;
    comments: ReviewComment[];
    flags: ReviewFlag[];
    activity: ActivityEvent[];
  }
> = {
  "a-2026-0418": {
    reviewStatus: "In Review",
    owner: "S. Whitaker",
    assignedTo: "D. Okafor",
    reviewDueDate: "2026-05-18",
    comments: [
      { id: "c1", author: "S. Whitaker", role: "Capture Lead", kind: "note",
        body: "Capability fit is strong, but staffing assumptions may be thin for the timeline. Want a second look at the cleared-bench surge plan before we commit B&P.",
        at: "2026-05-08T15:22:00Z" },
      { id: "c2", author: "D. Okafor", role: "Reviewer", kind: "comment",
        body: "Agree. Need confirmation that current FedRAMP authorization scope covers the in-scope VA workloads, and that we have a credible Austin-area teaming letter on file before submission.",
        at: "2026-05-09T13:10:00Z", linkedStatus: "In Review" },
    ],
    flags: [
      { id: "f1", title: "Cleared staffing surge unproven", description: "Surge to 40 cleared FTE within 90 days exceeds current bench by ~22. Need staffing partner LOIs.",
        severity: "med", status: "Open", owner: "S. Whitaker", dueDate: "2026-05-15", openedAt: "2026-05-08T15:25:00Z" },
      { id: "f2", title: "Austin POP coverage gap", description: "No local Austin presence; confirm cleared sub willing to host on-site labor.",
        severity: "low", status: "In Progress", owner: "R. Ito", dueDate: "2026-05-20", openedAt: "2026-05-09T09:00:00Z" },
    ],
    activity: [
      { id: "e1", at: "2026-04-18T10:00:00Z", actor: "D. Okafor", action: "Assessment created", kind: "created" },
      { id: "e2", at: "2026-04-18T10:14:00Z", actor: "System", action: "Solicitation parsed", detail: "PWS §3.2–3.5 extracted", kind: "uploaded" },
      { id: "e3", at: "2026-04-19T17:42:00Z", actor: "System", action: "Scoring complete", detail: "Overall 82 · Recommendation GO", kind: "scored" },
      { id: "e4", at: "2026-05-08T15:22:00Z", actor: "S. Whitaker", action: "Sent for internal review", detail: "Assigned to D. Okafor", kind: "sent" },
      { id: "e5", at: "2026-05-08T15:25:00Z", actor: "S. Whitaker", action: "Flag opened", detail: "Cleared staffing surge unproven", kind: "flag" },
      { id: "e6", at: "2026-05-09T13:10:00Z", actor: "D. Okafor", action: "Reviewer comment added", kind: "note" },
    ],
  },
  "a-2026-0402": {
    reviewStatus: "Approved to Pursue",
    owner: "T. Brennan, PE",
    assignedTo: "M. Reyes",
    reviewDueDate: "2026-04-30",
    decision: {
      outcome: "Approved to Pursue", by: "M. Reyes", at: "2026-04-30T16:05:00Z",
      rationale: "Incumbent advantage and EDGE alignment justify pursuit. Standard B&P envelope approved.",
      conditions: ["Refresh SF330 Part II before submission", "Confirm UAS subconsultant on standby for July peak"],
    },
    comments: [
      { id: "c1", author: "T. Brennan, PE", role: "Capture Lead", kind: "note",
        body: "Phase III evaluation was 4.7/5; we should reuse the management plan structure that scored well.",
        at: "2026-04-22T11:30:00Z" },
      { id: "c2", author: "M. Reyes", role: "Approver", kind: "rationale",
        body: "Approve to pursue. Incumbency plus EDGE uplift makes this our highest-probability OH pursuit this quarter.",
        at: "2026-04-30T16:05:00Z", linkedStatus: "Approved to Pursue" },
    ],
    flags: [
      { id: "f1", title: "UAS crew capacity mid-summer", description: "Internal UAS booked through July; backup subconsultant identified.",
        severity: "low", status: "Resolved", owner: "J. Patel", resolution: "Standby agreement signed with Skyline UAS LLC on 2026-04-28.", openedAt: "2026-04-15T09:00:00Z" },
    ],
    activity: [
      { id: "e1", at: "2026-04-02T08:00:00Z", actor: "M. Reyes", action: "Assessment created", kind: "created" },
      { id: "e2", at: "2026-04-03T14:00:00Z", actor: "System", action: "Scoring complete", detail: "Overall 88 · Recommendation GO", kind: "scored" },
      { id: "e3", at: "2026-04-15T09:00:00Z", actor: "T. Brennan, PE", action: "Flag opened", detail: "UAS crew capacity mid-summer", kind: "flag" },
      { id: "e4", at: "2026-04-22T11:30:00Z", actor: "T. Brennan, PE", action: "Capture note added", kind: "note" },
      { id: "e5", at: "2026-04-28T17:00:00Z", actor: "J. Patel", action: "Flag resolved", detail: "Skyline UAS standby agreement", kind: "resolved" },
      { id: "e6", at: "2026-04-30T16:05:00Z", actor: "M. Reyes", action: "Approved to pursue", kind: "approved" },
    ],
  },
  "a-2026-0325": {
    reviewStatus: "Needs Clarification",
    owner: "A. Park",
    assignedTo: "D. Okafor",
    reviewDueDate: "2026-05-14",
    comments: [
      { id: "c1", author: "A. Park", role: "Analyst", kind: "clarification",
        body: "Hold pending clarification on M/WBE teaming. Recommend pursuit only if a qualified NY-certified M/WBE partner confirms support by Friday.",
        at: "2026-05-06T10:00:00Z", linkedStatus: "Needs Clarification" },
      { id: "c2", author: "D. Okafor", role: "Reviewer", kind: "comment",
        body: "PASSPort principal questionnaire is also not started — that alone is ~2 weeks of work. We should not proceed without a realistic compliance runway.",
        at: "2026-05-07T09:14:00Z" },
    ],
    flags: [
      { id: "f1", title: "No NY M/WBE teaming partner identified", description: "30% utilization goal cannot be met without a certified M/WBE sub on the team.",
        severity: "high", status: "Open", owner: "A. Park", dueDate: "2026-05-12", openedAt: "2026-05-04T08:30:00Z" },
      { id: "f2", title: "PASSPort vendor profile incomplete", description: "Principal questionnaire and VENDEX disclosures not submitted.",
        severity: "med", status: "Open", owner: "Compliance", dueDate: "2026-05-20", openedAt: "2026-05-04T08:35:00Z" },
      { id: "f3", title: "NYC living wage applicability", description: "Confirm whether this scope triggers Living Wage Law for subcontracted labor.",
        severity: "med", status: "In Progress", owner: "Compliance", dueDate: "2026-05-15", openedAt: "2026-05-05T13:00:00Z" },
    ],
    activity: [
      { id: "e1", at: "2026-03-25T09:00:00Z", actor: "A. Park", action: "Assessment created", kind: "created" },
      { id: "e2", at: "2026-03-27T12:00:00Z", actor: "System", action: "Scoring complete", detail: "Overall 64 · PURSUE WITH CAUTION", kind: "scored" },
      { id: "e3", at: "2026-05-04T08:30:00Z", actor: "A. Park", action: "Flag opened", detail: "No NY M/WBE teaming partner", kind: "flag" },
      { id: "e4", at: "2026-05-06T10:00:00Z", actor: "A. Park", action: "Marked Needs Clarification", detail: "Awaiting M/WBE partner confirmation", kind: "note" },
      { id: "e5", at: "2026-05-07T09:14:00Z", actor: "D. Okafor", action: "Reviewer comment added", kind: "note" },
    ],
  },
  "a-2026-0311": {
    reviewStatus: "Approved to Pursue",
    owner: "T. Brennan, PE",
    assignedTo: "M. Reyes",
    reviewDueDate: "2026-04-18",
    decision: {
      outcome: "Approved to Pursue", by: "M. Reyes", at: "2026-04-18T15:00:00Z",
      rationale: "Direct prior performance on the program and MBE certification in place. Pursue with strengthened DBE plan.",
      conditions: ["Refresh eMMA profile", "Add two DBE subconsultants to participation plan"],
    },
    comments: [
      { id: "c1", author: "M. Reyes", role: "Approver", kind: "rationale",
        body: "Approve. DBE plan is the only weak point — assigning that to T. Brennan to firm up before submission.",
        at: "2026-04-18T15:00:00Z", linkedStatus: "Approved to Pursue" },
    ],
    flags: [
      { id: "f1", title: "DBE participation plan thin", description: "Current plan lists one DBE subconsultant; recommend at least three to demonstrate good-faith effort.",
        severity: "low", status: "In Progress", owner: "T. Brennan, PE", dueDate: "2026-05-15", openedAt: "2026-04-10T10:00:00Z" },
    ],
    activity: [
      { id: "e1", at: "2026-03-11T09:00:00Z", actor: "M. Reyes", action: "Assessment created", kind: "created" },
      { id: "e2", at: "2026-03-13T11:00:00Z", actor: "System", action: "Scoring complete", detail: "Overall 81 · Recommendation GO", kind: "scored" },
      { id: "e3", at: "2026-04-10T10:00:00Z", actor: "M. Reyes", action: "Flag opened", detail: "DBE participation plan thin", kind: "flag" },
      { id: "e4", at: "2026-04-18T15:00:00Z", actor: "M. Reyes", action: "Approved to pursue", kind: "approved" },
    ],
  },
  "a-2026-0228": {
    reviewStatus: "Declined",
    owner: "A. Park",
    assignedTo: "A. Park",
    reviewDueDate: "2026-03-12",
    decision: {
      outcome: "Declined", by: "A. Park", at: "2026-03-12T14:20:00Z",
      rationale: "Without DC CBE certification, preference scoring is unattainable and the competitive math does not justify B&P. Pursue CBE certification before the next vehicle.",
      conditions: ["Initiate DC CBE application within 30 days", "Track DSLBD BH staffing calendar for next cycle"],
    },
    comments: [
      { id: "c1", author: "A. Park", role: "Analyst", kind: "rationale",
        body: "Declining this cycle. The CBE preference structure is decisive; capability fit alone won't close the scoring gap.",
        at: "2026-03-12T14:20:00Z", linkedStatus: "Declined" },
      { id: "c2", author: "C. Reyes-Holland", role: "Capture Lead", kind: "comment",
        body: "Concur. Let's earmark B&P savings toward CBE application costs and DC-resident hiring outreach.",
        at: "2026-03-12T15:02:00Z" },
    ],
    flags: [
      { id: "f1", title: "No DC CBE certification", description: "Competitive disqualifier under DSLBD preference structure for this vehicle.",
        severity: "high", status: "Waived", owner: "A. Park", resolution: "Accepted as decline rationale; CBE pursuit moved to capability plan.", openedAt: "2026-03-01T09:00:00Z" },
    ],
    activity: [
      { id: "e1", at: "2026-02-28T10:00:00Z", actor: "A. Park", action: "Assessment created", kind: "created" },
      { id: "e2", at: "2026-03-02T13:00:00Z", actor: "System", action: "Scoring complete", detail: "Overall 38 · Recommendation NO-GO", kind: "scored" },
      { id: "e3", at: "2026-03-01T09:00:00Z", actor: "A. Park", action: "Flag opened", detail: "No DC CBE certification", kind: "flag" },
      { id: "e4", at: "2026-03-12T14:20:00Z", actor: "A. Park", action: "Declined", detail: "Pursue CBE certification next cycle", kind: "declined" },
    ],
  },
  "a-2026-0215": {
    reviewStatus: "Escalated",
    owner: "R. Ito",
    assignedTo: "D. Okafor",
    reviewDueDate: "2026-05-16",
    comments: [
      { id: "c1", author: "R. Ito", role: "Capture Lead", kind: "comment",
        body: "Capability is there but going prime against entrenched primes is a credibility stretch. Escalating for a teaming decision before we sink B&P.",
        at: "2026-05-09T16:00:00Z", linkedStatus: "Escalated" },
      { id: "c2", author: "D. Okafor", role: "Approver", kind: "clarification",
        body: "Need a confirmed VA-based prime LOI on file before I can clear B&P. Two contacts in flight; decision Friday.",
        at: "2026-05-10T09:30:00Z" },
    ],
    flags: [
      { id: "f1", title: "Prime teaming unconfirmed", description: "No signed teaming LOI with a VA-based prime; sub role assumption unverified.",
        severity: "high", status: "Open", owner: "R. Ito", dueDate: "2026-05-15", openedAt: "2026-05-09T16:05:00Z" },
      { id: "f2", title: "No SWaM certification", description: "SWaM preference unavailable; application not initiated.",
        severity: "med", status: "Open", owner: "Compliance", dueDate: "2026-05-30", openedAt: "2026-05-09T16:08:00Z" },
    ],
    activity: [
      { id: "e1", at: "2026-02-15T09:00:00Z", actor: "R. Ito", action: "Assessment created", kind: "created" },
      { id: "e2", at: "2026-02-17T14:00:00Z", actor: "System", action: "Scoring complete", detail: "Overall 66 · PURSUE WITH CAUTION", kind: "scored" },
      { id: "e3", at: "2026-05-09T16:00:00Z", actor: "R. Ito", action: "Escalated to approver", detail: "Teaming decision required", kind: "escalated" },
      { id: "e4", at: "2026-05-09T16:05:00Z", actor: "R. Ito", action: "Flag opened", detail: "Prime teaming unconfirmed", kind: "flag" },
      { id: "e5", at: "2026-05-10T09:30:00Z", actor: "D. Okafor", action: "Approver comment added", kind: "note" },
    ],
  },
};

// Merge review state into ASSESSMENTS in place so all consumers see it.
for (const a of ASSESSMENTS) {
  const r = REVIEW_SEED[a.id];
  if (!r) continue;
  a.reviewStatus = r.reviewStatus;
  a.owner = r.owner;
  a.assignedTo = r.assignedTo;
  a.reviewDueDate = r.reviewDueDate;
  a.decision = r.decision;
  a.comments = r.comments;
  a.flags = r.flags;
  a.activity = r.activity;
}

export function getOpenFlagCount(a: Assessment): number {
  return (a.flags ?? []).filter((f) => f.status === "Open" || f.status === "In Progress").length;
}

