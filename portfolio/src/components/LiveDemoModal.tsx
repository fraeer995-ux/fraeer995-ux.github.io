import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Code2,
  Monitor,
  RotateCcw,
  Send,
  Smartphone,
  X,
} from 'lucide-react';
import type { CopyDict } from '../data/i18n.ts';
import { pickLocalized, type PortfolioProject } from '../lib/portfolio.ts';
import type { Language } from '../lib/preferences.ts';

interface LiveDemoModalProps {
  project: PortfolioProject | null;
  telegramUrl: string | null;
  language: Language;
  dict: CopyDict;
  onClose: () => void;
}

export function LiveDemoModal({
  project,
  telegramUrl,
  language,
  dict,
  onClose,
}: LiveDemoModalProps) {
  const [viewport, setViewport] = useState<'desktop' | 'phone'>('desktop');
  const [reloadCount, setReloadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!project) return;
    setViewport(project.category === 'telegram' ? 'phone' : 'desktop');
    setReloadCount(0);
    setLoading(true);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  const demoSrc = project ? (project.links.localDemo ?? project.links.demo) : null;

  return (
    <AnimatePresence>
      {project && demoSrc && (
        <motion.div
          key="demo-theatre-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={pickLocalized(project.title, language)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 backdrop-blur-md sm:p-5"
        >
          <motion.div
            key="demo-theatre-panel"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: 'spring', duration: 0.36, bounce: 0 }}
            onClick={(event) => event.stopPropagation()}
            className="flex h-[92dvh] w-full max-w-[1380px] flex-col overflow-hidden rounded-[24px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl"
          >
            {/* Top theatre toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: project.accent }}
                />
                <h3 className="font-display truncate text-sm font-semibold text-[var(--text)] sm:text-base">
                  {pickLocalized(project.title, language)}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {project.supportsPhoneFrame && (
                  <div className="hidden items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] p-1 sm:inline-flex">
                    <button
                      type="button"
                      onClick={() => setViewport('desktop')}
                      aria-pressed={viewport === 'desktop'}
                      className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors ${
                        viewport === 'desktop'
                          ? 'bg-[var(--accent)] text-white'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <Monitor size={14} aria-hidden="true" />
                      <span>{dict.modalDesktop}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewport('phone')}
                      aria-pressed={viewport === 'phone'}
                      className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors ${
                        viewport === 'phone'
                          ? 'bg-[var(--accent)] text-white'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <Smartphone size={14} aria-hidden="true" />
                      <span>{dict.modalPhone}</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    setReloadCount((c) => c + 1);
                  }}
                  aria-label={dict.modalReload}
                  className="tactile-press inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  <RotateCcw size={15} strokeWidth={1.75} aria-hidden="true" />
                </button>

                <a
                  href={demoSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tactile-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] pr-3 pl-3.5 text-xs font-medium text-[var(--text)] hover:border-[var(--border-strong)]"
                >
                  <span className="hidden sm:inline">{dict.openExternal}</span>
                  <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={dict.modalClose}
                  className="tactile-press inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--border-strong)]"
                >
                  <X size={17} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Body: Interactive iframe stage + inspector rail */}
            <div className="grid min-h-0 flex-1 lg:grid-cols-[1fr_320px]">
              <div className="relative flex min-h-0 items-center justify-center overflow-auto bg-[var(--bg)] p-2 sm:p-4">
                <motion.div
                  layout
                  transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                  className={`relative h-full overflow-hidden border border-[var(--border-strong)] bg-white shadow-2xl ${
                    viewport === 'phone'
                      ? 'w-[390px] max-w-full rounded-[32px]'
                      : 'w-full rounded-[14px]'
                  }`}
                >
                  {loading && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[var(--bg-elevated)] text-sm text-[var(--text-muted)]">
                      <span className="size-6 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
                      <span>{dict.modalLoading}</span>
                    </div>
                  )}

                  <iframe
                    key={`${project.id}-${reloadCount}`}
                    src={demoSrc}
                    title={pickLocalized(project.title, language)}
                    onLoad={() => setLoading(false)}
                    className="h-full w-full border-0 bg-white"
                  />
                </motion.div>
              </div>

              <aside className="hidden flex-col justify-between overflow-y-auto border-l border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 lg:flex">
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-semibold text-[var(--text)]">
                      {pickLocalized(project.tagline, language)}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                      {pickLocalized(project.description, language)}
                    </p>
                  </div>

                  {project.tryIt && (
                    <div className="rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] p-3.5">
                      <div className="text-xs font-semibold text-[var(--accent-bright)]">
                        {dict.tryItLabel}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text)]">
                        {pickLocalized(project.tryIt, language)}
                      </p>
                    </div>
                  )}

                  {project.demoNote && (
                    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg)] p-3.5">
                      <div className="text-xs font-semibold text-[var(--text-muted)]">
                        {dict.demoNoteLabel}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                        {pickLocalized(project.demoNote, language)}
                      </p>
                    </div>
                  )}

                  <div>
                    <div className="text-xs font-semibold text-[var(--text)]">
                      {dict.techStackLabel}
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="font-mono-tech rounded-full border border-[var(--border-subtle)] bg-[var(--bg-pill)] px-2.5 py-1 text-[11px] text-[var(--text-muted)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-2 border-t border-[var(--border-subtle)] pt-4">
                  {project.links.source && (
                    <a
                      href={project.links.source}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tactile-press flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] px-4 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                    >
                      <Code2 size={14} aria-hidden="true" />
                      <span>{dict.sourceCode}</span>
                    </a>
                  )}

                  {telegramUrl && (
                    <a
                      href={telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tactile-press flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 text-xs font-medium text-white hover:bg-[var(--accent-bright)]"
                    >
                      <Send size={14} aria-hidden="true" />
                      <span>{dict.modalWantSimilar}</span>
                    </a>
                  )}
                </div>
              </aside>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
