import type { Language } from '../lib/preferences.ts';

export interface ProcessStepCopy {
  num: string;
  title: string;
  text: string;
}

export interface CopyDict {
  pageTitle: string;
  metaDescription: string;
  navWorks: string;
  navLab: string;
  navProcess: string;
  navContact: string;
  availableBadge: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroTitleLine3: string;
  heroLead: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroDeckHint: string;
  heroDeckNext: string;
  heroDeckPrev: string;
  heroDeckOpen: string;
  statProjectsLabel: string;
  statStackLabel: string;
  statResponseLabel: string;
  labTitle: string;
  labSubtitle: string;
  labTabTelegram: string;
  labTabWeb: string;
  labTabParsers: string;
  labTelegramDesc: string;
  labWebDesc: string;
  labParsersDesc: string;
  worksTitle: string;
  worksSubtitle: string;
  filterAll: string;
  filterWeb: string;
  filterTelegram: string;
  filterParsers: string;
  launchDemo: string;
  openExternal: string;
  sourceCode: string;
  tryItLabel: string;
  demoNoteLabel: string;
  techStackLabel: string;
  modalDesktop: string;
  modalPhone: string;
  modalReload: string;
  modalClose: string;
  modalWantSimilar: string;
  modalLoading: string;
  processTitle: string;
  processSubtitle: string;
  processSteps: ProcessStepCopy[];
  contactTitle: string;
  contactLead: string;
  contactTelegram: string;
  contactCopy: string;
  contactCopied: string;
  contactGithub: string;
  footerNote: string;
  backTop: string;
  themeLight: string;
  themeDark: string;
  langSwitch: string;
  errorLoadTitle: string;
  errorLoadDesc: string;
}

export const copy: Record<Language, CopyDict> = {
  ru: {
    pageTitle: 'fraeer995-ux · Цифровые продукты, боты и веб-сервисы',
    metaDescription:
      'Telegram-боты и мини-аппы, сайты, CRM-системы и парсеры маркетплейсов. Живые интерактивные демо и разработка под ключ.',
    navWorks: 'Проекты',
    navLab: 'Интерактив',
    navProcess: 'Подход',
    navContact: 'Контакт',
    availableBadge: 'Свободен для заказов',
    heroTitleLine1: 'Продукты,',
    heroTitleLine2: 'в которые приятно',
    heroTitleLine3: 'включаться',
    heroLead:
      'Telegram-боты, Mini Apps, сайты с живой анимацией, CRM-системы и аналитика маркетплейсов. Все 6 кейсов ниже можно потрогать прямо на странице.',
    heroPrimaryCta: 'Открыть живые демо',
    heroSecondaryCta: 'Обсудить в Telegram',
    heroDeckHint: 'Листайте стек работ или откройте демо',
    heroDeckNext: 'Следующий проект',
    heroDeckPrev: 'Предыдущий проект',
    heroDeckOpen: 'Демо',
    statProjectsLabel: 'интерактивных демо',
    statStackLabel: 'полный цикл разработки',
    statResponseLabel: 'быстрый выход на связь',
    labTitle: 'Три направления в деле',
    labSubtitle:
      'Вместо сухого перечня услуг попробуйте мини-симуляторы каждого направления. Переключайте вкладки и тестируйте логику на месте.',
    labTabTelegram: 'Telegram и Mini Apps',
    labTabWeb: 'Сайты и CRM',
    labTabParsers: 'Парсеры',
    labTelegramDesc:
      'Сценарии прямо внутри мессенджера: от первого нажатия до записи, оплаты, уведомлений и встроенного Mini App.',
    labWebDesc:
      'Промо-сайты, калькуляторы смет и внутренние CRM с чистой архитектурой, адаптацией и плавной реакцией на каждое действие.',
    labParsersDesc:
      'Мониторинг каталогов, история цен, сравнение карточек и выгрузка в удобный формат с уведомлениями об изменениях.',
    worksTitle: 'Работы с живыми демо',
    worksSubtitle:
      'Каждый проект можно открыть в новом окне или протестировать прямо здесь в интерактивном окне с переключением ширины экрана.',
    filterAll: 'Все',
    filterWeb: 'Сайты',
    filterTelegram: 'Telegram',
    filterParsers: 'Парсеры',
    launchDemo: 'Тестировать вживую',
    openExternal: 'В новой вкладке',
    sourceCode: 'Исходный код',
    tryItLabel: 'Что проверить в демо',
    demoNoteLabel: 'Примечание по демо',
    techStackLabel: 'Стек проекта',
    modalDesktop: 'Десктоп',
    modalPhone: 'Телефон',
    modalReload: 'Перезагрузить демо',
    modalClose: 'Закрыть',
    modalWantSimilar: 'Обсудить похожий проект',
    modalLoading: 'Загружаю интерактивное демо...',
    processTitle: 'Как строится работа',
    processSubtitle:
      'От идеи и кликабельного прототипа до публикации на сервере и живых доработок без лишней бюрократии.',
    processSteps: [
      {
        num: '01',
        title: 'Разбор задачи',
        text: 'Определяем сценарии пользователя, формат продукта и минимальный объём для первого запуска.',
      },
      {
        num: '02',
        title: 'Интерфейс и движение',
        text: 'Прорабатываем визуальный характер, отклик на действия и мобильную эргономику до старта кода.',
      },
      {
        num: '03',
        title: 'Фронтенд, бэкенд и бот',
        text: 'Собираю интерфейс на React и TypeScript, серверную часть на Python / FastAPI и интеграции с Telegram или БД.',
      },
      {
        num: '04',
        title: 'Запуск и проверка',
        text: 'Тестируем реальные сценарии, настраиваем хостинг, передаём исходники и документацию.',
      },
    ],
    contactTitle: 'Есть задача или идея?',
    contactLead:
      'Напишите в Telegram, расскажите про проект в паре предложений. Подскажу оптимальный стек, сроки и бюджет.',
    contactTelegram: 'Написать в Telegram',
    contactCopy: 'Скопировать @it_industry0',
    contactCopied: 'Скопировано: @it_industry0',
    contactGithub: 'Профиль GitHub',
    footerNote: 'Собрано с живой физикой интерфейса, WebGL-шейдером и поддержкой RU / EN.',
    backTop: 'Наверх',
    themeLight: 'Включить светлую тему',
    themeDark: 'Включить тёмную тему',
    langSwitch: 'Переключить на English',
    errorLoadTitle: 'Не удалось загрузить портфолио',
    errorLoadDesc: 'Попробуйте обновить страницу.',
  },
  en: {
    pageTitle: 'fraeer995-ux · Digital Products, Bots & Web Apps',
    metaDescription:
      'Telegram bots and Mini Apps, websites, custom CRM workspaces and marketplace analytics. Live interactive demos built end to end.',
    navWorks: 'Projects',
    navLab: 'Interactive',
    navProcess: 'Process',
    navContact: 'Contact',
    availableBadge: 'Available for projects',
    heroTitleLine1: 'Products',
    heroTitleLine2: 'that feel effortless',
    heroTitleLine3: 'to use',
    heroLead:
      'Telegram bots, Mini Apps, kinetic websites, custom CRM systems and marketplace trackers. Test all 6 interactive demos right inside this page.',
    heroPrimaryCta: 'Explore live demos',
    heroSecondaryCta: 'Message on Telegram',
    heroDeckHint: 'Cycle the showcase or open a live demo',
    heroDeckNext: 'Next project',
    heroDeckPrev: 'Previous project',
    heroDeckOpen: 'Live demo',
    statProjectsLabel: 'live interactive demos',
    statStackLabel: 'end-to-end engineering',
    statResponseLabel: 'fast direct communication',
    labTitle: 'Three areas in action',
    labSubtitle:
      'Skip generic bullet points and test miniature interactive flows across bots, web apps and marketplace tracking.',
    labTabTelegram: 'Telegram & Mini Apps',
    labTabWeb: 'Websites & CRM',
    labTabParsers: 'Data Parsers',
    labTelegramDesc:
      'Seamless flows inside Telegram: instant bot replies, inline actions, notifications and custom Mini App interfaces.',
    labWebDesc:
      'High-craft promo websites, quote calculators and internal CRM tools with tactile motion and clean TypeScript code.',
    labParsersDesc:
      'Product catalog monitoring, price-history charts, competitor comparisons and automated CSV/JSON exports.',
    worksTitle: 'Selected works with live demos',
    worksSubtitle:
      'Launch any project right inside the interactive device theatre with instant desktop/phone switching, or open it in a full tab.',
    filterAll: 'All',
    filterWeb: 'Websites',
    filterTelegram: 'Telegram',
    filterParsers: 'Data tools',
    launchDemo: 'Launch live demo',
    openExternal: 'Open in new tab',
    sourceCode: 'Source code',
    tryItLabel: 'What to test in this demo',
    demoNoteLabel: 'Demo scope note',
    techStackLabel: 'Technology stack',
    modalDesktop: 'Desktop',
    modalPhone: 'Phone',
    modalReload: 'Reload demo',
    modalClose: 'Close',
    modalWantSimilar: 'Discuss a similar build',
    modalLoading: 'Loading interactive demo...',
    processTitle: 'How projects ship',
    processSubtitle:
      'From initial scoping and motion prototypes to backend deployment and post-launch polish.',
    processSteps: [
      {
        num: '01',
        title: 'Scope & Flows',
        text: 'Map core user journeys, edge cases and the leanest scope for a confident first release.',
      },
      {
        num: '02',
        title: 'Interface & Motion',
        text: 'Design visual hierarchy, micro-interactions and mobile ergonomics before writing production code.',
      },
      {
        num: '03',
        title: 'Frontend, API & Bot',
        text: 'Build with React and TypeScript on the client alongside Python, FastAPI, PostgreSQL and Telegram.',
      },
      {
        num: '04',
        title: 'Launch & Handoff',
        text: 'Verify key user paths, configure deployment and hand over clean source code and documentation.',
      },
    ],
    contactTitle: 'Ready to build something sharp?',
    contactLead:
      'Drop a quick message on Telegram with your idea or goal. I will suggest an architecture, timeline and budget.',
    contactTelegram: 'Message on Telegram',
    contactCopy: 'Copy @it_industry0',
    contactCopied: 'Copied: @it_industry0',
    contactGithub: 'GitHub Profile',
    footerNote: 'Crafted with tactile motion physics, WebGL atmosphere and full RU / EN support.',
    backTop: 'Back to top',
    themeLight: 'Switch to light theme',
    themeDark: 'Switch to dark theme',
    langSwitch: 'Переключить на русский',
    errorLoadTitle: 'Failed to load portfolio',
    errorLoadDesc: 'Try refreshing the page.',
  },
};

export function getCopy(language: Language): CopyDict {
  return copy[language] ?? copy.ru;
}
