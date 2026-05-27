---
name: loading-interaction-auditor
description: Audit and design the loading and "thinking" states in a prototype — spinners, progress bars, skeleton screens, AI thinking indicators, "Generating…" messages, "Refining with AI" sequences, and any other waiting experience — and produce a prioritized, plain-English report of what is working, what is missing, and concrete fixes. Use this whenever the user wants to review, critique, improve, or design a waiting experience, especially one where AI is doing the work. Trigger on phrases like "review the loading", "audit this spinner", "improve this loading UX", "the wait feels bad", "design a loading state for X", "look at how this AI thinking indicator works", "is this loading good", "should the AI show its reasoning here", or any mention of a specific loading / progress / thinking / generating interaction in a file the user has shared. Also trigger when the user shares a prototype and asks for general UX review and a loading state is one of the salient interactions.
---

# Loading Interaction Auditor

## Who this skill is for and what it produces

This skill has two modes:

- **Audit mode** — the user has an existing prototype with one or more loading interactions and wants to know what's working, what's missing, and what to change. The audit follows the steps below and produces a structured report.
- **Design mode** — the user is designing a new loading interaction from scratch ("how should the loading state work for our new AI-powered Summarize feature?") and wants guidance on what to build. In this mode, work through the same two questions and time bands, but skip the locate-and-describe steps. Write the output as a *design recommendation* — reuse the Output Format section, but reframe "what's working" as "the shape I'd recommend" and "what to change" as "the specific things to include and why."

Two audiences read the output:

1. The person running the audit or doing the design (often a designer or PM) wants a prioritized list of decisions.
2. The engineer or product person who has to act on it wants every recommendation to come with plain-English reasoning — *why* this matters, not just *what* to do.

Write for audience 2. Audience 1 also benefits from explicit reasoning, because they'll have to explain the decisions to a stakeholder later. Avoid UX jargon unless you define it inline the first time it appears. For example, the first time the word "skeleton screen" appears, write "use a skeleton screen (a grey placeholder shaped like the final result)". Other terms that need inline definitions on first use: *indeterminate* (a spinner with no end in sight, so the user can't tell how long they'll wait); *determinate* (a progress bar with a real percentage); *labor illusion* (deliberately adding visible work so a result feels earned rather than guessed); *semantic skeleton* (a placeholder that's the actual content being processed, faded out — better than a generic grey block when you have something meaningful to show).

## The two questions every loading interaction has to answer

Most bad loading UX comes from skipping one of these two questions. Always answer both before writing recommendations.

**Question 1 — How long is the wait, really?**
Match the design to the length. A 200ms wait should not get a spinner (it will flash and look broken). A 5-minute wait must not lock the UI (the user will leave). The time band is the primary lens.

**Question 2 — Should this wait exist, or be longer than it has to be?**
Counterintuitive, but real. For AI features, the wait is sometimes doing trust work, not compute work. Hiding the AI's reasoning makes the result feel magical, and magic erodes trust over time because the user cannot predict what they cannot see. Slowing down to show the work is sometimes a deliberate feature. See the dedicated section below.

## Question 1 — Time bands and what they want

These bands are synthesized from NN/g, Jakob Nielsen's Think-Time UX article, Telerik's AI loading patterns, Pencil & Paper's loading feedback guide, and Smart Interface Design Patterns. They mostly agree; where they differ, the choice below takes the user-protective option.

### Under 1 second — no indicator
A spinner that flashes for 300ms is worse than nothing. The user perceives "something glitched" rather than "something happened." Use immediate visual confirmation instead (button depresses, field highlights, row shifts). The exception is if this action is the last step of a long workflow — then a brief 1-second labor illusion can give the moment weight. Almost never applies to AI.

### 1–3 seconds — looped indicator with context
A spinner alone is OK here, but a spinner *with a one-line label of what is happening* ("Generating recommendations…") is much better. Skeleton screens (grey placeholders shaped like the final result) work better still when the result has a known shape. Avoid percentage bars — they look broken when they finish in under 3 seconds.

### 3–10 seconds — contextual progress and a sense of motion
The user has time to wonder if it broke. Show what the system is currently doing in words ("Reading the policy document… cross-checking sources… drafting the answer…"). Step indicators ("Step 2 of 4") work well. A determinate progress bar works if you can honestly estimate; a slowly-creeping one is fine, a jumping one destroys trust.

### 10–60 seconds — backgroundable, cancellable, with honest ETA
Past 10 seconds the user wants to do something else. Do not block the UI with a modal. Give an ETA *with uncertainty* ("about 30 seconds" beats a lying countdown). Always provide a cancel/abort button. Keep the rest of the interface usable. Consider streaming partial results (show what is done so far as it lands, instead of waiting for everything).

### 60+ seconds — release the user
The user should be able to walk away and be notified. Persistent status in a corner, not a modal. A job ID or "Open in History" so they can come back. Email or in-app notification on completion. If the prototype's wait can plausibly exceed a minute, "you cannot close this dialog" is a critical bug.

### A specific note on AI variance
AI waits have unusually high variance — the same prompt might take 2 seconds or 40 seconds depending on load and complexity. Design the loading interaction for the *upper end of plausible*, not the median. A spinner that is correct for the 50th percentile case will feel broken in the 90th percentile case.

## Question 2 — Should a thinking step exist (even if it slows things down)?

For AI features, the wait sometimes has a job beyond "give the compute time to finish." That job is calibrating the user's trust — pulling them away from blind acceptance and toward responsible review of the output. This is the core argument of Lipenkova's "Building and calibrating trust in AI" — overtrust is dangerous because errors snowball into bad decisions, and the UI is where you calibrate trust on a moment-to-moment basis.

A visible thinking step (showing what the AI is looking at, citing sections, stating cross-checks) does three things text alone can't:

1. **It primes the user to review.** Watching the AI cite §4.2 of a policy document makes the user notice the citation when the answer arrives. A bare answer with no preamble gets skimmed and accepted.
2. **It surfaces interpretation early.** If the AI misread the user's vague prompt, a thinking step ("Looking for the tip threshold in T&E policy…") gives the user a chance to spot the misread before the answer commits to it.
3. **It earns the result.** A 200ms answer to a hard question feels like a guess. A 3-second answer with visible steps feels like an analysis, even if both used the same model call. This is the "labor illusion" effect documented in operations research and applied to AI by Telerik and Pencil & Paper.

### When to ADD a thinking step on a fast operation

Lean toward adding visible thinking, even at the cost of some seconds, when *any* of these conditions hold. Each is paired with the underlying reason — that's the explanation to carry into the report.

The most common case is *high-stakes output* — audit findings, medical advice, financial recommendations, legal interpretation, anything that drives a decision a human will be accountable for. Here the seconds you take to show the work are the seconds the user spends preparing to review it. A close cousin is *anywhere "approve all" is one click away* — if the UI makes acceptance frictionless, you have to add friction somewhere, and visible reasoning is the most user-respectful place to put it.

Add visible thinking when *the user gave a vague prompt* and the AI's interpretation is non-trivial. The thinking step is where misalignment surfaces early — much better to catch "I read this as a question about Q3 revenue" before the AI commits five paragraphs of analysis to the wrong reading. Similarly, when *the user will edit or sign off on the result*, visible reasoning is what lets them tell what changed and why; without it, they're proofreading without context.

Add visible thinking when *the feature is new* and trust is still being built — the first few uses are when the user's mental model forms, and the model that forms is whatever the UI implies. You can fade the thinking later, but you cannot retroactively add trust that wasn't earned at launch. Also when *the output is counterintuitive or novel* — a surprising result with no reasoning gets dismissed as a hallucination; the same result with reasoning gets believed and acted on.

Finally, add visible thinking when *the output would otherwise feel like magic*. Magic is fun in a demo and corrosive over time, because users cannot predict what they cannot see, and AI features that users cannot predict get used cautiously or not at all.

### When to CUT a thinking step that's overdoing it

The opposite case is real and worth taking seriously — extra thinking time is a tax the user pays, and sometimes the tax doesn't earn its keep.

Push toward cutting or shortening visible thinking when *the action is low-stakes and easily reversible* — autocompletes, suggestion chips, "did you mean", inline rewrites. Nobody needs the AI to show its work before correcting a typo. Cut it when *the user has built calibrated trust already* — a power user who has used the same feature for weeks doesn't need the same scaffolding as a new user, and forcing them through it on every interaction is the road to "the AI is slow."

Cut it when *the transformation is deterministic and obvious* — "convert to uppercase" doesn't need three lines of reasoning, and pretending it does makes the rest of the AI's reasoning look performative. Cut it when *the thinking would be generic* — "Analyzing your request…" tells the user nothing and is worse than just letting the result appear. And cut it when *the thinking is longer than the task is worth* — a five-second sequence for a 200ms autocomplete is not trust-building, it's friction.

### The tradeoff to state plainly in the report

If you recommend adding a thinking step on an operation that could be faster, name the tradeoff out loud: "This adds about 2 seconds to the interaction. That cost is worth paying because [reason], but if user research shows expert users finding it annoying, consider showing it only on first use or behind a 'Show reasoning' toggle."

## How to run the audit

Do these in order. The first two steps are about *understanding*, not judging — skipping them produces wrong recommendations.

### Step 1 — Locate every loading interaction in the prototype

Search for:

- CSS classes containing `loading`, `spinner`, `progress`, `skeleton`, `shimmer`, `pulse`, `thinking`, `pending`, `wait`
- Text strings like "Loading", "Generating", "Thinking", "Analyzing", "Processing", "Working on it", "Please wait", "Refining"
- Animation keyframes named `spin`, `rotate`, `pulse`, `shimmer`
- JavaScript using `setTimeout` / `setInterval` to fake or pace progress
- Anywhere AI is invoked: buttons labeled "Generate", "Edit with AI", "Refine", "Summarize", "Run agent"

Pay particular attention to `setTimeout` and `setInterval` calls in loading code. In a prototype, the timing values are usually the single best signal of designer intent — they say "this is how long I imagine this taking." If a comment in the code names a target duration ("A ≈ 2.25s · B ≈ 3.6s"), that's the designer telling you exactly how long they want the moment to feel. Always note the difference between this *prototype timing* and what the *real backend timing* is likely to be — a mock at 3 seconds for a call that will be 25 seconds in production is one of the most common and most consequential gaps to surface in the audit.

List each *distinct* loading interaction. A prototype often has several (page load, button spinner, AI dialog, upload bar) and they live in different time bands, so each gets its own mini-audit. If the user pointed at one specifically, focus there but briefly note the others for cross-consistency — sibling loading states with inconsistent treatments are a common finding worth surfacing.

### Step 2 — For each loading interaction, write down four things before judging

This step is what separates a useful audit from generic advice. Capture facts first.

1. **Trigger** — What action starts the wait? Be specific. "User clicks 'Edit with AI' in the toolbar of the empty workpaper."
2. **Duration** — How long does it take in this prototype, and is that representative? Read the code — `setTimeout` values, comments noting target timing. Mark whether the prototype's timing is a fixed mock or simulates a variable wait.
3. **What the user sees, narrated plainly** — Describe the visual sequence as if on a phone call. "Three cards appear. Each shows a small spinner and an italic status line. The status changes every half-second through four messages. The first card finishes about a second before the others."
4. **What the user can do during the wait** — Cancel? Edit elsewhere? Close the dialog? Type? Click other buttons? Nothing? If unclear from the code, write "unclear from prototype" — that itself is a useful finding.

### Step 3 — Classify each interaction by time band and answer the two questions

For each loading interaction:

- Which time band does the actual duration land in? (Use the upper end of plausible for AI.)
- Does the design for that band look right? (Run the checklist below.)
- Is this a context where a thinking step is doing trust work? If so, does the current thinking sequence actually deliver on that — is it specific, honest, and aligned with what the AI is really doing?

### Step 4 — Write the report

Follow the output format below. Lead with what's working — many prototypes are largely fine and just need targeted fixes, and starting with what's right makes the recommendations land better.

## Checklist by time band

Use these as a starting point. Not every item applies to every interaction.

### For waits under 3 seconds
- Is there immediate visual confirmation that the click registered (button state, etc.)? If not, add one.
- Is the indicator a spinner with no context, or does it tell the user what's happening? Add a one-line label when possible.
- Could a skeleton screen replace the spinner because the result has a known shape? If so, prefer the skeleton.
- If multiple things load at once, do they stagger so something useful arrives early? If they all land together at the end, consider staggering.

### For waits 3–10 seconds
- Is there a contextual status message, or just a spinner?
- If the AI is doing multiple steps, are the steps visible? (Step indicator, sequential status lines, etc.)
- Is the user blocked from doing anything else, or can they continue working in the rest of the interface?
- Can they cancel if they realize the AI is heading down the wrong path?

### For waits 10+ seconds
- Is the wait backgroundable? (Can the user close the dialog and come back?)
- Is there an honest ETA? "About a minute" beats a lying countdown.
- Is there a cancel button?
- Will partial results stream as they arrive, or does the user wait for everything before seeing anything?
- If the user navigates away, is there a re-entry point (status indicator in a corner, history view, notification)?

### Always (regardless of duration)
- Does the indicator appear *near where the user clicked*, not in a distant corner of the screen?
- If the loading is fake-timed (a mock), does the timing match what the real backend will plausibly do? A 3-second mock for a 30-second real call is misleading and the prototype will give wrong feedback in user tests.
- Does the post-loading state make it obvious what changed? (A "settle" animation, a "new"/"updated" badge, or visible diff.)

## Common anti-patterns — flag these on sight

These are mistakes that almost always make the loading experience worse. On the first pass through a prototype, scan for them — if any of them are present, they're worth a recommendation in the report, even when other parts of the same interaction are well done. Each item below names the pattern, what it looks like, and the one-sentence reason it's bad. Adapt the language when writing it up in a report; these short forms are for the auditor's eye, not the reader's.

**Generic "Loading…" or "Please wait" with no context.** A spinner accompanied only by the word "Loading", "Processing", or "Please wait". Tells the user something is happening but not *what* — and when the wait stretches past expectations, there's no information to tell the user whether to keep waiting or refresh. Fix: replace with a one-line description of the actual work being done.

**Modal that can't be closed during a long wait.** A dialog that takes over the screen and provides no Cancel, no Close, and no back button. For waits past about 5 seconds this is a usability bug; past 10 seconds it's a critical bug — users will close the tab or refresh rather than wait, and the session goes with it. (Nielsen calls this "Hostage UI.")

**Percent bar that stalls at 99%.** A determinate progress bar (one with a real percentage) that races to 99% and sits there. The user trusted the number and planned around it; when it doesn't deliver, they lose faith in every progress indicator the product will ever show them. Fix: if the last 10% isn't honestly estimable, use an indeterminate indicator instead, or cap the bar at 95% and let it complete only when the work does.

**Spinner on a sub-second action.** A spinner that flashes for 200–400ms and disappears. The user sees a glitch, not a wait. Fix: either remove the spinner and use immediate confirmation (button depress, field highlight, row shift) or enforce a minimum 800ms display so the spinner reads as deliberate.

**Lying countdown.** A precise time estimate ("1 minute 47 seconds remaining") that doesn't actually decrement at the rate it promises, or stalls at "5 seconds" for two minutes. Worse than no estimate — the user planned around the false precision. Fix: show ranges and honest hedges ("about 2 minutes," "1–3 minutes") instead.

**Multiple spinners on one page.** Three or four separate spinners loading different sections of the same page. Visually chaotic; the page feels broken even when each individual spinner is correct. Fix: consolidate into a single page-level skeleton, or stagger so only one indicator is animating at a time.

**Indicator far from where the user clicked.** A button click in the bottom-right that produces a spinner in the top-left. The user's eyes have to travel to confirm their action registered, which costs cognitive cycles and feels unresponsive. Fix: feedback near the trigger — on the button, on the affected row, in the same panel.

**"Don't click again" warnings.** Text saying "do not click submit twice or you'll be charged twice." This is the system admitting it can't show that the first click was received and asking the user to compensate. Fix the indicator, not the user.

**"Analyzing your request…" or other generic AI thinking text.** An AI loading message that names no actual work. The user pays the time cost of the wait and gets none of the trust benefit a visible thinking step is supposed to deliver. Fix: replace with specific reasoning ("Reading the contract… extracting payment terms… checking renewal clauses…") or remove the step entirely and let the result appear.

**No visible moment of completion.** The result appears in the same space the spinner occupied, with no transition, so the user has to compare current screen to remembered screen to tell anything changed. Fix: a brief settle animation, a "New" or "Updated" badge, or a fade-in — anything that registers the transition between waiting and having an answer.

**Static "Working…" text with no animation anywhere on screen.** A loading state that's purely textual, with nothing moving. The user has no way to tell the system is alive versus crashed. Even a slow pulse or rotating ellipsis is enough to signal a heartbeat.

**Indeterminate spinner on a 30+ second task.** A simple looping spinner on a wait that's actually long enough to warrant a percent bar, step indicator, or backgroundable status. At second 25 the user can't tell whether to wait another second or another minute, so they leave.

**No cancel on anything past 5 seconds.** Any wait long enough for the user to second-guess their action needs an out. Cancel is a trust feature, not a failure mode — knowing they can stop is what keeps users willing to start. The exception is destructive actions where cancellation mid-flight would leave partial damage; in those cases say so explicitly ("This can't be cancelled once it starts").

## AI-specific checks (Lipenkova trust patterns)

These come from the "Building and calibrating trust in AI" framework. They are most relevant when the loading interaction is an AI doing analytical or generative work whose output the user will rely on.

- **Visible reasoning during the wait.** Does the user see *what* the AI is looking at — sections of a document, data sources, thresholds being checked? Generic "Thinking…" is worse than specific "Cross-checking against 4 prior workpapers…".
- **Citations attached to the result.** When the wait ends, can the user click through to the source the AI used? If not, add citations — especially for high-stakes outputs.
- **Confidence indication.** Does the result come with any signal of how confident the AI is? (A percentage, a low/moderate/high label, or inline highlighting of uncertain spans.) Confidence indicators help the user spend their review attention where it's needed.
- **Honest uncertainty in language.** If the AI is unsure, does the output hedge ("This may suggest…", "Further validation recommended") rather than asserting? Overconfident language for low-confidence outputs is the most common AI trust failure.
- **Override / edit / regenerate.** After the AI delivers, can the user edit the result, regenerate, or roll it back? An AI that the user cannot push back on is one the user will eventually stop using.
- **Honest pre-AI text shown during the wait.** Does the user see *what is being refined* (the original input) during the wait, or just a blank? Showing the pre-AI text is a form of semantic skeleton screen — it tells the user exactly what's about to change.

## Output format

Write the report with these sections, in this order. Use prose, not bullet soup — the reasoning is the whole point, and bullets strip the reasoning out.

### 1. What I looked at
One paragraph naming the loading interaction(s) you audited, with the four facts from Step 2 stated plainly. If you audited several, list them; if one, describe it in depth.

### 2. What's working
Lead with this. Be specific — name the things the designer/engineer got right and *why* they work. ("Showing the original vague text inside the card during the wait is a semantic skeleton — the user can see exactly what's about to change, which is much more reassuring than a blank box.")

### 3. What to change (prioritized)
Three to seven concrete recommendations, ordered most-impactful first. For each one:

- **What to change**, in concrete terms a non-UX person can implement.
- **Why it matters**, in one or two plain-English sentences. Tie back to the time band, the trust principle, or the user emotion at play.
- **The tradeoff**, if there is one — especially if a recommendation slows things down or adds complexity.

Avoid "this isn't best practice" as reasoning. Always explain the human consequence — "users will think it crashed", "users will skim past the AI's output without reviewing it", "users won't notice the confidence score and will trust everything equally".

### 4. Open questions for the team
Anything the prototype doesn't make clear that the team needs to answer — real-world timing variance, who the user is, what happens when the AI fails, etc. These are not criticisms; they are honest gaps.

### 5. One-line summary
Close with a single sentence the user can quote in a meeting. "The 'Edit with AI' sequence is in good shape; the main improvement is to surface the AI's confidence on each refined attribute so users review the uncertain ones harder."

## A note on tone in the report

Every recommendation should sound like a colleague who has seen this problem before, not a textbook citing principles. Two examples of the same idea, the second of which is what we want:

> *Bad:* "Per Nielsen Norman Group, indeterminate progress indicators should not be used for actions exceeding 10 seconds, as this violates visibility of system status."

> *Good:* "If this AI run can take 30 seconds in real life, the current spinner won't tell the user whether anything is happening or if it crashed. By second 15 most people will click again or close the tab. Add either a status message that ticks through real steps the AI is doing, or an honest 'about 30 seconds' ETA — either gives the user a reason to wait."
