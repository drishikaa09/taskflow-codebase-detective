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
| FUNC-03 | Malformed IDs crash the backend (unhandled async errors) | Claude review + Step 5 runtime verification | VERIFIED; malformed task ID caused ECONNRESET and backend stopped responding | `taskController.js`, `projectController.js`, `dashboardController.js` | TBD | Verified |
| FUNC-04 | Logged-in user lost on page refresh | Claude review + manual browser verification | VERIFIED; hard refresh returns authenticated user to login page while backend is running | `App.jsx` / `App` (`useState(null)`) | TBD | Verified |
| FUNC-05 | Error messages never clear after later success | Claude review + manual browser verification | REJECTED; error message clears correctly after successful login | `App.jsx` / `Dashboard`, `Login` | TBD | Rejected |
| FUNC-06 | Users with no projects cannot create tasks | Claude review | SUSPECTED | `App.jsx` / `Dashboard.addTask`; `taskController.js` / `createTask` | TBD | Candidate |
| FUNC-07 | Deleting a project leaves orphaned tasks | Claude review | VERIFIED code fact | `projectController.js` / `deleteProject` | TBD | Candidate |
| FUNC-08 | Comments can be added to nonexistent tasks | Claude review | VERIFIED; fixed and runtime-tested as part of SEC-01 | `taskController.js` / `addComment` | TBD | Fixed & Tested (SEC-01) |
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
| SEC-01 | Broken access control | Claude review + runtime verification | VERIFIED; unauthorized access blocked by ownership, membership and admin checks | `taskController.js` / `projectController.js` | TBD | Fixed & Tested |`projectController.js` (`updateProject`, `deleteProject`) | TBD | Candidate |
| SEC-02 | Mass assignment | Claude review + runtime verification | VERIFIED; explicit allow-lists now restrict editable fields | `taskController.js` / `projectController.js` | TBD | Fixed & Tested |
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

- SEC-01 and FUNC-02 share a root cause (unscoped queries). SEC-01 has been fixed and runtime-tested. FUNC-02 was confirmed during Step 5; its remaining classification and severity will be decided at Step 6.
- SEC-03 was runtime-tested during Step 5. Operator injection was confirmed, but login still required a valid bcrypt password match, so this was not a complete authentication bypass.
- Overlap: OBS-B and OBS-E are covered by SEC-10 and SEC-01 respectively. OBS-C (listening on all interfaces) remains recorded for Step 6 review.

## Missing-feature audit (Step 4c)

Missing-feature audit completed. Eight findings (MISS-01 to MISS-08) were
identified, reviewed and documented. Findings are classified as PROMISED or
EXPECTED based on the README. Their priority and implementation decisions
remain for Step 6.

## Performance audit (Step 4d)

Performance audit completed. Seven findings (PERF-01 to PERF-07) were
identified and reviewed by Claude. All seven are VERIFIED code-level
findings; performance impact has not yet been benchmarked.