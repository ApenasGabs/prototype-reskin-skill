---
name: prototype-reskin
description: "Recolor an existing, approved design without redesigning it. Use when asked to change only the color palette, colors, theme, brand colors, or light/dark variant of an existing prototype, mockup, or design file (FigCraft, Figma, Penpot) — including requests in Portuguese such as 'trocar a paleta', 'trocar as cores', 'mudar o tema', 'só a cor'. Duplicates the approved base file, changes color values only, and proves it with the deterministic agent-standards design-diff gate. Do not use for redesigns, new screens, or layout changes."
license: MIT
compatibility: "Requires a design tool that can duplicate and export the base file (FigCraft MCP recommended) and Node.js >=18 to run npx @apenasgabs/agent-standards design-diff."
metadata:
  author: ApenasGabs
  version: "0.1.0"
---

# Prototype Re-skin — Recolor Without Redesigning

A re-skin is a **mechanical operation on a copy of the approved file**. You change color values. You never redraw, rebuild, re-layout, or "improve" anything.

If you catch yourself writing HTML, taking browser screenshots, creating frames, or reading application code to "reproduce the structure", stop: you left this skill.

## Non-Negotiable Rules

1. **Start from the approved base file.** Never reconstruct the design from application code, screenshots, or memory. Code may implement a different version than the approved design.
2. **Duplicate, then edit the copy.** Node ids must survive, so the result can be compared with the base.
3. **Only color changes.** Fills, strokes, text color, page background, color variables, paint styles. Nothing else.
4. **The gate decides, not you.** Delivery requires `agent-standards design-diff` exit `0`. Your own visual impression is not evidence.
5. **Extra ideas are proposals.** New effects, toggles, badges, or layout tweaks go into a separate "Proposals" section for the user to approve. They are never applied in the re-skin.

## Workflow

### 1. Classify the request

| The request says… | Mode | What to do |
| :--- | :--- | :--- |
| palette, colors, theme, brand color, dark/light variant, "only the color" | **Re-skin** | Follow this skill. |
| change specific screens, move/add/remove elements | Evolution | Not this skill. |
| new look, new direction, modernize, restructure | Redesign | Not this skill. |
| colors **and** something else | Mixed | Do the re-skin first, list the rest as proposals, and ask. |

Quote the user's original sentence at the top of your plan. If the mode is unclear, ask before touching anything.

### 2. Identify the base

- Get the exact approved base file (id, link, or path). If several versions exist, ask which one is approved.
- If no editable design file exists, **stop and say so**. Do not create one from code to make the task possible.

### 3. Duplicate

- Duplicate the base in the design tool (for example FigCraft `file.duplicate`, or "Save as" to a new name).
- Name the copy after the base plus the palette, e.g. `<base name> — palette <name>`.
- Never: build an HTML mockup, render it in a browser, paste screenshots as image fills, create new frames or pages, or rebuild components.

### 4. Map the palette

- Build a token table: role → old value → new value, for **each mode** (Light and Dark).
- Check contrast: text ≥ 4.5:1, large text and UI controls ≥ 3:1, in every mode.
- Present the palette **visually**, applied to the duplicated screens (not a list of hex codes).

### 5. Apply color only

Apply in this order, so most changes flow through tokens:

1. Values of `color` variables (per mode).
2. Paint styles.
3. Remaining hardcoded fills/strokes and text colors on nodes, changing only the color fields.

**Do not touch:** text content, sample data, fonts, font sizes and weights, positions, sizes, layout, gaps, padding, radii, stroke weights, effects (shadows, blur, transparency), images, icons, vectors, node or page names, page order, frames, viewport sizes.

### 6. Run the gate

Export the base and the copy locally, then run:

```bash
npx @apenasgabs/agent-standards design-diff --base base.figcraft --head recolored.figcraft
```

| Exit | Meaning | Action |
| :---: | :--- | :--- |
| `0` | Only colors changed | Deliver. Attach `DESIGN_DIFF_REPORT.md`. |
| `1` | Something other than color changed | Revert **every** listed non-color change in the copy and run again. Never explain findings away. |
| `2` | Invalid input | Fix the exported files (wrong path, not a `.figcraft`, not a copy of the base). |

A "screen rebuilt from scratch" warning means the copy is not a duplicate of the base: start again from step 3.

The gate reads FigCraft files (`.figcraft` or `document.json`). For other tools, apply the same procedure, but do not claim structural equality without an equivalent export-based comparison.

### 7. Deliver

Report, in this order:

1. The user's original request (quoted) and the mode (**Re-skin**).
2. Base file and recolored copy (ids or links).
3. Gate result: exit code, number of color changes, and the report.
4. Side-by-side screenshots of the **same frames** from base and copy, rendered by the design tool, in Light and Dark.
5. Proposals (optional): ideas that are not part of the re-skin, waiting for approval.

Allowed claim: "Only colors changed — `design-diff` exit 0 (N color changes)."
Forbidden claim: "Kept 100% of the original structure" without a gate run on the delivered file.

## Anti-Patterns (seen in real deliveries)

| Anti-pattern | Why it fails | Instead |
| :--- | :--- | :--- |
| Read the app code "to keep the structure" and redraw it | Code is summarized into a few bullet points; everything outside them gets reinvented, and code may implement another version | Duplicate the approved design file |
| Render an HTML page in a browser and paste the screenshot into the design file | The result is one image layer: nothing is editable or comparable | Edit the duplicated file directly |
| Collect market references (Dribbble, etc.) for a palette swap | References carry their layouts along | Only the palette is in scope |
| Add a new feature while recoloring (glass toggle, new badge) | Scope creep presented as a color change | List it under Proposals |
| Approve your own result by looking at it | Self-assessment misses structural drift | Run `design-diff` and attach the report |
