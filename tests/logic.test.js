import { describe, it, expect } from 'vitest';
import { buildDigest, triageIssue } from '../src/resolvers/logic.js';

const now = new Date('2026-12-10T00:00:00Z');
const D = 24 * 3600 * 1000;

describe('buildDigest', () => {
  it('flags stale issues older than 7 days', () => {
    const acts = [{ user: 'ana', timestamp: new Date(now - 1 * D).toISOString(), type: 'update' }];
    const issues = [{ key: 'P-1', updated: new Date(now - 9 * D).toISOString(), status: 'In Progress' }];
    const d = buildDigest(acts, issues, now);
    expect(d.risks[0].type).toBe('stale');
    expect(d.risks[0].issue).toBe('P-1');
    expect(d.summary.activeIssues).toBe(1);
  });
  it('flags churned issues with >=3 status changes', () => {
    const issues = [{ key: 'P-2', updated: now.toISOString(), status: 'In Progress', statusChanges: ['a','b','c'] }];
    const d = buildDigest([], issues, now);
    expect(d.risks.some(r => r.type === 'churn' && r.issue === 'P-2')).toBe(true);
  });
  it('counts contributors by activity', () => {
    const acts = [
      { user: 'bo', timestamp: now.toISOString(), type: 'decision' },
      { user: 'bo', timestamp: now.toISOString(), type: 'update' },
      { user: 'cy', timestamp: now.toISOString(), type: 'update' },
    ];
    const d = buildDigest(acts, [], now);
    expect(d.summary.contributors[0]).toEqual({ user: 'bo', count: 2 });
    expect(d.summary.decisionCount).toBe(1);
  });
});

describe('triageIssue', () => {
  const digest = buildDigest([{ user: 'bo', timestamp: now.toISOString(), type: 'update' }], [], now);
  it('escalates production keywords', () => {
    const r = triageIssue({ key: 'P-9', summary: 'Production outage in payments', description: '', assignee: 'bo' }, digest);
    expect(r.severity).toBe('critical');
    expect(r.signals).toContain('production/security keywords');
  });
  it('low severity for quiet issues', () => {
    const r = triageIssue({ key: 'P-10', summary: 'Update docs', description: '', assignee: 'bo' }, digest);
    expect(['low', 'medium']).toContain(r.severity);
  });
});
