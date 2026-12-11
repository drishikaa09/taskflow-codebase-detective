
Issue register
 · MD
# Issue Register — TaskFlow
 
Central list of all findings. Detailed specifications will go in `docs/issues/`
once findings are verified (Step 5).
 
**Status values:** Candidate → Verified / Rejected → Planned → Fixed → Tested
**Labels:** VERIFIED (proven by code) · SUSPECTED (needs runtime check) · UNKNOWN (insufficient evidence)
**Severity:** assigned at Step 6 (Prioritize). TBD until then.
 
## Functional audit (Step 4a)
 
| ID | Title | Source | Label | File / function | Severity | Status |
|---|---|---|---|---|---|---|
| FUNC-01 | `pending` count includes in-progress tasks | AI agent | VERIFIED code fact; unclear if a bug (frontend never displays `pending`) | `dashboardController.js` / `getDashboard` | TBD | Candidate |
| FUNC-02 | Dashboard stats and task list count different tasks | AI agent | VERIFIED code fact; effect SUSPECTED | `dashboardController.js` / `getDashboard`; `taskController.js` / `listTasks` | TBD | Candidate |
| FUNC-03 | Malformed IDs may crash the backend (unhandled async errors) | Claude review | SUSPECTED | `taskController.js`, `projectController.js`, `dashboardController.js` (no try/catch) | TBD | Candidate |
| FUNC-04 | Logged-in user lost on page refresh | Claude review | VERIFIED code fact; effect SUSPECTED | `App.jsx` / `App` (`useState(null)`) | TBD | Candidate |
| FUNC-05 | Error messages never clear after later success | Claude review | VERIFIED | `App.jsx` / `Dashboard`, `Login` | TBD | Candidate |
| FUNC-06 | Users with no projects cannot create tasks | Claude review | SUSPECTED | `App.jsx` / `Dashboard.addTask`; `taskController.js` / `createTask` | TBD | Candidate |
| FUNC-07 | Deleting a project leaves orphaned tasks | Claude review | VERIFIED code fact | `projectController.js` / `deleteProject` | TBD | Candidate |
| FUNC-08 | Comments can be added to nonexistent tasks | Claude review | VERIFIED code fact | `taskController.js` / `addComment` | TBD | Candidate |
| FUNC-09 | Email case handling at register/login | Claude review | UNKNOWN | `authController.js` / `register`, `login`; `User.js` | TBD | Candidate |
| FUNC-10 | Frontend renders blank page: "React is not defined" | Baseline run (Claude review) | VERIFIED symptom (Console: `ReferenceError: React is not defined at App (App.jsx:93:3)`); root cause strongly supported | `client/vite.config.js` (`plugins: [react]` — plugin not called); `client/src/App.jsx` (no React import) | TBD — likely Critical (blocks all UI testing) | Candidate |
 
### Notes
 
- FUNC-02 shares a root cause with a likely security finding (unscoped `listTasks`).
  Decide at Step 6 whether these are one issue or two, so nothing is counted twice.
- FUNC-06 overlaps with missing features (no project-creation UI).
 
## Observations awaiting other audits (not yet classified)
 
| ID | Observation | Likely audit | Evidence |
|---|---|---|---|
| OBS-A | `/api/health` returns "ok" without checking the database | Functional / Reliability | Observed during baseline (AI log Entry 001) |
| OBS-B | `authController` returns raw `error.message` in 500 responses | Security | Seen: "connect ECONNREFUSED 127.0.0.1:27017" |
| OBS-C | Backend listens on all interfaces (`0.0.0.0:5000`); Vite uses `--host 0.0.0.0` | Security | `netstat` output; `client/package.json`; Vite printed LAN "Network:" URLs (172.31.208.1, 10.227.24.246) |
| OBS-D | Registration, project creation, task assignment and comments not exposed in UI | Missing features | Agent "out of scope" note; `App.jsx` |
| OBS-E | Task listing and ID-based task/project operations not scoped to the user | Security | Agent "out of scope" note; controllers |
 
## Security audit (Step 4b)
_Not started._
 
## Missing-feature audit (Step 4c)
_Not started._
 
## Performance audit (Step 4d)
_Not started._
 
