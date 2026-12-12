# TaskFlow — Codebase Detective Challenge

**Student project | MERN | Intermediate | 3 days**

TaskFlow is a deliberately imperfect project and task management application. The objective of this project is to investigate an existing codebase, identify bugs, incomplete functionality, security weaknesses and performance problems, then implement and verify appropriate fixes.

Rather than immediately modifying the application, I followed a structured, evidence-driven debugging workflow. The process involved understanding the architecture, establishing a baseline, conducting separate audits, reproducing suspected issues, recording evidence, implementing targeted fixes and running regression checks.

---

## Important safety notice

- This repository is intentionally vulnerable and is for **local training only**.
- Never deploy it publicly or connect it to a production database.
- Use dummy data and a local MongoDB database.
- Do not add real credentials, API keys or personal data.
- Work on your own copy and commit before making changes.

## Tech stack

- **Frontend:** React 18, Vite, Axios
- **Backend:** Node.js, Express 4, Mongoose 8
- **Database:** MongoDB
- **Authentication:** JSON Web Tokens (JWT)
- **Testing:** Automated tests, custom verification scripts and manual browser testing
- **Development environment:** Node.js, npm, MongoDB Community Server

## Prerequisites

- Node.js 18+
- npm
- MongoDB Community Server running locally (or a disposable local MongoDB instance)

## Setup

### 1. Backend

```bash
cd server
cp .env.example .env
npm install
npm run seed
npm run dev
```

The backend runs at `http://localhost:5000`.

### 2. Frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`).

> **Important:** The seed script resets the training database by deleting existing users, projects, tasks and comments before inserting demo data. Run it only when you are comfortable resetting the local training data.

## Demo accounts

The seed script creates the following dummy accounts:

| Role | Email | Password |
|---|---|---|
| Admin | admin@taskflow.local | Admin123! |
| Member | member@taskflow.local | Member123! |
| Member | member2@taskflow.local | Member123! |

These are training-only credentials. Do not reuse them elsewhere.

## Available functionality

- Register and log in
- View dashboard
- Create and list projects
- Create, list, update and delete tasks
- Assign tasks to users
- Add comments to tasks

Some functionality is incomplete or behaves incorrectly by design. Discover the issues; do not assume this README lists them.

---

# Debugging and investigation methodology

The project was approached in distinct phases. Each phase had a specific objective, and findings were documented before implementation.

## Phase 1 — Repository exploration and environment setup

**Objective:** Understand the project structure and establish a working development environment.

- Inspected the repository structure and identified the frontend, backend and database layers.
- Reviewed source files, configuration files, routes, controllers, models and middleware.
- Examined dependencies and application startup commands.
- Configured the local MongoDB environment.
- Verified backend-to-database connectivity.
- Established a reliable starting point before modifying application code.

**Outcome:** The repository structure and development environment were understood, and the application could be run locally.

## Phase 2 — Architecture understanding

**Objective:** Understand how the application works before investigating defects.

- Mapped the React frontend and its API interactions.
- Traced Express routes, middleware and controller logic.
- Examined Mongoose models and database relationships.
- Reviewed authentication and authorization flows.
- Identified differences between backend capabilities and frontend functionality.
- Documented the major application components and their interactions.

**Outcome:** An architecture report describing the application structure, major components and data flow.

## Phase 3 — Baseline execution

**Objective:** Establish the application's initial behaviour before making changes.

- Started MongoDB, the backend and the frontend independently.
- Checked backend availability through the health endpoint.
- Tested existing functionality using the demo accounts.
- Observed initial application behaviour and errors.
- Recorded the baseline before implementing fixes.

**Outcome:** A baseline against which subsequent changes and regression checks could be compared.

## Phase 4 — Structured codebase audits

**Objective:** Investigate different categories of issues independently.

The audit was divided into four sub-phases.

| Audit | Focus |
|---|---|
| Step 4a — Functional audit | Incorrect behaviour, broken workflows and runtime bugs |
| Step 4b — Security audit | Access control, input validation, authentication and unsafe API behaviour |
| Step 4c — Missing-feature audit | Functionality promised or reasonably expected but not implemented |
| Step 4d — Performance audit | Unbounded queries, missing indexes, unnecessary requests and inefficient rendering |

Each finding was recorded in an Issue Register with its identifier, description, affected code, evidence and investigation status.

Findings were not automatically treated as confirmed defects. They were classified according to available evidence and further verification requirements.

**Outcome:** Separate functional, security, missing-feature and performance findings, supported by code inspection and audit results.

## Phase 5 — Runtime verification and reproduction

**Objective:** Determine whether suspected issues could actually be reproduced.

Instead of relying only on code inspection, I used a combination of automated checks, custom scripts, API testing and manual browser testing.

### Verification methods

- **API-level testing:** Sent requests to backend endpoints and inspected HTTP status codes and response bodies.
- **Custom verification scripts:** Created focused scripts to test individual findings and confirm expected behaviour.
- **Security testing:** Tested authorization boundaries, protected fields, malformed inputs and potentially unsafe API behaviour.
- **Manual browser testing:** Reproduced frontend issues such as authentication state being lost after a page refresh.
- **Regression testing:** Rechecked existing functionality after changes to ensure fixes did not break related workflows.
- **Build and test checks:** Used the project's test and build commands to check application stability.

### Focused verification scripts

Custom scripts were used to make verification repeatable and avoid relying on manual checks alone.

Examples include:

| Script | Purpose |
|---|---|
| `verify-sec01.mjs` | Tests project-based access control, task access and comment authorization |
| `verify-sec02.mjs` | Tests update-field allow-lists and confirms protected fields cannot be modified |

Additional Step 5 verification scripts were used to reproduce selected functional and security findings and record runtime evidence.

### Evidence collection

- Recorded API responses and HTTP status codes.
- Preserved verification script outputs.
- Distinguished pre-fix evidence from post-fix evidence.
- Used browser testing where API scripts could not reproduce the issue.
- Recorded findings that caused unexpected backend behaviour separately for further investigation.

**Outcome:** Findings were classified based on reproducibility, and runtime evidence was retained to guide implementation decisions.

## Phase 6 — Prioritisation and targeted implementation

**Objective:** Decide which findings require fixes and implement them in a controlled, reviewable manner.

- Reviewed findings against their supporting evidence and root causes.
- Considered severity, impact, overlapping issues and dependencies.
- Prioritised confirmed issues instead of attempting to fix everything at once.
- Used AI coding assistance with specific prompts, file scope and expected behaviour.
- Reviewed proposed changes before accepting them.
- Implemented fixes in small, separate Git commits.
- Avoided unrelated changes to keep each fix focused and traceable.

### Fixes completed and verified

| Finding | Implementation | Verification |
|---|---|---|
| FUNC-10 | Corrected the React plugin configuration in Vite | Frontend build and browser verification |
| SEC-01 | Enforced project-based access control for tasks, projects and comments | 29 checks passed |
| SEC-02 | Added allow-lists for task and project update fields | 14 checks passed |

SEC-01 and SEC-02 were implemented independently and committed separately. Both have dedicated verification scripts and recorded test evidence.

**Important:** These are the fixes completed and verified so far. Other findings remain subject to classification, prioritisation and implementation decisions.

## Phase 7 — Regression testing and documentation

**Objective:** Maintain traceability between findings, implementation decisions and verification results.

- Re-ran focused verification scripts after implementing fixes.
- Checked related functionality for regressions.
- Recorded findings and their current status in the Issue Register.
- Documented AI-assisted investigations, prompts, decisions and implementation work in the AI Interaction Log.
- Preserved test outputs and relevant verification evidence.
- Used Git commits to maintain a reviewable implementation history.
- Kept code-level observations separate from issues confirmed through runtime testing.

**Outcome:** A traceable debugging process in which findings, implementation decisions, code changes and verification results can be independently reviewed.

---

# Verification commands

Run these commands from the appropriate project directory.

### Backend

```bash
npm run dev
npm run seed
npm test
```

### Frontend

```bash
npm run dev
npm run build
```

### Backend health check

With the backend running, visit:

```text
http://localhost:5000/health
```

A successful response confirms that the health endpoint is reachable. It should not, by itself, be treated as proof that every database-dependent operation is working.

### Custom verification scripts

The project also uses focused scripts for issue-specific runtime checks. Run these from the appropriate project directory using the commands documented alongside the respective scripts.

---

# Project documentation and evidence

The investigation is supported by separate documents rather than relying on the README alone.

| Document | Purpose |
|---|---|
| Architecture Report | Explains the application structure, components and data flow |
| Issue Register | Central record of identified issues, evidence, severity and status |
| Missing-Feature Report | Records incomplete or absent functionality |
| Security Report | Documents security findings and their verification |
| Performance Report | Records performance-related findings and code-level observations |
| Implementation Summary | Explains fixes, affected files and implementation decisions |
| Test Evidence | Stores outputs from automated and custom verification scripts |
| AI Interaction Log | Tracks AI-assisted investigation, prompts, decisions and changes |

The Issue Register and AI Interaction Log are maintained throughout the investigation so that findings, decisions and implementation work remain traceable.

---

# Approach to AI-assisted debugging

AI tools were used as development and investigation assistants, not as a replacement for understanding or verifying the code.

The workflow was:

1. Ask the AI to inspect and explain a specific part of the codebase.
2. Review the explanation and identify possible issues.
3. Request evidence from the actual source code before accepting a finding.
4. Reproduce relevant issues through API requests, scripts or browser testing.
5. Prepare narrowly scoped implementation prompts.
6. Review the changes and understand their root causes.
7. Run targeted tests and regression checks.
8. Document the results before moving to the next issue.

AI-generated changes were not treated as automatically correct. Findings and fixes were checked against the actual codebase and verified wherever practical.

The goal was to understand **why an issue occurred, how the fix addressed its root cause, and how the fix was verified** — not simply to obtain code that appeared to work.

---
