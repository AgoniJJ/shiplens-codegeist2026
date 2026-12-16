// Pure logic - unit-testable with vitest, no Forge runtime needed.

const DAY = 24 * 3600 * 1000;

function buildDigest(activities, issues, now = new Date()) {
  const recent = activities.filter(a => now - new Date(a.timestamp).getTime() < 7 * DAY);
  const byUser = {};
  for (const a of recent) {
    byUser[a.user] = (byUser[a.user] || 0) + 1;
  }
  const contributors = Object.entries(byUser)
    .map(([user, count]) => ({ user, count }))
    .sort((x, y) => y.count - x.count);

  const stale = issues.filter(i => {
    const age = now - new Date(i.updated).getTime();
    return i.status !== 'Done' && age > 7 * DAY;
  });

  const churned = issues.filter(
    i => i.statusChanges && i.statusChanges.length >= 3 && i.status !== 'Done'
  );

  const risks = [];
  for (const s of stale.slice(0, 5)) {
    risks.push({ type: 'stale', issue: s.key, message: s.key + ' not updated for >7 days (status: ' + s.status + ')' });
  }
  for (const c of churned.slice(0, 5)) {
    risks.push({ type: 'churn', issue: c.key, message: c.key + ' changed status ' + c.statusChanges.length + 'x - likely blocked or misrouted' });
  }

  return {
    generatedAt: now.toISOString(),
    summary: {
      activeIssues: issues.filter(i => i.status !== 'Done').length,
      contributors: contributors.slice(0, 5),
      decisionCount: recent.filter(a => a.type === 'decision').length,
    },
    risks,
  };
}

function triageIssue(issue, digest) {
  const signals = [];
  let score = 50;
  const text = (issue.summary + ' ' + (issue.description || '')).toLowerCase();
  if (/\b(prod|production|outage|crash|data loss|security)\b/.test(text)) {
    score += 30; signals.push('production/security keywords');
  }
  if (/\bduplicate|dup of\b/.test(text)) {
    score -= 10; signals.push('possibly duplicate');
  }
  const risky = digest.risks.find(r => r.issue === issue.key);
  if (risky) { score += 15; signals.push('existing risk signal: ' + risky.type); }
  if (!issue.assignee) { score += 10; signals.push('unassigned'); }

  const severity = score >= 75 ? 'critical' : score >= 60 ? 'high' : score >= 40 ? 'medium' : 'low';
  const owner = digest.summary.contributors[0] ? digest.summary.contributors[0].user : null;
  return { issueKey: issue.key, score, severity, suggestedOwner: owner, signals };
}

module.exports = { buildDigest, triageIssue };
