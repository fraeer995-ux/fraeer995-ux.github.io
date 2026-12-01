import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  Scissors,
  ShieldCheck,
} from "lucide-react";
import { api, dateLabel, dayKey, money, timeLabel } from "../api";
import type { Appointment, Barber, Service } from "../types";
import { useApp } from "../context";
import { AppointmentCard, ErrorBox, Loading, Photo } from "../components";
import { MountFly, ViewportFly, type FlyVector } from "../motion";

const SERVICE_VECTORS: FlyVector[] = [
  "left",
  "right",
  "diagonalLeft",
  "diagonalRight",
];

const BARBER_VECTORS: FlyVector[] = ["left", "up", "right"];

export function Home() {
  const { user, config } = useApp();
  const services = useQuery({
    queryKey: ["services"],
    queryFn: () => api<Service[]>("/services"),
  });
  const barbers = useQuery({
    queryKey: ["barbers"],
    queryFn: () => api<Barber[]>("/barbers"),
  });
  const appointments = useQuery({
    queryKey: ["appointments"],
    queryFn: () => api<Appointment[]>("/appointments"),
    enabled: !!user,
  });

  const activeServices = services.data || [];
  const activeBarbers = barbers.data || [];

  const [widgetServiceId, setWidgetServiceId] = useState<number>(0);
  const [widgetBarberId, setWidgetBarberId] = useState<number>(0);
  const [widgetSlot, setWidgetSlot] = useState<string>("");

  const effectiveServiceId =
    activeServices.find((s) => s.id === widgetServiceId)?.id ||
    activeServices[0]?.id ||
    0;

  const eligibleBarbers = activeBarbers.filter(
    (b) => !effectiveServiceId || b.service_ids.includes(effectiveServiceId),
  );

  const effectiveBarberId =
    eligibleBarbers.find((b) => b.id === widgetBarberId)?.id ||
    eligibleBarbers[0]?.id ||
    activeBarbers[0]?.id ||
    0;

  const effectiveBarber = activeBarbers.find((b) => b.id === effectiveBarberId);

  const widgetDays = useQuery({
    queryKey: ["days", effectiveBarberId, effectiveServiceId, "widget"],
    queryFn: () =>
      api<{ day: string; available: boolean }[]>(
        `/availability/days?barber_id=${effectiveBarberId}&service_id=${effectiveServiceId}`,
      ),
    enabled: !!effectiveBarberId && !!effectiveServiceId,
  });

  const nearestDay = widgetDays.data?.find((d) => d.available)?.day || "";

  const widgetSlots = useQuery({
    queryKey: ["slots", effectiveBarberId, effectiveServiceId, nearestDay, "widget"],
    queryFn: () =>
      api<{ slots: string[] }>(
        `/availability?barber_id=${effectiveBarberId}&service_id=${effectiveServiceId}&day=${nearestDay}`,
      ),
    enabled: !!effectiveBarberId && !!effectiveServiceId && !!nearestDay,
  });

  const visibleSlots = widgetSlots.data?.slots.slice(0, 6) || [];
  const effectiveSlot =
    visibleSlots.find((s) => s === widgetSlot) || visibleSlots[0] || "";

  useEffect(() => {
    if (visibleSlots.length > 0 && !visibleSlots.includes(widgetSlot)) {
      setWidgetSlot(visibleSlots[0]);
    }
  }, [visibleSlots, widgetSlot]);

  const todayYmd = dayKey(new Date(), config.timezone);
  const nearestDayTag = nearestDay
    ? nearestDay === todayYmd
      ? "Сегодня свободно"
      : dateLabel(nearestDay, config.timezone, true)
    : "Ближайшие окна";

  const quickBookUrl =
    effectiveServiceId && effectiveBarberId && nearestDay && effectiveSlot
      ? `/book?service=${effectiveServiceId}&barber=${effectiveBarberId}&day=${nearestDay}&slot=${encodeURIComponent(effectiveSlot)}`
      : effectiveServiceId
        ? `/book?service=${effectiveServiceId}${effectiveBarberId ? "&barber=" + effectiveBarberId : ""}`
        : "/book";

  const next = appointments.data
    ?.filter(
      (a) => a.status === "confirmed" && new Date(a.starts_at) > new Date(),
    )
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];

  const featuredServices = activeServices.slice(0, 4);

  return (
    <div className="home-editorial">
      {/* 3-Column Studio Split + Live Quick-Slot Widget */}
      <section className="studio-hero" aria-label="Главный экран и быстрая запись">
        <MountFly vector="left" delay={0.14} className="studio-rail">
          <span className="rail-pulse" aria-hidden="true" />
          <span className="rail-vtext">BARBERSHOP · 10:00 — 20:00</span>
          <span className="rail-tz">MSK</span>
        </MountFly>

        <MountFly vector="up" delay={0.2} className="studio-portrait">
          <Photo
            src="/demos/zapis/images/hero.webp"
            name="Барбер за работой"
            className="studio-portrait-media"
          />
          <div className="studio-portrait-scrim">
            <div className="studio-top-meta">
              <div className="studio-avatars">
                <div className="avatar-stack" aria-hidden="true">
                  {(activeBarbers.length > 0
                    ? activeBarbers.slice(0, 3)
                    : [
                        { id: 1, photo: "/demos/zapis/images/barber-1.webp", name: "Марк" },
                        { id: 2, photo: "/demos/zapis/images/barber-2.webp", name: "Даниил" },
                        { id: 3, photo: "/demos/zapis/images/barber-3.webp", name: "Артём" },
                      ]
                  ).map((b) => (
                    <img key={b.id} src={b.photo} alt="" loading="lazy" />
                  ))}
                </div>
                <span>
                  {activeBarbers.length || 3} мастера на смене
                </span>
              </div>
              <span className="studio-hours-pill">
                <Clock3 size={13} />
                10:00–20:00
              </span>
            </div>

            <div className="studio-headline">
              <h1>
                Своё время.
                <br />
                <span className="hero-accent">Свой мастер.</span>
              </h1>
              <p>
                Выберите услугу и свободное окно в виджете — запись откроется
                сразу на шаге подтверждения, без звонков администратору.
              </p>
              <div className="studio-headline-actions">
                <Link className="secondary studio-alt-link" to="/book">
                  <CalendarDays size={16} />
                  Открыть весь календарь
                </Link>
              </div>
            </div>
          </div>
        </MountFly>

        <MountFly vector="diagonalRight" delay={0.28} className="studio-widget">
          <div className="widget-head">
            <div>
              <strong>Быстрая запись</strong>
              <p>Откроет подтверждение выбранного времени</p>
            </div>
            <span className="widget-status-pill">{nearestDayTag}</span>
          </div>

          <div className="widget-services" role="group" aria-label="Услуга для быстрой записи">
            {services.isLoading ? (
              <Loading />
            ) : (
              featuredServices.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={
                    "widget-srv-btn " +
                    (s.id === effectiveServiceId ? "active" : "")
                  }
                  onClick={() => {
                    setWidgetServiceId(s.id);
                    setWidgetSlot("");
                  }}
                >
                  <div>
                    <span>{s.name}</span>
                    <small>{s.duration} мин</small>
                  </div>
                  <strong>{money(s.price)}</strong>
                </button>
              ))
            )}
          </div>

          <div className="widget-barber-block">
            <div className="widget-sublabel">
              <span>Свободные окна</span>
              {eligibleBarbers.length > 0 && (
                <div className="widget-barber-tabs" role="group" aria-label="Мастер">
                  {eligibleBarbers.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className={b.id === effectiveBarberId ? "active" : ""}
                      onClick={() => {
                        setWidgetBarberId(b.id);
                        setWidgetSlot("");
                      }}
                    >
                      {b.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {widgetDays.isLoading || widgetSlots.isLoading ? (
              <div className="widget-slots-loading">Подбираем свободные окна…</div>
            ) : visibleSlots.length > 0 ? (
              <div className="widget-slots-grid" role="group" aria-label="Доступное время">
                {visibleSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={
                      "widget-slot-btn " +
                      (slot === effectiveSlot ? "active" : "")
                    }
                    onClick={() => setWidgetSlot(slot)}
                  >
                    {timeLabel(slot, config.timezone)}
                  </button>
                ))}
              </div>
            ) : (
              <div className="widget-slots-empty">
                На ближайший день для {effectiveBarber?.name || "мастера"} окна заняты —
                выберите другую дату в календаре.
              </div>
            )}
          </div>

          <Link className="primary widget-submit" to={quickBookUrl}>
            {effectiveSlot
              ? `Записаться на ${timeLabel(effectiveSlot, config.timezone)}`
              : "Выбрать дату и время"}
            <ArrowRight size={18} />
          </Link>
        </MountFly>
      </section>

      {next && (
        <ViewportFly vector="left" className="next-section">
          <div className="section-heading">
            <div>
              <h2>Ваша ближайшая запись</h2>
              <p>Перенос и отмена доступны прямо в карточке</p>
            </div>
            <Link className="section-link-pill" to="/appointments">
              Все записи
              <ChevronRight size={16} />
            </Link>
          </div>
          <AppointmentCard a={next} timezone={config.timezone} />
        </ViewportFly>
      )}

      {/* 2x2 Tactile Service Matrix */}
      <section className="services-section">
        <ViewportFly vector="up" className="section-heading">
          <div>
            <h2>Просто выберите своё.</h2>
            <p>Фиксированная цена и точная длительность для каждой процедуры.</p>
          </div>
          <Scissors className="section-heading-icon" size={24} />
        </ViewportFly>

        {services.isLoading ? (
          <Loading />
        ) : services.error ? (
          <ErrorBox error={services.error} retry={() => services.refetch()} />
        ) : (
          <div className="service-matrix">
            {activeServices.map((s, idx) => (
              <ViewportFly
                key={s.id}
                vector={SERVICE_VECTORS[idx % SERVICE_VECTORS.length]}
                delay={idx * 0.05}
              >
                <Link to={"/book?service=" + s.id} className="service-tile">
                  <div className="service-tile-top">
                    <span className="duration-pill">{s.duration} мин</span>
                    <strong>{money(s.price)}</strong>
                  </div>
                  <h3>{s.name}</h3>
                  <p>{s.description}</p>
                  <span className="service-tile-cta">
                    Выбрать время <ArrowRight size={16} />
                  </span>
                </Link>
              </ViewportFly>
            ))}
            {activeServices.length === 0 && <p>Услуги пока не добавлены.</p>}
          </div>
        )}
      </section>

      {/* Barbers Editorial Grid */}
      <section className="barbers-section">
        <ViewportFly vector="up" className="section-heading">
          <div>
            <h2>В хороших руках.</h2>
            <p>Три мастера и личное расписание каждого в одном окне.</p>
          </div>
        </ViewportFly>

        {barbers.isLoading ? (
          <Loading />
        ) : barbers.error ? (
          <ErrorBox error={barbers.error} retry={() => barbers.refetch()} />
        ) : (
          <div className="barber-grid">
            {activeBarbers.map((b, idx) => {
              const tags = activeServices
                .filter((s) => b.service_ids.includes(s.id))
                .slice(0, 2)
                .map((s) => s.name);

              return (
                <ViewportFly
                  key={b.id}
                  vector={BARBER_VECTORS[idx % BARBER_VECTORS.length]}
                  delay={idx * 0.06}
                >
                  <Link to={"/book?barber=" + b.id} className="barber-preview">
                    <Photo src={b.photo} name={b.name} />
                    <div className="barber-preview-body">
                      <div className="barber-preview-title">
                        <h3>{b.name}</h3>
                        <ArrowRight size={18} />
                      </div>
                      <p>{b.description}</p>
                      {tags.length > 0 && (
                        <div className="barber-tags">
                          {tags.map((t) => (
                            <span key={t}>{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                </ViewportFly>
              );
            })}
          </div>
        )}
      </section>

      <ViewportFly vector="up" className="demo-note">
        <ShieldCheck size={20} />
        <p>
          Это демонстрационный проект Mini App.
          <br />
          <span>
            Бренд и мастера вымышлены, расписание и админ-панель сохраняются в
            браузере. Реальные визиты не бронируются.
          </span>
          <br />
          <Link to="/demo">
            Как попробовать демо <ArrowRight size={14} />
          </Link>
        </p>
      </ViewportFly>
    </div>
  );
}
