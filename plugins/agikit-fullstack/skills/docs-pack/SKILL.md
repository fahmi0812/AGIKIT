---
name: docs-pack
description: "Bootstrap a 12-file living documentation pack for a project (PRD, architecture, data model, design system, security, testing, code style, API spec, AGENTS.md, changelog, roadmap, decision log). Interview the user one question at a time (max 10), then write the files in the project root."
license: MIT
---

# Docs Pack: 12 Living Docs for a Project

Create a complete, self-consistent set of 12 Markdown files in the **user's project root** (next to `package.json`, never inside the plugin folder), so any coding agent — and any human — can pick up the project without guessing.

Provenance: adapted from "The Claude Code Docs Pack", a free guide by Sam Butler (@SAMBUTLERAI). The 12-file structure and the interview workflow follow that guide; the templates in [references/templates.md](references/templates.md) and the example placeholders are original. Do not copy the guide's example app (Shiplog) into a user's project.

## Adaptation for Antigravity

- Use **`AGENTS.md`** (and `.agents/rules/` for enforced rules) rather than `CLAUDE.md`.
- Replace `@PRD.md` import directives with concise "Read … before …" pointer lines in `AGENTS.md`. Keep always-loaded pointers minimal: `PRD.md` and `ARCHITECTURE.md` only.
- The 10-question interview in this skill replaces `/init`.
- Docs are guidance, not locks: hard security blocks (never commit `.env`, never print a secret) belong in [security-precheck](../security-precheck/SKILL.md) or hooks, not prose alone.

## Workflow

### 1. Interview (max 10 questions, one at a time)

Ask one question, wait for the answer, then ask the next. Never dump all questions at once, and never invent answers the user did not give. Cover, in this order, only what is still unknown:

1. What is the product, in one sentence, and who is it for?
2. What are the v1 core features (push back if more than 5)?
3. What is explicitly NOT in v1?
4. What stack (language, framework, database, auth, payments, email, hosting)?
5. What does it look like (colours, fonts, spacing, one reference if any)?
6. How is data shaped (main entities and their relations)?
7. What are the main API endpoints or server actions?
8. What must never happen (secrets, user data, payments — hard rules)?
9. How is it tested, and what does "done" mean for a task?
10. What is the roadmap (Now / Next / Later) and the first version number?

If the project already has code, read it first (10 representative files, `package.json`, existing migrations and route handlers) and pre-fill what the code already proves; ask only about the gaps.

### 2. Verify every claim before writing

Before writing each file, check every claim, number, metric, endpoint, and table against its source: the interview answers, the existing code, or a document the user provided. A figure appearing only in a summary or metadata — not in the body of the source — counts as unverified. If a section has no source, write `[TODO: ask the user]` or mark it unverified — never invent facts.

### 3. Write the files, in this order

Write `PRD.md` first — every other file must agree with it. Then the three foundation files, then the four guardrail files, then `AGENTS.md` last (it points at all the others). Start the three living files with one entry each. Show each file to the user before saving it.

| # | File | Write when |
|---|---|---|
| 1 | `PRD.md` | First. Product, users, v1 scope, stories, metrics, pricing. |
| 2 | `ARCHITECTURE.md` | Before the first line of code. System diagram, stack, folders, one end-to-end data flow, tidy rules. |
| 3 | `DATA_MODEL.md` | Before the first line of code. Every table/field/relation, naming rules. |
| 4 | `DESIGN_SYSTEM.md` | Before the first line of code. Tokens only, never hard-coded values. |
| 5 | `SECURITY.md` | Before the first real feature. Never/always lists, where keys live, pre-deploy checklist, leak response. |
| 6 | `TESTING.md` | Before the first real feature. Commands, what to test, test data, bug-fix loop, done checklist. |
| 7 | `CODE_STYLE.md` | Before the first real feature. Naming, do/don't, one example, pre-commit checks. |
| 8 | `API_SPEC.md` | Before the first real feature. Endpoint table, one full request/response example, conventions, rate limits. |
| 9 | `AGENTS.md` | Last. Under 200 lines. Pointers to the other 11, commands, rules, done-means checklist. |
| 10 | `CHANGELOG.md` | Start with one entry. Newest first, Added/Changed/Fixed. |
| 11 | `ROADMAP.md` | Start with one entry per section. Now (<=4 items) / Next / Later / Not doing. |
| 12 | `DECISIONS.md` | Start with one entry. Numbered, dated, status, why, trade-off. |

Full per-file templates: read [references/templates.md](references/templates.md) before writing.
Keep every file short and specific to this project. Use `[PROJECT]`, `[STACK]`, `[COMMAND]` placeholders only when the user has not answered yet — never fill them with example-app values.

### 4. Done-means checklist (goes in `AGENTS.md`)

- Tests, lint, and typecheck pass (see `TESTING.md`).
- UI uses design tokens only (see `DESIGN_SYSTEM.md`).
- One line added to `CHANGELOG.md` before every commit.
- No file over its scope: only build what is under Now in `ROADMAP.md`.

## Living-docs rules

Docs that go out of date mislead coding agents. Enforce these on every later task in the project:

- **Every commit:** add one line to `CHANGELOG.md` first.
- **Tool or pattern swap:** add an entry to `DECISIONS.md`; never delete an old entry — mark it Replaced by the new one.
- **Roadmap item finished:** tick it in `ROADMAP.md` and log it in `CHANGELOG.md`.
- **Plan changes:** change `PRD.md` first, then the code.
- **New service, folder, or data flow:** update `ARCHITECTURE.md` in the same change. New migration: update `DATA_MODEL.md` in the same commit.
- **New colour, size, or component:** add the token to `DESIGN_SYSTEM.md` first, then use it. New test command or e2e journey: update `TESTING.md`.
- **Monthly audit:** compare every `.md` doc in the project with the actual code. List anything out of date or wrong, with file and line. Wait for user approval, then **fix the docs, not the code**.

## Delegate — do not re-teach

This skill owns the 12-file set, the interview, and the living-docs rules. For the content inside each file, delegate to the appropriate skill:

| File / topic | Delegate to |
|---|---|
| `DESIGN_SYSTEM.md` tokens, components | `agikit-stitch` (`extract-design-md`, `generate-design`) or `agikit-loopdesign:design-md` |
| `SECURITY.md` rules, key handling | [owasp-security](../owasp-security/SKILL.md) & [security-precheck](../security-precheck/SKILL.md) |
| `TESTING.md` test design, bug-fix loop | Marketplace `superpowers` (`test-driven-development`, `verification-before-completion`) |
| `ARCHITECTURE.md` & `DATA_MODEL.md` diagrams | [archify](../archify/SKILL.md) or [stack-diagram](../stack-diagram/SKILL.md) |
| Refactoring an existing codebase | `agikit-codebase:improve-codebase-architecture` |
| Reviewing/tightening spec & docs | Marketplace `egm` (`egm-review`, `egm-drift-report`) |

## Cross-reference

- `docs-pack`'s `PRD.md` and `DESIGN_SYSTEM.md` are the inputs to `agikit-stitch` (`generate-design`, `manage-design-system`).
- `agikit-stitch` (`extract-design-md`) and `agikit-loopdesign:design-md` feed back into this skill's `DESIGN_SYSTEM.md`.

## Guardrails

- Never write secrets, API keys, tokens, or a real local LLM endpoint address into any of the 12 files. Key names only (e.g. `[SERVICE]_API_KEY`); values live in `.env` (git-ignored) or the deployment environment.
- Never invent features, endpoints, tables, or metrics the user did not confirm. If a section is unknown, write `[TODO: ask the user]` and say so.
- If the user asks for a single doc instead of the pack, write only that file from its template and skip unrelated interview questions.
