'use client';

import * as React from 'react';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-semibold transition-[transform,background-color,border-color,box-shadow,color] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none active:translate-y-px';

    const variants = {
      default:
        'fera-shimmer-button bg-brand text-white shadow-subtle',
      outline:
        'border border-border-strong bg-transparent text-foreground hover:border-brand hover:bg-brand-soft',
      secondary:
        'bg-bg-soft text-foreground hover:bg-zinc-200',
      ghost:
        'text-foreground hover:bg-bg-soft',
      link:
        'text-foreground underline-offset-4 hover:underline p-0 h-auto font-normal',
      danger:
        'bg-status-error text-white hover:bg-primary-hover shadow-subtle',
    };

    const sizes = {
      sm: 'h-10 min-h-[40px] px-4 text-sm rounded-input',
      md: 'h-12 min-h-[44px] px-5.5 text-base rounded-btn',
      lg: 'h-14 min-h-[48px] px-8 text-base rounded-btn font-semibold',
      icon: 'h-11 min-h-[44px] w-11 min-w-[44px] p-0 rounded-input',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin text-current" />}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
