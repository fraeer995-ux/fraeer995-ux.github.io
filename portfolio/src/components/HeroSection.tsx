import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ChevronLeft, ChevronRight, Play, Send } from 'lucide-react';
import type { CopyDict } from '../data/i18n.ts';
import { pickLocalized, type PortfolioProject } from '../lib/portfolio.ts';
import type { Language, Theme } from '../lib/preferences.ts';
import { Magnetic } from './Magnetic.tsx';
import { ShaderCanvas } from './ShaderCanvas.tsx';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  projects: PortfolioProject[];
  telegramUrl: string | null;
  language: Language;
  theme: Theme;
  dict: CopyDict;
  reducedMotion: boolean;
  onLaunchDemo: (project: PortfolioProject) => void;
}

export function HeroSection({
  projects,
  telegramUrl,
  language,
  theme,
  dict,
  reducedMotion,
  onLaunchDemo,
}: HeroSectionProps) {
  const scopeRef = useRef<HTMLElement | null>(null);
  const deckCardRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const count = projects.length;
  const currentProject = projects[activeIndex] ?? null;

  useGSAP(
    () => {
      if (reducedMotion) return;
      const lines = gsap.utils.toArray<HTMLElement>('.hero-reveal-line');
      const items = gsap.utils.toArray<HTMLElement>('.hero-reveal-item');

      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from(lines, {
        yPercent: 115,
        opacity: 0,
        duration: 0.9,
        stagger: 0.09,
        clearProps: 'transform,opacity',
      }).from(
        items,
        {
          y: 22,
          opacity: 0,
          filter: 'blur(6px)',
          duration: 0.75,
          stagger: 0.08,
          clearProps: 'transform,opacity,filter',
        },
        '-=0.55',
      );

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    },
    { scope: scopeRef, dependencies: [reducedMotion] },
  );

  // Subtle 3D tilt on active deck showcase
  useEffect(() => {
    const card = deckCardRef.current;
    if (!card || reducedMotion) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const rotX = gsap.quickTo(card, 'rotateX', { duration: 0.45, ease: 'power3.out' });
    const rotY = gsap.quickTo(card, 'rotateY', { duration: 0.45, ease: 'power3.out' });

    const onMove = (event: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      rotY(nx * 10);
      rotX(-ny * 10);
    };

    const onLeave = () => {
      rotX(0);
      rotY(0);
    };

    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
    return () => {
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
    };
  }, [reducedMotion, activeIndex]);

  const stepDeck = (delta: number) => {
    if (count === 0) return;
    setActiveIndex((prev) => (prev + delta + count) % count);
  };

  return (
    <section
      ref={scopeRef}
      className="relative overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-24 lg:pt-32"
    >
      <ShaderCanvas theme={theme} reducedMotion={reducedMotion} />

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          {/* Left editorial statement */}
          <div className="min-w-0">
            <h1 className="font-display text-[clamp(2rem,4.1vw,3.75rem)] leading-[1.03] font-semibold tracking-[-0.03em] text-[var(--text)]">
              <span className="block overflow-hidden pb-1">
                <span className="hero-reveal-line block">{dict.heroTitleLine1}</span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="hero-reveal-line block">{dict.heroTitleLine2}</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="hero-reveal-line block text-[var(--accent-bright)]">
                  {dict.heroTitleLine3}
                </span>
              </span>
            </h1>

            <p className="hero-reveal-item mt-5 max-w-[54ch] text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
              {dict.heroLead}
            </p>

            <div className="hero-reveal-item mt-7 flex flex-wrap items-center gap-3">
              <Magnetic disabled={reducedMotion}>
                <a
                  href="#projects"
                  data-cursor="demo"
                  className="tactile-press inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[var(--accent)] pr-4.5 pl-5.5 text-sm font-medium text-white shadow-[0_14px_34px_-12px_rgba(90,123,255,0.65)] transition-[background-color,box-shadow] duration-200 hover:bg-[var(--accent-bright)]"
                >
                  <span>{dict.heroPrimaryCta}</span>
                  <ArrowDownRight size={17} strokeWidth={2} aria-hidden="true" />
                </a>
              </Magnetic>

              {telegramUrl && (
                <Magnetic disabled={reducedMotion}>
                  <a
                    href={telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="link"
                    className="tactile-press inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-glass)] pr-4.5 pl-5.5 text-sm font-medium text-[var(--text)] backdrop-blur-md transition-[border-color,background-color] duration-200 hover:bg-[var(--bg-elevated)]"
                  >
                    <Send size={15} strokeWidth={1.9} aria-hidden="true" />
                    <span>{dict.heroSecondaryCta}</span>
                  </a>
                </Magnetic>
              )}
            </div>

            <div className="hero-reveal-item mt-10 grid max-w-[520px] grid-cols-3 gap-4 border-t border-[var(--border-subtle)] pt-6">
              <div>
                <div className="font-display font-mono-tech text-xl font-semibold text-[var(--text)] sm:text-2xl">
                  {count || 6}
                </div>
                <div className="mt-1 text-xs leading-snug text-[var(--text-muted)]">
                  {dict.statProjectsLabel}
                </div>
              </div>
              <div>
                <div className="font-display font-mono-tech text-xl font-semibold text-[var(--text)] sm:text-2xl">
                  RU / EN
                </div>
                <div className="mt-1 text-xs leading-snug text-[var(--text-muted)]">
                  {dict.statStackLabel}
                </div>
              </div>
              <div>
                <div className="font-display font-mono-tech text-xl font-semibold text-[var(--champagne)] sm:text-2xl">
                  &lt; 1h
                </div>
                <div className="mt-1 text-xs leading-snug text-[var(--text-muted)]">
                  {dict.statResponseLabel}
                </div>
              </div>
            </div>
          </div>

          {/* Right interactive 3D project deck */}
          <div className="hero-reveal-item relative">
            <div
              className="relative mx-auto w-full max-w-[520px]"
              style={{ perspective: '1200px' }}
            >
              <div
                ref={deckCardRef}
                className="relative aspect-[16/11] w-full"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {projects.map((project, idx) => {
                  const offset = (idx - activeIndex + count) % count;
                  const isFront = offset === 0;
                  const visibleDepth = Math.min(offset, 3);
                  const translateY = visibleDepth * 14;
                  const translateX = visibleDepth * 8;
                  const scale = 1 - visibleDepth * 0.048;
                  const opacity = offset > 3 ? 0 : 1 - visibleDepth * 0.22;
                  const zIndex = count - offset;

                  return (
                    <div
                      key={project.id}
                      onClick={() => {
                        if (isFront) {
                          onLaunchDemo(project);
                        } else {
                          setActiveIndex(idx);
                        }
                      }}
                      data-cursor={isFront ? 'demo' : 'drag'}
                      role="button"
                      tabIndex={isFront ? 0 : -1}
                      aria-label={pickLocalized(project.title, language)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          if (isFront) onLaunchDemo(project);
                          else setActiveIndex(idx);
                        }
                      }}
                      className={`surface-card absolute inset-0 cursor-pointer overflow-hidden rounded-[24px] p-2.5 ${
                        isFront ? 'ring-1 ring-white/10' : 'pointer-events-auto'
                      }`}
                      style={{
                        zIndex,
                        opacity,
                        transform: `translate3d(${translateX}px, ${translateY}px, ${-visibleDepth * 28}px) scale(${scale})`,
                        transitionProperty: 'transform, opacity, box-shadow',
                        transitionDuration: reducedMotion ? '0ms' : '520ms',
                        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-[var(--bg-card)]">
                        {project.image && (
                          <img
                            src={project.image}
                            alt={pickLocalized(project.title, language)}
                            className="media-outline h-full w-full object-cover object-top"
                            loading={idx < 2 ? 'eager' : 'lazy'}
                          />
                        )}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/15 to-transparent" />
                        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs text-white/80">
                              <span
                                className="size-2 rounded-full"
                                style={{ backgroundColor: project.accent }}
                              />
                              <span className="truncate">
                                {pickLocalized(project.tagline, language)}
                              </span>
                            </div>
                            <div className="font-display mt-1 truncate text-sm font-semibold sm:text-base">
                              {pickLocalized(project.title, language)}
                            </div>
                          </div>

                          {isFront && (
                            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                              <Play size={12} fill="currentColor" aria-hidden="true" />
                              <span>{dict.heroDeckOpen}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Deck controls below stack */}
              {currentProject && (
                <div className="mt-12 flex items-center justify-between gap-4 px-1">
                  <p className="min-w-0 text-xs text-[var(--text-muted)]">{dict.heroDeckHint}</p>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono-tech mr-1 shrink-0 whitespace-nowrap text-xs text-[var(--text-muted)]">
                      {String(activeIndex + 1).padStart(2, '0')} /{' '}
                      {String(count).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepDeck(-1)}
                      aria-label={dict.heroDeckPrev}
                      className="tactile-press inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text)] hover:border-[var(--border-strong)]"
                    >
                      <ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepDeck(1)}
                      aria-label={dict.heroDeckNext}
                      className="tactile-press inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text)] hover:border-[var(--border-strong)]"
                    >
                      <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
