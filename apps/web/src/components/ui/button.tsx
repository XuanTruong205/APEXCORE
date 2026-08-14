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
      'inline-flex items-center justify-center font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none active:scale-[0.98]';

    const variants = {
      default:
        'bg-primary text-primary-foreground hover:bg-primary-hover shadow-subtle',
      outline:
        'border border-border-strong bg-transparent text-foreground hover:bg-bg-soft hover:border-black',
      secondary:
        'bg-bg-soft text-foreground hover:bg-zinc-200',
      ghost:
        'text-foreground hover:bg-bg-soft',
      link:
        'text-foreground underline-offset-4 hover:underline p-0 h-auto font-normal',
      danger:
        'bg-status-error text-white hover:bg-red-700 shadow-subtle',
    };

    const sizes = {
      sm: 'h-9 px-3.5 text-xs rounded-input',
      md: 'h-11 px-5 text-sm rounded-btn',
      lg: 'h-13 px-7 text-base rounded-btn font-semibold',
      icon: 'h-10 w-10 p-0 rounded-input',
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
