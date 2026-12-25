'use client';

import { Languages } from 'lucide-react';
import { useI18n } from '@/features/i18n/LanguageContext';

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { language, toggleLanguage } = useI18n();
  const label = language === 'en' ? 'Lumipat sa Tagalog' : 'Switch to English';
  return (
    <button
      type="button"
      onClick={toggleLanguage}
      title={label}
      aria-label={label}
      className={`flex h-10 items-center gap-1.5 rounded-md border border-[#d4a24c]/40 bg-[#1a140f]/86 px-2.5 font-display text-xs font-semibold transition-colors hover:border-[#d4a24c] ${className}`}
    >
      <Languages className="h-4 w-4 text-[#e0b254]" />
      <span className={language === 'en' ? 'text-[#f3cd78]' : 'text-[#8c785c]'}>EN</span>
      <span aria-hidden="true" className="text-[#6e5638]">
        /
      </span>
      <span className={language === 'tl' ? 'text-[#f3cd78]' : 'text-[#8c785c]'}>TL</span>
    </button>
  );
}
