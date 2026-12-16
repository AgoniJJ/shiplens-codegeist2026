import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Text, Heading, Stack } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [digest, setDigest] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    invoke('fetchProjectContext')
      .then(setDigest)
      .catch(e => setError(String((e && e.message) || e || 'failed to load context')));
  }, []);
  if (error) {
    return (
      <Stack space="medium">
        <Heading as="h2">ShipLens - Team Context Digest</Heading>
        <Text>Could not load project context: {error}</Text>
      </Stack>
    );
  }
  if (!digest) {
    return (
      <Stack space="medium">
        <Heading as="h2">ShipLens - Team Context Digest</Heading>
        <Text>Loading project context...</Text>
      </Stack>
    );
  }
  const risks = digest.risks || [];
  const summary = digest.summary || {};
  const contributors = summary.contributors || [];
  return (
    <Stack space="medium">
      <Heading as="h2">ShipLens - Team Context Digest</Heading>
      <Text>
        {summary.activeIssues || 0} active issues, {summary.decisionCount || 0} decisions this week
      </Text>
      {contributors.length > 0 && (
        <Text>Active contributors: {contributors.map(c => c.user + ' (' + c.count + ')').join(', ')}</Text>
      )}
      <Text>{risks.length} risk signals detected</Text>
      {risks.map((r, i) => (
        <Text key={i}>[{r.type}] {r.message}</Text>
      ))}
      {risks.length === 0 && <Text>No stale or churned issues right now.</Text>}
    </Stack>
  );
};

ForgeReconciler.render(<App />);
