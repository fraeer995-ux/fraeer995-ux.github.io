import type { Language } from './preferences.ts';

export type ProjectCategory = 'telegram' | 'web' | 'parsers';

export interface LocalizedText {
  ru: string;
  en: string | null;
}

export interface RawPortfolioProject {
  id: string;
  category: string;
  title: string;
  description?: { ru?: string; en?: string };
  technologies?: unknown[];
  image?: string;
  tryIt?: { ru?: string; en?: string };
  demoNote?: { ru?: string; en?: string };
  links?: { demo?: string; source?: string };
}

export interface PortfolioProject {
  id: string;
  category: ProjectCategory;
  title: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  technologies: string[];
  image: string | null;
  tryIt: LocalizedText | null;
  demoNote: LocalizedText | null;
  links: {
    demo: string | null;
    localDemo: string | null;
    source: string | null;
  };
  accent: string;
  supportsPhoneFrame: boolean;
}

export interface NormalizedPortfolio {
  profile: {
    displayName: string;
    github: string;
    telegram: string | null;
  };
  projects: PortfolioProject[];
  issues: string[];
}

interface ProjectMeta {
  titleEn: string;
  tagline: { ru: string; en: string };
  accent: string;
  supportsPhoneFrame: boolean;
}

const PROJECT_META: Record<string, ProjectMeta> = {
  'car-detail': {
    titleEn: 'Car Detail — Detailing Studio Site',
    tagline: {
      ru: 'Услуги, галерея и онлайн-запись',
      en: 'Services, gallery & online booking',
    },
    accent: '#94A3B8',
    supportsPhoneFrame: true,
  },
  remontpro: {
    titleEn: 'RemontPro — Renovation Quote Site',
    tagline: {
      ru: 'Калькулятор сметы и приём заявок',
      en: 'Interactive estimator & lead capture',
    },
    accent: '#C85A3F',
    supportsPhoneFrame: true,
  },
  'potok-crm': {
    titleEn: 'Potok — Small Business CRM',
    tagline: {
      ru: 'Канбан сделок, роли и аналитика',
      en: 'Deal kanban, roles & analytics',
    },
    accent: '#5A7BFF',
    supportsPhoneFrame: false,
  },
  marketlens: {
    titleEn: 'MarketLens — Marketplace Analytics',
    tagline: {
      ru: 'Парсинг, история цен и экспорт CSV',
      en: 'Price history, collections & CSV export',
    },
    accent: '#38BDF8',
    supportsPhoneFrame: false,
  },
  zapis: {
    titleEn: 'Zapis — Barbershop Bot & Mini App',
    tagline: {
      ru: 'Бот + Mini App записи и админка',
      en: 'Telegram booking Mini App & admin',
    },
    accent: '#DFA968',
    supportsPhoneFrame: true,
  },
  'flower-shop': {
    titleEn: 'DIKO — Flower Studio Website',
    tagline: {
      ru: 'Подбор букета по настроению',
      en: 'Mood-driven bouquet showcase',
    },
    accent: '#C084FC',
    supportsPhoneFrame: true,
  },
};

const VALID_CATEGORIES = new Set<ProjectCategory>(['telegram', 'web', 'parsers']);

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function safeExternalUrl(value: unknown): string | null {
  if (!nonempty(value)) return null;
  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

export function safeImageUrl(value: unknown): string | null {
  if (!nonempty(value)) return null;
  const remote = safeExternalUrl(value);
  if (remote) {
    return remote.startsWith('https:') ? remote : null;
  }
  try {
    const decoded = decodeURIComponent(value).replaceAll('\\', '/');
    if (
      !decoded.startsWith('assets/') ||
      decoded.split('/').some((part) => part === '..' || part === '.') ||
      decoded.includes(':') ||
      /[?#]/.test(decoded)
    ) {
      return null;
    }
    return `/${decoded.replace(/^\/+/, '')}`;
  } catch {
    return null;
  }
}

export function resolveLocalDemoPath(externalUrl: string | null): string | null {
  if (!externalUrl) return null;
  try {
    const parsed = new URL(externalUrl);
    if (parsed.hostname === 'fraeer995-ux.github.io' && parsed.pathname.startsWith('/demos/')) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
    return externalUrl;
  } catch {
    return externalUrl;
  }
}

export function normalizePortfolio(input: unknown): NormalizedPortfolio {
  if (
    !input ||
    typeof input !== 'object' ||
    Array.isArray(input) ||
    !('profile' in input) ||
    !('projects' in input)
  ) {
    throw new Error('Invalid portfolio data');
  }

  const raw = input as {
    profile?: { displayName?: unknown; github?: unknown; telegram?: unknown };
    projects?: unknown;
  };

  if (
    !raw.profile ||
    !nonempty(raw.profile.displayName) ||
    !safeExternalUrl(raw.profile.github) ||
    !Array.isArray(raw.projects)
  ) {
    throw new Error('Invalid portfolio data');
  }

  const issues: string[] = [];
  const seen = new Set<string>();
  const projects: PortfolioProject[] = [];

  for (const candidate of raw.projects) {
    const item = candidate as RawPortfolioProject | null;
    if (
      !item ||
      !nonempty(item.id) ||
      seen.has(item.id) ||
      !VALID_CATEGORIES.has(item.category as ProjectCategory) ||
      !nonempty(item.title) ||
      !nonempty(item.description?.ru) ||
      !Array.isArray(item.technologies) ||
      item.technologies.some((tech) => !nonempty(tech))
    ) {
      issues.push('Skipped invalid or duplicate project');
      continue;
    }

    seen.add(item.id);
    const meta = PROJECT_META[item.id];
    const localized = (value?: { ru?: unknown; en?: unknown }): LocalizedText | null =>
      value && nonempty(value.ru)
        ? { ru: value.ru, en: nonempty(value.en) ? value.en : null }
        : null;

    const demoUrl = safeExternalUrl(item.links?.demo);

    projects.push({
      id: item.id,
      category: item.category as ProjectCategory,
      title: {
        ru: item.title,
        en: meta?.titleEn ?? null,
      },
      tagline: meta?.tagline ?? {
        ru: item.technologies.slice(0, 2).join(' + '),
        en: item.technologies.slice(0, 2).join(' + '),
      },
      description: {
        ru: item.description.ru,
        en: nonempty(item.description.en) ? item.description.en : null,
      },
      technologies: item.technologies.map((t) => String(t)),
      image: safeImageUrl(item.image),
      tryIt: localized(item.tryIt),
      demoNote: localized(item.demoNote),
      links: {
        demo: demoUrl,
        localDemo: resolveLocalDemoPath(demoUrl),
        source: safeExternalUrl(item.links?.source),
      },
      accent: meta?.accent ?? '#5A7BFF',
      supportsPhoneFrame: meta?.supportsPhoneFrame ?? true,
    });
  }

  return {
    profile: {
      displayName: raw.profile.displayName,
      github: safeExternalUrl(raw.profile.github)!,
      telegram: safeExternalUrl(raw.profile.telegram),
    },
    projects,
    issues,
  };
}

export function pickLocalized(text: LocalizedText | null | undefined, language: Language): string {
  if (!text) return '';
  if (language === 'en' && text.en) return text.en;
  return text.ru;
}
