'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { vi } from '../locales/vi';

export type Language = 'vi';

interface LanguageState {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: 'vi',
      setLanguage: () => set({ language: 'vi' }),
      toggleLanguage: () => set({ language: 'vi' }),
    }),
    {
      name: 'apexcore_language',
      version: 2,
      migrate: () => ({ language: 'vi' }),
    },
  ),
);

export function useTranslation() {
  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const toggleLanguage = useLanguageStore((s) => s.toggleLanguage);

  const dict = vi;

  const t = (keyPath: string, variables?: Record<string, string | number>): string => {
    const keys = keyPath.split('.');
    let current: any = dict;

    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        return keyPath; // fallback to key path if not found
      }
    }

    if (typeof current !== 'string') {
      return keyPath;
    }

    if (variables) {
      let text = current;
      for (const [varKey, varVal] of Object.entries(variables)) {
        text = text.replace(new RegExp(`{${varKey}}`, 'g'), String(varVal));
      }
      return text;
    }

    return current;
  };

  return {
    t,
    language,
    setLanguage,
    toggleLanguage,
    isVietnamese: language === 'vi',
    isEnglish: false,
  };
}
