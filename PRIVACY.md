# ShipLens Privacy Policy

ShipLens is an Atlassian Forge app for Jira, built for Codegeist 2026.

## What data ShipLens accesses

ShipLens reads Jira issue data (issue keys, summaries, statuses, update
timestamps, and assignees) from the Jira site where it is installed, using the
`read:jira-work` scope. It uses this data only to compute an in-memory project
digest (active issues, contributors, stale/churn risk signals) and triage
verdicts, which are shown back to users of the same Jira site.

## What ShipLens stores

ShipLens does not store any customer data outside Atlassian's Forge platform.
It keeps no database, writes no issue data to external servers, and does not
sell or share data with third parties. All computation happens inside Forge
functions on Atlassian infrastructure.

## Contact

Questions: open an issue at https://github.com/AgoniJJ/shiplens-codegeist2026
