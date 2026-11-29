import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bell,
  Bot,
  CheckCircle2,
  Globe,
  LineChart,
  Send,
  SlidersHorizontal,
} from 'lucide-react';
import type { CopyDict } from '../data/i18n.ts';
import type { Language } from '../lib/preferences.ts';

interface InteractiveLabProps {
  language: Language;
  dict: CopyDict;
}

type LabTab = 'telegram' | 'web' | 'parsers';
type BotStage = 'idle' | 'catalog' | 'booked';
type DealStage = 'new' | 'progress' | 'done';

const PARSER_SERIES = {
  wb: {
    '7d': {
      points: [2480, 2410, 2390, 2290, 2190, 2220, 2140],
      current: '2 140 ₽',
      delta: '-13.7%',
      stock: '89.7%',
    },
    '30d': {
      points: [2690, 2610, 2540, 2590, 2450, 2310, 2140],
      current: '2 140 ₽',
      delta: '-20.4%',
      stock: '92.1%',
    },
  },
  ozon: {
    '7d': {
      points: [2520, 2490, 2460, 2460, 2380, 2320, 2290],
      current: '2 290 ₽',
      delta: '-9.1%',
      stock: '94.3%',
    },
    '30d': {
      points: [2750, 2710, 2640, 2580, 2490, 2410, 2290],
      current: '2 290 ₽',
      delta: '-16.7%',
      stock: '95.0%',
    },
  },
} as const;

function buildSparklinePoints(
  values: readonly number[],
  width: number,
  height: number,
): { x: number; y: number }[] {
  const min = Math.min(...values) - 60;
  const max = Math.max(...values) + 60;
  const span = Math.max(1, max - min);
  const padX = 14;
  const padY = 16;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;

  return values.map((val, index) => ({
    x: Number((padX + (index / (values.length - 1)) * usableW).toFixed(1)),
    y: Number((padY + (1 - (val - min) / span) * usableH).toFixed(1)),
  }));
}

function buildSparklinePath(points: readonly { x: number; y: number }[]): string {
  return points
    .map((pt, index) => `${index === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');
}

function buildAreaPath(points: readonly { x: number; y: number }[], height: number): string {
  if (points.length === 0) return '';
  const line = buildSparklinePath(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L ${last.x} ${height} L ${first.x} ${height} Z`;
}

export function InteractiveLab({ language, dict }: InteractiveLabProps) {
  const [activeTab, setActiveTab] = useState<LabTab>('telegram');

  // Telegram simulator state
  const [botStage, setBotStage] = useState<BotStage>('idle');
  const [selectedSlot, setSelectedSlot] = useState('16:30');

  // Web & CRM simulator state
  const [dealStage, setDealStage] = useState<DealStage>('progress');
  const [areaSqm, setAreaSqm] = useState(54);

  // Parser simulator state
  const [marketplace, setMarketplace] = useState<'wb' | 'ozon'>('wb');
  const [period, setPeriod] = useState<'7d' | '30d'>('7d');
  const [alertsEnabled, setAlertsEnabled] = useState(true);

  const tabs: { id: LabTab; label: string; icon: typeof Bot }[] = [
    { id: 'telegram', label: dict.labTabTelegram, icon: Bot },
    { id: 'web', label: dict.labTabWeb, icon: Globe },
    { id: 'parsers', label: dict.labTabParsers, icon: LineChart },
  ];

  const parserData = PARSER_SERIES[marketplace][period];
  const sparkPoints = buildSparklinePoints(parserData.points, 420, 148);
  const sparkPath = buildSparklinePath(sparkPoints);
  const areaPath = buildAreaPath(sparkPoints, 148);
  const estimateTotal = areaSqm * 11500;

  return (
    <section id="lab" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[620px]">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
              {dict.labTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-muted)]">
              {dict.labSubtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={dict.labTitle}
            className="inline-flex w-full flex-wrap gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 lg:w-auto lg:flex-nowrap"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative z-10 inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition-colors duration-150 sm:flex-initial sm:text-sm ${
                    isSelected ? 'text-white' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="lab-active-tab"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-[var(--accent)]"
                    />
                  )}
                  <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="surface-card mt-8 overflow-hidden rounded-[24px] p-4 sm:p-8">
          <AnimatePresence mode="wait" initial={false}>
            {activeTab === 'telegram' && (
              <motion.div
                key="telegram"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]"
              >
                <div>
                  <span className="font-mono-tech inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-bright)]">
                    aiogram · Telegram Mini Apps · FastAPI
                  </span>
                  <h3 className="font-display mt-4 text-xl font-semibold text-[var(--text)] sm:text-2xl">
                    {dict.labTabTelegram}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                    {dict.labTelegramDesc}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setBotStage('catalog')}
                      className="tactile-press inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                    >
                      <span>{language === 'ru' ? '1. Открыть слоты' : '1. Show slots'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBotStage('booked')}
                      className="tactile-press inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-[var(--accent)] px-4 text-xs font-medium text-white"
                    >
                      <span>{language === 'ru' ? '2. Подтвердить запись' : '2. Confirm slot'}</span>
                    </button>
                    {botStage !== 'idle' && (
                      <button
                        type="button"
                        onClick={() => setBotStage('idle')}
                        className="tactile-press inline-flex min-h-[42px] cursor-pointer items-center rounded-full px-3 text-xs text-[var(--text-muted)] hover:text-[var(--text)]"
                      >
                        {language === 'ru' ? 'Сбросить' : 'Reset'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Interactive Telegram chat + Mini App card */}
                <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg)] p-4 sm:p-5">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-9 items-center justify-center rounded-full bg-[var(--champagne-soft)] text-[var(--champagne)]">
                        <Bot size={18} strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-[var(--text)]">
                          Zapis Barbershop Bot
                        </div>
                        <div className="text-[11px] text-[var(--live)]">bot · online</div>
                      </div>
                    </div>
                    <span className="font-mono-tech rounded-full bg-[var(--bg-pill)] px-2.5 py-1 text-[11px] text-[var(--text-muted)]">
                      Mini App
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text)]">
                      {language === 'ru'
                        ? 'Привет! Выберите удобное время для стрижки прямо здесь или откройте Mini App.'
                        : 'Hey! Pick a haircut time below or launch the booking Mini App.'}
                    </div>

                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                        <span>{language === 'ru' ? 'Свободно сегодня' : 'Available today'}</span>
                        <span className="font-mono-tech text-[var(--champagne)]">1 800 ₽</span>
                      </div>

                      <div className="mt-2.5 grid grid-cols-3 gap-2">
                        {['14:00', '16:30', '19:00'].map((slot) => {
                          const active = selectedSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => {
                                setSelectedSlot(slot);
                                setBotStage('catalog');
                              }}
                              className={`font-mono-tech tactile-press min-h-[38px] cursor-pointer rounded-lg border text-xs font-medium transition-colors duration-150 ${
                                active
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-bright)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text)]'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => setBotStage('booked')}
                        className="tactile-press mt-2.5 flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 text-xs font-medium text-white"
                      >
                        <Send size={13} strokeWidth={2} aria-hidden="true" />
                        <span>
                          {language === 'ru'
                            ? `Записаться на ${selectedSlot}`
                            : `Book ${selectedSlot}`}
                        </span>
                      </button>
                    </div>

                    <AnimatePresence>
                      {botStage !== 'idle' && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
                          className="ml-auto flex max-w-[88%] items-center gap-2 rounded-2xl rounded-tr-sm bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs text-[var(--text)]"
                        >
                          <CheckCircle2
                            size={15}
                            className="shrink-0 text-[var(--live)]"
                            aria-hidden="true"
                          />
                          <span>
                            {botStage === 'booked'
                              ? language === 'ru'
                                ? `Подтверждено на ${selectedSlot}. Напоминание придёт за 2 часа.`
                                : `Confirmed for ${selectedSlot}. Reminder scheduled 2h prior.`
                              : language === 'ru'
                                ? `Выбран слот ${selectedSlot}. Нажмите «Записаться» для проверки уведомления.`
                                : `Selected ${selectedSlot}. Tap Book to preview notification.`}
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'web' && (
              <motion.div
                key="web"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]"
              >
                <div>
                  <span className="font-mono-tech inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-bright)]">
                    React 19 · TypeScript · Tailwind · GSAP
                  </span>
                  <h3 className="font-display mt-4 text-xl font-semibold text-[var(--text)] sm:text-2xl">
                    {dict.labTabWeb}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                    {dict.labWebDesc}
                  </p>
                  <a
                    href="#projects"
                    className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[var(--accent-bright)] hover:underline"
                  >
                    <span>{language === 'ru' ? 'Кейсы ниже' : 'See full projects below'}</span>
                    <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                  </a>
                </div>

                {/* Live CRM + Estimator widget */}
                <div className="space-y-4 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg)] p-4 sm:p-5">
                  <div>
                    <div className="mb-2.5 flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span>
                        {language === 'ru'
                          ? 'Кликните на этап, чтобы переместить сделку'
                          : 'Click a column to move the deal'}
                      </span>
                      <span className="font-mono-tech text-[var(--text)]">Potok CRM</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'new', ru: 'Новая', en: 'New' },
                          { id: 'progress', ru: 'В работе', en: 'Active' },
                          { id: 'done', ru: 'Сдана', en: 'Closed' },
                        ] as const
                      ).map((col) => {
                        const active = dealStage === col.id;
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => setDealStage(col.id)}
                            className="flex min-h-[82px] cursor-pointer flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-left transition-colors hover:border-[var(--border-strong)]"
                          >
                            <span className="text-[11px] font-medium text-[var(--text-muted)]">
                              {language === 'ru' ? col.ru : col.en}
                            </span>
                            {active ? (
                              <motion.div
                                layoutId="lab-crm-card"
                                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                className="rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-[11px] font-medium text-white shadow-sm"
                              >
                                {language === 'ru' ? 'Ремонт 54 м²' : 'Studio 54 m²'}
                              </motion.div>
                            ) : (
                              <div className="h-6 rounded-lg border border-dashed border-[var(--border-subtle)]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="lab-area-range"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]"
                      >
                        <SlidersHorizontal size={13} aria-hidden="true" />
                        <span>
                          {language === 'ru' ? 'Калькулятор сметы' : 'Live quote slider'}
                        </span>
                      </label>
                      <span className="font-mono-tech text-sm font-semibold text-[var(--text)]">
                        {areaSqm} m² · {estimateTotal.toLocaleString('ru-RU')} ₽
                      </span>
                    </div>
                    <input
                      id="lab-area-range"
                      type="range"
                      min={24}
                      max={140}
                      value={areaSqm}
                      onChange={(e) => setAreaSqm(Number(e.target.value))}
                      className="mt-3 h-2 w-full cursor-pointer accent-[var(--accent)]"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'parsers' && (
              <motion.div
                key="parsers"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]"
              >
                <div>
                  <span className="font-mono-tech inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-bright)]">
                    Python · FastAPI · BeautifulSoup · Excel
                  </span>
                  <h3 className="font-display mt-4 text-xl font-semibold text-[var(--text)] sm:text-2xl">
                    {dict.labTabParsers}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                    {dict.labParsersDesc}
                  </p>
                </div>

                {/* Interactive Parser Chart */}
                <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg)] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5">
                      {(['wb', 'ozon'] as const).map((mp) => (
                        <button
                          key={mp}
                          type="button"
                          onClick={() => setMarketplace(mp)}
                          className={`min-h-[34px] cursor-pointer rounded-md px-3 text-xs font-medium uppercase transition-colors ${
                            marketplace === mp
                              ? 'bg-[var(--accent)] text-white'
                              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          {mp}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {(['7d', '30d'] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPeriod(p)}
                          className={`font-mono-tech min-h-[34px] cursor-pointer rounded-md border px-2.5 text-xs ${
                            period === p
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-bright)]'
                              : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                          }`}
                        >
                          {p}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => setAlertsEnabled((v) => !v)}
                        aria-pressed={alertsEnabled}
                        className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors ${
                          alertsEnabled
                            ? 'border-[var(--live)]/40 bg-[var(--live)]/12 text-[var(--live)]'
                            : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                        }`}
                      >
                        <Bell size={13} aria-hidden="true" />
                        <span>{alertsEnabled ? 'Alerts ON' : 'Muted'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-[var(--bg-elevated)] p-2.5">
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {language === 'ru' ? 'Медиана' : 'Median'}
                      </div>
                      <div className="font-mono-tech mt-0.5 text-sm font-semibold text-[var(--text)]">
                        {parserData.current}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[var(--bg-elevated)] p-2.5">
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {language === 'ru' ? 'Изменение' : 'Delta'}
                      </div>
                      <div className="font-mono-tech mt-0.5 text-sm font-semibold text-[var(--live)]">
                        {parserData.delta}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[var(--bg-elevated)] p-2.5">
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {language === 'ru' ? 'Наличие' : 'In stock'}
                      </div>
                      <div className="font-mono-tech mt-0.5 text-sm font-semibold text-[var(--champagne)]">
                        {parserData.stock}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2">
                    <svg
                      viewBox="0 0 420 148"
                      className="h-36 w-full"
                      role="img"
                      aria-label="Price trend sparkline"
                    >
                      <defs>
                        <linearGradient id="parser-area-grad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--accent-bright)" stopOpacity="0.32" />
                          <stop offset="100%" stopColor="var(--accent-bright)" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      {[34, 74, 114].map((yLine) => (
                        <line
                          key={yLine}
                          x1="12"
                          x2="408"
                          y1={yLine}
                          y2={yLine}
                          stroke="var(--border-subtle)"
                          strokeDasharray="4 4"
                        />
                      ))}
                      <motion.path
                        d={areaPath}
                        fill="url(#parser-area-grad)"
                        initial={false}
                        animate={{ d: areaPath }}
                        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                      />
                      <motion.path
                        d={sparkPath}
                        fill="none"
                        stroke="var(--accent-bright)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={false}
                        animate={{ d: sparkPath }}
                        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                      />
                      {sparkPoints.map((pt, idx) => (
                        <motion.circle
                          key={idx}
                          r={idx === sparkPoints.length - 1 ? 4.5 : 3}
                          fill={idx === sparkPoints.length - 1 ? 'var(--live)' : 'var(--accent-bright)'}
                          stroke="var(--bg-elevated)"
                          strokeWidth="1.5"
                          initial={false}
                          animate={{ cx: pt.x, cy: pt.y }}
                          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                        />
                      ))}
                    </svg>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
