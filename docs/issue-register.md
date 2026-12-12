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
| FUNC-10 | Frontend renders blank page: "React is not defined" | Baseline run (Claude review) | VERIFIED (symptom and root cause, confirmed by fix) | `client/vite.config.js` (`plugins: [react]` — plugin not called) | Critical (blocked all UI testing) | Fixed & Tested (commit 31ea302) |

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

The AI agent returned 0 findings. Independent review of the source found the
candidates below. All are Candidates until verified in Step 5 (needs seeded data).

| ID | Title | Source | Label | File / function | Severity | Status |
|---|---|---|---|---|---|---|
| SEC-01 | Broken access control: any logged-in user can read, edit or delete any task, project or comment (confirms OBS-E) | Claude review | VERIFIED code fact; effect SUSPECTED until tested | `taskController.js` (`listTasks`, `updateTask`, `deleteTask`, `getComments`, `addComment`, `createTask`); `projectController.js` (`updateProject`, `deleteProject`) | TBD | Candidate |
| SEC-02 | Mass assignment: `req.body` passed straight to `findByIdAndUpdate`, so `owner`, `members`, `createdBy`, `project`, `assignee` can be overwritten | Claude review | VERIFIED code fact; effect SUSPECTED | `taskController.js` / `updateTask`; `projectController.js` / `updateProject` | TBD | Candidate |
| SEC-03 | NoSQL operator injection and regex abuse in user-controlled query/body values | Claude review | SUSPECTED | `taskController.js` / `listTasks` (`$regex: req.query.search`, `req.query.status/project`); `authController.js` / `login`, `register` (`findOne({ email })`) | TBD | Candidate |
| SEC-04 | No rate limiting or brute-force protection on login/register | Claude review | VERIFIED (no limiter in `server.js` or routes) | `server.js`, `authRoutes.js` | TBD | Candidate |
| SEC-05 | CORS reflects any origin with credentials; `CLIENT_URL` defined but never used | Claude review | VERIFIED | `server.js` (`cors({ origin: true, credentials: true })`) | TBD | Candidate |
| SEC-06 | Role-based authorization not enforced: `adminOnly` exists but is used on no route | Claude review | VERIFIED | `middleware/auth.js` / `adminOnly`; all route files | TBD | Candidate |
| SEC-07 | Admin credentials pre-filled and displayed in the login UI; fixed known passwords in seed | Claude review | VERIFIED | `client/src/App.jsx` / `Login` (lines 6, 7, 21); `seed.js` | TBD | Candidate |
| SEC-08 | Weak input validation: no password strength or email format check; register reveals whether an email exists (409) | Claude review | VERIFIED | `authController.js` / `register`; `User.js` | TBD | Candidate |
| SEC-09 | Token handling: JWT kept in `localStorage`, 7-day expiry, no revocation; real `JWT_SECRET` strength unknown | Claude review | VERIFIED code fact; secret strength UNKNOWN | `client/src/App.jsx` / `Login`; `authController.js` / `makeToken` | TBD (likely Low) | Candidate |
| SEC-10 | Information exposure: raw `error.message` in auth 500 responses (confirms OBS-B); `X-Powered-By: Express` header seen in a real response; no security-header middleware | Claude review | VERIFIED | `authController.js` (`catch` blocks); `server.js` | TBD | Candidate |

### Checked and found clean (so an empty result is distinguishable from not looking)

- `register` destructures only `name`, `email`, `password`, so a user cannot set their own `role` at signup.
- Passwords are hashed with bcrypt before storage; login error message is generic.
- `protect` verifies the JWT and re-loads the user from the database on every request.
- All project, task, comment and dashboard routes use `router.use(protect)`.

### Notes

- SEC-01 and FUNC-02 share a root cause (unscoped queries). Decide at Step 6 whether to merge.
- SEC-03 is lower impact than it looks: login still requires a valid bcrypt match, so operator injection alone does not bypass authentication. This needs a runtime test.
- Overlap: OBS-B and OBS-E are now covered by SEC-10 and SEC-01; OBS-C (listening on all interfaces) is still open.

## Missing-feature audit (Step 4c)
_Not started._

## Performance audit (Step 4d)
_Not started._