import { useMemo, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Code2, Play } from 'lucide-react';
import type { CopyDict } from '../data/i18n.ts';
import {
  pickLocalized,
  type PortfolioProject,
  type ProjectCategory,
} from '../lib/portfolio.ts';
import type { Language } from '../lib/preferences.ts';

interface ProjectsShowcaseProps {
  projects: PortfolioProject[];
  language: Language;
  dict: CopyDict;
  reducedMotion: boolean;
  onLaunchDemo: (project: PortfolioProject) => void;
}

type FilterValue = 'all' | ProjectCategory;

interface ProjectCardProps {
  project: PortfolioProject;
  featured: boolean;
  language: Language;
  dict: CopyDict;
  reducedMotion: boolean;
  onLaunchDemo: (project: PortfolioProject) => void;
}

function ProjectCard({
  project,
  featured,
  language,
  dict,
  reducedMotion,
  onLaunchDemo,
}: ProjectCardProps) {
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handlePointerMove = (event: MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y, active: true });
  };

  const title = pickLocalized(project.title, language);
  const tagline = pickLocalized(project.tagline, language);
  const description = pickLocalized(project.description, language);
  const visibleTech = project.technologies.slice(0, 4);
  const extraTechCount = Math.max(0, project.technologies.length - visibleTech.length);
  const demoHref = project.links.localDemo ?? project.links.demo;

  return (
    <motion.article
      layout={!reducedMotion}
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handlePointerMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className={`surface-card group relative overflow-hidden rounded-[24px] p-3 ${
        featured ? 'lg:col-span-2 lg:grid lg:grid-cols-[1.18fr_0.82fr] lg:items-center lg:gap-6' : 'flex flex-col'
      }`}
    >
      {/* Pointer specular glow */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(480px circle at ${spot.x}% ${spot.y}%, rgba(90, 123, 255, 0.14), transparent 55%)`,
          }}
        />
      )}

      {/* Media viewport: outer 24px - 12px padding = 12px inner radius */}
      <button
        type="button"
        onClick={() => onLaunchDemo(project)}
        data-cursor="demo"
        aria-label={`${dict.launchDemo}: ${title}`}
        className={`relative block w-full cursor-pointer overflow-hidden rounded-[12px] bg-[var(--bg-card)] text-left ${
          featured ? 'aspect-[16/10]' : 'aspect-[16/10]'
        }`}
      >
        {project.image && (
          <img
            src={project.image}
            alt={title}
            loading="lazy"
            className="media-outline h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.035]"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />
        <span className="font-mono-tech pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-black/65 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
          <span
            className="size-2 rounded-full"
            style={{ backgroundColor: project.accent }}
          />
          {tagline}
        </span>
      </button>

      {/* Content column */}
      <div className={`relative z-10 flex flex-1 flex-col justify-between ${featured ? 'p-3 lg:py-4 lg:pr-4' : 'px-2 pt-4 pb-2'}`}>
        <div>
          <h3 className="font-display text-lg font-semibold leading-snug text-[var(--text)] sm:text-xl">
            {title}
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)]">
            {description}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleTech.map((tech) => (
              <span
                key={tech}
                className="font-mono-tech rounded-full border border-[var(--border-subtle)] bg-[var(--bg-pill)] px-2.5 py-1 text-[11px] text-[var(--text-muted)]"
              >
                {tech}
              </span>
            ))}
            {extraTechCount > 0 && (
              <span className="font-mono-tech rounded-full border border-[var(--border-subtle)] bg-[var(--bg-pill)] px-2.5 py-1 text-[11px] text-[var(--text-subtle)]">
                +{extraTechCount}
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          {demoHref && (
            <button
              type="button"
              onClick={() => onLaunchDemo(project)}
              data-cursor="demo"
              className="tactile-press inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[var(--accent)] pr-4 pl-4.5 text-xs font-medium text-white shadow-[0_8px_22px_-10px_rgba(90,123,255,0.65)] transition-[background-color] duration-150 hover:bg-[var(--accent-bright)]"
            >
              <Play size={13} fill="currentColor" aria-hidden="true" />
              <span>{dict.launchDemo}</span>
            </button>
          )}

          {demoHref && (
            <a
              href={demoHref}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="link"
              className="tactile-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] pr-3.5 pl-4 text-xs font-medium text-[var(--text)] transition-colors duration-150 hover:border-[var(--accent)]"
            >
              <span>{dict.openExternal}</span>
              <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
            </a>
          )}

          {project.links.source && (
            <a
              href={project.links.source}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="link"
              className="tactile-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3.5 text-xs font-medium text-[var(--text-muted)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--text)]"
            >
              <Code2 size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>{dict.sourceCode}</span>
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function ProjectsShowcase({
  projects,
  language,
  dict,
  reducedMotion,
  onLaunchDemo,
}: ProjectsShowcaseProps) {
  const [filter, setFilter] = useState<FilterValue>('all');

  const counts = useMemo(() => {
    const map: Record<FilterValue, number> = {
      all: projects.length,
      web: 0,
      telegram: 0,
      parsers: 0,
    };
    for (const p of projects) {
      map[p.category] += 1;
    }
    return map;
  }, [projects]);

  const visibleProjects = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.category === filter)),
    [projects, filter],
  );

  const filterButtons: { id: FilterValue; label: string }[] = [
    { id: 'all', label: dict.filterAll },
    { id: 'web', label: dict.filterWeb },
    { id: 'telegram', label: dict.filterTelegram },
    { id: 'parsers', label: dict.filterParsers },
  ];

  return (
    <section id="projects" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[640px]">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
              {dict.worksTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-muted)]">
              {dict.worksSubtitle}
            </p>
          </div>

          <div
            role="group"
            aria-label={dict.worksTitle}
            className="inline-flex flex-wrap gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5"
          >
            {filterButtons.map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(btn.id)}
                  className={`relative z-10 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-medium transition-colors duration-150 sm:text-sm ${
                    active ? 'text-white' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="projects-filter-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[var(--accent)]"
                    />
                  )}
                  <span>{btn.label}</span>
                  <span
                    className={`font-mono-tech text-[11px] ${
                      active ? 'text-white/80' : 'text-[var(--text-subtle)]'
                    }`}
                  >
                    {counts[btn.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                featured={index === 0 && visibleProjects.length > 2}
                language={language}
                dict={dict}
                reducedMotion={reducedMotion}
                onLaunchDemo={onLaunchDemo}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
