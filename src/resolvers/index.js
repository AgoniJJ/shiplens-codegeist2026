import api, { route } from '@forge/api';
import { buildDigest, triageIssue as scoreIssue } from './logic';

export async function fetchProjectContext() {
  const now = new Date();
  const j = await api
    .asApp()
    .requestJira(route`/rest/api/3/search?jql=updated >= -7d&maxResults=100`)
    .then(r => r.json());
  const issues = (j.issues || []).map(i => ({
    key: i.key,
    updated: i.fields.updated,
    status: (i.fields.status && i.fields.status.name) || 'Unknown',
  }));
  const activities = issues.map(i => ({
    user: (i.status || 'system'),
    timestamp: i.updated,
    type: 'update',
  }));
  return buildDigest(activities, issues, now);
}

export async function triageIssueInput({ payload }) {
  const context = await fetchProjectContext();
  return { issue: payload, digest: context };
}

export async function triageIssue({ payload }) {
  const { issue, digest } = payload;
  return scoreIssue(issue, digest);
}
