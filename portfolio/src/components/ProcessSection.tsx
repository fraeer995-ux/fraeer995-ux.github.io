import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { CopyDict } from '../data/i18n.ts';

gsap.registerPlugin(ScrollTrigger);

interface ProcessSectionProps {
  dict: CopyDict;
  reducedMotion: boolean;
}

export function ProcessSection({ dict, reducedMotion }: ProcessSectionProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (reducedMotion || !containerRef.current || !progressBarRef.current) return;

      gsap.fromTo(
        progressBarRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 72%',
            end: 'bottom 78%',
            scrub: 0.6,
          },
        },
      );

      gsap.from('.process-card', {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 78%',
        },
      });
    },
    { scope: containerRef, dependencies: [reducedMotion] },
  );

  return (
    <section id="process" ref={containerRef} className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="max-w-[620px]">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
            {dict.processTitle}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-muted)]">
            {dict.processSubtitle}
          </p>
        </div>

        {/* Scrubbed progress rail on desktop */}
        <div className="relative mt-10 hidden h-0.5 w-full overflow-hidden rounded-full bg-[var(--border-subtle)] lg:block">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[var(--accent)] to-[var(--champagne)]"
            style={{ transform: reducedMotion ? 'scaleX(1)' : undefined }}
          />
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {dict.processSteps.map((step) => (
            <div
              key={step.num}
              className="surface-card process-card flex flex-col justify-between rounded-[22px] p-6"
            >
              <div>
                <div className="font-mono-tech text-xs font-semibold text-[var(--accent-bright)]">
                  {step.num}
                </div>
                <h3 className="font-display mt-3 text-base font-semibold text-[var(--text)]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">
                  {step.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
