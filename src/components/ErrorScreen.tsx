import { AlertCircle, RotateCcw } from 'lucide-react';
import { Brand } from './ui/Brand';
import { Button } from './ui/Button';

interface ErrorScreenProps {
  message: string;
  onRetry: () => void;
}

export function ErrorScreen({ message, onRetry }: ErrorScreenProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-vault-950 p-6">
      <div className="panel w-full max-w-md p-8 text-center">
        <Brand className="mb-8 justify-center" />
        <AlertCircle className="mx-auto text-red-300" size={28} />
        <h1 className="mt-5 text-xl font-semibold">We couldn’t open CodeVault</h1>
        <p className="mt-3 text-sm leading-6 text-vault-400">{message}</p>
        <Button className="mt-6" onClick={onRetry}>
          <RotateCcw size={15} /> Try again
        </Button>
      </div>
    </main>
  );
}
