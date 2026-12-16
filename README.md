# ShipLens - Team Context Digest & Triage Copilot

Codegeist 2026 entry (Atlassian Forge). Category: **Apps for Software Teams**.
Bonus target: **Best Agents - Rovo/Assignable agents** (`rovo:agent` + `rovo:action`).

ShipLens gives a Jira team — and its AI agents — one shared, always-current
picture of what's happening in a project:

- **Context panel** (`jira:projectPage`): a digest of the project's recent
  activity — active work, decisions recorded this week, active contributors,
  and risk signals (stale issues untouched for over 7 days, and churned
  issues that keep bouncing between statuses).
- **Triage Copilot** (`rovo:agent`): when a new issue lands, the agent pulls
  the project context via Rovo actions (`get-project-context`,
  `triage-issue`) and returns a triage verdict — severity score, signals
  (e.g. production keywords, possibly duplicate, unassigned), and a
  suggested owner grounded in who is actually active on the project.

The digest and scoring logic is deterministic and unit-tested, so every
verdict can be explained signal by signal. The same digest is shown to
humans on the project page and exposed to agents as structured context.

## Try it in 2 minutes (no Atlassian account needed)

The core logic is pure JavaScript with a Vitest suite:

```bash
git clone https://github.com/AgoniJJ/shiplens-codegeist2026
cd shiplens-codegeist2026
npm install
npm test
```

Expected output: 5 tests passing (digest stale/churn detection, contributor
roll-up, decision counting, triage severity escalation).

## Install on a Jira Cloud site

### Prerequisites

- Node.js 18+ and npm
- A free Atlassian developer account and a Jira Cloud **development site**
  (create one at https://developer.atlassian.com/console/myapps/ — "Create
  developer site" gives you a free Jira Cloud instance for testing)
- The Forge CLI:

```bash
npm install -g @forge/cli
```

### Steps

```bash
git clone https://github.com/AgoniJJ/shiplens-codegeist2026
cd shiplens-codegeist2026
npm install

# 1. Log in with your Atlassian developer account (opens a browser prompt)
forge login

# 2. Register the app (assigns your own App ID in manifest.yml)
forge register

# 3. Deploy to the development environment
forge deploy

# 4. Install onto your Jira Cloud dev site (pick the site when prompted)
forge install
```

`forge install` asks which product (choose **Jira**) and which site (your
developer site). Approve the requested scopes (`read:jira-work`,
`read:graph:jira`) when prompted.

### See it working

1. Open any project on your Jira dev site. A **ShipLens Context** page
   appears in the project sidebar (the `jira:projectPage` module). It shows
   the team context digest: active issues, decisions this week, active
   contributors, and risk signals computed from the project's issue
   activity.
2. To exercise the **Triage Copilot** Rovo agent, open Rovo Chat on the
   site, select the "Triage Copilot" agent, and ask it to triage an issue
   (give it an issue key, e.g. "Triage PAY-121"). The agent calls
   `get-project-context` first, then `triage-issue`, and replies with a
   severity, the signals behind it, and a suggested owner.
3. Create a test issue with "production outage" in the summary and no
   assignee: the verdict should come back **critical** with the signals
   `production/security keywords` and `unassigned`.

### Troubleshooting

- `forge deploy` complains about the App ID: run `forge register` first —
  it writes your own App ID into `manifest.yml`.
- The project page is empty: the digest reads issues updated in the last 7
  days; create or edit a couple of issues on the dev site and reload.
- Rovo agent not visible: make sure Rovo is enabled on the site
  (site settings → Rovo), then re-run `forge install` and accept the
  updated scopes.

## How it works

- `manifest.yml` — Forge modules: `jira:projectPage` (digest panel),
  `rovo:agent` (Triage Copilot), two `rovo:action`s
  (`get-project-context`, `triage-issue`), and their resolver functions.
- `src/resolvers/index.js` — Forge functions using `@forge/api` to read Jira
  issue activity (status transitions, updates, assignees) via JQL.
- `src/resolvers/logic.js` — pure, unit-tested logic:
  - `buildDigest(activities, issues, now)` — contributor roll-up over the
    last 7 days, decision count, and risk signals: **stale** (not Done and
    untouched for >7 days) and **churn** (≥3 status changes, not Done).
  - `triageIssue(issue, digest)` — deterministic scoring from a base of 50:
    +30 production/security keywords, −10 possibly duplicate, +15 existing
    risk signal, +10 unassigned. Severity: ≥75 critical, ≥60 high,
    ≥40 medium, otherwise low. Suggested owner: the most active contributor
    in the digest.
- `src/frontend/index.jsx` — Custom UI (`@forge/react`) rendering the
  digest panel.
- `tests/logic.test.js` — Vitest suite for the logic (5 tests).

Teamwork Graph-style relationships (people, work, knowledge) structure the
digest, so agents and humans reason over the same verifiable facts instead
of an opaque summary.
