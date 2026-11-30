'use client';
import { ReactLenis, useLenis } from 'lenis/react';
import React, { forwardRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { registerScroller } from '@/lib/scroller';
import { useSectionTheme } from '@/theme';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export interface SmoothScrollProps {
  heroSection?: React.ReactNode;
  expertSection?: React.ReactNode;
  metricsSection?: React.ReactNode;
  className?: string;
}

const LENIS_OPTIONS = {
  autoRaf: false,
  lerp: 0.105,
  smoothWheel: true,
  syncTouch: false,
  wheelMultiplier: 1,
} as const;

function LenisScrollerBridge() {
  const lenis = useLenis(() => {
    ScrollTrigger.update();
  });

  useEffect(() => {
    if (!lenis) return;
    registerScroller(lenis);
    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();
    return () => {
      gsap.ticker.remove(onTick);
      registerScroller(null);
    };
  }, [lenis]);

  return null;
}

const Component = forwardRef<HTMLElement, SmoothScrollProps>(
  ({ heroSection, expertSection, metricsSection, className = '' }, ref) => {
    const heroTheme = useSectionTheme('home');

    if (heroSection) {
      return (
        <ReactLenis root options={LENIS_OPTIONS}>
          <LenisScrollerBridge />
          <article ref={ref} className={`relative ${className}`.trim()}>
            <section
              id='home'
              data-section-theme={heroTheme}
              className={`${
                heroTheme === 'dark' ? 'dark' : ''
              } text-[#000000] dark:text-[#FFFFFF] h-[100svh] md:h-screen w-full bg-[#FFFFFF] dark:bg-[#000000] grid place-content-center sticky top-0 z-0 scroll-mt-20 overflow-hidden pt-16 md:scroll-mt-24 transition-colors duration-300`}
            >
              <div
                aria-hidden='true'
                className='pointer-events-none absolute bottom-0 left-0 right-0 top-0 z-0 bg-[linear-gradient(to_right,#00000014_1px,transparent_1px),linear-gradient(to_bottom,#00000014_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff14_1px,transparent_1px),linear-gradient(to_bottom,#ffffff14_1px,transparent_1px)] bg-[size:54px_54px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]'
              />
              {heroSection}
            </section>

            {expertSection}

            {metricsSection && (
              <section
                aria-label='Engineering Metrics'
                className='bg-[#FFFFFF] dark:bg-[#000000] text-[#000000] dark:text-[#FFFFFF] grid place-content-center min-h-[76vh] lg:min-h-[78vh] w-full sticky top-0 rounded-tr-2xl rounded-tl-2xl overflow-hidden relative z-10 border-b border-t border-[#000000] dark:border-[#FFFFFF] py-12 lg:py-14 shadow-[0_-24px_64px_rgba(0,0,0,0.07)] dark:shadow-[0_-24px_64px_rgba(0,0,0,0.95)] backdrop-blur-xl transition-colors duration-300'
              >
                <div className='pointer-events-none absolute bottom-0 left-0 right-0 top-0 bg-[linear-gradient(to_right,#0000000d_1px,transparent_1px),linear-gradient(to_bottom,#0000000d_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:54px_54px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]'></div>
                {metricsSection}
              </section>
            )}
          </article>
        </ReactLenis>
      );
    }

    return (
      <ReactLenis root options={LENIS_OPTIONS}>
        <LenisScrollerBridge />
        <main ref={ref}>
          <article>
            <section className='text-[#FFFFFF] h-screen w-full bg-[#000000] grid place-content-center sticky top-0'>
              <div className='absolute bottom-0 left-0 right-0 top-0 bg-[linear-gradient(to_right,#ffffff2e_1px,transparent_1px),linear-gradient(to_bottom,#ffffff2e_1px,transparent_1px)] bg-[size:54px_54px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]'></div>

              <h1 className='2xl:text-7xl text-6xl px-8 font-semibold text-center tracking-tight leading-[120%]'>
                I Know What Exactly you&apos;re <br /> Looking For! Scroll Please 👇
              </h1>
            </section>

            <section className='bg-[#FFFFFF] text-[#000000] grid place-content-center h-screen sticky top-0 rounded-tr-2xl rounded-tl-2xl overflow-hidden'>
              <div className='absolute bottom-0 left-0 right-0 top-0 bg-[linear-gradient(to_right,#0000002e_1px,transparent_1px),linear-gradient(to_bottom,#0000002e_1px,transparent_1px)] bg-[size:54px_54px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]'></div>
              <h1 className='2xl:text-7xl text-4xl px-8 font-semibold text-center tracking-tight leading-[120%]'>
                here is it<br /> enjoy it!
              </h1>
            </section>
            <section className='text-[#FFFFFF] h-screen w-full bg-[#000000] grid place-content-center sticky top-0'>
              <div className='absolute bottom-0 left-0 right-0 top-0 bg-[linear-gradient(to_right,#ffffff2e_1px,transparent_1px),linear-gradient(to_bottom,#ffffff2e_1px,transparent_1px)] bg-[size:54px_54px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]'></div>
              <h1 className='2xl:text-7xl text-5xl px-8 font-semibold text-center tracking-tight leading-[120%]'>
                Thanks To Scroll.
                <br /> Now Scroll Up Again☝️🏿
              </h1>
            </section>
          </article>
        </main>
      </ReactLenis>
    );
  }
);

Component.displayName = 'Component';

export function ComponentDemo() {
  return <Component />;
}

export { ComponentDemo as DemoOne };
export default Component;

