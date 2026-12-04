---
name: interrogate
description: "Adversarial code & design review where parallel subagents try to break a change or plan, and only findings proven by running real code or repros survive. Use for 'interrogate', 'adversarial review', 'challenge this', 'stress test this code', 'find blind spots', or 'tear this apart'."
license: MIT
---

# Interrogate

Adversarial reviewers try to break a change or design. **A finding survives only when an executed run proves it.** Report verified findings; do not apply fixes unless the user explicitly asks afterward.

## 1. Frame

Define the review scope from what the user named (or the branch diff from merge-base through the working tree). Restate the change's intent concisely in your own words from the user's request, commit messages, and diff. Ask the user to clarify before proceeding if the intent is ambiguous.

## 2. Fan Out Adversarial Subagents

Launch **2–3 parallel adversarial subagents** via `invoke_subagent` (`TypeName: "self"`, `Workspace: "share"` when running repros against uncommitted edits, or `"inherit"` for read-only/branch inspection) with distinct non-overlapping attack angles — for example:
- `Edge-Case & Input Adversary` (boundary inputs, malformed payloads, null/empty/huge values)
- `State & Concurrency Adversary` (race conditions, partial failures, cleanup, retries, lifecycle order)
- `Contract & Integration Adversary` (caller assumptions, wire/schema drift, path/permission/env edge cases)

Give each adversary the exact scope, the restated intent, and this brief:

> Break this change. Prove every finding with a real run against the actual code — a failing test, a minimal repro script, or an observed command output showing wrong behavior. Keep temporary repros isolated and clean them up. Report each finding with: (1) title, (2) exact command run, (3) actual output printed, and (4) why it violates the stated intent. Omit anything you did not execute (no speculative style, naming, or theoretical future risks). Returning "no verified findings" is a valid outcome.

## 3. Independently Verify & Deduplicate

For every finding returned by the subagents:
1. Re-run its exact repro command in the main workspace to confirm it reproduces reliably.
2. Keep a finding **only** if the observed output shows a real failure that breaks the stated intent.
3. Drop unverified claims, style opinions, and non-reproducible warnings (track drop counts and reasons per adversary).
4. Merge findings that share the same root cause, keeping the clearest repro.

## 4. Output

- **Intent:** concise restatement of what the change is supposed to achieve.
- **Verified Findings:** for each surviving finding — title, exact command, observed output, how it breaks the intent, and which adversary/adversaries caught it (or state `"No verified findings"` if none survived).
- **Dropped:** per-adversary count of dropped claims and why (e.g., not executed, didn't reproduce, or outside stated intent).
