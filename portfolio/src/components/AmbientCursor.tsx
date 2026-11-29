import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { Language } from '../lib/preferences.ts';

interface AmbientCursorProps {
  language: Language;
  reducedMotion: boolean;
}

type CursorMode = 'default' | 'demo' | 'link' | 'drag';

export function AmbientCursor({ language, reducedMotion }: AmbientCursorProps) {
  const pillRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<CursorMode>('default');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setEnabled(false);
      return;
    }
    const fine = window.matchMedia('(pointer: fine)').matches;
    setEnabled(fine);
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return;
    const node = pillRef.current;
    if (!node) return;

    const xTo = gsap.quickTo(node, 'x', { duration: 0.28, ease: 'power3.out' });
    const yTo = gsap.quickTo(node, 'y', { duration: 0.28, ease: 'power3.out' });

    const onMove = (event: PointerEvent) => {
      xTo(event.clientX + 14);
      yTo(event.clientY + 14);
      const target = event.target as HTMLElement | null;
      const marked = target?.closest('[data-cursor]') as HTMLElement | null;
      const next = (marked?.dataset.cursor as CursorMode | undefined) ?? 'default';
      setMode((prev) => (prev === next ? prev : next));
    };

    const onLeave = () => setMode('default');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const labels: Record<Exclude<CursorMode, 'default'>, string> = {
    demo: language === 'ru' ? 'Демо' : 'Live',
    link: language === 'ru' ? 'Открыть' : 'Open',
    drag: language === 'ru' ? 'Листать' : 'Cycle',
  };

  const isActive = mode !== 'default';

  return (
    <div
      ref={pillRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 hidden -translate-x-0 -translate-y-0 md:block"
      style={{
        opacity: isActive ? 1 : 0,
        transform: 'translate3d(-100px, -100px, 0)',
        transition: 'opacity 160ms ease-out',
      }}
    >
      {isActive && (
        <span className="font-mono-tech inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-medium tracking-wide text-white shadow-lg">
          <span className="size-1.5 rounded-full bg-white" />
          {labels[mode]}
        </span>
      )}
    </div>
  );
}
