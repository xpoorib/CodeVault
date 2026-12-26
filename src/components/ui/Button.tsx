import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-vault-950 hover:bg-accent-soft shadow-[0_8px_24px_rgba(146,155,255,0.16)]',
  secondary:
    'border border-white/10 bg-white/[0.035] text-vault-100 hover:border-white/20 hover:bg-white/[0.07]',
  ghost: 'text-vault-300 hover:bg-white/[0.06] hover:text-vault-100',
  danger:
    'border border-red-400/20 bg-red-400/[0.08] text-red-300 hover:bg-red-400/[0.16]',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-8 px-3 py-1.5 text-xs rounded-lg',
  md: 'min-h-10 px-4 py-2.5 text-sm rounded-xl',
  icon: 'h-9 w-9 p-0 rounded-lg',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-2 font-medium transition duration-150 disabled:cursor-not-allowed disabled:opacity-40',
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />}
      {children}
    </button>
  );
}
