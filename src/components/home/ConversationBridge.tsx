import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '@/i18n';

gsap.registerPlugin(ScrollTrigger);

export function ConversationBridge() {
  const { lang } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const bottomLeadRef = useRef<HTMLDivElement>(null);

  const fullStatement =
    lang === 'ar'
      ? 'الأشياء العظيمة تبدأ بحوار.'
      : 'GREAT THINGS START WITH A CONVERSATION.';

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    if (reducedMotion) {
      gsap.set([bgLayerRef.current, bottomLeadRef.current], {
        clearProps: 'all',
      });
      return;
    }

    const ctx = gsap.context(() => {
      if (bottomLeadRef.current) {
        gsap.set(bottomLeadRef.current, {
          scaleY: 0,
          opacity: 0,
          transformOrigin: '50% 0%',
          force3D: true,
        });
      }

      if (bgLayerRef.current) {
        gsap.set(bgLayerRef.current, {
          opacity: 0,
        });
      }

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: sectionEl,
          start: isMobile ? 'top 88%' : 'top 84%',
          end: isMobile ? 'bottom 22%' : 'bottom 18%',
          scrub: isMobile ? 0.35 : 0.55,
          invalidateOnRefresh: true,
        },
      });

      if (bgLayerRef.current) {
        tl.to(
          bgLayerRef.current,
          {
            opacity: 1,
            duration: 0.65,
            ease: 'power1.inOut',
          },
          0,
        );
      }

      if (bottomLeadRef.current) {
        tl.to(
          bottomLeadRef.current,
          {
            scaleY: 1,
            opacity: 1,
            duration: 0.28,
            ease: 'power2.out',
          },
          0.48,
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
      aria-label={fullStatement}
      data-section-theme="dark"
      className="relative z-20 -mt-3 flex min-h-[74svh] w-full flex-col justify-center overflow-clip bg-[#000000] py-20 text-[#FFFFFF] md:min-h-[84vh] md:py-28 motion-reduce:min-h-[56vh]"
    >
      {/* Pure black background layer */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[#000000]"
      />

      {/* Subtle atmospheric monochrome vignette & central horizon luminance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_75%_50%_at_50%_52%,rgba(255,255,255,0.045)_0%,rgba(255,255,255,0.012)_48%,transparent_80%)]"
      />

      {/* Subtle vertical axis filament at the bottom edge leading directly into #contact */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center"
      >
        <div
          ref={bottomLeadRef}
          className="h-12 w-px bg-gradient-to-b from-white/50 to-white/10 sm:h-16 will-change-transform"
        />
      </div>
    </section>
  );
}
