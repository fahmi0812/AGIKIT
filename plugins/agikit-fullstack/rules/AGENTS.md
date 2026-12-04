# AGIKIT Full-Stack Guardrails

- Read target files before proposing edits or claiming how existing code behaves.
- Never hardcode secrets, API keys, tokens, or credentials in code, tests, or configs.
- Delegate brainstorming, planning, TDD, debugging, and code review workflows to `superpowers`.
- Run `agikit-fullstack:security-precheck` or `owasp-security` before finalizing auth, input parsing, or shell-execution changes.
- Simplicity first: write the minimum code that solves the task; avoid speculative abstractions, unused options, or unrequested features.
- Surgical changes: touch only lines required for the task; do not reformat or refactor unrelated working code.
