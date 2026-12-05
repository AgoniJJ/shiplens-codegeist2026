import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Text, Heading, Stack, LoadingSpinner, Badge } from '@forge/react';

const App = () => {
  const [digest, setDigest] = useState(null);
  useEffect(() => {
    fetch('/api/fetch-context')
      .then(r => r.json())
      .then(setDigest)
      .catch(() => setDigest({ error: 'failed to load context' }));
  }, []);
  if (!digest) return <LoadingSpinner size="large" />;
  if (digest.error) return <Text>{digest.error}</Text>;
  return (
    <Stack space="medium">
      <Heading as="h2">ShipLens - Team Context Digest</Heading>
      <Text>{digest.risks.length} risk signals detected</Text>
      {digest.risks.map((r, i) => (
        <Text key={i}>
          <Badge appearance={r.type === 'stale' ? 'default' : 'warning'}> {r.type}</Badge> {r.message}
        </Text>
      ))}
    </Stack>
  );
};

ForgeReconciler.render(<App />);
