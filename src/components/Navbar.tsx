import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ArrowUpRight } from 'lucide-react';
import type { Route } from '@/hooks/useRouter';
import { useLang } from '@/i18n';
import { useTheme } from '@/theme';
import { LOGO_ASSETS } from '@/lib/imagePreload';
import { subscribeScrollProbe } from '@/lib/scrollProbe';
import {
  LiquidNavbar,
  NimbusIcons,
  type LiquidNavItem,
} from '@/components/ui/liquid-glass-navbar';
import { ShinyButton } from '@/components/ui/shiny-button';
import { GlassButton } from '@/components/ui/glass-button';
import {
  CONTACT_EMAIL,
  CONTACT_EMAIL_HREF,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
} from '@/data/contact';

export function Navbar({ route, navigate }: { route: Route; navigate: (r: Route) => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { lang, toggleLang, t } = useLang();
  const { theme, getSectionTheme } = useTheme();
  const [navTheme, setNavTheme] = useState<'light' | 'dark'>(() => getSectionTheme('home'));

  const links: { id: Route; code: string; label: string; item: LiquidNavItem }[] = useMemo(
    () => [
      {
        id: 'home',
        code: '01',
        label: t.nav.home,
        item: {
          label: t.nav.home,
          href: '#home',
          icon: NimbusIcons.home,
          fx: 'glow',
        },
      },
      {
        id: 'expertise',
        code: '02',
        label: t.nav.expertise,
        item: {
          label: t.nav.expertise,
          href: '#expertise',
          icon: NimbusIcons.expertise,
          fx: 'spin',
        },
      },
      {
        id: 'projects',
        code: '03',
        label: t.nav.projects,
        item: {
          label: t.nav.projects,
          href: '#projects',
          icon: NimbusIcons.projects,
          fx: 'pop',
        },
      },
      {
        id: 'about',
        code: '04',
        label: t.nav.about,
        item: {
          label: t.nav.about,
          href: '#about',
          icon: NimbusIcons.about,
          fx: 'wave',
        },
      },
      {
        id: 'contact',
        code: '05',
        label: t.nav.contact,
        item: {
          label: t.nav.contact,
          href: '#contact',
          icon: NimbusIcons.contact,
          fx: 'drop',
        },
      },
    ],
    [t.nav.home, t.nav.expertise, t.nav.projects, t.nav.about, t.nav.contact]
  );

  const liquidItems = useMemo(() => links.map((l) => l.item), [links]);
  const activeIndex = useMemo(() => {
    const idx = links.findIndex((l) => l.id === route);
    return idx >= 0 ? idx : 0;
  }, [links, route]);

  useEffect(() => {
    return subscribeScrollProbe((snapshot) => {
      setScrolled((prev) => (prev === snapshot.scrolled ? prev : snapshot.scrolled));
      const nextTheme = snapshot.navTheme ?? getSectionTheme(route);
      setNavTheme((prev) => (prev === nextTheme ? prev : nextTheme));
    });
  }, [getSectionTheme, route, theme]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setOpen(false);
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const go = (r: Route) => {
    setOpen(false);
    navigate(r);
  };

  return (
    <>
      <header
        data-section-theme={navTheme}
        className={`${navTheme === 'dark' ? 'dark' : ''} fixed inset-x-0 top-0 z-50 isolate [transform:translateZ(0)] [backface-visibility:hidden]`}
      >
        {/* Header Frosted Surface Layer */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-0 transition-[background-color,border-color,box-shadow] duration-200 ${
            scrolled || open
              ? 'border-b border-black/15 bg-[#FFFFFF]/90 backdrop-blur-md shadow-[0_8px_24px_-14px_rgba(0,0,0,0.08)] dark:border-white/15 dark:bg-[#000000]/90 dark:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.8)]'
              : 'border-b border-black/10 bg-[#FFFFFF]/60 backdrop-blur-[8px] dark:border-white/10 dark:bg-[#000000]/60'
          }`}
        />

        {/* Accessibility Skip Link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-[#000000] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[#FFFFFF] focus:shadow-lg focus:outline-none dark:focus:bg-[#FFFFFF] dark:focus:text-[#000000]"
        >
          {t.a11y.skipToContent}
        </a>

        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
          className="relative z-10 mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-5 sm:px-8 lg:grid lg:h-[76px] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:gap-6 lg:px-10 xl:gap-8 xl:px-14"
        >
          {/* Left Zone: Brand Identity */}
          <div className="flex items-center justify-start lg:justify-self-start shrink-0">
            <a
              href="#home"
              onClick={(event) => {
                event.preventDefault();
                go('home');
              }}
              className="group flex items-center gap-3 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF] dark:focus-visible:ring-[#FFFFFF] dark:focus-visible:ring-offset-[#000000] rounded-md"
              aria-label="ArtiCode home"
            >
              <span className="relative flex h-9 w-[40px] shrink-0 items-center justify-center sm:h-10 sm:w-[44px]">
                <picture className="pointer-events-none contents">
                  <source type="image/webp" srcSet={LOGO_ASSETS.black.webp} />
                  <img
                    src={LOGO_ASSETS.black.png}
                    alt="ArtiCode"
                    width={42}
                    height={38}
                    loading="eager"
                    decoding="async"
                    className="absolute inset-0 m-auto h-full w-auto object-contain opacity-100 transition-[opacity,transform] duration-200 group-hover:scale-[1.03] dark:opacity-0"
                  />
                </picture>
                <picture className="pointer-events-none contents">
                  <source type="image/webp" srcSet={LOGO_ASSETS.white.webp} />
                  <img
                    src={LOGO_ASSETS.white.png}
                    alt=""
                    aria-hidden="true"
                    width={42}
                    height={38}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="absolute inset-0 m-auto h-full w-auto object-contain opacity-0 transition-[opacity,transform] duration-200 group-hover:scale-[1.03] dark:opacity-100"
                  />
                </picture>
              </span>
              <div className="flex flex-col text-start" dir="ltr">
                <span className="font-display text-[18px] font-extrabold leading-none tracking-[-0.035em] text-[#000000] transition-colors duration-200 dark:text-[#FFFFFF]">
                  Arti<span className="text-brand-gradient">Code</span>
                </span>
                <span className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#000000] transition-colors duration-200 dark:text-[#FFFFFF]">
                  Systems &amp; AI
                </span>
              </div>
            </a>
          </div>

          {/* Center Zone: Desktop Liquid Glass Navigation */}
          <div className="hidden lg:flex lg:items-center lg:justify-center lg:justify-self-center min-w-0">
            <LiquidNavbar
              items={liquidItems}
              active={activeIndex}
              tone={navTheme}
              sound={false}
              ariaLabel={lang === 'ar' ? 'روابط الأقسام' : 'Section links'}
              onChange={(index) => {
                const target = links[index];
                if (target) {
                  go(target.id);
                }
              }}
            />
          </div>

          {/* Right Zone: Desktop Utility Controls & Primary CTA */}
          <div className="hidden lg:flex lg:items-center lg:justify-end lg:justify-self-end lg:gap-3.5 xl:gap-4 shrink-0">
            <GlassButton
              type="button"
              size="icon"
              onClick={toggleLang}
              aria-label={t.nav.switchLang}
              title={t.nav.switchLang}
              className="shrink-0"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {lang === 'ar' ? (
                  <motion.span
                    key="lang-en"
                    dir="ltr"
                    initial={{ opacity: 0, scale: 0.65, rotate: -20 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.65, rotate: 20 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="pointer-events-none inline-flex h-5 w-5 items-center justify-center font-display text-[14px] font-bold leading-none tracking-normal text-current"
                  >
                    E
                  </motion.span>
                ) : (
                  <motion.span
                    key="lang-ar"
                    dir="rtl"
                    initial={{ opacity: 0, scale: 0.65, rotate: 20 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.65, rotate: -20 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="pointer-events-none inline-flex h-5 w-5 items-center justify-center -translate-y-[1px] font-sans text-[15.5px] font-bold leading-none tracking-normal text-current"
                  >
                    ع
                  </motion.span>
                )}
              </AnimatePresence>
            </GlassButton>

            <span className="h-5 w-px shrink-0 bg-black/20 dark:bg-white/20" aria-hidden="true" />

            <ShinyButton
              href="#contact"
              size="sm"
              onClick={(event) => {
                event.preventDefault();
                go('contact');
              }}
              className="group shrink-0"
            >
              <span>{t.nav.startProject}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#FFFFFF] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
            </ShinyButton>
          </div>

          {/* Mobile Controls Bar */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <GlassButton
              type="button"
              size="icon"
              onClick={toggleLang}
              aria-label={t.nav.switchLang}
              title={t.nav.switchLang}
              className="shrink-0"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {lang === 'ar' ? (
                  <motion.span
                    key="mobile-lang-en"
                    dir="ltr"
                    initial={{ opacity: 0, scale: 0.65, rotate: -20 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.65, rotate: 20 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="pointer-events-none inline-flex h-5 w-5 items-center justify-center font-display text-[14px] font-bold leading-none tracking-normal text-current"
                  >
                    E
                  </motion.span>
                ) : (
                  <motion.span
                    key="mobile-lang-ar"
                    dir="rtl"
                    initial={{ opacity: 0, scale: 0.65, rotate: 20 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.65, rotate: -20 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="pointer-events-none inline-flex h-5 w-5 items-center justify-center -translate-y-[1px] font-sans text-[15.5px] font-bold leading-none tracking-normal text-current"
                  >
                    ع
                  </motion.span>
                )}
              </AnimatePresence>
            </GlassButton>

            {/* Bespoke Architectural Menu Trigger */}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? t.a11y.closeMenu : t.nav.toggleMenu}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              className={`group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000] dark:focus-visible:ring-[#FFFFFF] ${
                open
                  ? 'border-white/25 bg-[#000000] text-[#FFFFFF] shadow-[0_8px_24px_-6px_rgba(0,0,0,0.65)] dark:border-white/25 dark:bg-[#FFFFFF] dark:text-[#000000]'
                  : 'border-black/20 bg-[#FFFFFF] text-[#000000] shadow-[0_2px_10px_-3px_rgba(0,0,0,0.08)] hover:border-[#000000] hover:bg-[#FFFFFF] dark:border-white/20 dark:bg-[#000000] dark:text-[#FFFFFF] dark:shadow-[0_4px_14px_-4px_rgba(0,0,0,0.5)] dark:hover:border-[#FFFFFF] dark:hover:bg-[#000000]'
              }`}
            >
              <span className="sr-only">{open ? t.a11y.closeMenu : t.nav.toggleMenu}</span>
              <span
                aria-hidden="true"
                dir="ltr"
                className="relative flex h-4 w-[18px] flex-col items-end justify-center"
              >
                {/* Top precision line */}
                <span
                  className={`block h-[1.5px] rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    open
                      ? 'w-[16px] translate-y-[0px] rotate-45'
                      : 'w-[17px] -translate-y-[4.5px] group-hover:w-[18px]'
                  }`}
                />
                {/* Middle precision line */}
                <span
                  className={`block h-[1.5px] rounded-full bg-current transition-all duration-200 ease-out ${
                    open
                      ? 'w-0 opacity-0 scale-x-50'
                      : 'w-[11.5px] opacity-100 scale-x-100 group-hover:w-[15px]'
                  }`}
                />
                {/* Bottom precision line */}
                <span
                  className={`block h-[1.5px] rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    open
                      ? 'w-[16px] translate-y-[0px] -rotate-45'
                      : 'w-[14.5px] translate-y-[4.5px] group-hover:w-[18px]'
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-[54] bg-black/72 backdrop-blur-[4px] transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? 'visible opacity-100 pointer-events-auto' : 'invisible opacity-0 pointer-events-none'
        }`}
      />

      {/* Mobile Side Navigation Panel */}
      <div
        id="mobile-navigation"
        role="dialog"
        aria-modal={open ? 'true' : undefined}
        aria-hidden={!open}
        aria-label={lang === 'ar' ? 'قائمة الجوال' : 'Mobile navigation'}
        className={`dark fixed top-0 end-0 z-[55] h-[100dvh] w-[min(86vw,356px)] sm:w-[376px] font-sans transition-[transform,opacity,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          open
            ? 'visible translate-x-0 opacity-100 pointer-events-auto'
            : 'invisible ltr:translate-x-full rtl:-translate-x-full opacity-0 pointer-events-none'
        }`}
      >
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-y-auto border-s border-white/15 bg-[#000000] text-[#FFFFFF] transition-[box-shadow] duration-300 ${
            open
              ? 'shadow-[-24px_0_64px_rgba(0,0,0,0.85)] rtl:shadow-[24px_0_64px_rgba(0,0,0,0.85)]'
              : 'shadow-none'
          }`}
        >
          {/* Subtle Monochrome Top Ambient Light & Fine Edge Hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,rgba(255,255,255,0.045),transparent_50%)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-0 w-px bg-gradient-to-b from-white/25 via-white/10 to-transparent"
          />

          {/* Top Section: Brand Header + Editorial Navigation List */}
          <div className="relative z-10 flex flex-col">
            {/* Panel Header */}
            <div className="flex h-16 items-center justify-between border-b border-white/15 px-6">
              <a
                href="#home"
                onClick={(event) => {
                  event.preventDefault();
                  go('home');
                }}
                className="group flex items-center gap-2.5 focus-visible:outline-none"
                aria-label="ArtiCode home"
              >
                <picture className="contents">
                  <source type="image/webp" srcSet={LOGO_ASSETS.white.webp} />
                  <img
                    src={LOGO_ASSETS.white.png}
                    alt="ArtiCode"
                    width={30}
                    height={27}
                    loading="lazy"
                    decoding="async"
                    className="h-6 w-auto object-contain"
                  />
                </picture>
                <div className="flex flex-col text-start" dir="ltr">
                  <span className="font-display text-[15.5px] font-extrabold leading-none tracking-[-0.03em] text-[#FFFFFF]">
                    Arti<span className="text-brand-gradient">Code</span>
                  </span>
                  <span className="mt-0.5 font-sans text-[8.5px] font-semibold uppercase tracking-[0.22em] text-[#FFFFFF]">
                    Systems &amp; AI
                  </span>
                </div>
              </a>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.a11y.closeMenu}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#FFFFFF] transition-colors hover:text-[#FFFFFF]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Navigation Links — Pure Editorial Typography & Sculptural Numerals */}
            <ul className="mt-4 divide-y divide-white/15 border-y border-white/15 px-6">
              {links.map((l) => {
                const isActive = route === l.id;
                return (
                  <li key={l.id}>
                    <a
                      href={`#${l.id}`}
                      onClick={(event) => {
                        event.preventDefault();
                        go(l.id);
                      }}
                      aria-current={isActive ? 'location' : undefined}
                      className="group relative flex w-full items-baseline justify-between py-4.5 text-[#FFFFFF] transition-colors duration-200"
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span
                          dir="ltr"
                          className="font-display text-[18px] font-semibold leading-none tracking-[0.03em] tabular-nums text-[#FFFFFF] transition-colors duration-200"
                        >
                          {l.code}
                        </span>

                        <span
                          className={`truncate text-[18px] leading-snug tracking-[-0.015em] text-[#FFFFFF] transition-all duration-200 ${
                            isActive ? 'font-bold' : 'font-semibold'
                          }`}
                        >
                          {l.label}
                        </span>
                      </div>

                      <ArrowUpRight
                        strokeWidth={1.35}
                        className="h-4 w-4 shrink-0 self-center text-[#FFFFFF] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Bottom Section: Minimal CTA & Pure Editorial Contact Signature */}
          <div className="relative z-10 px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            {/* Primary Start a Project CTA */}
            <a
              href="#contact"
              onClick={(event) => {
                event.preventDefault();
                go('contact');
              }}
              className="group flex h-11 w-full items-center justify-between rounded-full border border-[#FFFFFF] bg-[#FFFFFF] px-5 text-[13.5px] font-semibold tracking-[-0.01em] text-[#000000] transition-all duration-200 hover:bg-[#000000] hover:text-[#FFFFFF] active:scale-[0.99]"
            >
              <span>{t.nav.startProject}</span>
              <ArrowUpRight
                strokeWidth={1.6}
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
              />
            </a>

            {/* Pure Typographic Email & Phone (No Boxes, No Icons) */}
            <div className="mt-5 border-t border-white/15 pt-4 text-start">
              <p className="text-[10.5px] font-medium tracking-normal text-[#FFFFFF] ltr:uppercase ltr:tracking-[0.18em]">
                {lang === 'ar' ? 'تواصل مباشر' : 'Direct Inquiries'}
              </p>

              <div className="mt-2 flex flex-col items-start gap-1">
                <a
                  href={CONTACT_EMAIL_HREF}
                  dir="ltr"
                  className="font-sans text-[15px] font-normal tracking-[-0.01em] text-[#FFFFFF] underline-offset-4 transition-colors hover:underline"
                >
                  {CONTACT_EMAIL}
                </a>
                <a
                  href={CONTACT_PHONE_HREF}
                  dir="ltr"
                  className="font-sans text-[13px] font-normal tracking-[0.03em] tabular-nums text-[#FFFFFF] transition-colors hover:underline"
                >
                  {CONTACT_PHONE_DISPLAY}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
