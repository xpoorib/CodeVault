import { Braces } from 'lucide-react';
import { cn } from '../../lib/utils';

interface BrandProps {
  compact?: boolean;
  className?: string;
}

export function Brand({ compact = false, className }: BrandProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent shadow-glow">
        <Braces size={19} strokeWidth={1.8} />
      </div>
      {!compact && (
        <div>
          <div className="text-[15px] font-semibold tracking-[-0.02em] text-vault-100">CodeVault</div>
          <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-vault-400">
            Developer workspace
          </div>
        </div>
      )}
    </div>
  );
}
