import { Globe } from 'lucide-react';
import { motion } from 'motion/react';
import type { Language } from '../utils/yfiLogic';

interface LanguageSwitchProps {
  lang: Language;
  onSelectLanguage: (lang: Language) => void;
  layoutGroupId: string;
  size?: 'compact' | 'full';
}

const OPTIONS: { code: Language; short: string; full: string; aria: string }[] = [
  { code: 'en', short: 'EN', full: 'English', aria: 'Switch language to English' },
  { code: 'ha', short: 'HA', full: 'Hausa', aria: 'Switch language to Hausa' },
];

export function LanguageSwitch({
  lang,
  onSelectLanguage,
  layoutGroupId,
  size = 'compact',
}: LanguageSwitchProps) {
  const isFull = size === 'full';

  return (
    <div
      role="group"
      aria-label="Language selector"
      className={`inline-flex items-center rounded-full border border-white/20 bg-white/[0.06] p-0.5 backdrop-blur-xs ${
        isFull ? 'h-10 gap-0.5' : 'h-9 sm:h-10'
      }`}
    >
      <span
        aria-hidden="true"
        className={`items-center justify-center text-[#DFB44A] ${
          isFull ? 'flex pl-2.5 pr-1' : 'hidden pl-2.5 pr-1 sm:flex'
        }`}
      >
        <Globe className="h-3.5 w-3.5" />
      </span>

      {OPTIONS.map((option) => {
        const isActive = lang === option.code;
        return (
          <button
            key={option.code}
            type="button"
            onClick={() => onSelectLanguage(option.code)}
            aria-pressed={isActive}
            aria-label={option.aria}
            className={`relative z-10 inline-flex h-full items-center justify-center rounded-full font-display font-bold tracking-[0.06em] whitespace-nowrap transition-colors duration-200 ${
              isFull
                ? 'px-3.5 text-xs'
                : 'px-2.5 text-[11px] sm:px-3 sm:text-xs'
            } ${
              isActive
                ? 'text-[#071224]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutGroupId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-[#E5BC56] to-[#C89524] shadow-xs"
              />
            )}
            <span>{isFull ? option.full : option.short}</span>
          </button>
        );
      })}
    </div>
  );
}
