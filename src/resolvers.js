import api, { route } from '@forge/api';
import Resolver from '@forge/resolver';
import { buildDigest, triageIssue as scoreIssue } from './logic';

export async function fetchProjectContext() {
  const now = new Date();
  const j = await api
    .asApp()
    .requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jql: 'updated >= -7d ORDER BY updated DESC',
        maxResults: 100,
        fields: ['summary', 'status', 'updated', 'assignee'],
      }),
    })
    .then(r => r.json());
  const issues = (j.issues || []).map(i => ({
    key: i.key,
    updated: i.fields.updated,
    status: (i.fields.status && i.fields.status.name) || 'Unknown',
    assignee: (i.fields.assignee && i.fields.assignee.displayName) || null,
  }));
  const activities = issues.map(i => ({
    user: i.assignee || 'unassigned',
    timestamp: i.updated,
    type: 'update',
  }));
  return buildDigest(activities, issues, now);
}

// Rovo action handler: payload is the action inputs ({ issueKey }).
export async function triageIssue(payload) {
  const issueKey = payload && payload.issueKey;
  if (!issueKey) {
    return { error: 'issueKey is required' };
  }
  const res = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,assignee,created,updated`);
  if (res.status !== 200) {
    return { error: 'Issue ' + issueKey + ' not found (HTTP ' + res.status + ')' };
  }
  const data = await res.json();
  const f = data.fields || {};
  const issue = {
    key: data.key,
    summary: f.summary || '',
    description: typeof f.description === 'string' ? f.description : '',
    assignee: (f.assignee && f.assignee.displayName) || null,
    status: (f.status && f.status.name) || 'Unknown',
    updated: f.updated,
  };
  const digest = await fetchProjectContext();
  return scoreIssue(issue, digest);
}

// UI Kit resolver for the project page panel (frontend calls invoke('fetchProjectContext')).
const resolver = new Resolver();
resolver.define('fetchProjectContext', async () => fetchProjectContext());
export const uiHandler = resolver.getDefinitions();
