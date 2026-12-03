import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type SyntheticEvent,
} from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { CubertoText } from '@/components/motion';
import { EvervaultBackground } from '@/components/ui/evervault-background';
import { StackedCardScrollWrapper } from '@/components/ui/glass-cards';
import { getProjects, type Project } from '@/data/content';
import { useLang } from '@/i18n';
import { publicAsset } from '@/lib/publicAsset';
import { notifySectionThemeChanged } from '@/lib/scrollProbe';
import { useSectionTheme } from '@/theme';

gsap.registerPlugin(ScrollTrigger);

/**
 * Verified client website screen recordings mapped strictly to their corresponding project ID.
 * Each MP4 is encoded with H.264 (yuv420p) and +faststart (moov atom at byte 32) for instant playback.
 */
const PROJECT_PREVIEW_VIDEOS: Partial<Record<string, string>> = {
  alsaddah: `${publicAsset(
    'assets/aistudio/Screen_Recording_2026-11-08_141816_e98584c4.mp4',
  )}?v=faststart`,
  yca: `${publicAsset(
    'assets/aistudio/Screen_Recording_2026-11-08_020356_31deea1e.mp4',
  )}?v=faststart`,
  owis: `${publicAsset(
    'assets/aistudio/Screen_Recording_2026-11-08_125235_a3b0ba60.mp4',
  )}?v=faststart`,
  niola: `${publicAsset(
    'assets/aistudio/Screen_Recording_2026-11-08_132459_f14bb7f5.mp4',
  )}?v=faststart`,
  laqmah: `${publicAsset(
    'assets/aistudio/Screen_Recording_2026-11-08_134628_810c6c6f.mp4',
  )}?v=faststart`,
};

export function FeaturedProjects() {
  const { lang, t } = useLang();
  const sectionTheme = useSectionTheme('projects');
  const expertiseTheme = useSectionTheme('expertise');
  const projects = getProjects(lang).filter((project) => project.id !== 'beckah');
  const wipeTrackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const headerContainerRef = useRef<HTMLDivElement>(null);
  const headerEyebrowRef = useRef<HTMLDivElement>(null);
  const headerTitleRef = useRef<HTMLHeadingElement>(null);
  const triggerHeaderRevealRef = useRef<(() => void) | null>(null);
  const cardsListRef = useRef<HTMLDivElement>(null);
  const leftProgressFillRef = useRef<HTMLDivElement>(null);
  const rightProgressFillRef = useRef<HTMLDivElement>(null);
  const leftIndicatorRef = useRef<HTMLDivElement>(null);
  const rightIndicatorRef = useRef<HTMLDivElement>(null);

  // Registry of stop/reset callbacks keyed by project ID so only one card video can play at a time
  // without triggering parent re-renders across all cards.
  const activeCardIdRef = useRef<string | null>(null);
  const cardStopHandlersRef = useRef<Map<string, () => void>>(new Map());

  const registerCardStopHandler = useCallback(
    (projectId: string, stopFn: (() => void) | null) => {
      if (stopFn) {
        cardStopHandlersRef.current.set(projectId, stopFn);
      } else {
        cardStopHandlersRef.current.delete(projectId);
        if (activeCardIdRef.current === projectId) {
          activeCardIdRef.current = null;
        }
      }
    },
    [],
  );

  const handleCardActivate = useCallback((projectId: string) => {
    const previousId = activeCardIdRef.current;
    if (previousId && previousId !== projectId) {
      const stopPrevious = cardStopHandlersRef.current.get(previousId);
      if (stopPrevious) {
        stopPrevious();
      }
    }
    activeCardIdRef.current = projectId;
  }, []);

  const handleCardDeactivate = useCallback((projectId: string) => {
    if (activeCardIdRef.current === projectId) {
      activeCardIdRef.current = null;
    }
  }, []);

  const headingMain =
    lang === 'ar' ? 'مشاريع أثبتت' : 'Projects that earned';
  const headingAccent =
    lang === 'ar' ? 'أرقامها بجدارة.' : 'their numbers.';
  const headingMainWords = headingMain.trim().split(/\s+/).filter(Boolean);
  const headingAccentWords = headingAccent.trim().split(/\s+/).filter(Boolean);

  // Cinematic, progressive masked word reveal for the Our Projects section header.
  // Plays once at the exact moment the diagonal wipe uncovers the header in the viewport
  // (previously broken because `immediate` caused it to play off-screen at initial page load).
  useEffect(() => {
    const headerEl = headerContainerRef.current;
    const eyebrowEl = headerEyebrowRef.current;
    const titleEl = headerTitleRef.current;
    const trackEl = wipeTrackRef.current;
    if (!headerEl || !titleEl) return;

    const mainWords = Array.from(
      titleEl.querySelectorAll<HTMLElement>('.projects-heading-word-main'),
    );
    const accentWords = Array.from(
      titleEl.querySelectorAll<HTMLElement>('.projects-heading-word-accent'),
    );
    const allWords = [...mainWords, ...accentWords];

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (reducedMotion) {
      if (eyebrowEl) {
        gsap.set(eyebrowEl, { clearProps: 'transform,opacity,clipPath,willChange' });
      }
      if (allWords.length > 0) {
        gsap.set(allWords, { clearProps: 'transform,opacity,clipPath,willChange' });
      }
      triggerHeaderRevealRef.current = null;
      return;
    }

    let hasPlayed = false;
    let tl: gsap.core.Timeline | null = null;
    const isRtl = lang === 'ar';
    const initialTilt = isRtl ? -2.2 : 2.6;

    // Set initial masked pre-reveal state
    if (eyebrowEl) {
      gsap.set(eyebrowEl, {
        y: 16,
        opacity: 0,
        clipPath: 'inset(100% 0% 0% 0% round 999px)',
        willChange: 'transform, opacity, clip-path',
      });
    }

    if (mainWords.length > 0 || accentWords.length > 0) {
      gsap.set([...mainWords, ...accentWords], {
        yPercent: 118,
        rotateZ: initialTilt,
        opacity: 0,
        clipPath: 'inset(0% 0% 100% 0%)',
        transformOrigin: isRtl ? '100% 100%' : '0% 100%',
        willChange: 'transform, opacity, clip-path',
      });
    }

    const playHeaderReveal = () => {
      if (hasPlayed) return;
      hasPlayed = true;
      const isMobile = window.innerWidth < 768;

      tl = gsap.timeline({
        defaults: { overwrite: 'auto' },
        onComplete: () => {
          if (eyebrowEl) {
            eyebrowEl.style.willChange = '';
            eyebrowEl.style.transform = '';
            eyebrowEl.style.opacity = '';
            eyebrowEl.style.clipPath = '';
          }
          for (let i = 0; i < allWords.length; i++) {
            const w = allWords[i];
            w.style.willChange = '';
            w.style.transform = '';
            w.style.opacity = '';
            w.style.clipPath = '';
          }
          tl = null;
        },
      });

      if (eyebrowEl) {
        tl.to(
          eyebrowEl,
          {
            y: 0,
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 999px)',
            duration: isMobile ? 0.5 : 0.85,
            ease: 'power3.out',
          },
          0,
        );
      }

      if (mainWords.length > 0) {
        tl.to(
          mainWords,
          {
            yPercent: 0,
            rotateZ: 0,
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: isMobile ? 0.65 : 1.26,
            ease: 'expo.out',
            stagger: {
              each: isMobile ? 0.045 : 0.085,
              ease: 'power1.out',
            },
          },
          isMobile ? 0.02 : 0.06,
        );
      }

      if (accentWords.length > 0) {
        tl.to(
          accentWords,
          {
            yPercent: 0,
            rotateZ: 0,
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: isMobile ? 0.68 : 1.36,
            ease: 'expo.out',
            stagger: {
              each: isMobile ? 0.05 : 0.105,
              ease: 'power1.out',
            },
          },
          isMobile ? 0.1 : 0.28,
        );
      }
    };

    triggerHeaderRevealRef.current = playHeaderReveal;

    // Check immediately in case the page is already scrolled into or past the wipe reveal
    if (trackEl) {
      const vh = window.innerHeight || 1;
      const vw = window.innerWidth || 1;
      if (vw < 768) {
        const sectionRect = sectionRef.current?.getBoundingClientRect();
        if (sectionRect && sectionRect.top <= vh * 0.96) {
          playHeaderReveal();
        }
      } else {
        const wipeDistancePx = vh * 1.15;
        const trackRect = trackEl.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, -trackRect.top / wipeDistancePx));
        if (progress >= 0.64) {
          playHeaderReveal();
        }
      }
    }

    return () => {
      triggerHeaderRevealRef.current = null;
      if (tl) {
        tl.kill();
        tl = null;
      }
    };
  }, [lang, headingMain, headingAccent]);

  // Scroll-Driven Diagonal Wipe Transition: Expertise / Our Services → Our Projects
  // Matches the reference video: Our Projects is pinned at top-0 over the pinned Expertise section
  // and revealed from the bottom-right across the viewport via a sharp diagonal edge that sweeps
  // upward and to the left in 1:1 lockstep with scroll position.
  useEffect(() => {
    const trackEl = wipeTrackRef.current;
    const sectionEl = sectionRef.current;
    if (!trackEl || !sectionEl) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lastStateKey = '';
    let lastThemeAttr = '';
    let cachedVw = window.innerWidth || 1;
    let cachedVh = window.innerHeight || 1;
    let cachedTrackDocTop = 0;
    let cachedSectionDocTop = 0;
    let hasTriggeredMobileReveal = false;

    const computeDocTop = (el: HTMLElement): number => {
      let top = 0;
      let curr: HTMLElement | null = el;
      while (curr) {
        top += curr.offsetTop || 0;
        curr = curr.offsetParent as HTMLElement | null;
      }
      return top;
    };

    const syncWipeMetrics = () => {
      cachedVw = window.innerWidth || 1;
      cachedVh = window.innerHeight || 1;
      cachedTrackDocTop = computeDocTop(trackEl);
      cachedSectionDocTop = cachedTrackDocTop;
    };

    const setSectionThemeIfChanged = (themeVal: string) => {
      if (lastThemeAttr !== themeVal) {
        lastThemeAttr = themeVal;
        sectionEl.setAttribute('data-section-theme', themeVal);
        notifySectionThemeChanged();
      }
    };

    const applyDiagonalWipe = (self?: ScrollTrigger) => {
      if (reducedMotionQuery.matches) {
        if (lastStateKey === 'reduced') return;
        lastStateKey = 'reduced';
        sectionEl.style.clipPath = 'none';
        sectionEl.style.setProperty('-webkit-clip-path', 'none');
        sectionEl.style.visibility = 'visible';
        sectionEl.style.pointerEvents = 'auto';
        setSectionThemeIfChanged(sectionTheme);
        triggerHeaderRevealRef.current?.();
        return;
      }

      const vh = cachedVh;
      const vw = cachedVw;

      if (vw < 768) {
        if (lastStateKey !== 'mobile') {
          lastStateKey = 'mobile';
          sectionEl.style.clipPath = 'none';
          sectionEl.style.setProperty('-webkit-clip-path', 'none');
          sectionEl.style.visibility = 'visible';
          sectionEl.style.pointerEvents = 'auto';
          setSectionThemeIfChanged(sectionTheme);
        }
        if (!hasTriggeredMobileReveal) {
          const scrollY = self ? self.scroll() : window.scrollY || 0;
          if (cachedSectionDocTop - scrollY <= vh * 0.96) {
            hasTriggeredMobileReveal = true;
            triggerHeaderRevealRef.current?.();
          }
        }
        return;
      }

      let progress: number;
      if (self) {
        progress = self.progress;
      } else {
        const wipeDistancePx = Math.max(1, vh * 1.15);
        const scrollY = window.scrollY || 0;
        const rawProgress = (scrollY - cachedTrackDocTop) / wipeDistancePx;
        progress = Math.min(1, Math.max(0, rawProgress));
      }

      // Trigger the cinematic section header reveal once the diagonal wipe edge sweeps
      // up into the header zone (~64% wipe progress) so the user sees the full reveal live.
      if (progress >= 0.64) {
        triggerHeaderRevealRef.current?.();
      }

      // Diagonal tilt in vh units: right edge leads (is higher than) the left edge by tiltVh,
      // so the reveal originates at the bottom-right corner and finishes at the top-left corner.
      const tiltVh = 22;
      const totalTravelVh = 100 + tiltVh;

      if (progress <= 0.001) {
        if (lastStateKey === 'before') return;
        lastStateKey = 'before';
        const hiddenPoly = `polygon(0% ${totalTravelVh}vh, 100% 100vh, 100% 200vh, 0% 200vh)`;
        sectionEl.style.clipPath = hiddenPoly;
        sectionEl.style.setProperty('-webkit-clip-path', hiddenPoly);
        sectionEl.style.visibility = 'hidden';
        sectionEl.style.pointerEvents = 'none';
        setSectionThemeIfChanged(expertiseTheme);
        return;
      }

      if (progress >= 0.999) {
        if (lastStateKey === 'after') return;
        lastStateKey = 'after';
        sectionEl.style.clipPath = 'none';
        sectionEl.style.setProperty('-webkit-clip-path', 'none');
        sectionEl.style.visibility = 'visible';
        sectionEl.style.pointerEvents = 'auto';
        setSectionThemeIfChanged(sectionTheme);
        return;
      }

      const yLeftVh = totalTravelVh * (1 - progress);
      const yRightVh = yLeftVh - tiltVh;
      const yLeftStr = yLeftVh.toFixed(2);
      const yRightStr = yRightVh.toFixed(2);
      const stateKey = `active:${yLeftStr}`;
      if (stateKey === lastStateKey) return;
      lastStateKey = stateKey;

      const poly = `polygon(0% ${yLeftStr}vh, 100% ${yRightStr}vh, 100% 200vh, 0% 200vh)`;
      sectionEl.style.clipPath = poly;
      sectionEl.style.setProperty('-webkit-clip-path', poly);
      sectionEl.style.visibility = 'visible';
      sectionEl.style.pointerEvents = progress > 0.35 ? 'auto' : 'none';
      // Switch navbar theme once the diagonal edge crosses the top navbar band (~86% progress)
      setSectionThemeIfChanged(progress >= 0.86 ? sectionTheme : expertiseTheme);
    };

    syncWipeMetrics();
    applyDiagonalWipe();

    const trigger = ScrollTrigger.create({
      trigger: trackEl,
      start: () => (window.innerWidth < 768 ? 'top 96%' : 'top top'),
      end: () => `+=${Math.round((window.innerHeight || 1) * 1.15)}`,
      scrub: true,
      onUpdate: applyDiagonalWipe,
      onEnter: applyDiagonalWipe,
      onEnterBack: applyDiagonalWipe,
      onRefresh: (self) => {
        lastStateKey = '';
        syncWipeMetrics();
        applyDiagonalWipe(self);
      },
    });

    let lastWidth = window.innerWidth;
    const onResize = () => {
      const nextWidth = window.innerWidth;
      if (nextWidth < 768 && Math.abs(nextWidth - lastWidth) < 2) return;
      lastWidth = nextWidth;
      lastStateKey = '';
      syncWipeMetrics();
      applyDiagonalWipe();
    };

    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      trigger.kill();
      window.removeEventListener('resize', onResize);
    };
  }, [sectionTheme, expertiseTheme]);

  // Synchronized scroll-driven side progress lines (ScrollTrigger-scrubbed, zero getBoundingClientRect during scroll)
  useEffect(() => {
    const container = cardsListRef.current;
    const sectionEl = sectionRef.current;
    const trackEl = wipeTrackRef.current;
    if (!container || !sectionEl || !trackEl) return;

    let cachedVw = window.innerWidth || 1;
    let cachedVh = window.innerHeight || 1;
    let cachedTrackDocTop = 0;
    let cachedTrackHeight = 0;
    let cachedSectionHeight = 0;
    let cachedContainerOffsetInSec = 0;
    let cachedTotalScrollable = 1;
    let lastProgress = -1;

    const computeDocTop = (el: HTMLElement): number => {
      let top = 0;
      let curr: HTMLElement | null = el;
      while (curr) {
        top += curr.offsetTop || 0;
        curr = curr.offsetParent as HTMLElement | null;
      }
      return top;
    };

    const syncRailMetrics = () => {
      cachedVw = window.innerWidth || 1;
      cachedVh = window.innerHeight || 1;
      cachedTrackDocTop = computeDocTop(trackEl);
      cachedTrackHeight = trackEl.offsetHeight || 1;
      cachedSectionHeight = sectionEl.offsetHeight || 1;

      let offsetInSec = 0;
      let curr: HTMLElement | null = container;
      while (curr && curr !== sectionEl) {
        offsetInSec += curr.offsetTop || 0;
        curr = curr.offsetParent as HTMLElement | null;
      }
      cachedContainerOffsetInSec = offsetInSec;

      const holdRunway = cachedVh * 1.2;
      const containerH = container.offsetHeight || 1;
      cachedTotalScrollable = Math.max(1, containerH - cachedVh - holdRunway);
    };

    const updateScrollProgress = (self?: ScrollTrigger) => {
      if (cachedVw < 1024) return;
      const scrollY = self ? self.scroll() : window.scrollY || 0;
      const naturalSectionTop = cachedTrackDocTop - scrollY;
      const maxStuckSectionTop =
        cachedTrackDocTop + cachedTrackHeight - scrollY - cachedSectionHeight;
      const sectionTop =
        naturalSectionTop > 0
          ? naturalSectionTop
          : Math.min(0, maxStuckSectionTop);
      const containerTop = sectionTop + cachedContainerOffsetInSec;

      const rawProgress = -containerTop / cachedTotalScrollable;
      const progress = Math.min(1, Math.max(0, rawProgress));
      if (Math.abs(progress - lastProgress) < 0.0005) return;
      lastProgress = progress;

      const pct = `${(progress * 100).toFixed(3)}%`;
      const scaleVal = `scaleY(${progress.toFixed(4)})`;

      if (leftProgressFillRef.current) {
        leftProgressFillRef.current.style.transform = scaleVal;
      }
      if (rightProgressFillRef.current) {
        rightProgressFillRef.current.style.transform = scaleVal;
      }
      if (leftIndicatorRef.current) {
        leftIndicatorRef.current.style.top = pct;
      }
      if (rightIndicatorRef.current) {
        rightIndicatorRef.current.style.top = pct;
      }
    };

    syncRailMetrics();
    updateScrollProgress();

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      onUpdate: updateScrollProgress,
      onRefresh: (self) => {
        lastProgress = -1;
        syncRailMetrics();
        updateScrollProgress(self);
      },
    });

    const onResize = () => {
      lastProgress = -1;
      syncRailMetrics();
      updateScrollProgress();
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      trigger.kill();
      window.removeEventListener('resize', onResize);
    };
  }, []);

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
    <div
      ref={wipeTrackRef}
      className="pointer-events-auto relative z-20 -mt-6 md:pointer-events-none md:-mt-[215vh] motion-reduce:pointer-events-auto motion-reduce:mt-0"
    >
      {/* Scroll-target anchor placed at the exact point where the diagonal wipe completes (115vh into wipeTrack on desktop, top on mobile) */}
      <div
        id="projects-scroll-anchor"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px md:top-[115vh] motion-reduce:top-0"
      />

      <section
        ref={sectionRef}
        id="projects"
        data-section-theme={sectionTheme}
        className={`${
          sectionTheme === 'dark' ? 'dark' : ''
        } relative z-20 overflow-clip rounded-t-[24px] border-t border-b border-black/15 bg-[#FFFFFF] pt-20 pb-14 text-[#000000] shadow-[0_-10px_28px_rgba(0,0,0,0.12)] transition-colors duration-300 dark:border-white/15 dark:bg-[#000000] dark:text-[#FFFFFF] dark:shadow-[0_-10px_28px_rgba(0,0,0,0.32)] md:sticky md:top-0 md:rounded-none md:border-t-0 md:pb-2 md:shadow-none dark:md:shadow-none md:will-change-[clip-path] lg:pt-28 lg:pb-4`}
      >
        {sectionTheme === 'dark' && (
          <EvervaultBackground
            tone="dark"
            spotRadius={170}
            anchor="section"
          />
        )}
        <div className="relative z-10 mx-auto w-full max-w-none px-2.5 sm:px-6 lg:px-8">
          {/* Centered Section Header — Cinematic Masked Word-by-Word Reveal */}
          <div className="flex flex-col items-center justify-center px-1.5 text-center sm:px-0">
            <div
              ref={headerContainerRef}
              className="mx-auto flex max-w-[680px] flex-col items-center text-center"
            >
              {/* Eyebrow Pill */}
              <div
                ref={headerEyebrowRef}
                className="inline-flex items-center gap-2.5 rounded-full border border-[#000000] bg-[#FFFFFF] px-4 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_10px_rgba(0,0,0,0.04)] dark:border-white/25 dark:bg-[#000000] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.12),0_4px_20px_rgba(0,0,0,0.5)]"
              >
                <Sparkles className="h-3.5 w-3.5 fill-current text-[#000000] dark:text-[#FFFFFF]" />
                <span className="font-sans text-xs font-medium tracking-wide text-[#000000] dark:text-[#FFFFFF]">
                  {t.home.projectsEyebrow}
                </span>
              </div>

              {/* Main Section Heading */}
              <h2
                ref={headerTitleRef}
                aria-label={`${headingMain} ${headingAccent}`}
                data-cursor-invert="true"
                className="heading-section mt-5 font-display text-[2.25rem] font-extrabold leading-[1.05] tracking-[-0.04em] rtl:leading-[1.18] rtl:tracking-normal sm:text-[3rem] lg:text-[3.5rem]"
              >
                <span>
                  {headingMainWords.map((word, idx) => (
                    <span key={`main-${idx}`}>
                      <span
                        aria-hidden="true"
                        className="inline-block overflow-clip align-top my-[-0.22em] mx-[-0.06em]"
                      >
                        <span className="projects-heading-word-main inline-block py-[0.22em] px-[0.06em] text-[#000000] dark:text-[#FFFFFF]">
                          {word}
                        </span>
                      </span>
                      {' '}
                    </span>
                  ))}
                </span>
                <span>
                  {headingAccentWords.map((word, idx) => (
                    <span key={`accent-${idx}`}>
                      <span
                        aria-hidden="true"
                        className="inline-block overflow-clip align-top my-[-0.22em] mx-[-0.06em]"
                      >
                        <span className="projects-heading-word-accent inline-block py-[0.22em] px-[0.06em] text-[#000000] dark:text-[#FFFFFF]">
                          {word}
                        </span>
                      </span>
                      {idx < headingAccentWords.length - 1 ? ' ' : ''}
                    </span>
                  ))}
                </span>
              </h2>
            </div>
          </div>

          {/* GSAP ScrollTrigger Stacked Cards List + Symmetrical Outer Side Progress Rails */}
          <div
            ref={cardsListRef}
            className="relative mx-auto mt-5 w-full max-w-[1200px] sm:mt-8 lg:mt-9 lg:w-[82vw] xl:w-[80vw] lg:max-w-[1680px]"
          >
            {/* Symmetrical Outer Side Progress Lines (Visible on desktop where outer rail clearance exists) */}
            <div
              aria-hidden="true"
              dir="ltr"
              className="pointer-events-none absolute inset-0 z-20 hidden overflow-visible lg:block"
            >
              <div className="sticky top-0 flex h-screen w-full items-center">
                <div className="relative h-[min(66vh,620px)] w-full -translate-y-[1.5vh]">
                  {/* FAR LEFT RAIL — Active Progress Line & Solid Circular Indicator */}
                  <div className="absolute -left-4 top-0 bottom-0 w-px lg:-left-5 xl:-left-8 2xl:-left-12">
                    {/* Remaining subtle but clearly visible vertical track */}
                    <div className="relative h-full w-px bg-black/20 dark:bg-white/20">
                      {/* Completed brighter vertical portion */}
                      <div
                        ref={leftProgressFillRef}
                        className="absolute inset-x-0 top-0 h-full w-px origin-top bg-[#000000] will-change-transform dark:bg-[#FFFFFF]"
                        style={{ transform: 'scaleY(0)' }}
                      />
                    </div>

                    {/* Moving Solid Circular Indicator */}
                    <div
                      ref={leftIndicatorRef}
                      className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2"
                      style={{ top: '0%' }}
                    >
                      <span className="block h-2 w-2 rounded-full bg-[#000000] dark:bg-[#FFFFFF]" />
                    </div>
                  </div>

                  {/* FAR RIGHT RAIL — Identical Symmetrical Active Progress Line & Solid Circular Indicator */}
                  <div className="absolute -right-4 top-0 bottom-0 w-px lg:-right-5 xl:-right-8 2xl:-right-12">
                    {/* Remaining subtle but clearly visible vertical track */}
                    <div className="relative h-full w-px bg-black/20 dark:bg-white/20">
                      {/* Completed brighter vertical portion */}
                      <div
                        ref={rightProgressFillRef}
                        className="absolute inset-x-0 top-0 h-full w-px origin-top bg-[#000000] will-change-transform dark:bg-[#FFFFFF]"
                        style={{ transform: 'scaleY(0)' }}
                      />
                    </div>

                    {/* Moving Solid Circular Indicator */}
                    <div
                      ref={rightIndicatorRef}
                      className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2"
                      style={{ top: '0%' }}
                    >
                      <span className="block h-2 w-2 rounded-full bg-[#000000] dark:bg-[#FFFFFF]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {projects.map((project, idx) => (
              <StackedCardScrollWrapper
                key={project.id}
                index={idx}
                totalCards={projects.length}
              >
                <PortfolioShowcaseCard
                  project={project}
                  visitLabel={t.home.visitSite}
                  previewVideoSrc={PROJECT_PREVIEW_VIDEOS[project.id]}
                  onRegisterStop={registerCardStopHandler}
                  onActivate={handleCardActivate}
                  onDeactivate={handleCardDeactivate}
                />
              </StackedCardScrollWrapper>
            ))}

            {/* Pinned hold runway so the final Our Projects state stays stationary while the About Us diagonal wipe sweeps across the viewport on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden h-[120vh] w-full md:block motion-reduce:hidden"
            />
          </div>
        </div>
      </section>
      {/* 115vh runway inside wipeTrackRef so section#projects remains sticky at top-0 throughout the entire 115vh diagonal wipe on desktop before scrolling normally */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden h-[115vh] w-full md:block motion-reduce:hidden"
      />
    </div>
  );
}

interface PortfolioShowcaseCardProps {
  project: Project;
  visitLabel: string;
  previewVideoSrc?: string;
  onRegisterStop: (projectId: string, stopFn: (() => void) | null) => void;
  onActivate: (projectId: string) => void;
  onDeactivate: (projectId: string) => void;
}

const PortfolioShowcaseCard = memo(function PortfolioShowcaseCard({
  project,
  visitLabel,
  previewVideoSrc,
  onRegisterStop,
  onActivate,
  onDeactivate,
}: PortfolioShowcaseCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const mediaStageRef = useRef<HTMLDivElement>(null);
  const captionBarRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isHoveredRef = useRef(false);

  // Subtle internal scroll-driven parallax & layered differential motion per project card (desktop/tablet)
  useEffect(() => {
    const cardEl = cardRef.current;
    const mediaEl = mediaStageRef.current;
    const captionEl = captionBarRef.current;
    if (!cardEl || !mediaEl) return;

    if (
      window.innerWidth < 768 ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      gsap.set(mediaEl, { clearProps: 'all' });
      if (captionEl) gsap.set(captionEl, { clearProps: 'all' });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        mediaEl,
        { yPercent: -2.2, scale: 1.03 },
        {
          yPercent: 2.2,
          scale: 1.03,
          ease: 'none',
          scrollTrigger: {
            trigger: cardEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );

      if (captionEl) {
        gsap.fromTo(
          captionEl,
          { y: 6 },
          {
            y: -2,
            ease: 'none',
            scrollTrigger: {
              trigger: cardEl,
              start: 'top 92%',
              end: 'bottom 20%',
              scrub: true,
            },
          },
        );
      }
    }, cardEl);

    return () => ctx.revert();
  }, []);

  // Mount and load preview video strictly on user hover intent (fine pointer devices)
  // so scrolling never competes with project screenshot / portrait image downloads.
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [hasVideoError, setHasVideoError] = useState(false);
  const [webpFailed, setWebpFailed] = useState(false);

  const stopAndResetVideo = useCallback(() => {
    isHoveredRef.current = false;
    setIsVideoPlaying(false);

    const video = videoRef.current;
    if (video) {
      video.pause();
      if (video.readyState >= 1) {
        try {
          video.currentTime = 0;
        } catch {
          // Ignore seek errors if metadata is still initializing
        }
      }
    }
  }, []);

  useEffect(() => {
    if (!previewVideoSrc) return;
    onRegisterStop(project.id, stopAndResetVideo);
    return () => {
      stopAndResetVideo();
      onRegisterStop(project.id, null);
    };
  }, [project.id, previewVideoSrc, onRegisterStop, stopAndResetVideo]);

  const onImageError = (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    if ((project.imageWebpSrcSet || project.imageWebp) && !webpFailed) {
      setWebpFailed(true);
      img.src = project.image;
    }
  };

  const startPlayback = useCallback((video: HTMLVideoElement) => {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (!isHoveredRef.current) {
            video.pause();
            if (video.readyState >= 1) {
              try {
                video.currentTime = 0;
              } catch {
                // Ignore seek error
              }
            }
            setIsVideoPlaying(false);
            return;
          }
          if (video.readyState >= 2) {
            setIsVideoReady(true);
            setIsVideoPlaying(true);
          }
        })
        .catch(() => {
          setIsVideoPlaying(false);
        });
    }
  }, []);

  const handleMouseEnter = () => {
    if (!previewVideoSrc || hasVideoError) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      !window.matchMedia('(hover: hover)').matches
    ) {
      return;
    }

    isHoveredRef.current = true;
    onActivate(project.id);

    if (!shouldLoadVideo) {
      setShouldLoadVideo(true);
    }

    const video = videoRef.current;
    if (!video) return;

    if (video.readyState === 0) {
      video.load();
    } else if (video.readyState >= 1 && video.paused && video.currentTime > 0.05) {
      try {
        video.currentTime = 0;
      } catch {
        // Ignore seek errors if metadata is still initializing
      }
    }

    startPlayback(video);
  };

  const handleMouseLeave = () => {
    if (!previewVideoSrc) return;
    stopAndResetVideo();
    onDeactivate(project.id);
  };

  const handleVideoLoadedMetadata = () => {
    setHasVideoError(false);
    const video = videoRef.current;
    if (video && video.readyState >= 2) {
      setIsVideoReady(true);
    }
  };

  const handleVideoCanPlay = () => {
    setIsVideoReady(true);
    setHasVideoError(false);
    const video = videoRef.current;
    if (isHoveredRef.current && video) {
      if (video.paused) {
        startPlayback(video);
      } else {
        setIsVideoPlaying(true);
      }
    }
  };

  const handleVideoPlaying = () => {
    setIsVideoReady(true);
    if (isHoveredRef.current) {
      setIsVideoPlaying(true);
    }
  };

  const handleVideoTimeUpdate = () => {
    const video = videoRef.current;
    if (isHoveredRef.current && video && video.currentTime > 0 && !video.paused) {
      setIsVideoReady(true);
      setIsVideoPlaying(true);
    }
  };

  const handleVideoError = () => {
    setHasVideoError(true);
    setIsVideoReady(false);
    setIsVideoPlaying(false);
  };

  const showVideoLayer =
    Boolean(previewVideoSrc) && isVideoReady && isVideoPlaying && !hasVideoError;

  return (
    <article
      ref={cardRef}
      data-project-card={project.id}
      onMouseEnter={previewVideoSrc ? handleMouseEnter : undefined}
      onMouseLeave={previewVideoSrc ? handleMouseLeave : undefined}
      className="group relative w-full overflow-hidden rounded-[28px] border border-black/20 bg-[#FFFFFF] shadow-[0_22px_60px_-20px_rgba(0,0,0,0.12)] transition-all duration-300 hover:border-[#000000] hover:shadow-[0_28px_70px_-18px_rgba(0,0,0,0.18)] dark:border-white/15 dark:bg-[#000000] dark:shadow-[0_28px_72px_-22px_rgba(0,0,0,0.85)] dark:hover:border-[#FFFFFF] sm:rounded-[32px] lg:rounded-[36px]"
    >
      <a
        href={project.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${project.name} — ${visitLabel}`}
        className="flex w-full flex-col focus-visible:outline-none sm:block"
      >
        {/* Upper Framed Project Screenshot Stage — Portrait-Tall on Mobile, Wide Landscape on Tablet/Desktop */}
        <div className="px-2 pt-2 sm:px-4 sm:pt-4 lg:px-5 lg:pt-5">
          <div className="relative h-[clamp(236px,35svh,315px)] w-full overflow-hidden rounded-t-[20px] border border-b-0 border-black/15 bg-[#FFFFFF] shadow-[0_8px_30px_rgba(0,0,0,0.06)] dark:border-white/15 dark:bg-[#000000] dark:shadow-[0_12px_40px_rgba(0,0,0,0.65)] sm:h-auto sm:max-h-[68vh] sm:aspect-[16/9.1] sm:rounded-t-[22px] lg:aspect-[16/8.9] lg:max-h-[70vh] lg:rounded-t-[26px] xl:aspect-[16/8.85]">
            <div ref={mediaStageRef} className="relative h-full w-full md:will-change-transform">
              {/* Static screenshot remains mounted and opaque underneath so black background never shows */}
              <picture className="block h-full w-full">
                {(project.imageWebpSrcSet || project.imageWebp) && !webpFailed && (
                  <source
                    type="image/webp"
                    srcSet={project.imageWebpSrcSet ?? project.imageWebp}
                    sizes={project.imageSizes}
                  />
                )}
                <img
                  src={project.image}
                  alt={project.name}
                  width={1280}
                  height={800}
                  loading="lazy"
                  decoding="async"
                  onError={onImageError}
                  className={`h-full w-full object-cover object-top transition-transform duration-700 ease-out ${
                    previewVideoSrc ? '' : 'group-hover:scale-[1.025]'
                  }`}
                />
              </picture>

              {previewVideoSrc && shouldLoadVideo && !hasVideoError && (
                <video
                  ref={videoRef}
                  src={previewVideoSrc}
                  muted
                  loop
                  playsInline
                  preload="auto"
                  onLoadedMetadata={handleVideoLoadedMetadata}
                  onLoadedData={handleVideoCanPlay}
                  onCanPlay={handleVideoCanPlay}
                  onPlaying={handleVideoPlaying}
                  onTimeUpdate={handleVideoTimeUpdate}
                  onError={handleVideoError}
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 z-10 h-full w-full object-cover object-top transition-opacity duration-500 ease-out ${
                    showVideoLayer ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}
            </div>
          </div>
        </div>

        {/* Integrated Rounded Bottom Information Bar */}
        <div
          ref={captionBarRef}
          className="relative z-20 -mt-3 rounded-[24px] border-t border-black/15 bg-[#FFFFFF] px-5 pt-5 pb-5 shadow-[0_-6px_24px_rgba(0,0,0,0.04)] transition-colors duration-300 md:will-change-transform dark:border-white/15 dark:bg-[#000000] dark:shadow-[0_-8px_28px_rgba(0,0,0,0.55)] sm:-mt-4 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:rounded-[28px] sm:px-7 sm:py-4.5 lg:rounded-[30px] lg:px-9 lg:py-5 xl:px-11 xl:py-5.5"
        >
          {/* MOBILE PORTRAIT DETAILS COMPOSITION (< 640px) */}
          <div className="flex flex-col text-start sm:hidden">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full border border-black/25 bg-[#FFFFFF] px-2.5 py-0.5 font-sans text-[11.5px] font-medium text-[#000000] dark:border-white/25 dark:bg-[#000000] dark:text-[#FFFFFF]">
                {project.category}
              </span>
              <span dir="ltr" className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#000000] dark:text-[#FFFFFF]">
                {project.year}
              </span>
            </div>

            <h3 className="mt-2.5 font-display text-[1.35rem] font-bold leading-[1.2] tracking-[-0.02em] text-[#000000] dark:text-[#FFFFFF]">
              {project.name}
            </h3>

            <p className="mt-2 line-clamp-2 font-sans text-[13.5px] leading-[1.58] text-[#000000] dark:text-[#FFFFFF]">
              {project.blurb}
            </p>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-black/15 pt-3.5 dark:border-white/15">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                {project.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-md border border-black/20 bg-[#FFFFFF] px-2 py-0.5 font-sans text-[11px] font-medium text-[#000000] dark:border-white/20 dark:bg-[#000000] dark:text-[#FFFFFF]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <span className="inline-flex shrink-0 items-center gap-2 font-sans text-xs font-semibold text-[#000000] dark:text-[#FFFFFF]">
                <span>{visitLabel}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/25 bg-[#FFFFFF] text-[#000000] transition-all duration-300 group-hover:border-[#000000] group-hover:bg-[#000000] group-hover:text-[#FFFFFF] dark:border-white/25 dark:bg-[#000000] dark:text-[#FFFFFF] dark:group-hover:border-[#FFFFFF] dark:group-hover:bg-[#FFFFFF] dark:group-hover:text-[#000000]"
                >
                  <ArrowUpRight
                    className="h-4.5 w-4.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                    strokeWidth={1.9}
                  />
                </span>
              </span>
            </div>
          </div>

          {/* TABLET & DESKTOP HORIZONTAL CAPTION BAR (>= 640px, Preserved Exactly) */}
          <div className="hidden min-w-0 text-start sm:block">
            <CubertoText
              as="h3"
              duration={1.45}
              staggerAmount={0.4}
              className="truncate font-display text-lg font-bold tracking-[-0.02em] text-[#000000] dark:text-[#FFFFFF] sm:text-xl lg:text-[22px] xl:text-[24px]"
            >
              <span>{project.name}</span>
              <span
                aria-hidden="true"
                className="mx-2.5 font-normal text-[#000000] dark:text-[#FFFFFF] lg:mx-3.5"
              >
                —
              </span>
              <span className="font-sans text-sm font-medium text-[#000000] dark:text-[#FFFFFF] sm:text-base lg:text-[16.5px]">
                {project.category}
              </span>
            </CubertoText>
          </div>

          {/* Right-Aligned Minimal Circular Arrow Button (Tablet & Desktop) */}
          <span
            aria-hidden="true"
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/25 bg-[#FFFFFF] text-[#000000] transition-all duration-300 group-hover:border-[#000000] group-hover:bg-[#000000] group-hover:text-[#FFFFFF] dark:border-white/25 dark:bg-[#000000] dark:text-[#FFFFFF] dark:group-hover:border-[#FFFFFF] dark:group-hover:bg-[#FFFFFF] dark:group-hover:text-[#000000] sm:inline-flex sm:h-11 sm:w-11 lg:h-12 lg:w-12 xl:h-13 xl:w-13"
          >
            <ArrowUpRight
              className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5 lg:h-5.5 lg:w-5.5"
              strokeWidth={1.85}
            />
          </span>
        </div>
      </a>
    </article>
  );
});







