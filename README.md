# Bid Navigator AI

You are building a production-minded MVP web application called Contract Navigator.

You are not building a landing page, toy prototype, generic AI wrapper, or chatbot-first interface. You are building a serious B2B SaaS application for government contractors and procurement-adjacent teams who need structured bid / no-bid decision support. The product must feel credible, enterprise-ready, operationally useful, and architected for future scale.

This app is an AI-assisted government contract opportunity evaluation platform that helps a user decide whether to pursue a contract opportunity based on the solicitation, the contractor’s profile, jurisdiction-specific considerations, readiness factors, and visible risk indicators.

The application should support Federal, State, and selected Local contracting workflows, but for the MVP the initial supported jurisdictions are:
- Federal
- Ohio
- New York
- Maryland
- District of Columbia
- Virginia

The app must be designed as jurisdiction-aware from day one. Do not build this as a federal-only product with a few state labels added on top. The structure, navigation, data model, and assessment workflow should all reflect that different jurisdictions may have different rules, thresholds, preference systems, compliance expectations, and risk patterns.

The product positioning is:
“An AI-assisted bid / no-bid assessment platform for contractors pursuing Federal, State, and selected Local opportunities, with jurisdiction-aware screening, transparent scoring, and evidence-based recommendation support.”

The product is decision support, not legal advice, not a guaranteed win predictor, and not an autonomous procurement authority. It must present its recommendations in a transparent, structured, evidence-based way.

==================================================
PRODUCT PRINCIPLES
==================================================

Honor these principles throughout the build:

1. The app must feel like a real workflow product, not a prompt playground.
2. The user should be guided through a structured assessment journey.
3. The decision output should be explainable, not black-box.
4. The UI should communicate seriousness, trust, analytical clarity, and business credibility.
5. The app should be built front-end first with realistic seeded data and architecture that can later connect to backend logic, storage, AI extraction, rules engines, and reporting.
6. Do not use gimmicky “AI aesthetic” design patterns.
7. Do not reduce the app to a single chat window.
8. Favor clarity, hierarchy, form usability, data tables, scorecards, tabs, accordions, and executive summaries over novelty.
9. This MVP should validate workflow, user value, and information architecture while being visually polished enough to demo to real businesses.
10. Design for eventual multi-tenant SaaS expansion, even if the MVP remains single-organization in practice.

==================================================
TARGET USERS
==================================================

Primary users:
- Small and mid-sized government contractors
- Subcontractors evaluating whether to pursue teaming opportunities
- Proposal managers
- Capture managers
- Business development teams
- GovCon consultants / advisors
- Internal analysts reviewing opportunity fit

User goals:
- Save time by screening bad-fit opportunities earlier
- Identify disqualifiers before wasting bid resources
- Understand whether an opportunity aligns with capabilities and readiness
- See what is missing before deciding to pursue
- Generate a defensible internal bid / no-bid recommendation
- Compare opportunities over time
- Maintain contractor profiles that can be reused across assessments

==================================================
PRIMARY APP OBJECTS
==================================================

Design the app structure around these core entities:
- Users
- Organizations
- Contractor Profiles
- Opportunities
- Solicitation Documents
- Assessments
- Jurisdictions
- Rule Notes
- Reports
- Risk Flags
- Review Statuses

Reflect these entities in the information architecture, UI labels, and page organization.

==================================================
APP STRUCTURE
==================================================

Build a real multi-screen application with the following sections in the authenticated product:

- Dashboard
- Contractor Profiles
- Opportunity Reviews
- New Assessment
- Jurisdiction Rules
- Reports
- Settings

Also include:
- Login
- Sign up
- Forgot password
- Basic user/account menu
- Empty states
- Loading states
- Success states
- No-data states
- Error-state patterns

Use a left sidebar layout on desktop and a mobile-adaptive navigation pattern on smaller screens.

==================================================
VISUAL DIRECTION
==================================================

This must look like premium enterprise software for high-stakes business decisions.

Visual and UX direction:
- Clean, restrained, premium, modern
- Strong hierarchy, excellent spacing, highly legible
- Serious B2B SaaS design language
- Sophisticated neutral palette with one restrained accent color
- No loud gradients
- No purple AI-glow aesthetic
- No generic startup illustrations
- No playful consumer-app styling
- No overly rounded “bubble UI”
- No toy chatbot visuals
- Avoid symmetrical template look and generic feature-card layouts
- Use thoughtful tables, cards, panels, score bars, pills, tabs, and collapsible evidence sections
- Forms should feel calm, efficient, and trustworthy
- Reports should feel executive and analytical
- Responsive, desktop-first, but mobile-competent

The feeling should be somewhere between:
- enterprise SaaS
- analyst dashboard
- compliance workflow tool
- proposal intelligence software

Use realistic demo content throughout. Do not use lorem ipsum.

==================================================
AUTHENTICATION AND ROLE MODEL
==================================================

Create the following authentication screens:
- Sign in
- Create account
- Forgot password
- Reset password confirmation state

Even if fully mocked for MVP, the app architecture should be role-aware.

Create these role concepts:
- Admin
- Contractor User
- Analyst / Reviewer

Even if only one role is actively demonstrated, the app should feel ready for permissions later.

==================================================
DASHBOARD
==================================================

Build an executive dashboard that quickly tells the user what is happening in their pipeline.

Include:
- KPI cards:
  - Total assessments
  - Go decisions
  - No-go decisions
  - Pursue with caution decisions
  - Pending review
- Recent assessments table
- Quick action button: Start New Assessment
- Assessments by jurisdiction
- Common risk flags
- Upcoming deadlines / due dates
- Recent activity feed
- Assessment trend section
- Status distribution visualization
- “Profiles needing updates” or profile completeness card

The dashboard should feel useful, not decorative.

==================================================
CONTRACTOR PROFILES
==================================================

Create a full contractor profile management area.

Users should be able to:
- View all contractor profiles
- Create a new profile
- Edit a profile
- Open a detailed profile page
- Mark a default profile
- See profile completeness

Each contractor profile should support these fields:
- Legal business name
- DBA name
- UEI
- CAGE code
- Business type
- Socioeconomic certifications
- NAICS codes
- PSC codes
- Core capabilities
- Past performance summary
- Key differentiators
- Teaming / subcontracting preferences
- Geographic service area
- Employee count
- Annual revenue range
- Existing contract vehicles
- Licenses / special credentials
- Security clearances
- Compliance status notes
- Internal notes

Create:
- List view
- Card/list hybrid browsing
- Single profile detail page
- Edit form
- Completeness meter
- Reusable tags/chips for certifications and codes

Seed at least 3 realistic contractor profiles with different strengths and weaknesses.

==================================================
NEW ASSESSMENT WORKFLOW
==================================================

This is the core of the product and should receive the most design and UX attention.

Build a guided multi-step wizard with clear progression, context retention, and an enterprise workflow feel.

Use these steps:

Step 1: Select Contractor Profile
- Choose an existing contractor profile
- Search contractor profiles
- Quick-create a new profile inline if needed
- Show a summary panel of the selected profile

Step 2: Opportunity Intake
Fields:
- Opportunity title
- Solicitation number
- Agency / issuing entity
- Jurisdiction
- Opportunity type
- Contract type
- Set-aside type
- Estimated contract value
- Proposal due date
- Place of performance
- Prime or subcontract pursuit
- Incumbent known (yes/no)
- Incumbent name
- Required certifications
- Mandatory licenses
- Security clearance requirement
- Brief summary
- Notes from the user

Step 3: Solicitation Input
Include:
- Drag-and-drop file upload area
- Alternative text paste area
- Uploaded file list card
- Extraction / parsing status UI
- “Document processed” and “needs review” states
- Ability to continue with partial data

Supported as placeholder/mocked UX:
- PDF
- DOC / DOCX
- TXT

Step 4: Extracted Requirements Review
Present a structured review screen that shows what the system extracted or inferred from the solicitation:
- Eligibility requirements
- Scope and capability fit indicators
- Mandatory compliance requirements
- Required documents
- Experience / past performance expectations
- Teaming needs
- Staffing complexity
- Pricing complexity
- Timeline pressure
- Place-of-performance implications
- Jurisdiction-specific notes
- Unknowns / missing items needing human review

Use cards, accordions, and evidence rows. This should feel like an analyst workbench, not a chat reply.

Step 5: Assessment Output
Create a polished decision page that includes:
- Recommendation status:
  - GO
  - NO-GO
  - PURSUE WITH CAUTION
- Overall assessment score
- Readiness score
- Compliance score
- Capability fit score
- Competitiveness score
- Risk score
- Confidence indicator
- Short executive summary
- Detailed rationale
- Key strengths
- Key weaknesses
- Disqualifiers or possible disqualifiers
- Missing information
- Recommended next actions
- Save assessment action
- Export report action
- Send for internal review action

This output page should be one of the best-designed screens in the product.

==================================================
SCORING AND DECISION FRAMEWORK
==================================================

Do not present the recommendation as magic AI output.

The app must visibly show a structured assessment framework with scored categories. Include category cards or bars for:
- Eligibility Fit
- Capability Fit
- Past Performance Alignment
- Compliance Readiness
- Jurisdiction-Specific Fit
- Resource / Staffing Readiness
- Pricing / Execution Complexity
- Competitive Positioning
- Bid Burden vs Opportunity Value

For each category, show:
- A score or rating
- A short explanation
- Supporting evidence or notes
- A risk flag if weak
- A confidence / completeness cue where relevant

The recommendation should be understandable from the visible evidence.

==================================================
OPPORTUNITY REVIEWS
==================================================

Build a section for browsing completed and saved assessments.

Include:
- Table/list view
- Search
- Filters
- Sorting
- Recommendation filter
- Jurisdiction filter
- Date filter
- Status filter
- Ability to open full detail
- Ability to duplicate a prior assessment
- Ability to mark for review
- A useful detail page for each assessment

Seed at least 6 realistic example assessments across Federal, OH, NY, MD, DC, and VA.

Use mixed results:
- GO
- NO-GO
- PURSUE WITH CAUTION

Include realistic reasons such as:
- missing certification
- weak relevant past performance
- jurisdiction-specific compliance risk
- weak scope alignment
- staffing limitations
- compressed timeline
- unclear incumbent displacement chances
- high bid burden relative to likely value

==================================================
JURISDICTION RULES
==================================================

Build a dedicated jurisdiction section to make the product clearly multi-jurisdiction.

Create tabs or segmented navigation for:
- Federal
- Ohio
- New York
- Maryland
- District of Columbia
- Virginia

For each jurisdiction page include:
- Overview
- Procurement context
- Common eligibility or compliance considerations
- Bidder preference or certification-related considerations
- Risk reminders
- Common watch-outs
- Notes on solicitation-specific variation
- Placeholder rule panels for future expansion

Important:
Do not fabricate legal certainty.
Frame this area as structured guidance, configurable notes, and contextual reminders rather than legal advice.

This section should look expandable and strategic, not shallow.

==================================================
REPORTS
==================================================

Create a reports area that feels useful to both contractors and internal reviewers.

Include:
- Saved reports list
- Report preview cards
- Full report detail view
- Export button
- Trend summaries
- Common no-go reasons
- Common risk categories
- Assessments over time
- Jurisdiction mix
- Recommendation distribution
- “Most frequent readiness gaps” panel

This should feel like a management reporting area, not an afterthought.

==================================================
SETTINGS
==================================================

Create a robust settings area with these subsections:
- Organization settings
- User profile
- Notification preferences
- Default jurisdiction preferences
- Default contractor profile
- Assessment defaults
- Branding / white-label readiness
- Future integrations
- Security / access placeholders

Even if settings are mocked, they should look real and complete.

==================================================
ADMIN / FUTURE-READY STRUCTURE
==================================================

Structure the app so it can later support:
- User management
- Role-based permissions
- Rule management
- Assessment templates
- Knowledge / prompt configuration
- Analyst review queue
- Audit history
- Multi-organization support
- White-label deployment
- API and document processing integrations

Do not overbuild the backend, but make the interface and architecture obviously extensible.

==================================================
SEED DATA
==================================================

Use realistic demo data everywhere.

Seed:
- 3 contractor profiles minimum
- 6 assessments minimum
- multiple jurisdictions
- realistic agencies / entities
- credible contract titles
- believable contractor capability profiles
- believable score distributions
- believable risk flags
- realistic dates, statuses, and summaries

Do not use generic placeholders like “Company A” or “Project 1” unless absolutely necessary.

==================================================
UX DETAILS
==================================================

Apply strong product thinking:
- Multi-step progress indicator
- Sticky action areas where useful
- Search and filtering that feel practical
- Empty states with direction
- Inline helper text where needed
- Risk flags visually distinct but not alarmist
- Save draft and resume feel, even if mocked
- Good hierarchy on dense information screens
- Structured use of accordions, sections, tabs, evidence blocks, and summary panels
- Strong visual distinction between overview, evidence, and action areas

==================================================
NON-NEGOTIABLE GUARDRAILS
==================================================

Do not do any of the following:
- Do not make this primarily a chatbot
- Do not make it a landing page first and app second
- Do not use lorem ipsum
- Do not use a flashy AI aesthetic
- Do not present legal advice as certain
- Do not imply guaranteed win prediction
- Do not hide the reasoning behind the recommendation
- Do not oversimplify jurisdiction handling
- Do not make every page look like the same dashboard card layout
- Do not create a shallow or decorative version of the product

==================================================
BUILD PRIORITY ORDER
==================================================

If you need to make tradeoffs, prioritize in this order:
1. New Assessment workflow
2. Assessment Output screen
3. Contractor Profiles
4. Dashboard
5. Opportunity Reviews
6. Jurisdiction Rules
7. Reports
8. Settings

==================================================
DELIVERABLE EXPECTATION
==================================================

Deliver a polished, multi-screen, clickable MVP application with:
- excellent product structure
- strong visual hierarchy
- realistic seeded data
- serious enterprise UX
- workflow credibility
- clear navigation
- thoughtful information architecture
- future-ready app structure

This should look like a genuine software product someone could demo to early customers, advisors, partners, or internal stakeholders.

Final instruction:
Act like a senior product designer, senior SaaS engineer, and top-tier UX architect building the first serious version of a category-defining government contract decision-support platform. Make sharp product decisions. Preserve seriousness. Optimize for clarity, trust, and workflow quality.

Why this version is better

This version is stronger because it gives Lovable explicit context, app philosophy, user roles, information architecture, UX priorities, seed-data expectations, and guardrails on what not to build, which aligns with documented best practices for structured prompting and context-rich project setup. It also directly addresses the known risk in your current concept — that the product can drift into “helpful advisory assistant” territory instead of a rules-aware, evidence-based decision engine — by forcing visible scoring, workflow structure, and explainability into the app definition.Memory+4

Best use

Use this as the first foundation prompt, then follow it with narrower refinement prompts by module, because Lovable’s own guidance still recommends building with clear systems and components rather than expecting one giant prompt to perfectly finalize everything in one shot. For your product, the best follow-up prompts after generation will likely target the New Assessment wizard, the assessment results page, and the jurisdiction rules experience, since those are the highest-value differentiators in Contract Navigator.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://bidnavigator.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/4cfc3f4c-2525-4b69-b39a-291d3350daba).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
