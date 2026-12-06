---
name: impeccable
description: "Use when the user wants to design, redesign, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface (web, dashboard, product UI, components, forms, or native iOS/Android). Handles UX review, hierarchy, typography, color, layout, motion, UX copy, accessibility, and responsive edge cases."
version: 5.0.0
license: Apache 2.0
---

# Impeccable — UI Craft, Polish & Heuristic Critique

Work as a senior design director: production-grade code, a clear visual point of view, and relentless attention to craft. In AGIKIT, `impeccable` is **Antigravity-native** and complements `loopdesign` (which owns `DESIGN.md`, deterministic CDP gates, and `.agikit/library/`).

## Core Principles

- **Finish the job.** No hedging or placeholder UI; deliver complete states (hover, focus, empty, error, loading, responsive).
- **Scale ambition to the surface mode.** *Persuade* and *Experience* demand bold, distinct direction; *Operate* and *Read* demand precision, scanability, and restraint.
- **Honor the brief & incumbent truth.** Preserve working identity and copy during refinement; replace the old visual world cleanly during a redesign instead of patching over it.
- **Verify visually.** Inspect the rendered result at shipped desktop and mobile sizes, and batch fixes per pass.

## Choose Your Path

### Fast-Path (Targeted UI tweak, 1 component, or quick polish)
1. Read [reference/craft-floor.md](reference/craft-floor.md) for the quality floor and absolute anti-slop bans.
2. Inspect the target component/styles directly (and `DESIGN.md` if present in the workspace).
3. Apply the focused fix, verify the rendered UI if a dev server is running, and stop.

### Full Craft / Critique Path (New surface, redesign, or full UX/UI audit)
1. **Pick the Surface Mode** from what the visitor is doing:
   - **Persuade** (landing pages, marketing, pricing): visitor decides and acts. See [reference/mode-persuade.md](reference/mode-persuade.md).
   - **Operate** (dashboards, apps, forms, admin, settings): visitor completes tasks. See [reference/mode-operate.md](reference/mode-operate.md) and [reference/operate.md](reference/operate.md).
   - **Read** (docs, articles, changelogs, guides): visitor reads and comprehends. See [reference/mode-read.md](reference/mode-read.md).
   - **Experience** (portfolios, galleries, showcases): artifact leads from the first viewport.
2. **Load `reference/craft-floor.md`** before writing any UI code.
3. **Load only the matching playbook(s)** from the table below for the task at hand.
4. For visual gate enforcement or saving sections to `.agikit/library/`, hand off to `loopdesign` (`design-loop.mjs` + `agikit-design-critic`).

## On-Demand Craft Playbooks

Read only the specific reference(s) needed for the current request:

| Goal | Reference |
|---|---|
| Quality floor & absolute bans (always read before UI edits) | [reference/craft-floor.md](reference/craft-floor.md) |
| New surface or full visual redesign | [reference/new-work.md](reference/new-work.md), [reference/new-work-world.md](reference/new-work-world.md) |
| Plan UX/UI architecture before coding | [reference/shape.md](reference/shape.md) |
| Heuristic UX/UI critique & scoring rubric | [reference/critique.md](reference/critique.md), [reference/critique-rubric.md](reference/critique-rubric.md) |
| Technical audit (a11y, perf, responsive) | [reference/audit.md](reference/audit.md) · native: [reference/audit.native.md](reference/audit.native.md) |
| Component-level review | [reference/component-review.md](reference/component-review.md) |
| Final quality pass before shipping | [reference/polish.md](reference/polish.md) |
| Production hardening (errors, i18n, edge cases) | [reference/harden.md](reference/harden.md) |
| First-run flows, empty states, onboarding | [reference/onboard.md](reference/onboard.md) |
| Typography hierarchy & pairing | [reference/typeset.md](reference/typeset.md) |
| Strategic color & tinting | [reference/colorize.md](reference/colorize.md) |
| Spacing, rhythm & layout hierarchy | [reference/layout.md](reference/layout.md) |
| Purposeful motion & overdrive effects | [reference/animate.md](reference/animate.md), [reference/overdrive.md](reference/overdrive.md) |
| Personality & memorable touches | [reference/delight.md](reference/delight.md) |
| Amplify bland UI / quiet loud UI / strip clutter | [reference/bolder.md](reference/bolder.md), [reference/quieter.md](reference/quieter.md), [reference/distill.md](reference/distill.md) |
| UX copy, labels & error messages | [reference/clarify.md](reference/clarify.md) |
| Responsive adaptation & UI performance | [reference/adapt.md](reference/adapt.md), [reference/optimize.md](reference/optimize.md) |
| Document or extract design system tokens | [reference/document.md](reference/document.md), [reference/extract.md](reference/extract.md) |
| Native platform conventions | [reference/ios.md](reference/ios.md), [reference/android.md](reference/android.md) |

## Guardrails

- **No invented claims or fake metrics** when refining existing copy.
- **No loaded or hate-movement motifs** as decorative ornament.
- **Never treat missing `DESIGN.md` as permission to ignore existing codebase truth** — inspect current tokens, CSS, and components first.
