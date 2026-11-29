import { useEffect, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import type { CopyDict } from '../data/i18n.ts';
import type { Language, Theme } from '../lib/preferences.ts';

interface NavbarProps {
  displayName: string;
  language: Language;
  theme: Theme;
  dict: CopyDict;
  onLanguageChange: (next: Language) => void;
  onThemeToggle: (event: MouseEvent<HTMLButtonElement>) => void;
}

export function Navbar({
  displayName,
  language,
  theme,
  dict,
  onLanguageChange,
  onThemeToggle,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3 sm:px-6 sm:pt-4">
      <div
        className={`pointer-events-auto flex w-full max-w-[1240px] items-center justify-between gap-3 rounded-full border px-3 py-1.5 backdrop-blur-xl transition-[background-color,border-color,box-shadow,max-width] duration-300 ease-out sm:px-4 ${
          scrolled
            ? 'max-w-[1040px] border-[var(--border-strong)] bg-[var(--bg-glass)] shadow-[0_12px_40px_-18px_rgba(0,0,0,0.45)]'
            : 'border-[var(--border-subtle)] bg-[var(--bg-glass)]'
        }`}
      >
        <a
          href="#"
          className="tactile-press flex min-h-[44px] items-center gap-2.5 rounded-full px-2 text-sm font-medium text-[var(--text)]"
        >
          <span className="font-mono-tech flex size-7 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-white">
            f/
          </span>
          <span className="font-display text-xs tracking-tight sm:text-sm">{displayName}</span>
          <span className="hidden items-center gap-1.5 rounded-full bg-[var(--bg-pill)] px-2.5 py-1 text-xs text-[var(--text-muted)] lg:inline-flex">
            <span className="size-1.5 animate-pulse rounded-full bg-[var(--live)]" />
            {dict.availableBadge}
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {[
            { href: '#lab', label: dict.navLab },
            { href: '#projects', label: dict.navWorks },
            { href: '#process', label: dict.navProcess },
            { href: '#contact', label: dict.navContact },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="tactile-press inline-flex min-h-[40px] items-center rounded-full px-3.5 text-sm text-[var(--text-muted)] transition-[color,background-color] duration-150 hover:bg-[var(--bg-pill)] hover:text-[var(--text)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label={dict.langSwitch}
            className="relative inline-flex min-h-[40px] items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-pill)] p-1"
          >
            {(['ru', 'en'] as const).map((lang) => {
              const active = language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onLanguageChange(lang)}
                  aria-pressed={active}
                  className={`font-mono-tech relative z-10 inline-flex min-h-[32px] min-w-[38px] cursor-pointer items-center justify-center rounded-full px-2.5 text-xs font-medium uppercase transition-colors duration-150 ${
                    active ? 'text-white' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-lang-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[var(--accent)]"
                    />
                  )}
                  {lang}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onThemeToggle}
            aria-label={theme === 'dark' ? dict.themeLight : dict.themeDark}
            className="tactile-press relative inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-pill)] text-[var(--text)] transition-[background-color,border-color] duration-150 hover:border-[var(--border-strong)]"
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={theme}
                initial={{ opacity: 0, scale: 0.25, filter: 'blur(4px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.25, filter: 'blur(4px)' }}
                transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
                className="flex items-center justify-center"
              >
                {theme === 'dark' ? (
                  <Sun size={17} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Moon size={17} strokeWidth={1.75} aria-hidden="true" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
    </header>
  );
}
