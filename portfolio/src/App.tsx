import { useEffect, useRef, useState, type MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { motion, MotionConfig, useScroll, useSpring } from 'motion/react';
import rawPortfolioJson from '../../content/portfolio.json';
import { AmbientCursor } from './components/AmbientCursor.tsx';
import { ContactFooter } from './components/ContactFooter.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { InteractiveLab } from './components/InteractiveLab.tsx';
import { LiveDemoModal } from './components/LiveDemoModal.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ProcessSection } from './components/ProcessSection.tsx';
import { ProjectsShowcase } from './components/ProjectsShowcase.tsx';
import { getCopy } from './data/i18n.ts';
import {
  normalizePortfolio,
  type NormalizedPortfolio,
  type PortfolioProject,
} from './lib/portfolio.ts';
import {
  readPreferences,
  savePreference,
  type Language,
  type Theme,
} from './lib/preferences.ts';

gsap.registerPlugin(ScrollTrigger);

function getInitialPortfolio(): NormalizedPortfolio {
  return normalizePortfolio(rawPortfolioJson);
}

export function App() {
  const initialPrefs = readPreferences(typeof window !== 'undefined' ? window.localStorage : null);
  const [language, setLanguage] = useState<Language>(initialPrefs.language);
  const [theme, setTheme] = useState<Theme>(initialPrefs.theme);
  const [portfolio, setPortfolio] = useState<NormalizedPortfolio>(getInitialPortfolio);
  const [activeDemo, setActiveDemo] = useState<PortfolioProject | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const dict = getCopy(language);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  // Listen to OS reduced-motion setting
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Optionally sync fresh content/portfolio.json if edited on server
  useEffect(() => {
    let cancelled = false;
    fetch('/content/portfolio.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || cancelled) return;
        setPortfolio(normalizePortfolio(data));
      })
      .catch(() => {
        // Keep bundled snapshot when offline or restricted
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Apply language & document metadata
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = dict.pageTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', dict.metaDescription);
    savePreference(window.localStorage, 'language', language);
  }, [language, dict]);

  // Apply theme attributes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#f3f1ec' : '#090b10');
    savePreference(window.localStorage, 'theme', theme);
  }, [theme]);

  // Smooth inertia scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Pause background smooth scroll when Live Demo Theatre modal is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (activeDemo) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      lenis?.start();
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeDemo]);

  const handleThemeToggle = (event: MouseEvent<HTMLButtonElement>) => {
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (!doc.startViewTransition || reducedMotion) {
      setTheme(nextTheme);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = doc.startViewTransition(() => {
      document.documentElement.setAttribute('data-theme', nextTheme);
      setTheme(nextTheme);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 520,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {
        // Ignore aborted view transitions
      });
  };

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div className="studio-grid-bg relative min-h-dvh">
        {!reducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress }}
            className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[var(--accent)] via-[var(--accent-bright)] to-[var(--champagne)]"
          />
        )}
        <AmbientCursor language={language} reducedMotion={reducedMotion} />

        <Navbar
          displayName={portfolio.profile.displayName}
          language={language}
          theme={theme}
          dict={dict}
          onLanguageChange={setLanguage}
          onThemeToggle={handleThemeToggle}
        />

        <main id="main">
          <HeroSection
            projects={portfolio.projects}
            telegramUrl={portfolio.profile.telegram}
            language={language}
            theme={theme}
            dict={dict}
            reducedMotion={reducedMotion}
            onLaunchDemo={setActiveDemo}
          />

          <InteractiveLab language={language} dict={dict} />

          <ProjectsShowcase
            projects={portfolio.projects}
            language={language}
            dict={dict}
            reducedMotion={reducedMotion}
            onLaunchDemo={setActiveDemo}
          />

          <ProcessSection dict={dict} reducedMotion={reducedMotion} />
        </main>

        <ContactFooter
          displayName={portfolio.profile.displayName}
          githubUrl={portfolio.profile.github}
          telegramUrl={portfolio.profile.telegram}
          dict={dict}
          reducedMotion={reducedMotion}
        />

        <LiveDemoModal
          project={activeDemo}
          telegramUrl={portfolio.profile.telegram}
          language={language}
          dict={dict}
          onClose={() => setActiveDemo(null)}
        />
      </div>
    </MotionConfig>
  );
}
export default App;
