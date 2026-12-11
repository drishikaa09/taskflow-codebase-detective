---

## Entry 002 — Functional audit (Step 4a)

**Date:** 2026-12-11
**Methodology step:** Step 4 (Audit) — functional audit only
**AI tools used:** Local AI agent in VS Code (audit), Claude (independent review)
**Code changes:** None

### Prompt given to the agent (summary)

Read-only functional audit of `server/src` and `client/src/App.jsx`, `api.js`.
Functional bugs only; security, missing features and performance out of scope.
Every finding needed file, function, quoted code and a VERIFIED/SUSPECTED label.
No fixes. Architecture context was supplied so the agent would not re-explore
the repository (to reduce credit use).

### Agent output (summary)

- FUNC-01: `pending: total - completed` counts in-progress tasks as pending. Labelled SUSPECTED.
- FUNC-02: `getDashboard` filters by `createdBy`, but `listTasks` uses `{}`,
  so stats and list cover different tasks. Labelled SUSPECTED.
- Out of scope noticed: missing UI flows; unscoped task/project operations.
- No files or data changed; no runtime checks performed.

### Independent review (Claude, checked against source)

- FUNC-01: code fact correct, but the agent missed that the frontend never
  displays `pending`. Likely Low severity or not a bug.
- FUNC-02: code difference is provable from code alone, so the code fact is
  VERIFIED (agent under-labelled it). With seed data, the admin would see
  "Total tasks: 2" above a list of 4 tasks. Shares a root cause with the
  security note about unscoped `listTasks`.
- Agent's out-of-scope notes: accurate.

### Findings the agent missed (added by review)

FUNC-03 to FUNC-09 (see `docs/issue-register.md`). The most important is
FUNC-03: async controllers have no try/catch; in Express 4 a CastError from a
malformed ID is not passed to the error handler, and Node.js v24 treats
unhandled promise rejections as fatal, so one bad request may crash the server.
Needs a safe runtime test.

### Decision

- Record all nine as **Candidates**, not confirmed bugs.
- Verify each one individually in Step 5 before assigning severity.
- Do not fix anything yet.

### Lesson

The agent found 2 issues; review of the same code found 7 more. AI audit output
must be reviewed, not trusted as complete. Narrow scope reduced credit use but
also reduced coverage, so a review step is necessary.