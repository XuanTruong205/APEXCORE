'use client';

import { Toaster as SonnerToaster } from 'sonner';

export function ToastProvider() {
  return (
    <SonnerToaster
      position="bottom-right"
      closeButton
      visibleToasts={3}
      toastOptions={{
        duration: 4500,
        style: {
          background: '#15181B',
          color: '#FFFFFF',
          border: '1px solid #303942',
          borderRadius: '12px',
          padding: '14px 18px',
          fontSize: '15px',
          fontWeight: 500,
          boxShadow: '0 16px 40px rgba(21, 24, 27, 0.22)',
        },
        classNames: {
          error: 'text-white',
          success: 'text-white',
          warning: 'text-white',
          info: 'text-white',
          closeButton: 'border-border-strong bg-white text-foreground',
        },
      }}
    />
  );
}
