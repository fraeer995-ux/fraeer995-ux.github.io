import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, ArrowUpRight, Check, Copy, Send } from 'lucide-react';
import type { CopyDict } from '../data/i18n.ts';
import { Magnetic } from './Magnetic.tsx';

interface ContactFooterProps {
  displayName: string;
  githubUrl: string;
  telegramUrl: string | null;
  dict: CopyDict;
  reducedMotion: boolean;
}

export function ContactFooter({
  displayName,
  githubUrl,
  telegramUrl,
  dict,
  reducedMotion,
}: ContactFooterProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyTelegram = async () => {
    try {
      await navigator.clipboard.writeText('@it_industry0');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <footer id="contact" className="relative pt-12 pb-16 sm:pt-20 sm:pb-20">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="surface-card relative overflow-hidden rounded-[28px] p-8 sm:p-12 lg:p-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-[var(--accent)] opacity-15 blur-3xl"
          />

          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-[580px]">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
                {dict.contactTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                {dict.contactLead}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {telegramUrl && (
                <Magnetic disabled={reducedMotion}>
                  <a
                    href={telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="link"
                    className="tactile-press inline-flex min-h-[50px] items-center gap-2.5 rounded-full bg-[var(--accent)] pr-5 pl-6 text-sm font-medium text-white shadow-[0_14px_34px_-12px_rgba(90,123,255,0.65)] hover:bg-[var(--accent-bright)]"
                  >
                    <Send size={16} strokeWidth={2} aria-hidden="true" />
                    <span>{dict.contactTelegram}</span>
                  </a>
                </Magnetic>
              )}

              <button
                type="button"
                onClick={handleCopyTelegram}
                className="tactile-press inline-flex min-h-[50px] cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] pr-4.5 pl-4 text-sm font-medium text-[var(--text)] hover:border-[var(--accent)]"
              >
                <span className="relative flex size-4 items-center justify-center">
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={copied ? 'check' : 'copy'}
                      initial={{ opacity: 0, scale: 0.25, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, scale: 0.25, filter: 'blur(4px)' }}
                      transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
                      className="flex items-center justify-center"
                    >
                      {copied ? (
                        <Check size={15} className="text-[var(--live)]" aria-hidden="true" />
                      ) : (
                        <Copy size={15} strokeWidth={1.75} aria-hidden="true" />
                      )}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span>{copied ? dict.contactCopied : dict.contactCopy}</span>
              </button>

              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="link"
                className="tactile-press inline-flex min-h-[50px] items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] pr-4 pl-5 text-sm font-medium text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"
              >
                <span>{dict.contactGithub}</span>
                <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
            <span className="font-display shrink-0 whitespace-nowrap font-medium text-[var(--text)]">
              {displayName}
            </span>
            <span className="hidden sm:inline">·</span>
            <span>{dict.footerNote}</span>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
            className="tactile-press inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3.5 text-xs font-medium text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"
          >
            <ArrowUp size={14} aria-hidden="true" />
            <span>{dict.backTop}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
