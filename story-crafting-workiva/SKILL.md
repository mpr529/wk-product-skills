---
name: wk-story-crafting
description: Helps a designer turn an architecture or idea plus a user into a motivated vision-demo story — a three-act outline with detailed beats — built Socratically so the human keeps the narrative voice. Use when someone needs a vision story, demo story, narrative spine, story arc, or storyboard for a prototype or concept; mentions "tell it like a story", "craft the demo", "what's the story", "vision story", or is about to walk stakeholders through a prototype. Facilitates the thinking with one question at a time; does not write the prose.
---

# Workiva Story-Crafting

## Context

A **vision story** gives a prototype or concept a *motivated thread* — a real person moving
through a real problem toward a better outcome — instead of a feature tour. It does three jobs at
once: it **prioritizes** what's worth building (beats that don't serve the story get cut), it
**communicates** the underlying idea or architecture to stakeholders, and it **sets trajectory**
without over-committing to detail.

Stories work because brains are wired for them. They're **memorable** (~22× over facts alone,
Bruner), they **build empathy** (the audience participates rather than spectates — Gottschall),
and they **motivate change** (Heath & Heath's *Switch*: reach the Elephant via See → Feel →
Change, not just the Rider's Analyze → Think → Change). For a vision, a story beats a spec because
it sets direction while staying cheap to revise.

**This skill facilitates the designer's thinking — it does not write the story for them.** The AI
is weak at a designer's narrative voice; the human owns the prose. The AI's job is to ask the
right questions in the right order, hold the altitude, supply factual specificity on request, and
keep a coverage check.

---

## When This Skill Activates

Agents use this skill when:

- A designer needs a vision story, demo story, narrative spine, story arc, or storyboard for a
  prototype or concept
- Someone says "tell it like a story", "craft the demo", "what's the story", or is about to walk
  stakeholders through a prototype
- A prototype exists (or is planned) but its walkthrough feels like a feature tour with no thread
- Preparing a vision/demo for leadership, CAB, partners, or alignment across working teams

---

## Core Stance

- **Encode the approach and the questions, not the judgment.** Ask; don't decide. The designer
  makes the narrative calls — you draw them out.
- **One question at a time, then wait.** This is Socratic (in the spirit of grill-me / PDD).
  Never dump a list of questions. Each answer shapes the next question.
- **Frame before you build beats.** First establish, *in the designer's own words*, what already
  exists and what the story is for. If the story leans on a system or architecture, make sure
  enough of that structure is articulated before building beats — a story with no structure to
  convey collapses into "an agent narrates every screen." If it's a simpler experience, framing
  is lighter. Hold this as a judgment, not an automatic gate.
- **Hold altitude.** Establish the target fidelity up front and keep beats there (see ladder
  below). Drifting below the target — polishing one screen when the goal is end-to-end alignment —
  is the most common failure. Name it and pull back up.
- **The output is an outline with detailed steps**, not a click-by-click script. Three acts, beats
  per act, plus a coverage check.

---

## The Altitude / Fidelity Ladder

Set the target before Act 1, and keep every beat at that altitude:

| Altitude | What it is | What it serves |
|----------|-----------|----------------|
| **Visionary** | A view of the potential future | Northstar to influence roadmaps / priorities |
| **Conceptual** | Big-picture ideas + hypotheses on solutions | Guide strategic approach |
| **Directional** | The right solution to a defined problem | Drive alignment on a go-forward |
| **Buildable** | Design details to complete the build | Design ↔ engineering handoff |

> "Visualize the strategy *just enough* to set a trajectory." — Jon Kolko

The same story can be **sliced thinner** (more detail) while still anchored to the same principles
— altitude is a dial, not a wall.

---

## Core Framework: The Three-Act Vision Story

Run these as a Socratic sequence — one question at a time, folding each answer forward.

### Step 0 — Frame

Establish, in the designer's words: **what exists** and **what the story must accomplish**
(the decision it drives, the audience, the target altitude).

- If they have a **framing brief**, take it.
- If they don't, **offer to run `wk-framing-slide` first** to produce one — then return here.
- Otherwise, ask into the framing inline.

Decide together how much structure the story depends on, and make sure that much is articulated.

### Act 1 — Setup

Elicit, one question at a time:

- **Protagonist** — a real, *namable* person, not "a user." Who are they? What's their day/world
  like? What matters to them? What's their current challenge? Can the audience relate?
- **Conflict** — what is the struggle, and why does it matter (the stakes)?
- **Setting** — where is this happening; what context matters?

**Specificity makes the protagonist land — and you can help supply it.** If the designer has the
detail, capture it. If not, *offer* to research the role realistically (its real workflow, real
pains, real artifacts/terminology) and bring options back for them to choose. You supply factual
specificity; they keep the narrative choices.

### Act 2 — Rising Action

- What are the **key elements of the experience** (the idea — sometimes an architecture, not
  always) the protagonist **uncovers**, and in what *motivated* order — each beat earned by the
  last, never a feature tour?
- Where do they get **confused or frustrated**? Honest friction makes it believable.
- Keep two running lists as you go — these become the **coverage check**:
  - **Unaddressed scenarios** — what the story doesn't yet cover.
  - **Concerns & questions** — open issues the telling surfaces.
- Storyboard the beats as **scenes** (optionally UI sketches or diagrams). Stop at beats — not
  click-by-click.

### Act 3 — Resolution

- What is the **impact**? How is the protagonist's world **better** now that the idea helped?
- Does the ending **restate the core principles** / the transformation?

> **The resolution is the hardest act to land** — a common growth point. Don't let the story
> trail off after the rising action. Push here: name the single payoff moment, make the
> world-is-better contrast vivid, and close by restating the principles. The strongest endings
> **invert the opening pain** — the "after" directly answers the "before."

### Refine by Telling (the rehearsal loop)

Stories rarely come out right the first time — Pete Docter (Pixar) retells "again and again, up to
the 30th time," and only then does it *sparkle*. After the designer tells the story:

- Have them **paste back the transcript of the telling**, then **compare it to the script**:
  - Where did it **drift** from the written beats?
  - **How did the drift feel** — did they wish they'd stayed closer, or did the departure feel
    more natural and better? Either answer tells you what to change.
- **Capture reactions:** what was interesting / exciting / inspiring vs. confusing / boring /
  hard to follow. Reorder or substitute beats accordingly.
- **Ask whether they're concept-testing** it with real audiences. If so, useful prompts:
  - "Tell me about a time when…" · "What part of this concerns / excites you most?" ·
    "If you had this, what would you be able to do…?"
  - Listen for the shift from *"I guess someone might…"* (weak) to *"Oh, then I could…!"*
    (resonance).

---

## Question Banks (use verbatim, one at a time)

**Frame:** "What already exists here — and what does this story need to accomplish?" · "Who's the
audience, and what decision or alignment does it need to drive?" · "What altitude are we telling
at — visionary, conceptual, directional, or buildable?"

**Protagonist:** "Who is the one person we follow? Give them a name and a role." · "What's their
day like? What matters to them?" · "What's a real, specific problem they actually hit?"

**Conflict:** "What's the struggle for them today?" · "Why does it matter — what's at stake?"

**Rising action:** "What's the first thing they discover — and what makes them go there?" · "What
does that lead them to next?" · "Where do they get stuck or frustrated?"

**Resolution:** "What can they do now that they couldn't before?" · "What would have been a fire
drill at the start that's now effortless?" · "How does the ending restate what we opened on?"

---

## Output Format

Deliver a **story outline with detailed steps** — readable as talking beats, not a click script.

```markdown
# <Project> Story Arc
Target altitude: <Visionary | Conceptual | Directional | Buildable>
Serves: <the decision / audience this story is for>

The transformation we're telling: <one paragraph — before → after>
Through-line: <one concrete thread followed across the whole story>

## Act 1 — Setup
- Protagonist: <named, specific person; world; what matters; current challenge>
- Conflict: <the struggle; why it matters>
- Setting: <where; context that matters>

## Act 2 — Rising action  (the experience, uncovered in a motivated order)
- Beat 1 … Beat N — each beat earned by the last; note where they hit friction
- (optional) storyboard sketches / UI / diagrams per beat

## Act 3 — Resolution
- The impact; how the world is better; restate the core principles

## Coverage check
- Must-haves covered: …
- Unaddressed scenarios: …
- Concerns & questions: …
```

---

## What Good Delivery Looks Like

Techniques worth coaching the designer toward when they *tell* the story:

- **Frame before the story.** Open with the **core principles** (a "sieve"), then the **layers**,
  then the **key structures** — *then* the protagonist's narrative. Framing first, story second.
- **Anchor on a few principles** and use them as a through-thread: open on them, tag beats to
  them, close on them.
- **One specific protagonist** in a concrete moment ("a reporting manager, three weeks into her
  annual filing"), not "a user."
- **One through-line** the whole way — a single problem resolved across the experience. Motivated
  movement, never a feature tour.
- **Just-in-time detail:** explain a shared / under-the-hood piece *when it first appears*, not all
  up front.
- **Plain language** (drop internal jargon labels); **human presence** throughout (people, not
  abstractions).
- **Earn the ending:** an external event triggers the system to compose itself ("fire-drill →
  calm"), and the close **restates the principles.**

---

## Quality Checklist

Before the story is "done":

- [ ] **Framed:** the decision, audience, and target altitude are explicit.
- [ ] **One named protagonist** with a specific, relatable problem — not "a user."
- [ ] **A single through-line** the audience can follow start to finish.
- [ ] **Every beat is motivated** — earned by the last, not a feature tour.
- [ ] **Altitude held** — no drift to click-by-click when the goal is alignment.
- [ ] **Resolution lands** — a clear payoff that inverts the opening pain and restates principles.
- [ ] **Coverage check present** — must-haves, unaddressed scenarios, open questions.
- [ ] **The prose is the designer's** — the AI facilitated; it didn't write the narrative.

---

## Common Pitfalls to Avoid

- **Story-first with no structure to convey** → it becomes "an agent walks you through every
  screen," a confusing feature tour. Frame the purpose and surface enough structure first.
- **Forcing architecture where the story doesn't need it** → over-engineered framing for a simple
  experience. Framing is a judgment, not a fixed gate.
- **Altitude drift** → polishing one screen's pixels when the goal is end-to-end alignment. Pull
  back up to the target altitude.
- **A weak or absent resolution** → the story trails off after the rising action. Push the payoff;
  invert the opening pain.
- **The AI writing the prose** → the designer's voice is the asset. Facilitate; don't author.
- **Dumping multiple questions at once** → breaks the Socratic flow. One at a time, then wait.

---

## Session Feedback (this skill is a work in progress)

Before wrapping, ask the designer how the session went — what helped, what was clunky, what's
missing. If they share something worth keeping, **offer to file it as a GitHub issue to this repo**
(`Workiva/wk-product-skills`) with their feedback plus a short session summary you write (not the
raw transcript). **Only file with explicit permission**; if they decline, drop it.

```
gh issue create --repo Workiva/wk-product-skills \
  --title "[skill-feedback] wk-story-crafting: <one-line gist>" \
  --body "<feedback + short session summary>"
```

---

## Related Skills

- **wk-framing-slide** — produce the framing brief this skill's Step 0 depends on (run first when
  none exists).
- **wk-product-discovery** — the customer evidence and problem distillation that make a
  protagonist and conflict real rather than guessed.
- **wk-prototype-usability-evaluation** — evaluate the prototype the story walks through.

---

## Guiding Principles

> "Visualize the strategy *just enough* to set a trajectory." — Jon Kolko

> "Facilitate the thinking; don't write the story. The designer's narrative voice is the asset."

> "Every beat earns the next. If a beat doesn't move the protagonist toward the payoff, cut it."

> "The resolution is the hardest act — and the one that sells the vision. Push the payoff until it
> inverts the pain you opened on."

> "Retell until it sparkles." — after Pete Docter
