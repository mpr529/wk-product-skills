---
name: evidence-review-workiva
description: >
  Use when someone needs to know what Workiva already knows about a problem
  area before planning new research or exploring solutions. Covers the UXR
  Research Repository (Google Drive) plus any prior research the user brings.
  Works standalone or inside the PDLC project lifecycle (prior-work and
  problem-discovery steps). Not for processing raw interview transcripts or
  planning new studies. Trigger phrases: "evidence review",
  "existing evidence review", "check prior research",
  "check for prior research", "search UXR", "what research exists",
  "prior research", "UXR research", "research repository",
  "has UXR studied this", "existing research", "check the research repo",
  "what do we know about", "review existing evidence".
---

# evidence-review-workiva

Run an existing evidence review for a problem area. This is the UX research
methodology of reviewing what's already known before planning primary research.

The skill searches two categories of prior evidence:

1. **Workiva's UXR Research Repository** -- a shared Drive folder with 150+
   studies from the UX research team (2019-present). Searched via the UXR
   tracker spreadsheet (read live through Google Drive MCP) and a complementary
   Drive search for non-tracked content.
2. **Other prior research** -- anything the user or team has from past work:
   customer interviews, competitor analyses, internal reports, third-party
   studies. Pulled in manually or via references.

The deliverable is an **evidence map** (supported findings, working
hypotheses, assumptions, contradictions) and a **prioritized learning
plan** -- not a bibliography of studies. Use uncertainty to decide what
to learn next.

---

## Portability

**When run from the PDLC repo** (detected by `wk-ai-product-lifecycle` in the
git remote origin URL, or `.active-project`/`.active-launch` + `lifecycle/`
folder as fallback):
- Resolves the active project/launch entity
- Reads existing artifacts for search context (`problem-discovery.md`,
  `prior-work.md`, `state.yaml`)
- Writes output to `<entity-folder>/artifacts/evidence-review.md`
- Records studies as references on the target step in `state.yaml`
- Follows the save routine in `lifecycle/CONTEXT-GIT.md` (present in that repo)

**When run outside the PDLC repo (standalone / plugin):**
- Asks the user to describe the problem area directly
- Presents findings in chat (no artifact written to disk)
- Offers to save a summary to a file if the user wants one

---

## Data handling

When writing any output that includes content from research artifacts, Drive
files, Jira, Gong, or any source with customer data, follow these rules:

- Never store customer or prospect names. Use industry + size: "a large
  financial services company"
- Never store names of customer/prospect contacts or study participants. Use
  role: "an accounting manager"
- Workiva employees (researchers, PMs, designers, study owners, doc authors)
  are not customer data. Name them — especially in **People worth talking to**
  — so the reader knows who to contact.
- Never store support ticket contents. Describe the issue pattern only.
- Never store financial figures tied to customers. Summarize directionally.
- Anonymized quotes are OK: "They need X" -- CSM, large insurance customer
- If restricted data appears (customer platform documents, credentials, SSNs),
  stop and tell the user.
- When unsure whether something is safe to include, ask the user before writing.

These rules apply regardless of whether output goes to the repo, to chat, or
to a user-requested file.

---

## Data sources

### UXR Research Repository

| Asset | ID | Purpose |
|---|---|---|
| Drive root folder | `0ABT1UQ-yRA78Uk9PVA` | Year-organized research folders |
| Tracker spreadsheet | `1oEsY6tfYhXhA4B-eF0gLEQ7AICEPki0fn3pkbVF4-IY` | UXR team's master study list (read live via MCP) |

The tracker spreadsheet is maintained by the UXR team and is the authoritative
source for study metadata. It has two tabs with different schemas:

**"recent" tab** (~20 studies, actively maintained):

| Column | Content |
|---|---|
| Title of Research | Study title |
| Description of Research | What the study explored |
| Key findings | Primary findings and recommendations |
| Link to Research Folder | Drive link to full artifacts |
| Artifact Type | Report/Summary, Slide Deck, etc. |
| Participant Type | External - User, Internal, etc. |
| Start Date / End Date | Study date range |
| Method | Discovery Interview, Concept Test, Usability Test, etc. |
| Researcher(s) | Who conducted the study |

**"archive" tab** (~136 studies, historical):

| Column | Content |
|---|---|
| Evidence | Study title |
| Solution/Product | Product area (GRC, Audit, ESG, etc.) |
| Feature/Product | Specific feature |
| Theme | Research theme |
| Description | What the study explored |
| Key findings | (column exists but may be sparse) |
| Artifact Type / Artifact Link | Report type and Drive link |
| Participant Type | External - User, Internal, etc. |
| User Type (role/persona) | Specific role studied |
| Participant Region | Geographic region |
| Study Start Date / Study End Date | Study date range |
| Research Method | Method used |
| Researchers / Collaborators | Who was involved |

Note the column name differences between tabs. When searching, match across
both schemas -- e.g., "Title of Research" (recent) and "Evidence" (archive)
are both the study title.

### Other prior research

The user may have additional sources: past discovery work, competitor analyses,
industry reports, internal explorations. The skill asks about these and can pull
them in if the user provides links or content.

---

## Step 0 -- Detect environment and resolve context

### Check for PDLC repo

Check the git remote origin URL for `wk-ai-product-lifecycle` (e.g.,
`git remote get-url origin` contains `wk-ai-product-lifecycle`). This is the
most reliable signal since it identifies the repo itself, not files that could
move. As a fallback (detached worktrees, forks), check for `.active-project` or
`.active-launch` AND a `lifecycle/` folder in the repo root.

If either check matches, this is a PDLC session.

**PDLC session:**

- **If invoked via hand-off** from another skill: reuse the entity and target
  step already resolved. Skip sync.
- **Otherwise**: check `.active-project` and `.active-launch`. If both absent,
  tell the user to run `project-open` or `launch-open` first. If both set, ask
  which entity this evidence review belongs to.
- Per `lifecycle/CONTEXT-GIT.md` (in that repo): redirect only if on `master`;
  otherwise fetch and merge `origin/context-branch`. Show the standard sync
  announcement.
- Determine the target step (named by user, else `current_step`; ask if
  ambiguous).

**Non-PDLC session (standalone / plugin):**

- Skip project/entity resolution. The skill runs standalone.

## Step 1 -- Check Google Drive access

This step determines what level of UXR repository access is available.

### 1a. Check for Drive MCP connector

Probe for Google Drive MCP tools (`search_files`, `read_file_content`). If the
tools are not available:

> You don't have a Google Drive connector in this session. I won't be able to
> read the UXR tracker spreadsheet or search for research artifacts.
>
> Here's the spreadsheet to browse manually:
> https://docs.google.com/spreadsheets/d/1oEsY6tfYhXhA4B-eF0gLEQ7AICEPki0fn3pkbVF4-IY/edit
>
> And the research folder:
> https://drive.google.com/drive/folders/0ABT1UQ-yRA78Uk9PVA
>
> To add the connector: add the Google Drive MCP server to your AI tool's
> settings. This gives you direct access to the research repository.

Record access level as `manual` and skip to Step 2. The user can paste content
or links they find manually.

### 1b. Check folder access (only when Drive MCP is available)

Attempt to read the tracker spreadsheet using `read_file_content` with
fileId `1oEsY6tfYhXhA4B-eF0gLEQ7AICEPki0fn3pkbVF4-IY`. If the call succeeds,
the user has access.

If the call fails or returns an error indicating no access:

> You have Google Drive connected but I can't read the UXR tracker spreadsheet.
> You may need to request access:
> https://docs.google.com/spreadsheets/d/1oEsY6tfYhXhA4B-eF0gLEQ7AICEPki0fn3pkbVF4-IY/edit
>
> You can paste study details manually and I'll work with what you share.

Record access level as `manual`.

Also check folder access by searching for a file in the research folder using
`search_files` with `fullText contains 'research'` (limit 1 result). This
confirms whether the user can access full research artifacts, not just the
tracker.

Record the access level:
- `full` -- Drive MCP available AND spreadsheet readable AND folder access
  confirmed
- `spreadsheet-only` -- Drive MCP available AND spreadsheet readable but no
  folder access
- `manual` -- Drive MCP unavailable or spreadsheet not accessible

## Step 2 -- Understand the problem area

**PDLC session:** read the current project's `state.yaml` to build context.
Specifically check:

1. **Project summary** (`summary` field) -- the high-level description of what
   the project is about.
2. **Prior Work step** (`steps.prior-work`) -- check `references` and
   `documents` for anything already captured (opportunity proposals, prior
   explorations, existing research links).
3. **Problem Discovery step** (`steps.problem-discovery`) -- check `references`,
   `documents`, and any existing `artifacts/problem-discovery.md` for a problem
   statement, customer segments, or evidence already gathered.

Use whatever exists to derive search terms. If the project is early (prior-work
or problem-discovery hasn't started), the summary alone is enough.

**Non-PDLC session:** ask the user to describe the problem area directly.

From all sources, derive **search terms**:

- **Product/solution area** (e.g., "GRC", "Audit", "ESG", "Documents", "AI",
  "Financial Reporting")
- **Topic keywords** (e.g., "permissions", "custom roles", "onboarding")
- **Optional filters**: method type, date range, participant type

Propose the search terms and let the user confirm or adjust.

## Step 3 -- Ask about other prior research and knowledge

Before searching the UXR repository, ask about written research *and*
undocumented knowledge:

> Foundational research includes more than published UXR studies.
>
> **Internal**
> - Past discovery work, interview notes, prototypes
> - Jira, Confluence, Gong, Google Docs
> - Who internally is likely to know a lot about this problem?
>   UXR, PMM, CSM, Support, Sales, Solutions Consulting, Engineering,
>   or domain SMEs?
>
> **External / market**
> - Competitor analyses, industry reports, market research, articles
>
> Share links, paste content, name people, or skip. If you skip, I will
> still treat missing stakeholder and market evidence as coverage gaps
> in the learning plan -- not as proof they don't exist.

If the user provides sources:
- Drive link + Drive MCP: `read_file_content`
- Confluence/Jira + Atlassian MCP: those tools
- Otherwise: accept pasted content
- Apply the data handling rules from this skill (see above)

If they name people rather than documents: record them for **People worth
talking to**. Do not interview them unless the user asks.

Hold additional sources and named SMEs for the output.

## Step 4 -- Search the UXR tracker spreadsheet

**If access level is `full` or `spreadsheet-only`:**

Read the tracker spreadsheet using `read_file_content` with
fileId `1oEsY6tfYhXhA4B-eF0gLEQ7AICEPki0fn3pkbVF4-IY`.

The spreadsheet will return as text containing both tabs. Parse both tabs and
match search terms against these fields (in priority order):

1. Study title (`Title of Research` on recent tab, `Evidence` on archive tab)
2. Key findings
3. Description
4. Product/solution area (`Solution/Product` on archive tab)
5. Theme (archive tab only)
6. Feature (`Feature/Product` on archive tab)

Rank by number of matching fields, then by recency (end date, then start date).

**If access level is `manual`:**

> I don't have access to the UXR tracker spreadsheet or Google Drive. Here's
> where to search manually:
>
> Tracker spreadsheet:
> https://docs.google.com/spreadsheets/d/1oEsY6tfYhXhA4B-eF0gLEQ7AICEPki0fn3pkbVF4-IY/edit
>
> Research folder:
> https://drive.google.com/drive/folders/0ABT1UQ-yRA78Uk9PVA
>
> You can paste anything relevant you find, or add the Google Drive connector
> and re-run.

Skip to Step 7 with whatever the user provides.

### Step 4b -- Complementary Drive search

When access level is `full`, always run a Drive search as a second pass after
the spreadsheet search. Do not ask whether to run it; just do it. Drive
surfaces content the spreadsheet cannot: non-UXR artifacts (business cases,
design reviews, competitor analyses, JTBD analyses, customer debriefs),
research artifacts whose content matches but whose title doesn't, and adjacent
project documents. The search is fast and the results are always additive, so
there is no reason to skip it.

When access level is `spreadsheet-only`, skip this step (the user can read
the tracker but not the research folder).

**Important -- do NOT use `parentId` for Drive searches.** The `parentId`
parameter only matches direct children of a folder, not nested contents. The
research repository uses a `year/quarter/project` folder hierarchy, so scoped
searches return almost nothing. Use unscoped `fullText contains '<keywords>'`
queries instead.

Search approach:
1. Use `search_files` with `fullText contains '<keywords>'` (no `parentId`)
2. Run 3-5 keyword queries covering the core topic terms
3. Deduplicate results by file ID
4. Filter to Google Docs, Slides, PDFs, and folders
5. Cross-reference against spreadsheet results to identify new findings
6. Present with a note that results may include non-research docs

## Step 5 -- Present results with depth choice

Show a compact results table combining spreadsheet matches, Drive search
results, and any user-provided prior research:

```
Found N studies in the UXR Research Repository + M additional sources:

| # | Source | Title | Method | Date | Product | Key findings (excerpt) |
|---|--------|-------|--------|------|---------|------------------------|
| 1 | UXR    | [Title](url) | ...    | ...  | ...     | ...                    |
| 2 | Drive  | [Title](url) | ...    | ...  | ...     | ...                    |
| 3 | User   | [Title](url) | ...    | ...  | ...     | ...                    |
```

Every source gets a link so users can go straight to the research.

- **Drive results / user-provided:** use `viewUrl` or the shared URL.
- **Tracker studies:** `read_file_content` strips the spreadsheet's
  hyperlinks -- the link columns come back as display text ("Project
  Folder", "Report"). Find the artifact with `search_files` by title
  (`title contains '<distinctive phrase>'`). UXR files often follow
  `ExecutiveSummary_<Study>_<Qn><yyyy>`, `Report_<Study>_...`, or
  `DRAFT_...`. Match researcher and date before trusting a hit.
- **Not found:** link the tracker spreadsheet and mark "(artifact not
  found -- see tracker row)". Never drop the source.

For more than ~5 tracker studies, run the title lookups in a subagent to
keep search results out of the main context.

If zero total results, say so and continue to Step 7 (evidence-gap path).
Still offer depth choice only if there is something to expand; otherwise
go straight to the evidence map and learning plan.

Offer three depth levels:

| Level | What it includes | Needs full access? |
|---|---|---|
| **Summary** | The table + evidence map (findings / hypotheses / assumptions / tensions) | No |
| **Key findings** (default) | Above + full key findings per study + prioritized learning plan | No |
| **Full context** | Above + read actual research artifacts from Drive | Yes (`full` access) |

Default to **Key findings**.

## Step 6 -- Resolve artifacts (Full context only)

Only available when access level is `full`.

For each study the user wants to explore deeper:

1. Reuse the artifact link found in Step 5, if any, and `read_file_content`
   with that file ID. (The spreadsheet's own link columns are not readable
   via MCP -- see Step 5.)
2. Otherwise: use `search_files` with `title contains`, then the study title
   as a `fullText contains` query (do NOT use `parentId` -- it only matches
   direct children, not nested folders)
3. If multiple results: prefer Google Docs/Slides over other formats, and prefer
   files in known research year folders
4. If not found: note it and fall back to spreadsheet metadata

**Data handling:** Apply this skill's data handling rules (see above). Extract
only thematic findings and method summaries. Never copy participant names,
company names, or raw customer quotes into the repo or output. When in doubt,
classify as sensitive and distill only.

## Step 7 -- Write output

### PDLC session

**If 3+ total sources found** (UXR + user-provided), write
`<entity-folder>/artifacts/evidence-review.md`.

Classify every important claim. Do not collapse hypotheses into findings.
Do not average contradictions into a single pattern. Certainty and Priority
are High / Medium / Low. Every High-priority row must be actionable. Put
undocumented SME knowledge in the learning plan as "talk to <Workiva employee
name>" (or role, if no name is known) rather than ignoring it. Link every
source a claim cites. Keep the per-source list with links even when the user
skips the depth choice -- the evidence map summarizes, the links let people
dig in.

```markdown
# Evidence Review -- <problem area>

> **Content class:** safe
> **Last reviewed:** <today>

## Search context

- Problem area: <from Step 2>
- Search terms: <product, theme, keywords>
- UXR studies found: N
- Drive search results: P
- Additional sources: M

## UXR Research Repository

### <Study 1 title> (<method>, <date>)

- **Link:** <research folder / artifact / Drive URL>
- **Product area:** <product>
- **Participant type:** <participant type>
- **Key findings:** <from spreadsheet or Drive artifact>
- **Relevance:** <1-2 sentences on why this matters>

### <Study 2 title> ...

## Additional prior research

### <Source title>

- **Source:** <where it came from>
- **Link:** <URL, if any>
- **Key findings:** <summary>
- **Relevance:** <1-2 sentences>

## Evidence map

### Supported findings
- <claim> -- [<source title>](<url>), [<source title>](<url>)

### Working hypotheses
- <claim> -- <what evidence exists, why it is incomplete>

### Assumptions / guesses
- <belief the team or sources treat as true> -- <little or no evidence>

### Tensions and contradictions
- Study A suggests ... / Study B suggests ...
- Possible explanation: different roles / markets / maturity / date
- What we need to learn to reconcile this

## Coverage

- **Internal:** UXR, other Workiva docs, stakeholder/SME knowledge
- **External / market:** competitors, industry reports, non-customers
- Call out imbalance, e.g. "substantial internal evidence about current
  customers, little evidence about alternative approaches or non-customers."

## Prioritized learning plan

| Learning question | Why it matters | Current evidence | Certainty | Priority | Suggested method |
|---|---|---|---|---|---|
| How do controllers currently reconcile X? | Core workflow assumption | 1 older study | Low | High | Customer interviews |
| Is this primarily an enterprise issue? | Affects target segment | Sales anecdotes | Low | Medium | Analytics + interviews |

## People worth talking to

| Person (Workiva employee) | Why they likely know this | Questions to ask |
|---|---|---|
| ... | ... | ... |
```

Pull names from the spreadsheet's researcher columns and Drive doc owners.
Skip the requesting user; they already know what they know.

**If 1-2 total sources**, skip the PDLC artifact. Still present the evidence
map and learning plan in chat (lighter touch). Add matching sources as
references on the target step.

**If 0 sources**, still present this same structure in chat (skip the
PDLC artifact unless the user asks for a file). Do **not** say the team
is breaking new ground.

> No directly relevant prior evidence was found in the sources searched.
> Treat this as a knowledge gap rather than evidence that the problem is
> new. Other explanations include different terminology, undocumented
> research, knowledge owned by another team, evidence in Gong / Jira /
> Support / analytics, studies that predate the repository, or the issue
> appearing only in adjacent research.

Put the team's current beliefs under Working hypotheses or Assumptions.
Build the learning plan from those gaps.

### Non-PDLC session (standalone / plugin)

Present the same content structure in chat. Offer to save to a file if the user
wants one.

## Step 8 -- Record in state.yaml + save (PDLC only)

_This step only runs when the PDLC repo is detected. Skip entirely in
standalone / plugin mode._

**If an artifact was written**: append to the target step's `documents:` list:

```yaml
{ label: "Evidence review -- <problem area>",
  path: artifacts/evidence-review.md,
  type: research, added: <today> }
```

**For each study surfaced**, offer to add a reference:

```yaml
{ label: "<study title>",
  url: "<drive-url or source-url>",
  type: research, added: <today>,
  source_type: google-doc, content_class: sensitive,
  summary: "<2-3 sentence summary>" }
```

Append to `log`:

```yaml
{ date: <today>, actor: evidence-review,
  event: "Evidence review for '<problem area>'.
          Found N UXR studies + P Drive results + M additional sources.
          Recorded K references on <step label>." }
```

Update `updated: <today>`.

Run the Save routine from `lifecycle/CONTEXT-GIT.md` (present in the PDLC repo).
Commit message: `project(<slug>): evidence review -- <problem area>`.

## Step 9 -- Orient

Tell the user:

- How many studies/sources were found and recorded
- Where the artifact landed (if written)
- The evidence map: what is supported vs hypothesized vs assumed, and any tensions
- The top learning-plan rows and who to talk to next
- Suggest next steps, e.g.:
  - "Feed these findings into `product-discovery-workiva` to ground your
    interview plan in what's already known"
  - "Prior research covers the admin persona but not end-users; plan interviews
    for that segment"
  - "No directly relevant prior evidence was found in the sources searched.
    Treat that as a knowledge gap, not proof the problem is new -- consider
    SMEs, adjacent research, and a first round of interviews."
  - _(PDLC only)_ "Add any additional prior work to the project with
    `project-add-file` or `project-add-reference`"

---

## Related skills

**Works anywhere:**
- `product-discovery-workiva` -- framework for running discovery (this skill
  feeds evidence context into discovery planning)

**Available in the PDLC repo:**
- `process-customer-feedback` -- processes raw transcripts/feedback into insights
  (use when you have a transcript to process, not a study to find)
- `project-add-reference` -- add a reference link to the project
- `project-add-file` -- add a file to the project (for additional research
  artifacts the user wants to include beyond what this skill finds)
- `project-prior-work` -- capture prior work context (evidence-review is a
  natural first step before broader prior-work capture)
