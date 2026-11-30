import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CubertoText } from '@/components/motion';
import ConstellationGrid from '@/components/ui/constellation-grid';
import { ShinyButton } from '@/components/ui/shiny-button';
import { FlowButton } from '@/components/ui/flow-button';
import SmoothScrollSection from '@/components/ui/smooth-scroll';
import StatsBand from '@/components/ui/stats-band';
import { getArtiCodeStats } from '@/components/ui/stats-band-utils/stats-band-data';
import { HeroVisual } from './HeroVisual';
import type { Route } from '@/hooks/useRouter';
import { useLang } from '@/i18n';
import { useSectionTheme } from '@/theme';
import './Hero.css';

export function Hero({
  navigate,
  expertSection,
}: {
  navigate: (r: Route) => void;
  expertSection?: React.ReactNode;
}) {
  const { t } = useLang();
  const heroTheme = useSectionTheme('home');
  const reduced = !!useReducedMotion();

  const HERO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

  const rise = (delay: number, y = 14, duration = 0.76) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration, delay, ease: HERO_EASE },
        };

  const go = (event: React.MouseEvent<HTMLAnchorElement>, route: Route) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(route);
  };

  return (
    <SmoothScrollSection
      expertSection={expertSection}
      heroSection={
        <>
          {/* Layer 1: Solid base layer (#FFFFFF in Light Theme, #000000 in Dark Theme) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 bg-[#FFFFFF] dark:bg-[#000000]"
          />

          {/* Layer 2: Constellation Grid Interactive Animation Layer */}
          <ConstellationGrid
            forceDark={heroTheme === 'dark'}
            className="pointer-events-none absolute inset-0 z-[1] h-full w-full overflow-hidden select-none bg-transparent"
          />

          {/* Layer 3: Website Content */}
          <div className="container-x relative z-10 flex w-full flex-col justify-center">
            {/* Main Centered Hero Composition */}
            <div className="my-auto grid grid-cols-1 items-center lg:grid-cols-12">
              {/* Centered Brand Message & Futuristic Interactive CTAs */}
              <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center lg:col-span-12">
                {/* 1. Centered Eyebrow Label */}
                <motion.div
                  {...rise(0.04, 10, 0.68)}
                  className="inline-flex items-center justify-center"
                >
                  <span className="inline-flex items-center gap-2.5 rounded-full border border-[#000000] bg-[#FFFFFF] px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000] backdrop-blur-md dark:border-[#FFFFFF] dark:bg-[#000000] dark:text-[#FFFFFF] sm:text-xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#000000] dark:bg-[#FFFFFF]" />
                    <CubertoText
                      as="span"
                      immediate
                      animate
                      delay={0.04}
                      duration={1.45}
                      staggerAmount={0.32}
                    >
                      {t.hero.eyebrow}
                    </CubertoText>
                  </span>
                </motion.div>

                {/* 2. Primary Two-Line Display Headline (Unified ExtraBold Manrope / IBM Plex Sans Arabic) */}
                <CubertoText
                  as="h1"
                  immediate
                  animate
                  delay={0.08}
                  duration={1.65}
                  staggerAmount={0.52}
                  ariaLabel={`${t.hero.line1} ${t.hero.line2}`}
                  className="hero-headline heading-hero mt-6 text-center text-[3.25rem] font-extrabold text-[#000000] dark:text-[#FFFFFF] sm:text-[4.65rem] lg:text-[5.5rem] xl:text-[6.15rem]"
                >
                  <span className="hero-headline-line1 block font-extrabold tracking-[-0.042em] rtl:tracking-normal sm:whitespace-nowrap">
                    {t.hero.line1}
                  </span>
                  <span className="hero-headline-gradient mt-1.5 block pb-2 font-extrabold tracking-[-0.042em] rtl:tracking-normal sm:whitespace-nowrap">
                    {t.hero.line2}
                  </span>
                </CubertoText>

                {/* 3. Supporting Description (Manrope / IBM Plex Sans Arabic) */}
                <CubertoText
                  as="p"
                  immediate
                  animate
                  delay={0.28}
                  duration={1.55}
                  staggerAmount={0.48}
                  className="hero-description mx-auto mt-6 max-w-2xl text-center text-[17.5px] font-normal leading-[1.68] tracking-[-0.011em] text-[#000000] dark:text-[#FFFFFF] rtl:leading-[1.8] rtl:tracking-normal sm:text-[18.5px] lg:text-[19.5px]"
                >
                  {t.hero.description}
                </CubertoText>

                {/* 4. Two Custom-Designed Interactive CTA Buttons */}
                <motion.div
                  {...rise(0.46, 12, 0.74)}
                  className="mt-10 flex w-full flex-col items-stretch justify-center gap-4 sm:w-auto sm:flex-row sm:items-center"
                >
                  <ShinyButton
                    href="#contact"
                    size="lg"
                    onClick={(event) => go(event as React.MouseEvent<HTMLAnchorElement>, 'contact')}
                    className="group"
                  >
                    <span>{t.nav.startProject}</span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#FFFFFF] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </ShinyButton>

                  <FlowButton
                    href="#projects"
                    onClick={(event) => go(event, 'projects')}
                  >
                    {t.hero.exploreExpertise}
                  </FlowButton>
                </motion.div>
              </div>

              {/* Hidden Visual Slot (Preserving DOM structure) */}
              <motion.div
                {...rise(0.12, 22)}
                className="hidden"
              >
                <HeroVisual />
              </motion.div>
            </div>
          </div>
        </>
      }
    />
  );
}

export function EngineeringMetrics({ navigate }: { navigate: (r: Route) => void }) {
  const { lang } = useLang();
  const artiCodeStats = getArtiCodeStats(lang);

  return (
    <section
      aria-label="Engineering Metrics"
      className="bg-[#FFFFFF] dark:bg-[#000000] text-[#000000] dark:text-[#FFFFFF] grid place-content-center min-h-[76vh] lg:min-h-[78vh] w-full rounded-tr-2xl rounded-tl-2xl overflow-hidden relative z-10 border-b border-t border-[#000000] dark:border-[#FFFFFF] py-12 lg:py-14 shadow-[0_-24px_64px_rgba(0,0,0,0.07)] dark:shadow-[0_-24px_64px_rgba(0,0,0,0.95)] backdrop-blur-xl transition-colors duration-300"
    >
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 top-0 bg-[linear-gradient(to_right,#0000000d_1px,transparent_1px),linear-gradient(to_bottom,#0000000d_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:54px_54px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
      <div className="relative z-10 w-full">
        <StatsBand
          layout="divided"
          stats={artiCodeStats}
          title={
            lang === 'ar'
              ? 'هندسة رقمية بمعايير إنتاجية موثوقة'
              : 'Engineered for production scale and reliability'
          }
          description={
            lang === 'ar'
              ? 'مؤشرات الأداء الفعلية لمنصات وأنظمة آرتي كود عبر مختلف القطاعات والأسواق.'
              : 'Verified studio capabilities across AI, enterprise software, and live client platforms.'
          }
          onStatSelect={(stat) => {
            if (stat.routeId) navigate(stat.routeId);
          }}
        />
      </div>
    </section>
  );
}



