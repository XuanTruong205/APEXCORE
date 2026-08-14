'use client';

import { Toaster as SonnerToaster } from 'sonner';

export function ToastProvider() {
  return (
    <SonnerToaster
      position="bottom-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: '#111111',
          color: '#FFFFFF',
          border: '1px solid #27272A',
          borderRadius: '12px',
          padding: '14px 18px',
          fontSize: '14px',
          fontWeight: 500,
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
        },
      }}
    />
  );
}
