# Visual Mockups Guide

A file-based workflow for showing mockups, diagrams, and visual options during brainstorming. You write self-contained HTML files; the user opens them manually in a browser.

## When to Use

Decide per-question, not per-session. The test: **would the user understand this better by seeing it than reading it?**

**Write a mockup** when the content itself is visual:

- **UI mockups** — wireframes, layouts, navigation structures, component designs
- **Architecture diagrams** — system components, data flow, relationship maps
- **Side-by-side visual comparisons** — comparing two layouts, two color schemes, two design directions
- **Design polish** — when the question is about look and feel, spacing, visual hierarchy
- **Spatial relationships** — state machines, flowcharts, entity relationships rendered as diagrams

**Use the terminal** when the content is text or tabular:

- **Requirements and scope questions** — "what does X mean?", "which features are in scope?"
- **Conceptual A/B/C choices** — picking between approaches described in words
- **Tradeoff lists** — pros/cons, comparison tables
- **Technical decisions** — API design, data modeling, architectural approach selection
- **Clarifying questions** — anything where the answer is words, not a visual preference

A question *about* a UI topic is not automatically a visual question. "What kind of wizard do you want?" is conceptual — use the terminal. "Which of these wizard layouts feels right?" is visual — write a mockup.

## Starting a Session

Pick a folder for mockups. Default: `docs/superpowers/brainstorm/<topic>/`. Confirm the path with the user, or use one they prefer (e.g., already-existing prototype folder).

Tell the user where mockups will live and how to view them:

> "I'll write mockups to `<absolute-path>/`. When I push a new one, I'll give you the file path — open it in your browser (or refresh if it's already open) and let me know what you think."

If the project doesn't already gitignore the mockup folder, ask whether to add it.

## The Loop

1. **Write a new HTML file** to the mockup folder using the Write tool:
   - Use semantic filenames: `platform.html`, `visual-style.html`, `layout.html`
   - **Never reuse filenames** — each mockup gets a fresh file so the user can revisit any prior version
   - For iterations: append a version suffix like `layout-v2.html`, `layout-v3.html`
   - Use the **Self-Contained HTML Template** below — each file is standalone, styled inline, no external dependencies

2. **Tell user what to expect and end your turn:**
   - Give the **absolute path** with the `file://` prefix so they can paste into their browser address bar:
     > "Open `file:///absolute/path/to/folder/layout.html` (or refresh if it's already open)."
   - Give a brief text summary of what's on screen (e.g., "Showing 3 layout options for the homepage")
   - Ask them to respond in the terminal: "Take a look and let me know which feels right (A, B, or C), or what you'd change."

3. **On your next turn** — read the user's terminal response. There's no click-event capture; the user's words are the only feedback.

4. **Iterate or advance** — if feedback changes the current mockup, write a new file (e.g., `layout-v2.html`). Only move to the next question when the current step is validated.

5. Repeat until you've validated all visual decisions.

## Self-Contained HTML Template

Every mockup file is a complete HTML document with styling inline. Copy this template, then replace `<!-- CONTENT -->` with your mockup HTML using the CSS classes documented below.

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Brainstorm Mockup</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --bg-primary: #f5f5f7;
      --bg-secondary: #ffffff;
      --bg-tertiary: #e5e5e7;
      --border: #d1d1d6;
      --text-primary: #1d1d1f;
      --text-secondary: #86868b;
      --text-tertiary: #aeaeb2;
      --accent: #0071e3;
      --success: #34c759;
      --error: #ff3b30;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg-primary: #1d1d1f;
        --bg-secondary: #2d2d2f;
        --bg-tertiary: #3d3d3f;
        --border: #424245;
        --text-primary: #f5f5f7;
        --text-secondary: #86868b;
        --text-tertiary: #636366;
        --accent: #0a84ff;
      }
    }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
      background: var(--bg-primary);
      color: var(--text-primary);
      line-height: 1.5;
      padding: 2rem;
      max-width: 900px;
      margin: 0 auto;
    }
    h2 { font-size: 1.5rem; margin-bottom: 0.5rem; }
    h3 { font-size: 1.1rem; font-weight: 600; margin-bottom: 0.25rem; }
    .subtitle { color: var(--text-secondary); margin-bottom: 1.5rem; }
    .section { margin-bottom: 2rem; }
    .label { font-size: 0.7rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem; }
    .options { display: flex; flex-direction: column; gap: 0.75rem; }
    .option { background: var(--bg-secondary); border: 2px solid var(--border); border-radius: 12px; padding: 1rem 1.25rem; display: flex; align-items: flex-start; gap: 1rem; }
    .option .letter { background: var(--bg-tertiary); color: var(--text-secondary); width: 1.75rem; height: 1.75rem; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.85rem; flex-shrink: 0; }
    .option .content h3 { font-size: 0.95rem; margin-bottom: 0.15rem; }
    .option .content p { color: var(--text-secondary); font-size: 0.85rem; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; }
    .card { background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
    .card-image { background: var(--bg-tertiary); aspect-ratio: 16/10; display: flex; align-items: center; justify-content: center; }
    .card-body { padding: 1rem; }
    .card-body h3 { margin-bottom: 0.25rem; }
    .card-body p { color: var(--text-secondary); font-size: 0.85rem; }
    .mockup { background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; margin-bottom: 1.5rem; }
    .mockup-header { background: var(--bg-tertiary); padding: 0.5rem 1rem; font-size: 0.75rem; color: var(--text-secondary); border-bottom: 1px solid var(--border); }
    .mockup-body { padding: 1.5rem; }
    .split { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    @media (max-width: 700px) { .split { grid-template-columns: 1fr; } }
    .pros-cons { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 1rem 0; }
    .pros, .cons { background: var(--bg-secondary); border-radius: 8px; padding: 1rem; }
    .pros h4 { color: var(--success); font-size: 0.85rem; margin-bottom: 0.5rem; }
    .cons h4 { color: var(--error); font-size: 0.85rem; margin-bottom: 0.5rem; }
    .pros ul, .cons ul { margin-left: 1.25rem; font-size: 0.85rem; color: var(--text-secondary); }
    .placeholder { background: var(--bg-tertiary); border: 2px dashed var(--border); border-radius: 8px; padding: 2rem; text-align: center; color: var(--text-tertiary); }
    .mock-nav { background: var(--accent); color: white; padding: 0.75rem 1rem; display: flex; gap: 1.5rem; font-size: 0.9rem; }
    .mock-sidebar { background: var(--bg-tertiary); padding: 1rem; min-width: 180px; }
    .mock-content { padding: 1.5rem; flex: 1; }
    .mock-button { background: var(--accent); color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.85rem; }
    .mock-input { background: var(--bg-primary); border: 1px solid var(--border); border-radius: 6px; padding: 0.5rem; width: 100%; }
  </style>
</head>
<body>

<!-- CONTENT -->

</body>
</html>
```

Put the question itself in an `<h2>` at the top of `<!-- CONTENT -->` so the user doesn't have to flip between browser and terminal to remember what they're answering.

## CSS Classes Available

### Options (A/B/C choices)

```html
<div class="options">
  <div class="option">
    <div class="letter">A</div>
    <div class="content">
      <h3>Title</h3>
      <p>Description</p>
    </div>
  </div>
</div>
```

No click handlers — the user reports their choice in the terminal.

### Cards (visual designs)

```html
<div class="cards">
  <div class="card">
    <div class="card-image"><!-- mockup content --></div>
    <div class="card-body">
      <h3>Name</h3>
      <p>Description</p>
    </div>
  </div>
</div>
```

### Mockup container

```html
<div class="mockup">
  <div class="mockup-header">Preview: Dashboard Layout</div>
  <div class="mockup-body"><!-- your mockup HTML --></div>
</div>
```

### Split view (side-by-side)

```html
<div class="split">
  <div class="mockup"><!-- left --></div>
  <div class="mockup"><!-- right --></div>
</div>
```

### Pros/Cons

```html
<div class="pros-cons">
  <div class="pros"><h4>Pros</h4><ul><li>Benefit</li></ul></div>
  <div class="cons"><h4>Cons</h4><ul><li>Drawback</li></ul></div>
</div>
```

### Mock elements (wireframe building blocks)

```html
<div class="mock-nav">Logo | Home | About | Contact</div>
<div style="display: flex;">
  <div class="mock-sidebar">Navigation</div>
  <div class="mock-content">Main content area</div>
</div>
<button class="mock-button">Action Button</button>
<input class="mock-input" placeholder="Input field">
<div class="placeholder">Placeholder area</div>
```

### Typography and sections

- `h2` — page title (use for the question itself)
- `h3` — section heading
- `.subtitle` — secondary text below title
- `.section` — content block with bottom margin
- `.label` — small uppercase label text

## Capturing Feedback

There's no click-tracking — the user's terminal response is the only feedback. When asking the user to review a mockup, give them a specific prompt:

> "Open `file:///path/to/layout.html` and let me know:
> - Which layout feels closer to right (A, B, or C)?
> - Anything you'd change about the one you like?"

Specific prompts get specific answers; "what do you think?" gets vague ones.

## Design Tips

- **Scale fidelity to the question** — wireframes for layout, polish for polish questions
- **Put the question on the page itself** — an `<h2>` at the top so the user doesn't have to flip back to the terminal
- **Iterate before advancing** — if feedback changes the current mockup, write a new version
- **2-4 options max** per mockup
- **Use real content when it matters** — placeholder content obscures design issues
- **Keep mockups simple** — focus on layout and structure, not pixel-perfect design

## File Naming

- Use semantic names: `platform.html`, `visual-style.html`, `layout.html`
- Never reuse filenames — each mockup must be a new file
- For iterations: append version suffix like `layout-v2.html`, `layout-v3.html`
- Tell the user explicitly which file to open; nothing is "auto-served"
