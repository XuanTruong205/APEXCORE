'use client';

import * as React from 'react';
import { cn } from '../../lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, helperText, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="text-sm font-semibold uppercase tracking-wider text-foreground-secondary">
            {label}
          </label>
        )}
        <input
          type={type}
          className={cn(
            'flex h-12 w-full rounded-input border border-border bg-surface px-4 py-2 text-base text-foreground placeholder:text-foreground-muted transition-[border-color,box-shadow] duration-200 focus:border-black focus:outline-none focus:ring-1 focus:ring-black disabled:cursor-not-allowed disabled:opacity-50',
            error && 'border-status-error focus:border-status-error focus:ring-status-error',
            className,
          )}
          ref={ref}
          {...props}
        />
        {error && <p className="text-sm font-medium text-status-error">{error}</p>}
        {helperText && !error && (
          <p className="text-sm text-foreground-muted">{helperText}</p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
