import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1.5rem',
        lg: '2rem',
        xl: '2.5rem',
        '2xl': '3rem',
      },
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        background: '#FFFFFF',
        'bg-secondary': '#F8F8F8',
        'bg-soft': '#F5F5F5',
        surface: '#FFFFFF',
        'surface-subtle': '#FAFAFA',
        foreground: '#111111',
        'foreground-secondary': '#525252',
        'foreground-muted': '#8A8A8A',
        border: '#EAEAEA',
        'border-strong': '#D6D6D6',
        primary: {
          DEFAULT: '#111111',
          hover: '#252525',
          foreground: '#FFFFFF',
        },
        accent: {
          DEFAULT: '#111111',
          subtle: '#F5F5F5',
          highlight: '#E5E5E5',
        },
        status: {
          error: '#DC2626',
          success: '#15803D',
          warning: '#D97706',
          info: '#2563EB',
        },
      },
      borderRadius: {
        input: '10px',
        btn: '12px',
        card: '16px',
        modal: '20px',
        drawer: '24px',
      },
      boxShadow: {
        subtle: '0 1px 3px rgba(0, 0, 0, 0.04)',
        card: '0 8px 30px rgba(0, 0, 0, 0.06)',
        dropdown: '0 12px 40px rgba(0, 0, 0, 0.08)',
        modal: '0 20px 50px rgba(0, 0, 0, 0.12)',
      },
      fontFamily: {
        sans: [
          'var(--font-geist)',
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-out': {
          '0%': { opacity: '1', transform: 'translateY(0)' },
          '100%': { opacity: '0', transform: 'translateY(6px)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-out': 'fade-out 0.15s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scale-in 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
