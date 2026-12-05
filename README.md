# ShipLens - Team Context Digest & Triage Copilot

Codegeist 2026 entry (Atlassian Forge). Category: **Apps for Software Teams**.
Bonus targets: **Rovo/Assignable Agents** (rovo:agent + rovo:action), **Teamwork Graph integration**.

## What it does
ShipLens surfaces "who's doing what, what's decided, what's stuck" for a Jira project:
- A project page digest: risk signals (stale issues, status churn) and active contributor roll-up.
- **Triage Copilot** Rovo agent: given a new issue, scores severity, flags duplicates and suggests an owner using project context.

## Local development / test
- `npm install && npm test` - unit tests for digest & triage logic (vitest).
- `forge register && forge deploy && forge install` - install to a Jira cloud site.

## Structure
- `manifest.yml` - Forge modules (jira:projectPage, rovo:agent, rovo:action)
- `src/resolvers/logic.js` - pure, tested logic
- `src/resolvers/index.js` - Forge functions (@forge/api)
- `src/frontend/index.jsx` - Custom UI (@forge/react)
- `tests/` - vitest suite
