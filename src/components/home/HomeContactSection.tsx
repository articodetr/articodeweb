import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CubertoText, Reveal } from '@/components/motion';
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button';
import { ParticlesWaves } from '@/components/ui/threejs-particles-waves';
import { useLang } from '@/i18n';

gsap.registerPlugin(ScrollTrigger);

export function HomeContactSection({
  onOpenContactPage,
}: {
  onOpenContactPage: () => void;
}) {
  const { lang } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const topHorizonRef = useRef<HTMLDivElement>(null);

  const eyebrowLabel =
    lang === 'ar'
      ? 'لنَبنِ معاً شيئاً استثنائياً'
      : "LET'S BUILD SOMETHING GREAT";

  const headingLine1 =
    lang === 'ar' ? 'هل لديك منتج رقمي' : 'Have a product to';
  const headingLine2 =
    lang === 'ar' ? 'ترغب في بنائه أو تطويره؟' : 'build or rethink?';

  const descriptionText =
    lang === 'ar'
      ? 'أخبرنا أين يقف منتجك اليوم، وما الذي تطمح إلى تحقيقه، وما التحديات التي تقف في الطريق.'
      : "Tell us where your product stands today, what you want to achieve, and what's getting in the way.";

  const buttonLabel = lang === 'ar' ? 'تواصل معنا' : 'Get in touch';

  const handleGetInTouchClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onOpenContactPage();
  };

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const stageEl = stageRef.current;
    if (!sectionEl || !stageEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      gsap.set([stageEl, topHorizonRef.current], { clearProps: 'all' });
      return;
    }

    const isMobile = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      gsap.set(stageEl, { clearProps: 'transform,opacity,scale' });

      if (topHorizonRef.current) {
        gsap.fromTo(
          topHorizonRef.current,
          {
            scaleX: 0.25,
            opacity: 0,
            force3D: true,
          },
          {
            scaleX: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionEl,
              start: 'top 92%',
              end: 'top 35%',
              scrub: isMobile ? 0.35 : 0.5,
              invalidateOnRefresh: true,
            },
          },
        );
      }
    }, sectionEl);

    return () => {
      ctx.revert();
    };
  }, [lang]);

  return (
    <section
      ref={sectionRef}
      id="contact"
      data-section-theme="dark"
      className="relative z-30 flex min-h-[100svh] flex-col justify-center overflow-hidden border-t border-b border-white/[0.08] bg-[#000000] py-28 text-[#FFFFFF] shadow-[0_-18px_48px_rgba(0,0,0,0.25),0_14px_36px_rgba(0,0,0,0.6)] transition-colors duration-300 sm:py-36 md:min-h-[100dvh] md:shadow-[0_-28px_72px_rgba(0,0,0,0.38),0_24px_64px_rgba(0,0,0,0.9)] lg:py-44 motion-reduce:min-h-[78vh] motion-reduce:shadow-none motion-reduce:lg:min-h-[86vh]"
    >
      {/* Subtle Top Horizon Seam & Aperture connecting from ConversationBridge */}
      <div
        ref={topHorizonRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center will-change-transform"
      >
        <div className="h-px w-full max-w-[960px] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        <div className="h-24 w-full max-w-[760px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.07)_0%,transparent_72%)]" />
      </div>

      {/* Particles Waves Canvas Background (Subtle Monochrome Calibration on #000000) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <ParticlesWaves
          density={50}
          speed={1.35}
          amplitude={46}
          separation={100}
          particleColor="rgba(255, 255, 255, 0.15)"
          bgColor="#000000"
        />
      </div>

      {/* Centered Editorial Contact Composition & Primary CTA */}
      <div
        ref={stageRef}
        className="container-x relative z-20 md:will-change-transform"
      >
        <div className="mx-auto flex max-w-[820px] flex-col items-center justify-center text-center">
          {/* Small Introductory Label */}
          <Reveal y={14}>
            <span className="inline-block font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] rtl:font-sans rtl:text-xs rtl:font-semibold rtl:tracking-normal sm:text-xs sm:rtl:text-[13px]">
              {eyebrowLabel}
            </span>
          </Reveal>

          {/* Visual Centerpiece Heading */}
          <CubertoText
            as="h2"
            duration={1.55}
            staggerAmount={0.5}
            dataCursorInvert
            className="heading-section mt-5 font-display text-[2.35rem] font-extrabold leading-[1.05] tracking-[-0.04em] text-[#FFFFFF] rtl:leading-[1.18] rtl:tracking-normal sm:mt-6 sm:text-[3.5rem] md:text-[4.25rem] lg:text-[4.85rem]"
          >
            <span className="block">{headingLine1}</span>
            <span className="block">{headingLine2}</span>
          </CubertoText>

          {/* Narrow Supporting Description */}
          <Reveal y={16} delay={0.08}>
            <p className="mt-6 max-w-[540px] font-sans text-[15.5px] font-normal leading-[1.66] tracking-[-0.011em] text-[#FFFFFF] rtl:leading-[1.8] rtl:tracking-normal sm:mt-7 sm:text-[17.5px]">
              {descriptionText}
            </p>
          </Reveal>

          {/* Primary CTA Pill Button -> Navigates to /contact */}
          <Reveal y={18} delay={0.14}>
            <div className="mt-9 sm:mt-11">
              <a
                href="/contact"
                onClick={handleGetInTouchClick}
                className="inline-block rounded-full focus-visible:outline-none"
              >
                <InteractiveHoverButton
                  text={buttonLabel}
                  className="border-white/30 bg-[#000000] px-7 py-3.5 text-[15px] font-semibold text-[#FFFFFF] shadow-[0_8px_28px_-6px_rgba(255,255,255,0.08)] hover:border-white"
                />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

