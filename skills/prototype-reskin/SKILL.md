---
name: prototype-reskin
description: "Recolor an existing, approved design without redesigning it. Use when asked to change only the color palette, colors, theme, brand colors, or light/dark variant of an existing prototype, mockup, or design file (FigCraft, Figma, Penpot) — including requests in Portuguese such as 'trocar a paleta', 'trocar as cores', 'mudar o tema', 'só a cor'. Duplicates the approved base file, changes color values only, and proves it with the deterministic agent-standards design-diff gate. Do not use for redesigns, new screens, or layout changes."
license: MIT
compatibility: "Requires a design tool that can duplicate and export the base file (FigCraft MCP recommended) and Node.js >=18 with network access to run npx -y github:ApenasGabs/agent-standards#v1.3.0 design-diff."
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
4. **The gate decides, not you.** Delivery requires `agent-standards design-diff` exit `0` **with zero warnings**. Your own visual impression is not evidence, and a gate that did not run is not a pass.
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
- If you want to show swatches before applying them, put the swatch board in a **separate file**. Never add boards, frames, or notes inside the copy: the gate blocks any added node.

### 5. Apply color only

Apply in this order, so most changes flow through tokens:

1. Values of `color` variables (per mode).
2. Paint styles.
3. Remaining hardcoded fills/strokes and text colors on nodes, changing only the color fields.

The alpha inside a fill or stroke color is part of the palette and may change.

**Do not touch:** text content, sample data, fonts, font sizes and weights, positions, sizes, layout, gaps, padding, radii, stroke weights, layer opacity, effects (shadows, blur, glass), images (including hiding them), icons, vectors, node or page names, page order, frames, viewport sizes.

### 6. Run the gate

Export the base and the copy locally, then run:

```bash
npx -y github:ApenasGabs/agent-standards#v1.3.0 design-diff --base base.figcraft --head recolored.figcraft --output /tmp/design-diff-<timestamp>.md
```

(If `agent-standards` is already installed or checked out locally, `agent-standards design-diff …` or `node <checkout>/bin/agent-standards.mjs design-diff …` is the same command.)

The version is pinned (`#v1.3.0`) so the gate cannot change under you; use a newer tag only when this skill is updated to it.

Always write the report to a **fresh path** (for example `--output /tmp/design-diff-<timestamp>.md`) and check that its **Base** and **Head** lines name the files you just compared. A report left over from an earlier run is not evidence.

| Exit | Meaning | Action |
| :---: | :--- | :--- |
| `0`, 0 warnings | Only colors changed | Deliver. Attach the report (the `--output` file). |
| `0` with warnings | Colors changed, but nodes or variables were renamed | Revert the renames and run again. |
| `1` | Something other than color changed | Revert **every** listed non-color change in the copy and run again. Never explain findings away. |
| `2` | Invalid input | Fix the inputs: wrong path, unreadable file, not a `.figcraft`/`document.json`. |

**The gate did not run** if the command fails before printing a result line, or if the `--output` file was not written (for example `npx` could not download the package). That is **not** exit `1` and **not** a pass: stop, report the error to the user, and do not deliver.

A "screen rebuilt from scratch" warning in the report (exit `1`, most of the base nodes missing) means the copy is not a duplicate of the base: start again from step 3.

The gate reads FigCraft files (`.figcraft` or `document.json`). For other tools, apply the same procedure, but do not claim structural equality without an equivalent export-based comparison.

### 7. Deliver

Report, in this order:

1. The user's original request (quoted) and the mode (**Re-skin**).
2. Base file and recolored copy (ids or links).
3. Gate result: exit code, number of color changes, and the report.
4. Side-by-side screenshots of the **same frames** from base and copy, rendered by the design tool, in Light and Dark.
5. Proposals (optional): ideas that are not part of the re-skin, waiting for approval.

Allowed claim: "Only colors changed — `design-diff` exit 0, 0 warnings (N color changes)."
Forbidden claim: "Kept 100% of the original structure" without a gate run on the delivered file.

## Anti-Patterns (seen in real deliveries)

| Anti-pattern | Why it fails | Instead |
| :--- | :--- | :--- |
| Read the app code "to keep the structure" and redraw it | Code is summarized into a few bullet points; everything outside them gets reinvented, and code may implement another version | Duplicate the approved design file |
| Render an HTML page in a browser and paste the screenshot into the design file | The result is one image layer: nothing is editable or comparable | Edit the duplicated file directly |
| Collect market references (Dribbble, etc.) for a palette swap | References carry their layouts along | Only the palette is in scope |
| Add a new feature while recoloring (glass toggle, new badge) | Scope creep presented as a color change | List it under Proposals |
| Approve your own result by looking at it | Self-assessment misses structural drift | Run `design-diff` and attach the report |
