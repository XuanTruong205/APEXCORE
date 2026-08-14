'use client';

import { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useTranslation, Language } from '../../stores/use-language-store';
import { cn } from '../../lib/utils';

interface LanguageSwitcherProps {
  variant?: 'pill' | 'dropdown';
  className?: string;
}

export function LanguageSwitcher({ variant = 'pill', className }: LanguageSwitcherProps) {
  const { language, setLanguage } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const languages: { id: Language; label: string; flag: string; code: string }[] = [
    { id: 'vi', label: 'Tiếng Việt', flag: '🇻🇳', code: 'VIE' },
    { id: 'en', label: 'English', flag: '🇺🇸', code: 'ENG' },
  ];

  if (variant === 'pill') {
    return (
      <div
        className={cn(
          'inline-flex items-center p-0.5 rounded-full border border-border bg-bg-soft text-xs font-bold font-mono tracking-wider',
          className,
        )}
      >
        {languages.map((lang) => (
          <button
            key={lang.id}
            onClick={() => setLanguage(lang.id)}
            className={cn(
              'px-2.5 py-1 rounded-full transition-all duration-200 flex items-center gap-1',
              language === lang.id
                ? 'bg-black text-white shadow-subtle'
                : 'text-foreground-secondary hover:text-black',
            )}
          >
            <span>{lang.flag}</span>
            <span>{lang.code}</span>
          </button>
        ))}
      </div>
    );
  }

  // Dropdown Variant
  const currentLang = languages.find((l) => l.id === language) || languages[0];

  return (
    <div className={cn('relative inline-block text-left', className)} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-surface hover:bg-bg-soft text-xs font-bold text-foreground transition-colors"
      >
        <Globe className="w-3.5 h-3.5 text-foreground-secondary" />
        <span>{currentLang.flag} {currentLang.code}</span>
        <ChevronDown className={cn('w-3 h-3 transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-36 rounded-card bg-surface border border-border shadow-dropdown py-1.5 z-50 animate-fade-in">
          {languages.map((lang) => (
            <button
              key={lang.id}
              onClick={() => {
                setLanguage(lang.id);
                setIsOpen(false);
              }}
              className={cn(
                'w-full flex items-center justify-between px-3 py-2 text-xs font-semibold hover:bg-bg-soft transition-colors',
                language === lang.id ? 'text-black font-bold bg-zinc-50' : 'text-foreground-secondary',
              )}
            >
              <div className="flex items-center gap-2">
                <span>{lang.flag}</span>
                <span>{lang.label}</span>
              </div>
              {language === lang.id && <Check className="w-3.5 h-3.5 text-black" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
