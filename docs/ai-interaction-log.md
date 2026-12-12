# AI Interaction Log — TaskFlow

This log records prompts given to AI tools, their responses, my decisions,
and how each result was verified.

---

## Entry 001 — Backend startup failure: MongoDB not running

**Date:** 2026-12-11
**Methodology step:** Step 2 (Understand) — baseline run
**AI tools used:** Local AI agent in VS Code (investigation), Claude (independent review)
**Category:** Environment prerequisite — NOT an application defect
**Code changes:** None

### Problem

Running `npm run dev` in `server/` failed:

    MongoDB connection failed: connect ECONNREFUSED 127.0.0.1:27017
    [nodemon] app crashed - waiting for file changes before starting...

ECONNREFUSED means nothing was listening on that port.

### What was checked (read-only)

| Check | Result |
|---|---|
| Windows service for MongoDB | None registered (`sc.exe query MongoDB` → error 1060) |
| Standard install folders (`C:\Program Files\MongoDB`) | Missing |
| MongoDB binary | Found: `C:\MongoDB\mongodb-win32-x86_64-windows-9.0.9\bin\mongod.exe` (v9.0.9) |
| `mongod` process | Not running |
| Port 27017 | Closed |
| `C:\data\db` | Exists; contents NOT inspected and NOT used |
| Node.js version | v24.23.0 |
| Installed driver versions | mongoose 8.24.13, mongodb driver 6.20.0 (match lockfile) |

### Source-code evidence

- `server/src/server.js` calls `mongoose.connect(process.env.MONGO_URI)` and only
  starts Express (`app.listen`) after the connection succeeds; on failure it
  logs the error and exits with code 1.
- The error showed the app trying `127.0.0.1:27017`, which confirms `MONGO_URI`
  is loaded and points to a local MongoDB. No `.env` change was needed.

### Compatibility concern reviewed

MongoDB's documentation shows official MongoDB 9.0 support starts in Node.js
driver 7.3, while this project uses driver 6.20.0. The pairing is officially
untested, so it had to be verified by observation rather than assumed.

### Decision

Start the existing MongoDB binary manually instead of reinstalling, using a new
dedicated data folder so the uninspected `C:\data\db` is never touched.
Without `--dbpath`, mongod on Windows defaults to `C:\data\db`.

    mkdir "C:\MongoDB\data\taskflow-training"
    "C:\MongoDB\mongodb-win32-x86_64-windows-9.0.9\bin\mongod.exe" --dbpath "C:\MongoDB\data\taskflow-training" --bind_ip 127.0.0.1 --port 27017

Reason for not reinstalling: the existing binary had no evidence of being
unusable, so reinstalling would have been an unnecessary change.

### Verification results

| Check | Result | Status |
|---|---|---|
| mongod log | "Listening on 127.0.0.1:27017", "Waiting for connections", "mongod startup complete" | PASS |
| New database confirmed | Log: "Creating MDB catalog as it did not already exist" | PASS |
| Driver connection | Log 11:24:14: "Connection accepted", client `nodejs\|Mongoose 6.20.0\|8.24.13`; no wire-version error | PASS |
| Port 27017 | `netstat`: LISTENING, PID 41848 (= mongod PID in log) | PASS |
| Backend ↔ DB link | PID 28944 owns port 5000 AND the client side of the MongoDB connection | PASS |
| Real DB query | POST `/api/auth/login` with fake user → `401 Invalid email or password` | PASS |

Conclusion: the backend baseline works end-to-end (API → Mongoose → MongoDB 9.0.9).
The backend reconnected automatically once mongod started; no restart was needed.

### Unexplained result (honestly recorded)

Before MongoDB was started, the agent reported that `/api/health` returned
`{"status":"ok"}` while login returned 500 (ECONNREFUSED). Because the backend
can only start listening after a successful DB connection, some MongoDB must
have been reachable when the backend started. The `taskflow-training` folder
did not exist at that time, so it was not this database.
Possible causes: mongod ran earlier with a different data folder, or the
reported result was inaccurate. Status: UNKNOWN. Does not affect the
application audit. (See Entry 003 for a possibly related finding.)

### Corrected assumption

The reviewing AI first assumed mongod had run with `taskflow-training` and then
stopped. The `dir` check (folder did not exist) disproved this. This shows why
findings are labelled VERIFIED / ASSUMPTION / UNKNOWN.

### Observations deferred to the audit phase (not fixed)

- A: `/api/health` reports "ok" without checking the database.
- B: `authController.js` returns raw `error.message` in 500 responses
  (seen: "connect ECONNREFUSED 127.0.0.1:27017").
- C: Backend listens on all network interfaces (`0.0.0.0:5000`, `[::]:5000`).

### Lessons

- Investigate the environment before assuming an application bug.
- Use an explicit `--dbpath` to protect unknown existing data.
- Keep the mongod terminal open; closing it stops the database.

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

---

## Entry 003 — Frontend baseline: blank page (FUNC-10) and leftover Vite instance

**Date:** 2026-12-11
**Methodology step:** Step 2 baseline run (finding recorded under Step 4a functional audit)
**AI tools used:** Claude (guidance and review); checks run manually by me
**Code changes:** None

### Problem

`npm run dev` in `client/` started Vite without errors, but the page at
`http://localhost:5174` was completely blank (tab title "TaskFlow" only).

### Evidence gathered

| Check | Result |
|---|---|
| Vite startup | "VITE v5.4.21 ready", no config error |
| Browser tab title | "TaskFlow", so `index.html` was served |
| Page background | Light grey `#f4f6fa`, which matches `styles.css`, so `main.jsx` ran and loaded the CSS |
| React output | Nothing rendered; the always-present top bar was missing |
| Browser Console (F12) | `Uncaught ReferenceError: React is not defined at App (App.jsx:93:3)` |
| `App.jsx` line 93 | `return <><header className="topbar">…`, the first JSX in `App` |

### Root-cause analysis

- `client/vite.config.js` contains `plugins: [react]`, passing the plugin
  function instead of calling it (`react()`), so the React plugin's settings
  are not applied.
- Without it, JSX is compiled in the classic style (`React.createElement`),
  which requires `React` to be imported in every JSX file.
- `main.jsx` imports React; `App.jsx` imports only `useEffect` and `useState`,
  so rendering crashes at the first JSX in `App`.
- Status: symptom VERIFIED; root cause strongly supported. It will be formally
  confirmed when the fix is tested.

### Possible fixes (to be decided at Step 7, not applied)

- (a) Change `react` to `react()` in `vite.config.js`. Fixes the root cause.
- (b) Add `import React` to `App.jsx`. Hides the symptom; the plugin would still
  not work. Rejected in principle: our rule is the smallest change that fixes
  the root cause.

### Decision

Recorded as FUNC-10 (Candidate, likely Critical because it blocks all UI
testing). Not fixed yet: the remaining audits are code-reading tasks that do not
need the UI. FUNC-10 is expected to be the first fix after prioritization.

### Leftover Vite instance on port 5173

- Vite reported "Port 5173 is in use" and moved to 5174.
- `netstat` showed PID 28564 listening on 5173. Its command line
  (via `Get-CimInstance Win32_Process`) was this project's own Vite:
  `client\node_modules\.bin\..\vite\bin\vite.js --host 0.0.0.0`.
- It was started by an earlier session and never stopped.
- Stopped with `taskkill /PID 28564 /F` (a dev server holds no data).
  Vite then started on 5173 as normal.

### Possible link to Entry 001 (ASSUMPTION)

Entry 001 recorded an unexplained `/api/health` "ok" while MongoDB was down.
Finding an untracked leftover frontend process suggests earlier sessions may
also have left a backend and/or a mongod (with a different data folder) running.
This cannot be proven now and remains UNKNOWN.

### Lessons

- A blank page is not evidence by itself; the browser Console gives the exact error.
- Check for leftover processes (`netstat -ano`) before starting servers.
- Keep track of which terminal runs which server.

---

## Entry 004 — Fix FUNC-10: React plugin not called in Vite config

**Date:** 2026-12-11
**Methodology step:** Steps 7–9 (Plan, Fix, Test) for one issue
**AI tools used:** Local AI agent in VS Code (applied the change), Claude (plan and review)
**Code changes:** `client/vite.config.js` — 1 line

### Why this was fixed before the remaining audits (justified exception)

FUNC-10 made the whole frontend render a blank page, so no frontend behaviour
could be observed or verified. The remaining audits are code-reading tasks, but
Step 5 (Verify) needs a working UI. Fixing this blocker first was a deliberate,
recorded exception to the step order.

### Plan

| Item | Detail |
|---|---|
| Root cause | `plugins: [react]` passed the plugin function without calling it, so `@vitejs/plugin-react`'s automatic JSX runtime was never applied |
| Fix chosen | `plugins: [react()]` (fixes the root cause) |
| Fix rejected | Adding `import React` to `App.jsx` (hides the symptom; plugin still broken) |
| Risk | Very low: config only, no logic, API or database change |

### Prompt given to the agent (summary)

Fix FUNC-10 only: change that one line. Do not edit any other file, add React
imports, install packages, start/stop servers, or commit. Report `git diff`,
the `npm run build` result, and `git status`.

### Agent output

- Diff: exactly one line changed in `client/vite.config.js`.
- `npm run build`: success (Vite v5.4.21, 94 modules transformed, exit code 0).
- `git status`: only `client/vite.config.js` modified.

### My verification

| Test | Result | Status |
|---|---|---|
| Reviewed diff myself | One line, as planned | PASS |
| Restarted Vite, opened `localhost:5173` | Login page renders (top bar, form) | PASS |
| Clicked Sign in (empty database) | "Invalid email or password" shown | PASS (expected; proves frontend → backend → MongoDB chain works) |

The blank page is gone, which confirms the root cause.

### Commit

`31ea302 fix(client): call React plugin in vite config (FUNC-10)`

### Side observation

The VS Code Copilot panel showed "1 background command running" started by an
AI agent. This supports the Entry 003 assumption that leftover processes came
from agents running servers in background shells. From now on, servers run only
in my own terminals.

### Lesson

Proving a root cause means fixing it and watching the symptom disappear. The
smallest root-cause fix (two characters) was preferred over a workaround that
would have hidden the real problem.

---

## Entry 005 — Security audit (Step 4b)

**Date:** 2026-12-11
**Methodology step:** Step 4 (Audit) — security audit only
**AI tools used:** Local AI agent in VS Code (audit), Claude (independent review)
**Code changes:** None

### Prompt given to the agent (summary)

Read-only security audit of the backend and client. Listed already-logged items
(OBS-B, OBS-C, OBS-E, FUNC-03) so they would not be re-explained, asked for
"Confirms OBS-X" notes, exact file/function/quoted lines, VERIFIED/SUSPECTED
labels, plain-language impact, and no fixes or runtime requests.

### Agent output

"No novel security findings were identified" — 0 findings, no "Confirms OBS-X"
notes, an empty results table, and one out-of-scope note about FUNC-01.

### Independent review (Claude, checked against source)

The result was rejected as incomplete: the source contains at least ten
security candidates (SEC-01 to SEC-10, see `docs/issue-register.md`). The most
important:

- SEC-01: no ownership or membership checks. Any logged-in user can read, edit
  or delete any task, project or comment.
- SEC-02: `req.body` is passed directly to `findByIdAndUpdate`, so fields such as
  `owner` and `members` can be overwritten (mass assignment).
- SEC-03: user-controlled values reach MongoDB queries unescaped
  (`$regex: req.query.search`, `findOne({ email })`).

Checked and found clean: `register` cannot set `role`; passwords are bcrypt-hashed;
`protect` re-loads the user; all non-auth routes are protected.

### Decision

- Record SEC-01 to SEC-10 as Candidates; verify each at Step 5 after seeding.
- Do not fix anything yet.
- For later audits, require the agent to list "areas examined and found clean"
  so an empty result can be told apart from a shallow review.

### Lesson

An AI audit that returns "nothing found" is not evidence that nothing is wrong.
Two audits in a row (functional and security) missed real issues the review
found, so independent review of AI output is a required step, not optional.

## Entry 007 — Security fix: SEC-01 Broken access control

**Date:** 2026-12-12  
**Step:** Security fix and verification (SEC-01)  
**Tool:** Claude Code

**Task:** Fix the broken access control issue identified during the Step 4b security audit.

**Approach:**
- Reviewed the approved implementation plan before making changes.
- Added project-level access checks based on ownership, project membership, and admin role.
- Restricted task access to users who can access the task's parent project.
- Restricted project editing and deletion to the project owner or an admin.
- Added appropriate `403 Forbidden` and `404 Not Found` responses without changing successful response shapes.

**Files changed:**
- `server/src/controllers/taskController.js`
- `server/src/controllers/projectController.js`

**Verification:**
- Ran the SEC-01 verification script.
- Confirmed that unauthorized users could no longer list, read, update, or delete tasks belonging to inaccessible projects.
- Confirmed that users could not create tasks in projects they could not access.
- Confirmed that non-owners could not rename or delete projects.
- Confirmed that project owners and admins retained the permitted access.
- Confirmed that comments on nonexistent tasks returned `404 Not Found`, also addressing FUNC-08.

**Result:** SEC-01 fixed and verified. FUNC-08 was also fixed and verified as part of this change.

**Commit:** Changes committed after implementation and verification. Commit hash not recorded here.

## Entry 008 — Security fix: SEC-02 Mass assignment

**Date:** 2026-12-12  
**Step:** Security fix and verification (SEC-02)  
**Tool:** Claude Code

**Task:** Fix the mass assignment vulnerability identified during the Step 4b security audit.

**Approach:**
- Replaced direct use of `req.body` in task and project update operations with explicit allow-lists.
- Only permitted fields are copied into the update object.
- Protected fields such as `createdBy`, `owner`, and other server-controlled fields can no longer be modified through update requests.
- Kept the implementation inline without introducing a shared helper or changing unrelated functionality.

**Allowed task update fields:**
- `title`
- `description`
- `status`
- `priority`
- `assignee`
- `dueDate`

**Allowed project update fields:**
- `name`
- `description`
- `members`

**Files changed:**
- `server/src/controllers/taskController.js`
- `server/src/controllers/projectController.js`

**Verification:**
- Ran syntax checks on both modified controller files.
- Ran the SEC-02 verification script.
- Confirmed that protected task fields such as `createdBy`, `project`, and `createdAt` could not be overwritten.
- Confirmed that the project owner could not be reassigned through an update request.
- Confirmed that permitted task and project fields could still be updated.
- Confirmed that existing authorization checks continued to work.

**Result:** SEC-02 fixed and verified.

**Commit:** Changes committed after implementation and verification. Commit hash not recorded here.