import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Footer } from '@/components/Footer';
import type { Route } from '@/hooks/useRouter';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-driven Curtain Reveal container for the Home page Footer.
 *
 * Positions the Footer stationary behind the Contact section (`z-[5]` under
 * `#contact`'s `z-20`) as soon as the Contact section fills the viewport,
 * keeping it fixed in place while `#contact` moves upward with scroll until
 * completely clear of the viewport. On short mobile viewports where the Footer
 * exceeds `100dvh`, natural upward scroll resumes cleanly once the curtain has
 * finished opening so the entire Footer remains reachable.
 */
export function CurtainFooter({
  navigate,
  onOpenContactPage,
}: {
  navigate: (r: Route) => void;
  onOpenContactPage?: () => void;
}) {
  const slotRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slotEl = slotRef.current;
    const layerEl = layerRef.current;
    if (!slotEl || !layerEl) return;

    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );

    let lastMode = '';
    let lastOffset = Number.NaN;
    let lastSlotHeight = -1;
    let lastWidth = window.innerWidth;
    let stableMobileVh = window.innerHeight || 0;
    let cachedSlotDocTop = 0;
    let cachedVh = window.innerHeight || 1;

    const computeDocTop = (el: HTMLElement): number => {
      let top = 0;
      let curr: HTMLElement | null = el;
      while (curr) {
        top += curr.offsetTop || 0;
        curr = curr.offsetParent as HTMLElement | null;
      }
      return top;
    };

    const getStableViewportHeight = () => {
      const vw = window.innerWidth;
      if (vw < 768) {
        if (stableMobileVh <= 0 || Math.abs(vw - lastWidth) >= 2) {
          stableMobileVh = window.innerHeight || 0;
        }
        return stableMobileVh;
      }
      return window.innerHeight || 0;
    };

    const syncSlotHeight = () => {
      cachedVh = window.innerHeight || 1;
      cachedSlotDocTop = computeDocTop(slotEl);

      if (reducedMotionQuery.matches) {
        if (lastSlotHeight !== 0) {
          lastSlotHeight = 0;
          slotEl.style.height = 'auto';
        }
        return;
      }

      const vh = getStableViewportHeight();
      const footerH = layerEl.offsetHeight;
      const targetHeight = Math.max(vh, footerH);
      if (targetHeight > 0 && targetHeight !== lastSlotHeight) {
        lastSlotHeight = targetHeight;
        slotEl.style.height = `${targetHeight}px`;
      }
      cachedSlotDocTop = computeDocTop(slotEl);
    };

    const syncCurtain = (self?: ScrollTrigger) => {
      if (reducedMotionQuery.matches) {
        if (lastMode !== 'reduced') {
          lastMode = 'reduced';
          lastOffset = 0;
          layerEl.style.position = 'relative';
          layerEl.style.left = '';
          layerEl.style.right = '';
          layerEl.style.top = '';
          layerEl.style.zIndex = '';
          layerEl.style.transform = '';
          layerEl.style.willChange = '';
        }
        return;
      }

      const vh = cachedVh;
      const scrollY = self ? self.scroll() : window.scrollY || 0;
      const top = cachedSlotDocTop - scrollY;

      // Before the Contact curtain begins lifting, keep the Footer resting at
      // the bottom of the document so it never activates or intercepts early.
      if (top >= vh) {
        if (lastMode !== 'resting') {
          lastMode = 'resting';
          lastOffset = 0;
          layerEl.style.position = 'relative';
          layerEl.style.left = '';
          layerEl.style.right = '';
          layerEl.style.top = '';
          layerEl.style.zIndex = '';
          layerEl.style.transform = 'translate3d(0, 0px, 0)';
          layerEl.style.willChange = 'transform';
        }
        return;
      }

      // Curtain actively opening (`0 <= top < vh`) or mobile overflow (`top < 0`).
      const offsetY = top < 0 ? Math.round(top * 100) / 100 : 0;
      if (lastMode !== 'pinned') {
        lastMode = 'pinned';
        layerEl.style.position = 'fixed';
        layerEl.style.left = '0';
        layerEl.style.right = '0';
        layerEl.style.top = '0';
        layerEl.style.zIndex = '5';
        layerEl.style.willChange = 'transform';
      }

      if (offsetY !== lastOffset) {
        lastOffset = offsetY;
        layerEl.style.transform = `translate3d(0, ${offsetY}px, 0)`;
      }
    };

    syncSlotHeight();
    syncCurtain();

    const trigger = ScrollTrigger.create({
      trigger: slotEl,
      start: 'top bottom',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: syncCurtain,
      onEnter: syncCurtain,
      onLeave: syncCurtain,
      onEnterBack: syncCurtain,
      onLeaveBack: syncCurtain,
      onRefresh: (self) => {
        syncSlotHeight();
        syncCurtain(self);
      },
    });

    let lastLayerHeight = layerEl.offsetHeight;
    const resizeObserver = new ResizeObserver(() => {
      const nextLayerHeight = layerEl.offsetHeight;
      if (Math.abs(nextLayerHeight - lastLayerHeight) < 2) return;
      lastLayerHeight = nextLayerHeight;
      syncSlotHeight();
      syncCurtain();
      ScrollTrigger.refresh();
    });
    resizeObserver.observe(layerEl);

    const onResize = () => {
      const nextWidth = window.innerWidth;
      if (nextWidth < 768 && Math.abs(nextWidth - lastWidth) < 2) return;
      stableMobileVh = window.innerHeight || 0;
      lastWidth = nextWidth;
      syncSlotHeight();
      syncCurtain();
    };
    const onMotionChange = () => {
      lastMode = '';
      lastSlotHeight = -1;
      syncSlotHeight();
      syncCurtain();
      ScrollTrigger.refresh();
    };

    window.addEventListener('resize', onResize, { passive: true });
    reducedMotionQuery.addEventListener('change', onMotionChange);

    return () => {
      trigger.kill();
      resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      reducedMotionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <div ref={slotRef} className="relative z-[5] w-full">
      <div ref={layerRef} className="relative w-full">
        <Footer
          navigate={navigate}
          onOpenContactPage={onOpenContactPage}
          className="min-h-[100svh] flex flex-col justify-end md:min-h-[100dvh] motion-reduce:min-h-0"
        />
      </div>
    </div>
  );
}
