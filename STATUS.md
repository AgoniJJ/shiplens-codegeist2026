# ShipLens STATUS

Codegeist 2026 entry (Atlassian Forge). Category: **Apps for Software Teams**.
Bonus target: **Best Agents - Rovo/Assignable agents** (`rovo:agent` + `rovo:action`).

## Current state (2026-12-19)

- **Submitted** on Devpost (confirmed received 2026-12-16): https://devpost.com/software/shiplens
- **Deployed**: Forge production v2.3.0 on the `velascout` Jira Cloud site. The ShipLens Context project page was verified live against the test project board (3 active issues, matching the board).
- **Demo video**: https://youtu.be/vYuUS1L2mo0 (2m27s, public)
- **Tests**: `npm test` — 5/5 passing (digest stale/churn detection, contributor roll-up, decision counting, triage severity escalation)
- **Install**: a signed Forge install link is in the Devpost submission's testing instructions; judges can also clone this repo and run the test suite with no Atlassian account (see README).

## Code map

- `manifest.yml` — `jira:projectPage`, `rovo:agent`, two `rovo:action`s (`get-project-context`, `triage-issue`)
- `src/resolvers.js` — Forge resolvers reading Jira issue activity via JQL
- `src/logic.js` — deterministic, unit-tested digest and triage logic
- `src/frontend/index.jsx` — Custom UI digest panel
- `tests/logic.test.js` — Vitest suite (5 tests)

## Known limitation

The Triage Copilot Rovo agent is defined in the manifest with its actions, but Rovo was not enabled on the development site during the build window, so the agent path is verified at the code and logic level rather than in a live Rovo Chat session. The digest panel is live-verified.
