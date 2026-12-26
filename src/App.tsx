import { useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import { AppShell } from './components/AppShell';
import { ErrorScreen } from './components/ErrorScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { Onboarding } from './components/onboarding/Onboarding';

export default function App() {
  const data = useAppStore((state) => state.data);
  const status = useAppStore((state) => state.status);
  const error = useAppStore((state) => state.error);
  const initialize = useAppStore((state) => state.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  if (status === 'loading' && !data) return <LoadingScreen />;
  if (status === 'error' && !data) return <ErrorScreen message={error ?? 'Unknown error'} onRetry={() => void initialize()} />;
  if (!data) return <LoadingScreen />;
  if (data.workspaces.length === 0) return <Onboarding />;
  return <AppShell data={data} />;
}
