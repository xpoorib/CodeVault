import { Brand } from './ui/Brand';

export function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-vault-950">
      <div className="flex flex-col items-center gap-5">
        <Brand />
        <div className="flex items-center gap-2 text-xs text-vault-400">
          <span className="h-3 w-3 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          Opening your local workspace…
        </div>
      </div>
    </main>
  );
}
