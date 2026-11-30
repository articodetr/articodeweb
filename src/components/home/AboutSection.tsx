import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { TeamShowcase } from '@/components/TeamShowcase';
import { CountUp, CubertoText, Reveal } from '@/components/motion';
import { EvervaultBackground } from '@/components/ui/evervault-background';
import { SplineScene } from '@/components/ui/splite';
import { getStats, getTeam } from '@/data/content';
import { useLang } from '@/i18n';
import { ABOUT_PLATFORM_SPEC } from '@/lib/imagePreload';
import { notifySectionThemeChanged } from '@/lib/scrollProbe';
import { useSectionTheme } from '@/theme';

gsap.registerPlugin(ScrollTrigger);

const WIPE_DISTANCE_VH = 1.2;

function subProgress(progress: number, start: number, end: number): number {
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  const linear = (progress - start) / (end - start);
  return 1 - Math.pow(1 - linear, 2.35);
}

export function AboutSection() {
  const { lang, t } = useLang();
  const sectionTheme = useSectionTheme('about');
  const projectsTheme = useSectionTheme('projects');
  const stats = getStats(lang);
  const team = getTeam(lang);

  const aboutWipeTrackRef = useRef<HTMLDivElement>(null);
  const aboutSectionRef = useRef<HTMLElement>(null);

  const aboutStageRef = useRef<HTMLDivElement>(null);
  const aboutEyebrowRef = useRef<HTMLDivElement>(null);
  const aboutHeadingRef = useRef<HTMLHeadingElement>(null);
  const aboutDescRef = useRef<HTMLParagraphElement>(null);
  const robotStageRef = useRef<HTMLDivElement>(null);
  const numbersEyebrowRef = useRef<HTMLSpanElement>(null);
  const numbersDividerRef = useRef<HTMLDivElement>(null);
  const statItemRefs = useRef<(HTMLLIElement | null)[]>([]);

  const teamSectionRef = useRef<HTMLElement>(null);
  const teamStageRef = useRef<HTMLDivElement>(null);

  // Scroll-Driven Diagonal Wipe Transition: Our Projects -> About Us
  // Our Projects stays pinned underneath while About Us sweeps diagonally upward
  // from bottom-right to top-left in 1:1 lockstep with scroll progress, with
  // synchronized horizontal staggered movement across the About Us composition.
  useEffect(() => {
    const trackEl = aboutWipeTrackRef.current;
    const sectionEl = aboutSectionRef.current;
    if (!trackEl || !sectionEl) return;

    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );
    const dirSign = lang === 'ar' ? -1 : 1;
    let lastStateKey = '';
    let lastThemeAttr = '';
    let cachedVw = window.innerWidth || 1;
    let cachedVh = window.innerHeight || 1;
    let cachedTrackDocTop = 0;

    const computeDocTop = (el: HTMLElement): number => {
      let top = 0;
      let curr: HTMLElement | null = el;
      while (curr) {
        top += curr.offsetTop || 0;
        curr = curr.offsetParent as HTMLElement | null;
      }
      return top;
    };

    const syncTrackMetrics = () => {
      cachedVw = window.innerWidth || 1;
      cachedVh = window.innerHeight || 1;
      cachedTrackDocTop = computeDocTop(trackEl);
    };

    const setSectionThemeIfChanged = (themeVal: string) => {
      if (lastThemeAttr !== themeVal) {
        lastThemeAttr = themeVal;
        sectionEl.setAttribute('data-section-theme', themeVal);
        notifySectionThemeChanged();
      }
    };

    const setInternalAtProgress = (p: number) => {
      const eyebrowEl = aboutEyebrowRef.current;
      const headingEl = aboutHeadingRef.current;
      const descEl = aboutDescRef.current;
      const robotEl = robotStageRef.current;
      const numEyebrowEl = numbersEyebrowRef.current;
      const dividerEl = numbersDividerRef.current;

      if (p >= 0.999) {
        if (eyebrowEl) {
          eyebrowEl.style.transform = 'translate3d(0px, 0px, 0)';
          eyebrowEl.style.opacity = '1';
        }
        if (headingEl) {
          headingEl.style.transform = 'translate3d(0px, 0px, 0)';
          headingEl.style.opacity = '1';
        }
        if (descEl) {
          descEl.style.transform = 'translate3d(0px, 0px, 0)';
          descEl.style.opacity = '1';
        }
        if (robotEl) {
          robotEl.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
          robotEl.style.opacity = '1';
        }
        if (numEyebrowEl) {
          numEyebrowEl.style.transform = 'translate3d(0px, 0px, 0)';
          numEyebrowEl.style.opacity = '1';
        }
        if (dividerEl) {
          dividerEl.style.transform = 'scaleX(1)';
        }
        for (let i = 0; i < statItemRefs.current.length; i++) {
          const itemEl = statItemRefs.current[i];
          if (!itemEl) continue;
          itemEl.style.transform = 'translate3d(0px, 0px, 0)';
          itemEl.style.opacity = '1';
        }
        return;
      }

      // Stage 1 (Bottom strip uncovered earliest by bottom-right diagonal): Our Numbers
      if (numEyebrowEl) {
        const e = subProgress(p, 0.06, 0.42);
        const x = dirSign * 26 * (1 - e);
        const y = 8 * (1 - e);
        numEyebrowEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        numEyebrowEl.style.opacity = (0.12 + 0.88 * e).toFixed(3);
      }

      if (dividerEl) {
        const e = subProgress(p, 0.1, 0.58);
        dividerEl.style.transform = `scaleX(${e.toFixed(4)})`;
      }

      for (let i = 0; i < statItemRefs.current.length; i++) {
        const itemEl = statItemRefs.current[i];
        if (!itemEl) continue;
        const start = 0.09 + i * 0.05;
        const end = 0.46 + i * 0.06;
        const e = subProgress(p, start, end);
        const x = dirSign * (34 + i * 6) * (1 - e);
        const y = 12 * (1 - e);
        itemEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        itemEl.style.opacity = (0.08 + 0.92 * e).toFixed(3);
      }

      // Stage 2 (Right visual focal column): Unified 3D Robot + ArtiCode Platform stage glides into place
      if (robotEl) {
        const e = subProgress(p, 0.14, 0.88);
        const x = dirSign * 78 * (1 - e);
        const y = 14 * (1 - e);
        const s = 0.95 + 0.05 * e;
        robotEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
        robotEl.style.opacity = (0.22 + 0.78 * e).toFixed(3);
      }

      // Stage 3 (Upper-left editorial text): Staggered horizontal + subtle lift synchronized with wipe
      if (eyebrowEl) {
        const e = subProgress(p, 0.34, 0.76);
        const x = dirSign * 38 * (1 - e);
        const y = 10 * (1 - e);
        eyebrowEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        eyebrowEl.style.opacity = (0.08 + 0.92 * e).toFixed(3);
      }

      if (headingEl) {
        const e = subProgress(p, 0.42, 0.86);
        const x = dirSign * 56 * (1 - e);
        const y = 14 * (1 - e);
        headingEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        headingEl.style.opacity = (0.08 + 0.92 * e).toFixed(3);
      }

      if (descEl) {
        const e = subProgress(p, 0.5, 0.95);
        const x = dirSign * 68 * (1 - e);
        const y = 14 * (1 - e);
        descEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        descEl.style.opacity = (0.06 + 0.94 * e).toFixed(3);
      }
    };

    const applyDiagonalWipe = (self?: ScrollTrigger) => {
      const vh = cachedVh;
      const vw = cachedVw;

      if (reducedMotionQuery.matches || vw < 768) {
        const key = reducedMotionQuery.matches ? 'reduced' : 'mobile';
        if (lastStateKey === key) return;
        lastStateKey = key;
        sectionEl.style.clipPath = 'none';
        sectionEl.style.setProperty('-webkit-clip-path', 'none');
        sectionEl.style.visibility = 'visible';
        sectionEl.style.opacity = '1';
        sectionEl.style.pointerEvents = 'auto';
        setSectionThemeIfChanged('light');
        setInternalAtProgress(1);
        return;
      }

      let progress: number;
      if (self) {
        progress = self.progress;
      } else {
        const wipeDistancePx = Math.max(1, vh * WIPE_DISTANCE_VH);
        const scrollY = window.scrollY || 0;
        const rawProgress = (scrollY - cachedTrackDocTop) / wipeDistancePx;
        progress = Math.min(1, Math.max(0, rawProgress));
      }

      // Diagonal tilt in vh units: right edge leads above left edge so the reveal
      // enters from the bottom-right corner and exits cleanly at the top-left corner.
      const tiltVh = 24;
      const totalTravelVh = 100 + tiltVh;

      if (progress <= 0.001) {
        if (lastStateKey === 'before') return;
        lastStateKey = 'before';
        const hiddenPoly = `polygon(0% ${totalTravelVh}vh, 100% 100vh, 100% 200vh, 0% 200vh)`;
        sectionEl.style.clipPath = hiddenPoly;
        sectionEl.style.setProperty('-webkit-clip-path', hiddenPoly);
        sectionEl.style.visibility = 'hidden';
        sectionEl.style.opacity = '0';
        sectionEl.style.pointerEvents = 'none';
        setSectionThemeIfChanged(projectsTheme);
        setInternalAtProgress(0);
        return;
      }

      if (progress >= 0.999) {
        if (lastStateKey === 'after') return;
        lastStateKey = 'after';
        sectionEl.style.clipPath = 'none';
        sectionEl.style.setProperty('-webkit-clip-path', 'none');
        sectionEl.style.visibility = 'visible';
        sectionEl.style.opacity = '1';
        sectionEl.style.pointerEvents = 'auto';
        setSectionThemeIfChanged('light');
        setInternalAtProgress(1);
        return;
      }

      const yLeftVh = totalTravelVh * (1 - progress);
      const yRightVh = yLeftVh - tiltVh;
      const yLeftStr = yLeftVh.toFixed(2);
      const yRightStr = yRightVh.toFixed(2);
      const stateKey = `active:${yLeftStr}`;
      if (stateKey === lastStateKey) return;
      lastStateKey = stateKey;

      const revealPoly = `polygon(0% ${yLeftStr}vh, 100% ${yRightStr}vh, 100% 200vh, 0% 200vh)`;
      sectionEl.style.clipPath = revealPoly;
      sectionEl.style.setProperty('-webkit-clip-path', revealPoly);
      sectionEl.style.visibility = 'visible';
      sectionEl.style.opacity = '1';
      sectionEl.style.pointerEvents = progress > 0.35 ? 'auto' : 'none';

      // Keep navbar dark while Projects is behind the top bar; switch to light
      // as the white About Us diagonal sweeps across the navbar band.
      setSectionThemeIfChanged(progress >= 0.86 ? 'light' : projectsTheme);

      setInternalAtProgress(progress);
    };

    syncTrackMetrics();
    applyDiagonalWipe();

    const trigger = ScrollTrigger.create({
      trigger: trackEl,
      start: 'top top',
      end: () => `+=${Math.round((window.innerHeight || 1) * WIPE_DISTANCE_VH)}`,
      scrub: true,
      onUpdate: applyDiagonalWipe,
      onEnter: applyDiagonalWipe,
      onEnterBack: applyDiagonalWipe,
      onRefresh: (self) => {
        lastStateKey = '';
        syncTrackMetrics();
        applyDiagonalWipe(self);
      },
    });

    let lastWidth = window.innerWidth;
    const onResize = () => {
      const nextWidth = window.innerWidth;
      if (nextWidth < 768 && Math.abs(nextWidth - lastWidth) < 2) return;
      lastWidth = nextWidth;
      lastStateKey = '';
      syncTrackMetrics();
      applyDiagonalWipe();
    };

    window.addEventListener('resize', onResize, { passive: true });

    const ctx = gsap.context(() => {
      if (teamSectionRef.current && teamStageRef.current) {
        if (!reducedMotionQuery.matches) {
          const isMobile = window.innerWidth < 768;

          if (!isMobile) {
            gsap.fromTo(
              teamStageRef.current,
              { y: 28 },
              {
                y: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: teamSectionRef.current,
                  start: 'top 95%',
                  end: 'top 44%',
                  scrub: 0.55,
                },
              },
            );
          } else {
            gsap.set(teamStageRef.current, { clearProps: 'transform,y,opacity' });
          }

          // Smooth scroll-driven exit as the user scrolls from Team into the ConversationBridge transition
          gsap.fromTo(
            teamStageRef.current,
            {
              opacity: 1,
              y: 0,
              scale: 1,
            },
            {
              opacity: isMobile ? 0.24 : 0.14,
              y: isMobile ? -20 : -42,
              scale: isMobile ? 1 : 0.975,
              ease: 'power1.inOut',
              immediateRender: false,
              scrollTrigger: {
                trigger: teamSectionRef.current,
                start: isMobile ? 'bottom 88%' : 'bottom 92%',
                end: isMobile ? 'bottom 18%' : 'bottom 16%',
                scrub: isMobile ? 0.35 : 0.5,
                invalidateOnRefresh: true,
              },
            },
          );
        } else {
          gsap.set(teamStageRef.current, { clearProps: 'transform,y,opacity,scale' });
        }
      }
    });

    return () => {
      trigger.kill();
      window.removeEventListener('resize', onResize);
      ctx.revert();
    };
  }, [lang, projectsTheme]);

  const prevLangRef = useRef(lang);
  useEffect(() => {
    if (prevLangRef.current === lang) return;
    prevLangRef.current = lang;
    const id = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(id);
  }, [lang]);

  return (
    <>
      {/* ====================================================================
       * SECTION 1: ABOUT + 3D ROBOT + OUR NUMBERS
       * Scroll-driven diagonal wipe track overlapping the Our Projects hold runway on desktop,
       * and clean unclipped full-content flow on mobile viewports.
       * ==================================================================== */}
      <div
        ref={aboutWipeTrackRef}
        className="pointer-events-auto relative z-20 -mt-6 md:pointer-events-none md:-mt-[220vh] motion-reduce:pointer-events-auto motion-reduce:mt-0"
      >
        {/* Scroll-target anchor placed at the exact point where the diagonal wipe completes (120vh into track on desktop, top on mobile) */}
        <div
          id="about-scroll-anchor"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px md:top-[120vh] motion-reduce:top-0"
        />

        <section
          ref={aboutSectionRef}
          id="about"
          data-section-theme="light"
          className="relative z-10 flex min-h-0 w-full flex-col justify-center overflow-clip rounded-t-[24px] border-t border-b border-black/15 bg-[#FFFFFF] pt-20 pb-14 text-[#000000] shadow-[0_-10px_28px_rgba(0,0,0,0.12)] transition-colors duration-300 md:sticky md:top-0 md:min-h-screen md:rounded-none md:border-t-0 md:pt-16 md:pb-10 md:shadow-none md:will-change-[clip-path] lg:pt-20 lg:pb-12 motion-reduce:static motion-reduce:min-h-0"
        >
          <div
            ref={aboutStageRef}
            className="container-x relative z-10 w-full pt-1 sm:pt-3 lg:pt-4"
          >
            {/* TOP SPLIT: Left = Compact Editorial Introduction | Right = Interactive 3D Robot */}
            <div className="grid grid-cols-1 items-center gap-3.5 sm:gap-6 lg:grid-cols-12 lg:gap-10">
              {/* LEFT COLUMN: Eyebrow, Heading, Concise 2–3 Line Description */}
              <div className="w-full -translate-y-1 text-start sm:-translate-y-3 lg:col-span-6 lg:-translate-y-4 lg:pe-4">
                <div
                  ref={aboutEyebrowRef}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#000000] bg-[#FFFFFF] px-4 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_10px_rgba(0,0,0,0.04)] md:backdrop-blur-md md:will-change-transform dark:border-white/25 dark:bg-[#000000] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.12),0_4px_20px_rgba(0,0,0,0.5)]"
                >
                  <Sparkles className="h-3.5 w-3.5 fill-current text-[#000000] dark:text-[#FFFFFF]" />
                  <span className="font-sans text-xs font-medium tracking-wide text-[#000000] dark:text-[#FFFFFF]">
                    {t.about.eyebrow}
                  </span>
                </div>

                {/* Target Heading #3 ("A studio built for long-running systems.") */}
                <h2
                  ref={aboutHeadingRef}
                  data-cursor-invert="true"
                  className="heading-section mt-3 max-w-xl text-balance font-display text-[2.15rem] font-extrabold leading-[1.05] tracking-[-0.04em] text-[#000000] sm:mt-4 sm:text-[2.95rem] md:will-change-transform rtl:leading-[1.16] rtl:tracking-normal dark:text-[#FFFFFF] lg:text-[3.45rem]"
                >
                  {t.about.titleA}{' '}
                  <br className="hidden sm:block" />
                  <span className="text-[#000000] dark:text-[#FFFFFF]">
                    {t.about.titleB}
                  </span>
                </h2>

                {/* Concise 2–3 Line Description with Pure Black/White Typography */}
                <p
                  ref={aboutDescRef}
                  className="mt-3.5 max-w-[48ch] font-sans text-[14.5px] font-normal leading-[1.58] tracking-[-0.01em] sm:mt-5 sm:text-[16.5px] sm:leading-[1.62] md:will-change-transform"
                >
                  <span className="font-medium text-[#000000] dark:text-[#FFFFFF]">
                    {t.about.description}
                  </span>{' '}
                  <span className="text-[#000000] dark:text-[#FFFFFF]">
                    {t.about.shortSubtext}
                  </span>
                </p>
              </div>

              {/* RIGHT COLUMN: Interactive 3D Robot Standing on the ArtiCode Platform */}
              <div className="relative flex w-full items-center justify-center overflow-visible lg:col-span-6">
                <div
                  ref={robotStageRef}
                  className="relative aspect-[54/46] w-full max-w-[295px] origin-center overflow-visible sm:max-w-[500px] md:will-change-transform lg:max-w-[540px]"
                >
                  {/* Layer 1 (z-0): Studio Cyclorama Lighting & Grounded Floor Shadow under Platform */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
                  >
                    {/* Pure white studio backdrop behind torso/head */}
                    <div className="h-[78%] w-[80%] -translate-y-4 rounded-full bg-[radial-gradient(ellipse_at_50%_44%,rgba(255,255,255,1)_0%,rgba(255,255,255,0.6)_45%,rgba(255,255,255,0)_75%)] blur-xl" />
                    {/* Subtle ambient occlusion halo behind robot silhouette */}
                    <div className="absolute h-[60%] w-[48%] -translate-y-4 rounded-full bg-[radial-gradient(ellipse_at_50%_46%,rgba(0,0,0,0.04)_0%,rgba(0,0,0,0.015)_50%,transparent_75%)] blur-2xl" />
                    {/* Grounded studio floor shadow directly beneath the ArtiCode platform base */}
                    <div className="absolute bottom-[0.4%] left-1/2 h-9 w-[64%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_50%_50%,rgba(0,0,0,0.22)_0%,rgba(0,0,0,0.09)_52%,transparent_80%)] blur-[5px]" />
                  </div>

                  {/* Layer 2 (z-10): Matte Black ArtiCode Platform with Centered White Logo */}
                  <picture className="contents">
                    <source
                      type="image/webp"
                      srcSet={ABOUT_PLATFORM_SPEC.webpSrcSet}
                      sizes={ABOUT_PLATFORM_SPEC.sizes}
                    />
                    <img
                      src={ABOUT_PLATFORM_SPEC.fallbackSrc}
                      alt=""
                      aria-hidden="true"
                      width={800}
                      height={533}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="pointer-events-none absolute bottom-[-4.2%] left-1/2 z-10 w-[66%] max-w-none -translate-x-1/2 select-none object-contain"
                    />
                  </picture>

                  {/* Layer 3 (z-15): Contact Shadows & Ambient Occlusion on Platform Top Surface under Robot Boots */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[18.9%] left-1/2 z-[15] flex w-[28%] -translate-x-1/2 flex-col items-center justify-center"
                  >
                    {/* Soft ambient occlusion pool on the matte black top surface between & around the boots */}
                    <div className="h-4 w-full rounded-[100%] bg-[radial-gradient(ellipse_at_50%_50%,rgba(0,0,0,0.82)_0%,rgba(0,0,0,0.46)_55%,transparent_86%)] blur-[2.5px]" />
                    {/* Crisp dual sole contact shadows directly beneath the left and right robot boots */}
                    <div className="-mt-3 flex w-[78%] items-center justify-between px-0.5">
                      <div className="h-2.5 w-[45%] rounded-[100%] bg-[radial-gradient(ellipse_at_50%_50%,rgba(0,0,0,0.95)_0%,rgba(0,0,0,0.68)_58%,transparent_92%)] blur-[1px]" />
                      <div className="h-2.5 w-[45%] rounded-[100%] bg-[radial-gradient(ellipse_at_50%_50%,rgba(0,0,0,0.95)_0%,rgba(0,0,0,0.68)_58%,transparent_92%)] blur-[1px]" />
                    </div>
                  </div>

                  {/* Layer 4 (z-20): 3D Robot Canvas Stage — Standing Centered on Platform Top Surface */}
                  <div className="absolute inset-0 z-20 h-full w-full translate-y-[6.7%] overflow-visible">
                    <SplineScene
                      scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
                      botScale={0.44}
                      botOffsetY={205}
                      className="h-full w-full bg-transparent"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ==============================================================
             * OUR NUMBERS — Compact Single Horizontal Row on Desktop
             * Visually connected directly below the About + Robot split.
             * ============================================================== */}
            <div className="mt-2 lg:mt-3">
              {/* Eyebrow + Full-Width Hairline Divider */}
              <div className="flex items-center gap-5">
                <span
                  ref={numbersEyebrowRef}
                  className="shrink-0 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000] md:will-change-transform dark:text-[#FFFFFF]"
                >
                  {t.about.byTheNumbers}
                </span>
                <div
                  ref={numbersDividerRef}
                  aria-hidden="true"
                  className="h-px flex-1 origin-left bg-black/15 md:will-change-transform rtl:origin-right dark:bg-white/15"
                />
              </div>

              {/* All 4 Company Statistics (83+, 2K, 49K, 19) in ONE 4-Column Horizontal Row */}
              <ul className="mt-3.5 grid grid-cols-2 gap-x-6 gap-y-4 sm:mt-5 sm:grid-cols-4 sm:gap-x-8 sm:gap-y-6 lg:mt-6 lg:gap-0 lg:divide-x lg:divide-black/15 dark:lg:divide-white/15 lg:rtl:divide-x-reverse">
                {stats.map((stat, idx) => (
                  <li
                    key={stat.label}
                    ref={(el) => {
                      statItemRefs.current[idx] = el;
                    }}
                    className="flex flex-col justify-start text-start md:will-change-transform lg:px-8 xl:px-10 first:lg:ps-0 last:lg:pe-0"
                  >
                    <CountUp
                      value={stat.value}
                      duration={1.6}
                      className="block font-display text-[1.95rem] font-bold leading-[1.06] tracking-[-0.03em] tabular-nums text-[#000000] dark:text-[#FFFFFF] sm:text-[2.65rem] lg:text-[3rem]"
                    />
                    <p className="mt-1 font-sans text-[12.5px] font-normal leading-[1.35] text-[#000000] dark:text-[#FFFFFF] sm:mt-2 sm:text-[14.5px]">
                      {stat.label}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 120vh runway so section#about remains sticky at top-0 throughout the entire diagonal wipe on desktop before scrolling normally into #team */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden h-[120vh] w-full md:block motion-reduce:hidden"
        />
      </div>

      {/* ====================================================================
       * SECTION 2: TEAM SECTION — COMPLETELY INDEPENDENT SECTION
       * Clearly separated below About & Our Numbers with its own container,
       * header, and preserved team photographs.
       * ==================================================================== */}
      <section
        ref={teamSectionRef}
        id="team"
        data-section-theme={sectionTheme}
        className={`${
          sectionTheme === 'dark' ? 'dark' : ''
        } relative z-20 -mt-6 overflow-clip rounded-t-[24px] border-t border-b border-black/15 bg-[#FFFFFF] py-20 text-[#000000] shadow-[0_-10px_28px_rgba(0,0,0,0.06)] transition-colors duration-300 dark:border-white/15 dark:bg-[#000000] dark:text-[#FFFFFF] dark:shadow-[0_-10px_24px_rgba(0,0,0,0.32)] md:-mt-3 lg:rounded-t-[32px] lg:py-24 dark:lg:shadow-[0_-24px_64px_rgba(0,0,0,0.85)]`}
      >
        {sectionTheme === 'dark' && (
          <EvervaultBackground
            tone="dark"
            spotRadius={170}
            anchor="section"
          />
        )}

        <div ref={teamStageRef} className="container-x relative z-10 md:will-change-transform">
          <Reveal y={16}>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#000000] bg-[#FFFFFF] px-4 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_10px_rgba(0,0,0,0.04)] md:backdrop-blur-md dark:border-white/25 dark:bg-[#000000] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.12),0_4px_20px_rgba(0,0,0,0.5)]">
              <Sparkles className="h-3.5 w-3.5 fill-current text-[#000000] dark:text-[#FFFFFF]" />
              <span className="font-sans text-xs font-medium tracking-wide text-[#000000] dark:text-[#FFFFFF]">
                {t.about.teamEyebrow.replace(/^0\d\s*—\s*/, '')}
              </span>
            </div>
          </Reveal>

          {/* Target Heading #4 ("Senior people who've shipped before.") */}
          <div className="mt-8 flex flex-col justify-between gap-6 lg:mt-10 lg:flex-row lg:items-end">
            <CubertoText
              as="h2"
              duration={1.65}
              staggerAmount={0.55}
              dataCursorInvert
              className="heading-section max-w-3xl text-balance font-display text-[2.25rem] font-extrabold leading-[1.05] tracking-[-0.04em] text-[#000000] rtl:leading-[1.18] rtl:tracking-normal dark:text-[#FFFFFF] sm:text-[3rem] lg:text-[3.5rem]"
            >
              {t.about.teamTitle}
            </CubertoText>
          </div>

          <TeamShowcase members={team} />
        </div>
      </section>
    </>
  );
}

