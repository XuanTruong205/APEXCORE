import * as React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'success' | 'danger' | 'sport';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const variants = {
    default: 'bg-primary text-primary-foreground',
    secondary: 'bg-bg-soft text-foreground-secondary border border-border',
    outline: 'border border-border-strong text-foreground bg-transparent',
    success: 'bg-emerald-50 text-status-success border border-emerald-200',
    danger: 'bg-surface-subtle text-status-error border border-border-strong',
    sport: 'bg-primary text-white font-mono text-[11px] uppercase tracking-wider',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide transition-colors',
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
