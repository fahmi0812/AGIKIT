---
name: correct
description: "Find mistakes agents keep repeating in this repo and make each one impossible via structural enforcement. Escalate in order: architecture first, then types, then a lint/check whose error names the fix, then behavioral tests, and write docs/AGENTS.md rules last. Prove each check fails on a real past mistake."
license: MIT
---

# Correct

When agents keep repeating the same mistakes in a repository, change the repository so the next agent cannot make them.

Assume every future contributor is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles. Design the repository so a change that looks right from one file is right for the whole repo.

## 1. Find the mistake classes

Inspect recent commits, reverts, review comments, agent instruction files (`AGENTS.md`, `.agents/rules/`), and comments explaining workarounds. Group recurring mistakes into concrete classes. A class counts once it has happened twice (or immediately when the user corrects a recurring trap).

## 2. Fix each class at the highest level that works

1. **Eliminate it with architecture:** give each piece of state one owner and each task one supported path. Hide internals so the wrong import fails. Replace hand-synced lists with one single source of truth. Delete old patterns and dead code an agent would copy.
2. **Enforce it with types or static checks:** make illegal states unrepresentable. If bad code still compiles/runs, add a lint, validator, or CI check whose error message explicitly names the file, type, or function to use instead. If legacy violations already exist, fail only when a change introduces new ones.
3. **Test the behavior:** fix or delete brittle tests that still pass when behavior breaks, or fail when only internals change.
4. **Write docs or agent rules last (only for judgment calls):** nothing fails automatically when an agent skips prose in `AGENTS.md`, so prose is the last resort after structural checks.

## 3. Fix and prove

Fix the highest-frequency classes right now, in small verifiable commits. **Prove each new check fails on a real past mistake** (reproduce the mistake in a test/fixture or temporary check and observe the failure before keeping the fix). Run the exact same command locally and in CI. Any exception must sit on the offending line with a reason, expiry date, and user approval.

## 4. Keep the rule table tight

Maintain a compact table in the project's agent instruction file pairing each rule with the check that enforces it. Whenever the user corrects you, fix the mistake and strengthen the highest-level check in the same change. Drop a rule from docs once the architecture or type system makes the mistake impossible.

**Reply format:** list each mistake class with its commit/file evidence, the enforcement level chosen (`architecture | types/lint | test | docs`), proof that the check catches the old mistake, and why a higher level wasn't sufficient if you chose a lower one.
