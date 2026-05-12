// Rich, jurisdiction-aware decision-support knowledge layer.
// Decision support only — not legal advice. Rule notes are structured as
// editable knowledge units to support a future analyst-maintained workflow.

import type { Jurisdiction } from "@/data/seed";

export type RuleCategory =
  | "eligibility"
  | "registrations"
  | "certifications"
  | "licensing"
  | "preferences"
  | "subcontracting"
  | "compliance"
  | "timelines"
  | "local-participation"
  | "competitive"
  | "caution";

export const RULE_CATEGORY_LABEL: Record<RuleCategory, string> = {
  eligibility: "Eligibility",
  registrations: "Registrations",
  certifications: "Certifications",
  licensing: "Licensing",
  preferences: "Preferences / set-asides",
  subcontracting: "Subcontracting / teaming",
  compliance: "Compliance / documentation",
  timelines: "Timelines & responsiveness",
  "local-participation": "Local participation",
  competitive: "Competitive environment",
  caution: "Caution & ambiguity",
};

export type Relevance = "high" | "medium" | "low";
export type Maturity = "vetted" | "curated" | "draft";

export interface RuleNote {
  id: string;
  jurisdiction: Jurisdiction;
  category: RuleCategory;
  title: string;
  summary: string;
  caution?: string;
  assessmentImpact: string;
  relevance: Relevance;
  maturity: Maturity;
  reviewNeeded?: boolean;
  reviewedBy: string;
  reviewedInitials: string;
  lastReviewed: string; // ISO
  version: string;
}

export interface AssessmentImpactMap {
  eligibility: string;
  compliance: string;
  competitiveness: string;
  confidence: string;
  nextActions: string[];
}

export interface ScoringCue {
  category:
    | "Eligibility Fit"
    | "Compliance Readiness"
    | "Jurisdiction-Specific Fit"
    | "Competitive Positioning"
    | "Bid Burden vs Value";
  cue: string;
  direction: "uplift" | "drag" | "uncertainty";
}

export interface EvaluationFactor {
  label: string;
  detail: string;
  sensitivity: "high" | "moderate" | "low";
}

export interface RiskItem {
  label: string;
  detail: string;
  severity: "high" | "med" | "low";
}

export interface JurisdictionProfile {
  id: Jurisdiction;
  short: string;       // short code, e.g. "FED"
  tier: "Federal" | "State" | "District";
  posture: string;     // one-line distinguishing posture
  overview: string;
  context: string;
  evaluationFactors: EvaluationFactor[];
  riskWatchlist: RiskItem[];
  assessmentImpact: AssessmentImpactMap;
  scoringCues: ScoringCue[];
  intakeCallout: string;       // shown when this jurisdiction is selected during intake
  reportCallout: string;       // shown in final report
  reminders: string[];         // disclaimers / structured guidance
  coverageNote: string;        // honest statement about MVP coverage
  ruleSetVersion: string;
  ruleSetReviewed: string;
}

/* ------------------------------------------------------------------ */
/*  Per-jurisdiction profiles                                          */
/* ------------------------------------------------------------------ */

export const JURISDICTION_PROFILES: Record<Jurisdiction, JurisdictionProfile> = {
  Federal: {
    id: "Federal",
    short: "FED",
    tier: "Federal",
    posture: "FAR-anchored evaluations; set-aside arithmetic and supply-chain compliance are frequently decisive.",
    overview:
      "Federal acquisitions sit under the FAR with agency supplements (DFARS, VAAR, HHSAR). Competition is shaped first by socioeconomic set-asides and small-business reserves, then by past performance and price.",
    context:
      "Common systems: SAM.gov, eBuy, FPDS, SBA DSBS, VetCert, WOSB Repository. Common vehicles: GSA MAS, GWACs (CIO-SP, OASIS+), agency IDIQs.",
    evaluationFactors: [
      { label: "Active SAM.gov registration", detail: "Reps & certs current; UEI and CAGE assigned.", sensitivity: "high" },
      { label: "Set-aside eligibility", detail: "8(a), HUBZone, WOSB/EDWOSB, SDVOSB status verifiable in SBA systems.", sensitivity: "high" },
      { label: "Past performance window", detail: "Typically 3–5 years; agency-specific CPARS depth.", sensitivity: "moderate" },
      { label: "Cybersecurity posture", detail: "CMMC Level 2/3 expectations on DoD scopes; FedRAMP for cloud.", sensitivity: "high" },
      { label: "Supply-chain compliance", detail: "Section 889 prohibited covered telecommunications; ITAR where applicable.", sensitivity: "high" },
    ],
    riskWatchlist: [
      { label: "Late SAM renewal at award", detail: "Lapsed registration disqualifies award even after evaluation.", severity: "high" },
      { label: "Mis-claimed socioeconomic status", detail: "Size protests and DSBS mismatches reverse awards.", severity: "high" },
      { label: "OCI screening", detail: "Mitigation plan often required where adjacent work exists.", severity: "med" },
      { label: "Cost realism", detail: "On cost-reimbursable, unrealistically low rates draw realism adjustments.", severity: "med" },
    ],
    assessmentImpact: {
      eligibility: "Set-aside math and SAM status drive a clean go/no-go at the gate — independent of capability.",
      compliance: "CMMC/889/ITAR posture is a binary readiness signal on regulated scopes.",
      competitiveness: "Past performance depth in the agency and small-business preferences typically outweigh price spread.",
      confidence: "Generally higher: federal solicitations are standardized; uncertainty rises on agency-specific evaluation criteria.",
      nextActions: [
        "Confirm SAM reps & certs are current through the award window",
        "Validate set-aside claim against SBA size standard for the NAICS code",
        "Map cyber posture (CMMC/FedRAMP) to scope-required level",
      ],
    },
    scoringCues: [
      { category: "Eligibility Fit", direction: "uplift", cue: "Federal eligibility is highly verifiable — a clean SAM/SBA posture lifts confidence in the eligibility score." },
      { category: "Compliance Readiness", direction: "drag", cue: "DoD scopes can drag readiness when CMMC posture is incomplete." },
      { category: "Competitive Positioning", direction: "uncertainty", cue: "Incumbent intel materially shifts win probability; without it, confidence narrows." },
    ],
    intakeCallout:
      "Federal scope detected. Confirm SAM is active through the award window and that any socioeconomic claim is independently verifiable. Note any agency supplement (DFARS, VAAR) — it will shape compliance scoring.",
    reportCallout:
      "Federal procurements reward standardized compliance readiness. The most common award-stage failures are administrative (lapsed SAM, mis-claimed set-aside), not capability.",
    reminders: [
      "Agency supplements (DFARS, VAAR, HHSAR) can shift compliance expectations materially.",
      "Past performance windows and CPARS depth vary by agency.",
      "Section M evaluation criteria, not the SOW, determine score weighting.",
    ],
    coverageNote:
      "MVP rule pack covers common civilian and DoD patterns. DoD-specific overlays (DFARS cyber, ITAR-controlled scopes) require analyst review before relying on the confidence score.",
    ruleSetVersion: "v1.4",
    ruleSetReviewed: "2026-04-12",
  },

  Ohio: {
    id: "Ohio",
    short: "OH",
    tier: "State",
    posture: "Decentralized buying; EDGE participation and ODOT prequalification dominate documentation discipline.",
    overview:
      "Ohio procurement is decentralized across DAS, ODOT, and agency offices. Consultant selection on ODOT is QBS-driven and packaging discipline materially affects responsiveness.",
    context:
      "Common systems: Ohio Buys, ODOT Consultant Selection, OAKS. Vehicles: state term schedules, ODOT prequalification by work category.",
    evaluationFactors: [
      { label: "Ohio Secretary of State good standing", detail: "Required before vendor activity is recognized.", sensitivity: "high" },
      { label: "Ohio Buys / OAKS registration", detail: "Active vendor record with current commodity codes.", sensitivity: "high" },
      { label: "ODOT prequalification", detail: "Required by work category for transportation-adjacent scopes.", sensitivity: "high" },
      { label: "EDGE participation posture", detail: "Encouraging Diversity, Growth & Equity — substantive participation expected.", sensitivity: "moderate" },
      { label: "Resident bidder preference", detail: "R.C. 125.09 can shift competitive math against out-of-state primes.", sensitivity: "moderate" },
    ],
    riskWatchlist: [
      { label: "ODOT packaging strictness", detail: "Incomplete SF330 or section ordering can drop responsiveness.", severity: "high" },
      { label: "Prevailing wage", detail: "Public-improvement projects trigger ORC 4115 wage exposure.", severity: "med" },
      { label: "Nominal EDGE participation", detail: "Goal participation without meaningful scope rarely satisfies reviewers.", severity: "med" },
    ],
    assessmentImpact: {
      eligibility: "ODOT prequalification gates entire work categories; absence is a hard stop, not a soft signal.",
      compliance: "Documentation discipline (formatting, page limits, certification placement) is its own compliance vector.",
      competitiveness: "Resident bidder preference and EDGE engagement noticeably shift selection on close scores.",
      confidence: "Moderate: rules are knowable but agency-by-agency variation lowers certainty without a recent submission baseline.",
      nextActions: [
        "Confirm Ohio Buys vendor record and SOS standing",
        "Verify ODOT prequalification covers the target work category",
        "Plan substantive (not nominal) EDGE participation if applicable",
      ],
    },
    scoringCues: [
      { category: "Jurisdiction-Specific Fit", direction: "uplift", cue: "An EDGE-certified team with prior ODOT delivery typically lifts the Ohio-specific fit score." },
      { category: "Compliance Readiness", direction: "drag", cue: "Packaging and section-ordering misses on ODOT drag readiness more than they should on capability." },
      { category: "Competitive Positioning", direction: "drag", cue: "Out-of-state primes without local teaming face a measurable disadvantage." },
    ],
    intakeCallout:
      "Ohio scope detected. If this is an ODOT-adjacent pursuit, confirm prequalification by work category before scoring eligibility. EDGE posture and resident-bidder positioning will shape the jurisdiction-specific fit signal.",
    reportCallout:
      "Ohio outcomes are frequently decided by documentation discipline as much as capability. Resident bidder posture and substantive EDGE engagement are the most common levers on close scores.",
    reminders: [
      "Agency-by-agency variation is significant — DAS, ODOT, and university procurement differ.",
      "Prevailing wage thresholds shift price posture on public-improvement scopes.",
      "Resident bidder preference language varies by solicitation.",
    ],
    coverageNote:
      "MVP rule pack focuses on DAS and ODOT patterns. Higher-education and municipal buyers (e.g., Columbus, Cuyahoga County) need analyst overlay before final commit.",
    ruleSetVersion: "v1.2",
    ruleSetReviewed: "2026-03-28",
  },

  "New York": {
    id: "New York",
    short: "NY",
    tier: "State",
    posture: "Two-tier reality: State OGS rules sit beside materially heavier NYC overlays (PASSPort, VENDEX, MOCS).",
    overview:
      "New York combines NYS OGS procurement with NYC-specific overlays. NYC compliance overhead — PASSPort profiles, VENDEX principal questionnaires, M/WBE participation goals — is materially higher than the state-level baseline.",
    context:
      "Common systems: NYS Contract Reporter, OGS, NYC PASSPort, MOCS, VENDEX, NYS DED and NYC SBS M/WBE directories.",
    evaluationFactors: [
      { label: "Vendor Responsibility (VendRep)", detail: "State-level integrity review; required for award.", sensitivity: "high" },
      { label: "NYC PASSPort vendor profile", detail: "Complete profile is functionally a prerequisite to award.", sensitivity: "high" },
      { label: "VENDEX questionnaire", detail: "Principal questionnaire is time-intensive; stale entries block award.", sensitivity: "high" },
      { label: "M/WBE certification & utilization", detail: "30% utilization goals common on NYC solicitations.", sensitivity: "high" },
      { label: "SDVOB participation (state)", detail: "Service-Disabled Veteran-Owned Business goals at NYS level.", sensitivity: "moderate" },
    ],
    riskWatchlist: [
      { label: "Incomplete PASSPort profile", detail: "Will block award independent of evaluation rank.", severity: "high" },
      { label: "Living Wage / prevailing wage", detail: "NYC Living Wage Law plus prevailing wage on construction and certain services.", severity: "med" },
      { label: "Iran Divestment Act certification", detail: "Prohibited entities list must be reviewed; expired certification blocks award.", severity: "med" },
      { label: "M/WBE waiver difficulty", detail: "Waivers are rare; plan substantive participation early.", severity: "high" },
    ],
    assessmentImpact: {
      eligibility: "NYC eligibility is administrative-heavy — missing PASSPort/VENDEX state is functionally a no-bid until cleared.",
      compliance: "Wage compliance and Iran Divestment certifications add real overhead to the proposal economics.",
      competitiveness: "Realistic M/WBE participation plans frequently separate finalists.",
      confidence: "Lower until PASSPort/VENDEX freshness and teaming math are confirmed.",
      nextActions: [
        "Refresh PASSPort and VENDEX before solicitation close",
        "Identify M/WBE subs with substantive scope and pre-negotiated rates",
        "Confirm Iran Divestment certification posture",
      ],
    },
    scoringCues: [
      { category: "Compliance Readiness", direction: "drag", cue: "NYC overlay drags readiness whenever PASSPort or VENDEX is stale." },
      { category: "Competitive Positioning", direction: "drag", cue: "Without identified M/WBE partners, competitive positioning narrows materially on NYC scopes." },
      { category: "Jurisdiction-Specific Fit", direction: "uncertainty", cue: "State-level vs NYC posture diverges — confidence should reflect which tier governs the buy." },
    ],
    intakeCallout:
      "New York scope detected. Confirm whether this is a NYS-level or NYC-level solicitation — the compliance and M/WBE overlays differ materially. For NYC scopes, PASSPort/VENDEX freshness is effectively a gate.",
    reportCallout:
      "On New York pursuits, administrative readiness frequently outweighs capability differentials. Treat PASSPort/VENDEX status and M/WBE participation math as first-order signals, not back-office detail.",
    reminders: [
      "NYS and NYC are effectively two procurement regimes — do not conflate them.",
      "M/WBE waivers are unreliable; assume goals are real.",
      "Iran Divestment certification expiry is a common late-stage blocker.",
    ],
    coverageNote:
      "MVP coverage emphasizes NYS OGS and NYC OCP/MOCS patterns. Borough-, authority-, and MTA-specific overlays require analyst review.",
    ruleSetVersion: "v1.3",
    ruleSetReviewed: "2026-04-02",
  },

  Maryland: {
    id: "Maryland",
    short: "MD",
    tier: "State",
    posture: "MBE-driven evaluations; good-faith effort documentation is a primary protest vector.",
    overview:
      "Maryland uses eMaryland Marketplace Advantage (eMMA) for solicitations. MDOT MBE/DBE goals are tracked rigorously and are a frequent protest vector when participation falls short.",
    context:
      "Common systems: eMMA, MDOT MBE Directory, Board of Public Works for large awards.",
    evaluationFactors: [
      { label: "eMMA registration", detail: "Active vendor record with current commodity codes.", sensitivity: "high" },
      { label: "SDAT good standing", detail: "Maryland Department of Assessments and Taxation; lapses block contracting.", sensitivity: "high" },
      { label: "MDOT MBE/DBE certification", detail: "Required for many state preferences; primes track partner currency.", sensitivity: "high" },
      { label: "MBE goal arithmetic", detail: "Typical 25–29% participation goals on state procurements.", sensitivity: "high" },
      { label: "Veteran-Owned Small Business (VSBE)", detail: "Goals tracked alongside MBE.", sensitivity: "moderate" },
    ],
    riskWatchlist: [
      { label: "MBE shortfall protests", detail: "Even compliant primes are challenged when good-faith documentation is thin.", severity: "high" },
      { label: "BPW approval timing", detail: "Large awards must clear Board of Public Works — adds calendar risk.", severity: "med" },
      { label: "Living wage", detail: "State services above threshold trigger living-wage obligations.", severity: "med" },
    ],
    assessmentImpact: {
      eligibility: "eMMA + SDAT status are baseline gates; not standing eligible can be silent until award.",
      compliance: "Good-faith effort documentation quality is its own compliance category — protest exposure rises sharply when thin.",
      competitiveness: "MBE partner math (scope, currency, geography) frequently decides close evaluations.",
      confidence: "Moderate: rules are clear but partner verification adds uncertainty.",
      nextActions: [
        "Confirm eMMA + SDAT status",
        "Build MBE/DBE partner roster with current certification and substantive scope",
        "Document good-faith effort steps contemporaneously, not in retrospect",
      ],
    },
    scoringCues: [
      { category: "Compliance Readiness", direction: "drag", cue: "Thin good-faith effort documentation drags readiness on MDOT scopes." },
      { category: "Competitive Positioning", direction: "uplift", cue: "Pre-negotiated MBE partners with current MDOT certification lift competitive position." },
      { category: "Jurisdiction-Specific Fit", direction: "uplift", cue: "Maryland presence and active MDOT MBE partners materially lift jurisdictional fit." },
    ],
    intakeCallout:
      "Maryland scope detected. MBE participation math and good-faith documentation discipline are first-order signals here. Confirm partner certifications and scope before scoring.",
    reportCallout:
      "On Maryland pursuits, the MBE participation story — partner scope, currency, geography — is frequently the decisive factor on close evaluations. BPW timing can also reshape the award calendar.",
    reminders: [
      "Goal arithmetic is solicitation-specific — confirm the exact percentage before scoring.",
      "Good-faith effort documentation must be contemporaneous to be credible.",
      "MDOT certification currency on partners changes month to month.",
    ],
    coverageNote:
      "MVP coverage emphasizes state and MDOT patterns. County and municipal (Baltimore, Montgomery, PG) procurement overlays need analyst review.",
    ruleSetVersion: "v1.2",
    ruleSetReviewed: "2026-03-30",
  },

  "District of Columbia": {
    id: "District of Columbia",
    short: "DC",
    tier: "District",
    posture: "Preference-decisive: CBE scoring and First Source obligations frequently outweigh technical differentials.",
    overview:
      "DC procurement centers on OCP with DSLBD-administered CBE preferences. CBE scoring uplift can be decisive on many evaluations — non-CBE bidders frequently lose on preference scoring alone.",
    context:
      "Common systems: OCP eSourcing, DSLBD CBE Portal, Department of Employment Services (First Source).",
    evaluationFactors: [
      { label: "DC business license", detail: "Required before contracting activity is recognized.", sensitivity: "high" },
      { label: "CBE certification", detail: "Certified Business Enterprise status — drives preference scoring (up to ~12 points).", sensitivity: "high" },
      { label: "First Source agreement", detail: "Required above threshold; obligates resident hiring effort and reporting.", sensitivity: "high" },
      { label: "Sub-contracting plan", detail: "35% to CBEs on many vehicles — must be defensible.", sensitivity: "high" },
      { label: "Resident-owned / longtime-resident posture", detail: "Additional preference categories layered onto CBE.", sensitivity: "moderate" },
    ],
    riskWatchlist: [
      { label: "Preference-driven losses", detail: "Non-CBE technical winners routinely lose on the preference total.", severity: "high" },
      { label: "First Source non-compliance", detail: "Reporting and hiring obligations affect staffing economics post-award.", severity: "high" },
      { label: "Living Wage Act exposure", detail: "Service contracts trigger living-wage obligations that affect rates.", severity: "med" },
    ],
    assessmentImpact: {
      eligibility: "Eligibility is rarely the gate — preference math reshapes the entire competitive ordering.",
      compliance: "First Source and sub-contracting plan integrity drive post-award compliance posture.",
      competitiveness: "Without CBE status or a strong CBE teaming plan, competitive positioning collapses on most DC evaluations.",
      confidence: "Lower for non-CBE primes — preference arithmetic dominates outcomes more than technical confidence suggests.",
      nextActions: [
        "Pursue CBE teaming partner with substantive (not nominal) scope",
        "Plan First Source posture: hiring sources, reporting cadence, and supervisor accountability",
        "Confirm sub-contracting plan can realistically reach 35% CBE participation",
      ],
    },
    scoringCues: [
      { category: "Jurisdiction-Specific Fit", direction: "drag", cue: "Non-CBE posture materially drags DC-specific fit even when technical capability is strong." },
      { category: "Competitive Positioning", direction: "drag", cue: "Without a CBE teaming structure, competitive positioning is structurally disadvantaged." },
      { category: "Bid Burden vs Value", direction: "drag", cue: "First Source and living-wage obligations raise effective bid burden — factor into pricing review." },
    ],
    intakeCallout:
      "District of Columbia scope detected. CBE preference math and First Source obligations frequently outweigh technical differentials. Confirm CBE posture (own or partner) before scoring.",
    reportCallout:
      "DC procurements are preference-decisive. A technically strong, CBE-light proposal is usually outscored on preference points alone. Treat CBE teaming as a competitiveness signal, not a checkbox.",
    reminders: [
      "Preference point structures vary by solicitation — verify the exact scoring sheet.",
      "First Source obligations affect post-award economics, not just compliance.",
      "Resident-owned and longtime-resident categories stack additional preference.",
    ],
    coverageNote:
      "MVP coverage emphasizes OCP and DSLBD patterns. Independent agencies (WMATA, DC Water, DC Housing Authority) operate under their own rules and require analyst overlay.",
    ruleSetVersion: "v1.3",
    ruleSetReviewed: "2026-04-05",
  },

  Virginia: {
    id: "Virginia",
    short: "VA",
    tier: "State",
    posture: "VPPA-driven; SWaM relevance varies, VITA SEC501 controls dominate IT scopes.",
    overview:
      "Virginia procurement is governed by the VPPA, with VITA centralizing IT acquisitions. The SWaM program provides a preference structure for small, women-owned, and minority firms.",
    context:
      "Common systems: eVA, VITA Supply Chain Management, SWaM Directory.",
    evaluationFactors: [
      { label: "Active eVA registration", detail: "Vendor profile current; transaction fees factored into pricing.", sensitivity: "high" },
      { label: "SWaM certification", detail: "Where preference applies; tied to size standards and recertification cadence.", sensitivity: "moderate" },
      { label: "VITA SEC501 control mapping", detail: "IT scopes require mapping to Virginia's information security standard.", sensitivity: "high" },
      { label: "Micro-business set-asides", detail: "Under $10K — meaningful at task-order velocity.", sensitivity: "low" },
      { label: "Local presence", detail: "Place-of-performance variation across NoVA, Richmond, Hampton Roads matters.", sensitivity: "moderate" },
    ],
    riskWatchlist: [
      { label: "SEC501 mapping gaps on IT scopes", detail: "Incomplete mapping drags compliance readiness and elongates award timing.", severity: "high" },
      { label: "eVA transaction fees", detail: "Affect pricing posture; surprising on thin-margin awards.", severity: "low" },
      { label: "SWaM size-standard recertification timing", detail: "Lapses are an avoidable disqualifier.", severity: "med" },
      { label: "Prevailing wage on certain public works", detail: "Project-specific exposure on construction-adjacent scopes.", severity: "med" },
    ],
    assessmentImpact: {
      eligibility: "Eligibility is straightforward on commodity buys; IT scopes require SEC501 mapping clarity before eligibility is meaningful.",
      compliance: "VITA SEC501 posture is the dominant compliance signal on IT — comparable to CMMC on the federal side.",
      competitiveness: "SWaM preference is real but rarely decisive on its own; regional presence and VITA performance history matter more.",
      confidence: "Generally moderate-to-high; lower on multi-agency IT scopes until VITA pathway is confirmed.",
      nextActions: [
        "Confirm eVA registration and SWaM recertification window",
        "For IT scopes, map proposed controls to VITA SEC501 explicitly",
        "Confirm place-of-performance and any region-specific staffing assumptions",
      ],
    },
    scoringCues: [
      { category: "Compliance Readiness", direction: "drag", cue: "Missing SEC501 control mapping drags readiness on any VITA-routed IT scope." },
      { category: "Jurisdiction-Specific Fit", direction: "uplift", cue: "SWaM certification plus regional staffing footprint typically lifts Virginia-specific fit." },
      { category: "Bid Burden vs Value", direction: "uncertainty", cue: "eVA fees and place-of-performance assumptions should be confirmed before final pricing." },
    ],
    intakeCallout:
      "Virginia scope detected. For IT scopes, VITA SEC501 control mapping should be reviewed before scoring compliance. SWaM relevance depends on solicitation-specific preference language.",
    reportCallout:
      "Virginia outcomes split cleanly between commodity buys (straightforward) and VITA-routed IT scopes (SEC501-dominant). Treat them as different evaluation environments inside the same jurisdiction.",
    reminders: [
      "VITA pathway and agency-direct buying have different rule weights — confirm routing.",
      "SWaM size standards change; partner currency is not assumed.",
      "Regional differences in NoVA vs. Richmond vs. Hampton Roads affect staffing economics.",
    ],
    coverageNote:
      "MVP coverage emphasizes VITA-routed IT and state-level commodity patterns. Higher-education systems (UVA, VT) and county procurement need analyst overlay.",
    ruleSetVersion: "v1.2",
    ruleSetReviewed: "2026-03-22",
  },
};

/* ------------------------------------------------------------------ */
/*  Rule notes — modular knowledge units                               */
/* ------------------------------------------------------------------ */

const N = (n: Omit<RuleNote, "jurisdiction"> & { jurisdiction: Jurisdiction }): RuleNote => n;

export const RULE_NOTES: RuleNote[] = [
  // --- Federal ---
  N({
    id: "fed-sam-active",
    jurisdiction: "Federal",
    category: "registrations",
    title: "SAM.gov registration must be active through award",
    summary:
      "Federal awards require an active SAM.gov registration at award time. Lapsed reps & certs are the most common award-stage disqualifier.",
    caution:
      "Renewal cycles can collide with proposal periods. Treat 60-day renewal windows as a hard project task, not an admin chore.",
    assessmentImpact:
      "Drives Eligibility Fit and contributes to Compliance Readiness. A lapsed SAM record materially lowers confidence in the final recommendation.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Erin Mahoney",
    reviewedInitials: "EM",
    lastReviewed: "2026-04-08",
    version: "v1.3",
  }),
  N({
    id: "fed-set-aside",
    jurisdiction: "Federal",
    category: "preferences",
    title: "Set-aside claims must be independently verifiable",
    summary:
      "8(a), HUBZone, WOSB/EDWOSB, and SDVOSB claims should be verifiable in SBA systems (DSBS, VetCert, WOSB Repository) before counting them toward eligibility.",
    caution: "Self-certifications on regulated set-asides are no longer accepted in most programs.",
    assessmentImpact:
      "Affects Eligibility Fit and Competitive Positioning. Mis-claimed status invites size protest and award reversal.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Daniel Park",
    reviewedInitials: "DP",
    lastReviewed: "2026-04-10",
    version: "v1.4",
  }),
  N({
    id: "fed-cmmc",
    jurisdiction: "Federal",
    category: "compliance",
    title: "CMMC posture on DoD scopes",
    summary:
      "DoD scopes increasingly require CMMC Level 2 or Level 3 readiness. Posture is binary in evaluation: either the level is met or the proposal is non-responsive.",
    caution: "C3PAO assessment lead times are long; planning at proposal time is usually too late.",
    assessmentImpact: "Drives Compliance Readiness. Gaps materially lower confidence on regulated scopes.",
    relevance: "high",
    maturity: "curated",
    reviewedBy: "Linh Tran",
    reviewedInitials: "LT",
    lastReviewed: "2026-03-30",
    version: "v0.9",
    reviewNeeded: true,
  }),
  N({
    id: "fed-889",
    jurisdiction: "Federal",
    category: "compliance",
    title: "Section 889 supply-chain certifications",
    summary:
      "Prohibited covered telecommunications equipment must not appear in the contractor's or any subcontractor's supply chain. Certifications are required across the team.",
    assessmentImpact: "Compliance Readiness gate. Late discovery of non-compliant gear is a common award-stage disqualifier.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Erin Mahoney",
    reviewedInitials: "EM",
    lastReviewed: "2026-02-18",
    version: "v1.1",
  }),
  N({
    id: "fed-oci",
    jurisdiction: "Federal",
    category: "caution",
    title: "Organizational Conflict of Interest screening",
    summary:
      "Where the firm performs adjacent advisory or implementation work for the same agency, an OCI mitigation plan is frequently required.",
    assessmentImpact: "Affects Competitive Positioning and confidence; unresolved OCI is a soft no-bid signal.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Daniel Park",
    reviewedInitials: "DP",
    lastReviewed: "2026-01-25",
    version: "v0.7",
  }),

  // --- Ohio ---
  N({
    id: "oh-odot-prequal",
    jurisdiction: "Ohio",
    category: "eligibility",
    title: "ODOT prequalification by work category",
    summary:
      "ODOT consultant selection requires current prequalification by work category. Without it, the firm is not eligible to be evaluated regardless of capability.",
    assessmentImpact: "Eligibility Fit gate for ODOT-adjacent scopes.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Rachel Hill",
    reviewedInitials: "RH",
    lastReviewed: "2026-03-21",
    version: "v1.2",
  }),
  N({
    id: "oh-edge",
    jurisdiction: "Ohio",
    category: "preferences",
    title: "EDGE participation should be substantive",
    summary:
      "Ohio EDGE participation is meant to reflect real scope and economics. Nominal pass-through arrangements rarely satisfy reviewers and may be deemed non-responsive.",
    caution: "Plan EDGE scope and pricing posture before pursuit, not after award notice.",
    assessmentImpact: "Affects Jurisdiction-Specific Fit and Competitive Positioning.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Rachel Hill",
    reviewedInitials: "RH",
    lastReviewed: "2026-03-15",
    version: "v0.8",
  }),
  N({
    id: "oh-resident",
    jurisdiction: "Ohio",
    category: "competitive",
    title: "Resident bidder preference (R.C. 125.09)",
    summary:
      "Out-of-state primes may face a measurable competitive disadvantage on price evaluations. Local teaming can neutralize this on many buys.",
    assessmentImpact: "Affects Competitive Positioning on price-weighted evaluations.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Rachel Hill",
    reviewedInitials: "RH",
    lastReviewed: "2026-03-18",
    version: "v0.9",
  }),
  N({
    id: "oh-packaging",
    jurisdiction: "Ohio",
    category: "compliance",
    title: "ODOT packaging strictness",
    summary:
      "ODOT submissions are routinely deemed non-responsive over packaging and section-ordering issues. Treat formatting as its own compliance vector.",
    assessmentImpact: "Compliance Readiness drag — independent of underlying capability.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Rachel Hill",
    reviewedInitials: "RH",
    lastReviewed: "2026-03-22",
    version: "v1.1",
  }),
  N({
    id: "oh-prevailing-wage",
    jurisdiction: "Ohio",
    category: "compliance",
    title: "Prevailing wage on public improvement",
    summary:
      "ORC 4115 prevailing-wage exposure applies on public-improvement projects above threshold. Affects pricing and post-award reporting.",
    assessmentImpact: "Bid Burden vs Value — affects pricing posture and effective margin.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Rachel Hill",
    reviewedInitials: "RH",
    lastReviewed: "2026-02-28",
    version: "v0.6",
  }),

  // --- New York ---
  N({
    id: "ny-passport",
    jurisdiction: "New York",
    category: "registrations",
    title: "NYC PASSPort profile is a functional prerequisite",
    summary:
      "PASSPort vendor profile completeness is treated as a baseline by NYC agencies. Incomplete profiles routinely block award independent of evaluation rank.",
    caution: "PASSPort 'completeness' is interpreted strictly — empty optional sections are sometimes flagged.",
    assessmentImpact: "Eligibility Fit and Compliance Readiness on NYC scopes. Reduces confidence until verified.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Sara Greene",
    reviewedInitials: "SG",
    lastReviewed: "2026-04-03",
    version: "v1.4",
  }),
  N({
    id: "ny-vendex",
    jurisdiction: "New York",
    category: "registrations",
    title: "VENDEX principal questionnaire freshness",
    summary:
      "VENDEX principal entries must be current. Stale principal data on NYC scopes is a common late-stage award blocker.",
    assessmentImpact: "Compliance Readiness drag on NYC scopes.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Sara Greene",
    reviewedInitials: "SG",
    lastReviewed: "2026-03-29",
    version: "v1.2",
  }),
  N({
    id: "ny-mwbe",
    jurisdiction: "New York",
    category: "subcontracting",
    title: "M/WBE utilization goals on NYC scopes",
    summary:
      "30% utilization goals are common on NYC solicitations. Waivers are rare. Plan substantive M/WBE participation early.",
    caution: "Late M/WBE roster construction routinely lowers scoring confidence and invites scrutiny.",
    assessmentImpact: "Competitive Positioning and Compliance Readiness on NYC scopes.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Sara Greene",
    reviewedInitials: "SG",
    lastReviewed: "2026-04-01",
    version: "v1.3",
  }),
  N({
    id: "ny-iran",
    jurisdiction: "New York",
    category: "compliance",
    title: "Iran Divestment Act certification",
    summary:
      "Bidders certify they are not on the prohibited entities list. Expired certifications block award even on otherwise compliant proposals.",
    assessmentImpact: "Compliance Readiness gate on state scopes.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Sara Greene",
    reviewedInitials: "SG",
    lastReviewed: "2026-02-12",
    version: "v0.8",
  }),
  N({
    id: "ny-living-wage",
    jurisdiction: "New York",
    category: "compliance",
    title: "Living Wage and prevailing wage exposure",
    summary:
      "NYC Living Wage Law and prevailing wage on construction and certain services materially affect rates and post-award reporting.",
    assessmentImpact: "Bid Burden vs Value.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Sara Greene",
    reviewedInitials: "SG",
    lastReviewed: "2026-03-05",
    version: "v0.7",
  }),
  N({
    id: "ny-tier-distinction",
    jurisdiction: "New York",
    category: "caution",
    title: "State vs NYC are different procurement regimes",
    summary:
      "Treat NYS OGS and NYC procurement as distinct. Compliance, M/WBE math, and administrative readiness differ materially.",
    assessmentImpact: "Reduces confidence whenever the tier is unclear in the solicitation context.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Sara Greene",
    reviewedInitials: "SG",
    lastReviewed: "2026-04-04",
    version: "v1.1",
  }),

  // --- Maryland ---
  N({
    id: "md-mbe-goal",
    jurisdiction: "Maryland",
    category: "subcontracting",
    title: "MBE goal arithmetic and partner currency",
    summary:
      "State MBE goals typically run 25–29%. Partner certifications must be current at submission; reviewers verify against the MDOT directory.",
    assessmentImpact: "Competitive Positioning and Compliance Readiness.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Marcus Bell",
    reviewedInitials: "MB",
    lastReviewed: "2026-03-31",
    version: "v1.2",
  }),
  N({
    id: "md-gfe",
    jurisdiction: "Maryland",
    category: "compliance",
    title: "Good-faith effort documentation must be contemporaneous",
    summary:
      "When MBE goals are not met, contemporaneous good-faith effort documentation (outreach logs, partner solicitations, responses) is required. Reconstructed documentation rarely survives protest.",
    caution: "Begin logging outreach the day pursuit decision is made — not at proposal time.",
    assessmentImpact: "Compliance Readiness; thin documentation is a primary protest vector.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Marcus Bell",
    reviewedInitials: "MB",
    lastReviewed: "2026-03-30",
    version: "v1.0",
  }),
  N({
    id: "md-emma",
    jurisdiction: "Maryland",
    category: "registrations",
    title: "eMMA + SDAT good standing",
    summary:
      "Active eMMA registration plus SDAT good standing are baseline gates. Lapses are silent until award-stage verification.",
    assessmentImpact: "Eligibility Fit gate.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Marcus Bell",
    reviewedInitials: "MB",
    lastReviewed: "2026-03-12",
    version: "v1.1",
  }),
  N({
    id: "md-bpw",
    jurisdiction: "Maryland",
    category: "timelines",
    title: "Board of Public Works approval timing",
    summary:
      "Awards above threshold must clear BPW. This adds calendar risk for prime contractors and downstream subcontracting plans.",
    assessmentImpact: "Affects confidence on ramp-up timing.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Marcus Bell",
    reviewedInitials: "MB",
    lastReviewed: "2026-02-25",
    version: "v0.7",
  }),

  // --- DC ---
  N({
    id: "dc-cbe-preference",
    jurisdiction: "District of Columbia",
    category: "preferences",
    title: "CBE preference scoring is frequently decisive",
    summary:
      "CBE certification typically attracts ~12 preference points in scoring. Non-CBE primes often lose to CBE bidders on preference math even when technically stronger.",
    caution: "Treat CBE teaming as a competitiveness signal, not a checkbox.",
    assessmentImpact: "Competitive Positioning and Jurisdiction-Specific Fit.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Anika Patel",
    reviewedInitials: "AP",
    lastReviewed: "2026-04-06",
    version: "v1.3",
  }),
  N({
    id: "dc-first-source",
    jurisdiction: "District of Columbia",
    category: "compliance",
    title: "First Source hiring agreement",
    summary:
      "Projects above threshold require First Source agreements with the Department of Employment Services, obligating resident hiring effort and reporting.",
    assessmentImpact: "Compliance Readiness and Bid Burden vs Value — affects post-award staffing economics.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Anika Patel",
    reviewedInitials: "AP",
    lastReviewed: "2026-03-28",
    version: "v1.1",
  }),
  N({
    id: "dc-subplan",
    jurisdiction: "District of Columbia",
    category: "subcontracting",
    title: "35% CBE sub-contracting plan",
    summary:
      "Many DC vehicles expect 35% CBE participation. The plan must be defensible by scope and economics, not nominal pass-through.",
    assessmentImpact: "Compliance Readiness and Competitive Positioning.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Anika Patel",
    reviewedInitials: "AP",
    lastReviewed: "2026-04-02",
    version: "v1.2",
  }),
  N({
    id: "dc-license",
    jurisdiction: "District of Columbia",
    category: "licensing",
    title: "DC business license & corporate registration",
    summary:
      "DC business license and corporate registration must be in place before contracting activity is recognized.",
    assessmentImpact: "Eligibility Fit gate.",
    relevance: "high",
    maturity: "curated",
    reviewedBy: "Anika Patel",
    reviewedInitials: "AP",
    lastReviewed: "2026-02-20",
    version: "v0.8",
  }),
  N({
    id: "dc-living-wage",
    jurisdiction: "District of Columbia",
    category: "compliance",
    title: "Living Wage Act exposure",
    summary:
      "Service contracts trigger living-wage obligations that affect labor rates and effective margin.",
    assessmentImpact: "Bid Burden vs Value.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Anika Patel",
    reviewedInitials: "AP",
    lastReviewed: "2026-03-14",
    version: "v0.7",
  }),

  // --- Virginia ---
  N({
    id: "va-sec501",
    jurisdiction: "Virginia",
    category: "compliance",
    title: "VITA SEC501 control mapping on IT scopes",
    summary:
      "VITA-routed IT scopes require explicit mapping to Virginia's SEC501 information security standard. Comparable in weight to CMMC on the federal side.",
    caution: "Treat SEC501 mapping as a proposal artifact, not a post-award task.",
    assessmentImpact: "Compliance Readiness drag if absent; lifts confidence when present and current.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Jeremy Foster",
    reviewedInitials: "JF",
    lastReviewed: "2026-03-24",
    version: "v1.2",
  }),
  N({
    id: "va-swam",
    jurisdiction: "Virginia",
    category: "preferences",
    title: "SWaM certification and size-standard timing",
    summary:
      "SWaM certification is tied to size standards and has its own recertification cadence. Lapses are a common avoidable disqualifier on preference-driven evaluations.",
    assessmentImpact: "Jurisdiction-Specific Fit on preference-driven solicitations.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Jeremy Foster",
    reviewedInitials: "JF",
    lastReviewed: "2026-03-18",
    version: "v0.9",
  }),
  N({
    id: "va-eva-fees",
    jurisdiction: "Virginia",
    category: "compliance",
    title: "eVA transaction fees affect pricing",
    summary:
      "eVA transaction fees can surprise thin-margin bidders. Factor into pricing review before submission.",
    assessmentImpact: "Bid Burden vs Value.",
    relevance: "low",
    maturity: "curated",
    reviewedBy: "Jeremy Foster",
    reviewedInitials: "JF",
    lastReviewed: "2026-02-19",
    version: "v0.6",
  }),
  N({
    id: "va-region",
    jurisdiction: "Virginia",
    category: "local-participation",
    title: "Regional differences (NoVA / Richmond / Hampton Roads)",
    summary:
      "Staffing economics, labor markets, and preferred teaming partners differ materially across Virginia regions. Place-of-performance assumptions should be explicit.",
    assessmentImpact: "Competitive Positioning and confidence.",
    relevance: "medium",
    maturity: "draft",
    reviewedBy: "Jeremy Foster",
    reviewedInitials: "JF",
    lastReviewed: "2026-01-30",
    version: "v0.4",
    reviewNeeded: true,
  }),
  N({
    id: "va-routing",
    jurisdiction: "Virginia",
    category: "caution",
    title: "VITA pathway vs agency-direct buying",
    summary:
      "VITA-routed buys carry SEC501 weight and longer cycle times. Agency-direct commodity buys behave differently. Confirm routing before scoring compliance.",
    assessmentImpact: "Affects confidence — different rule sets apply depending on routing.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Jeremy Foster",
    reviewedInitials: "JF",
    lastReviewed: "2026-03-26",
    version: "v1.0",
  }),

  /* ---------------- Additional depth — Federal ---------------- */
  N({
    id: "fed-itar",
    jurisdiction: "Federal",
    category: "compliance",
    title: "ITAR / EAR export-control posture",
    summary:
      "Defense-articles and dual-use scopes trigger ITAR or EAR obligations. Foreign-national access controls and registration with DDTC are frequently in scope.",
    caution: "Cloud and remote-work assumptions can create inadvertent export exposure — verify before final architecture commits.",
    assessmentImpact: "Compliance Readiness gate on regulated scopes; missing controls lower confidence sharply.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Linh Tran",
    reviewedInitials: "LT",
    lastReviewed: "2026-02-22",
    version: "v0.8",
  }),
  N({
    id: "fed-cpars",
    jurisdiction: "Federal",
    category: "competitive",
    title: "CPARS depth shapes past-performance weight",
    summary:
      "Recent, in-scope CPARS ratings carry more evaluation weight than older or adjacent past performance. Three-to-five-year window is typical; agency-specific CPARS depth matters most.",
    assessmentImpact: "Competitive Positioning — thin CPARS coverage in the target agency narrows confidence even with strong commercial history.",
    relevance: "medium",
    maturity: "vetted",
    reviewedBy: "Daniel Park",
    reviewedInitials: "DP",
    lastReviewed: "2026-03-19",
    version: "v1.0",
  }),
  N({
    id: "fed-section-m",
    jurisdiction: "Federal",
    category: "competitive",
    title: "Section M criteria — not the SOW — drive scoring",
    summary:
      "Evaluators score against Section M factors and subfactors. Proposals that respond to the SOW narrative but miss Section M weighting routinely lose to less capable but better-aligned bidders.",
    assessmentImpact: "Competitive Positioning. Misalignment is a high-frequency, low-visibility loss pattern.",
    relevance: "high",
    maturity: "curated",
    reviewedBy: "Daniel Park",
    reviewedInitials: "DP",
    lastReviewed: "2026-04-01",
    version: "v0.9",
  }),

  /* ---------------- Additional depth — Ohio ---------------- */
  N({
    id: "oh-sos-standing",
    jurisdiction: "Ohio",
    category: "registrations",
    title: "Ohio Secretary of State good standing",
    summary:
      "Active SOS registration with current statutory agent must be in place before any award activity. Lapses are silent until contracting recognition fails.",
    assessmentImpact: "Eligibility Fit gate. Frequently missed by out-of-state primes.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Rachel Hill",
    reviewedInitials: "RH",
    lastReviewed: "2026-03-24",
    version: "v1.0",
  }),
  N({
    id: "oh-qbs",
    jurisdiction: "Ohio",
    category: "competitive",
    title: "QBS dynamics on ODOT consultant selection",
    summary:
      "ODOT consultant selection is qualifications-based. Price is negotiated post-shortlist, so technical narrative, key-personnel continuity, and SF330 quality drive the evaluation.",
    assessmentImpact: "Competitive Positioning — strong SF330 craft typically outperforms aggressive pricing posture.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Rachel Hill",
    reviewedInitials: "RH",
    lastReviewed: "2026-03-17",
    version: "v0.9",
  }),
  N({
    id: "oh-municipal-overlay",
    jurisdiction: "Ohio",
    category: "caution",
    title: "Municipal and higher-ed buyers diverge from DAS",
    summary:
      "Columbus, Cuyahoga County, and OSU/Kent State procurement carry their own preferences and packaging conventions. DAS patterns do not transfer cleanly.",
    assessmentImpact: "Reduces confidence whenever the buyer is non-DAS and not separately reviewed.",
    relevance: "medium",
    maturity: "draft",
    reviewedBy: "Rachel Hill",
    reviewedInitials: "RH",
    lastReviewed: "2026-02-08",
    version: "v0.4",
    reviewNeeded: true,
  }),

  /* ---------------- Additional depth — New York ---------------- */
  N({
    id: "ny-mocs",
    jurisdiction: "New York",
    category: "timelines",
    title: "MOCS contract registration timeline",
    summary:
      "NYC awards must clear Mayor's Office of Contract Services registration before work begins. Multi-month delays are common and affect ramp-up assumptions.",
    assessmentImpact: "Affects confidence on schedule commitments and revenue recognition timing.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Sara Greene",
    reviewedInitials: "SG",
    lastReviewed: "2026-03-20",
    version: "v0.9",
  }),
  N({
    id: "ny-sdvob",
    jurisdiction: "New York",
    category: "preferences",
    title: "NYS SDVOB participation goals",
    summary:
      "Service-Disabled Veteran-Owned Business goals are tracked at the state level alongside M/WBE. Goals are real and waivers infrequent.",
    assessmentImpact: "Competitive Positioning on NYS-level scopes.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Sara Greene",
    reviewedInitials: "SG",
    lastReviewed: "2026-03-11",
    version: "v0.8",
  }),
  N({
    id: "ny-authority-overlay",
    jurisdiction: "New York",
    category: "caution",
    title: "Authority and MTA procurement differ from OGS/OCP",
    summary:
      "Port Authority, MTA, and other public authorities operate under their own procurement rules and DBE/MBE structures. Do not transfer NYS or NYC assumptions.",
    assessmentImpact: "Reduces confidence whenever an authority is the buyer and a separate rule overlay is not applied.",
    relevance: "medium",
    maturity: "draft",
    reviewedBy: "Sara Greene",
    reviewedInitials: "SG",
    lastReviewed: "2026-02-15",
    version: "v0.5",
    reviewNeeded: true,
  }),

  /* ---------------- Additional depth — Maryland ---------------- */
  N({
    id: "md-vsbe",
    jurisdiction: "Maryland",
    category: "preferences",
    title: "VSBE participation goals layered with MBE",
    summary:
      "Veteran-Owned Small Business Enterprise goals are tracked alongside MBE on many state procurements. Compliance arithmetic is additive, not substitutive.",
    assessmentImpact: "Competitive Positioning and Compliance Readiness on state scopes.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Marcus Bell",
    reviewedInitials: "MB",
    lastReviewed: "2026-03-09",
    version: "v0.8",
  }),
  N({
    id: "md-protest",
    jurisdiction: "Maryland",
    category: "caution",
    title: "MBE shortfall is a primary protest vector",
    summary:
      "Even compliant primes are routinely protested when MBE good-faith effort documentation is thin or the partner roster appears nominal. Treat the participation story as a defensible narrative, not a numeric box.",
    assessmentImpact: "Lowers confidence on close evaluations until the participation narrative is independently reviewable.",
    relevance: "high",
    maturity: "vetted",
    reviewedBy: "Marcus Bell",
    reviewedInitials: "MB",
    lastReviewed: "2026-03-27",
    version: "v1.1",
  }),
  N({
    id: "md-living-wage",
    jurisdiction: "Maryland",
    category: "compliance",
    title: "State Living Wage on service contracts",
    summary:
      "Service contracts above threshold trigger Maryland Living Wage obligations. Affects labor rates and post-award reporting.",
    assessmentImpact: "Bid Burden vs Value.",
    relevance: "low",
    maturity: "curated",
    reviewedBy: "Marcus Bell",
    reviewedInitials: "MB",
    lastReviewed: "2026-02-26",
    version: "v0.6",
  }),

  /* ---------------- Additional depth — DC ---------------- */
  N({
    id: "dc-resident-stack",
    jurisdiction: "District of Columbia",
    category: "preferences",
    title: "Resident-owned / longtime-resident preference stacking",
    summary:
      "Resident-Owned Business and Longtime Resident Business categories stack additional preference points on top of CBE. The cumulative effect frequently exceeds technical differentials.",
    assessmentImpact: "Competitive Positioning — stack compounds against non-CBE primes.",
    relevance: "medium",
    maturity: "curated",
    reviewedBy: "Anika Patel",
    reviewedInitials: "AP",
    lastReviewed: "2026-03-15",
    version: "v0.9",
  }),
  N({
    id: "dc-authority-overlay",
    jurisdiction: "District of Columbia",
    category: "caution",
    title: "Independent authorities (WMATA, DC Water) operate separately",
    summary:
      "WMATA, DC Water, and DC Housing Authority do not follow OCP rules. Preferences, DBE goals, and award processes differ. Confirm buyer before applying DC rule pack.",
    assessmentImpact: "Reduces confidence when the buyer is an independent authority without a separate overlay.",
    relevance: "high",
    maturity: "draft",
    reviewedBy: "Anika Patel",
    reviewedInitials: "AP",
    lastReviewed: "2026-02-12",
    version: "v0.5",
    reviewNeeded: true,
  }),
  N({
    id: "dc-clean-hands",
    jurisdiction: "District of Columbia",
    category: "registrations",
    title: "Clean Hands certification",
    summary:
      "DC requires a Clean Hands certification (no outstanding tax or fee liability) before contracting. Expired certifications block award.",
    assessmentImpact: "Eligibility Fit gate.",
    relevance: "medium",
    maturity: "vetted",
    reviewedBy: "Anika Patel",
    reviewedInitials: "AP",
    lastReviewed: "2026-03-22",
    version: "v1.0",
  }),

  /* ---------------- Additional depth — Virginia ---------------- */
  N({
    id: "va-cdw",
    jurisdiction: "Virginia",
    category: "subcontracting",
    title: "VITA prime-vendor pathway constrains direct routes",
    summary:
      "Many VITA IT scopes are routed through prime IT staffing or integrator vehicles. Direct response by non-prime firms is frequently non-responsive even when capability is strong.",
    assessmentImpact: "Eligibility Fit and Competitive Positioning on VITA-routed scopes.",
    relevance: "high",
    maturity: "curated",
    reviewedBy: "Jeremy Foster",
    reviewedInitials: "JF",
    lastReviewed: "2026-03-29",
    version: "v1.0",
  }),
  N({
    id: "va-prevailing-wage",
    jurisdiction: "Virginia",
    category: "compliance",
    title: "Prevailing wage on public-works projects",
    summary:
      "Recent statutory updates extend prevailing wage exposure to certain public-works projects. Verify project-specific applicability before pricing.",
    assessmentImpact: "Bid Burden vs Value on construction-adjacent scopes.",
    relevance: "medium",
    maturity: "draft",
    reviewedBy: "Jeremy Foster",
    reviewedInitials: "JF",
    lastReviewed: "2026-02-05",
    version: "v0.4",
    reviewNeeded: true,
  }),
  N({
    id: "va-higher-ed",
    jurisdiction: "Virginia",
    category: "caution",
    title: "Higher-ed systems (UVA, VT) have independent procurement",
    summary:
      "Major Virginia higher-education systems operate restricted-vendor and decentralized procurement that does not mirror eVA conventions.",
    assessmentImpact: "Reduces confidence whenever the buyer is a higher-ed system without a separate overlay.",
    relevance: "medium",
    maturity: "draft",
    reviewedBy: "Jeremy Foster",
    reviewedInitials: "JF",
    lastReviewed: "2026-01-28",
    version: "v0.3",
    reviewNeeded: true,
  }),
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

export function rulesFor(jurisdiction: Jurisdiction): RuleNote[] {
  return RULE_NOTES.filter((r) => r.jurisdiction === jurisdiction);
}

export function profileFor(jurisdiction: Jurisdiction): JurisdictionProfile {
  return JURISDICTION_PROFILES[jurisdiction];
}
