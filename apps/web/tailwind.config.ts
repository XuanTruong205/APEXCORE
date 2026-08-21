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
        background: '#F8F9F8',
        'bg-secondary': '#EEF1F2',
        'bg-soft': '#E5E9EC',
        surface: '#FFFFFF',
        'surface-subtle': '#F4F6F6',
        foreground: '#15181B',
        'foreground-secondary': '#545C64',
        'foreground-muted': '#7C858E',
        border: '#DEE3E6',
        'border-strong': '#C7D0D6',
        brand: {
          DEFAULT: '#516171',
          hover: '#394553',
          soft: '#EAF0F3',
        },
        primary: {
          DEFAULT: '#15181B',
          hover: '#262C33',
          foreground: '#FFFFFF',
        },
        accent: {
          DEFAULT: '#15181B',
          subtle: '#F1F3F4',
          highlight: '#D7DEE2',
        },
        status: {
          error: '#414A54',
          success: '#2E6B4F',
          warning: '#8A6A2E',
          info: '#426C8A',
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
        subtle: '0 1px 3px rgba(21, 24, 27, 0.05)',
        card: '0 18px 42px rgba(21, 24, 27, 0.08)',
        dropdown: '0 14px 44px rgba(21, 24, 27, 0.1)',
        modal: '0 24px 60px rgba(21, 24, 27, 0.14)',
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
