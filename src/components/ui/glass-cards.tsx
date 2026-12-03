import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cardData } from '../../lib/utils';

gsap.registerPlugin(ScrollTrigger);

export interface CardProps {
  id: number;
  title: string;
  description: string;
  index: number;
  totalCards: number;
  color: string;
}

export interface StackedCardScrollWrapperProps {
  index: number;
  totalCards: number;
  children: React.ReactNode;
}

/**
 * GSAP ScrollTrigger sticky stacking wrapper extracted directly from glass-cards.tsx.
 * Separates the scroll-driven sticky container (`containerRef`) and scrubbed scale
 * wrapper (`cardRef`) from the inner 3D card element (`children`) so GSAP scale
 * transforms never overwrite or interfere with the inner card's 3D perspective tilt.
 */
export const StackedCardScrollWrapper: React.FC<StackedCardScrollWrapperProps> = ({
  index,
  totalCards,
  children,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    const container = containerRef.current;
    if (!card || !container) return;

    let lastScale = -1;
    let lastTop = '';
    let cachedScrollSpan = Math.max(
      1,
      container.offsetHeight || window.innerHeight || 1,
    );
    let cachedParentDocTop = 0;
    let cachedTrackDocTop = 0;
    let cachedTrackHeight = 0;
    let cachedSectionHeight = 0;
    let cachedParentOffsetInSection = 0;
    let cachedIsDesktop = window.innerWidth >= 768;

    const computeDocTop = (el: HTMLElement | null): number => {
      let top = 0;
      let curr = el;
      while (curr) {
        top += curr.offsetTop || 0;
        curr = curr.offsetParent as HTMLElement | null;
      }
      return top;
    };

    const syncMetrics = () => {
      const vw = window.innerWidth;
      const isMobile = vw < 640;
      cachedIsDesktop = vw >= 768;
      const nextTop = isMobile
        ? `${index * 10}px`
        : `calc(-1.5vh + ${index * 16}px)`;
      if (nextTop !== lastTop) {
        lastTop = nextTop;
        card.style.top = nextTop;
      }
      cachedScrollSpan = Math.max(
        1,
        container.offsetHeight || window.innerHeight || 1,
      );

      const parent = container.parentElement;
      const section = container.closest<HTMLElement>('section');
      const track = section?.parentElement ?? null;

      if (parent && section && track) {
        cachedTrackDocTop = computeDocTop(track);
        cachedTrackHeight = track.offsetHeight || 1;
        cachedSectionHeight = section.offsetHeight || 1;

        let offsetInSec = 0;
        let curr: HTMLElement | null = parent;
        while (curr && curr !== section) {
          offsetInSec += curr.offsetTop || 0;
          curr = curr.offsetParent as HTMLElement | null;
        }
        cachedParentOffsetInSection = offsetInSec;
        cachedParentDocTop = cachedTrackDocTop + offsetInSec;
      } else if (parent) {
        cachedParentDocTop = computeDocTop(parent);
      }
    };

    const applyResponsiveOffsetAndScale = (self?: ScrollTrigger) => {
      const isMobile = !cachedIsDesktop && window.innerWidth < 640;
      const scaleStep = isMobile ? 0.025 : 0.035;
      const targetScale = 1 - (totalCards - 1 - index) * scaleStep;

      const scrollY = self ? self.scroll() : window.scrollY || 0;
      let parentTop: number;
      if (cachedIsDesktop && cachedSectionHeight > 0) {
        const naturalSectionTop = cachedTrackDocTop - scrollY;
        const maxStuckSectionTop =
          cachedTrackDocTop + cachedTrackHeight - scrollY - cachedSectionHeight;
        const sectionTop =
          naturalSectionTop > 0
            ? naturalSectionTop
            : Math.min(0, maxStuckSectionTop);
        parentTop = sectionTop + cachedParentOffsetInSection;
      } else {
        parentTop = cachedParentDocTop - scrollY;
      }

      const scrollSpan = cachedScrollSpan;
      const unpinnedTop = parentTop + index * scrollSpan;
      const remainingSpan = Math.max(1, (totalCards - 1 - index) * scrollSpan);
      const progress =
        index === totalCards - 1
          ? 0
          : Math.min(1, Math.max(0, -unpinnedTop / remainingSpan));

      const scale = Math.max(targetScale, 1 + (targetScale - 1) * progress);
      if (Math.abs(scale - lastScale) < 0.0005) return;
      lastScale = scale;
      const s = scale.toFixed(4);
      card.style.transform = `scale3d(${s}, ${s}, 1)`;
    };

    card.style.transformOrigin = 'center top';
    card.style.transform = 'scale3d(1, 1, 1)';
    card.style.willChange = 'transform';
    syncMetrics();
    applyResponsiveOffsetAndScale();

    const trigger = ScrollTrigger.create({
      trigger: container.parentElement || container,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      onUpdate: applyResponsiveOffsetAndScale,
      onRefresh: (self) => {
        lastScale = -1;
        syncMetrics();
        applyResponsiveOffsetAndScale(self);
      },
    });

    let lastWidth = window.innerWidth;
    const onResize = () => {
      const nextWidth = window.innerWidth;
      if (Math.abs(nextWidth - lastWidth) < 2) return;
      lastWidth = nextWidth;
      lastScale = -1;
      syncMetrics();
      applyResponsiveOffsetAndScale();
    };

    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      trigger.kill();
      window.removeEventListener('resize', onResize);
    };
  }, [index, totalCards]);

  const initialTop =
    typeof window !== 'undefined' && window.innerWidth < 640
      ? `${index * 10}px`
      : `calc(-1.5vh + ${index * 16}px)`;

  return (
    <div
      ref={containerRef}
      style={{
        position: 'sticky',
        top: 0,
      }}
      className="card-container flex items-start justify-center min-h-[82svh] pt-[74px] sm:items-center sm:pt-0 sm:min-h-screen w-full py-2 sm:py-6 lg:py-4"
    >
      <div
        ref={cardRef}
        style={{
          position: 'relative',
          width: '100%',
          borderRadius: '24px',
          isolation: 'isolate',
          top: initialTop,
          transformOrigin: 'center top',
        }}
        className="card-content"
      >
        {children}
      </div>
    </div>
  );
};

export const Card: React.FC<CardProps> = ({
  title,
  description,
  index,
  totalCards,
  color,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    const container = containerRef.current;
    if (!card || !container) return;

    const targetScale = 1 - (totalCards - index) * 0.05;

    // Set initial state
    gsap.set(card, {
      scale: 1,
      transformOrigin: 'center top',
    });

    // Create scroll trigger for stacking effect (similar to the reference component)
    const trigger = ScrollTrigger.create({
      trigger: container,
      start: 'top center',
      end: 'bottom center',
      scrub: 1,
      onUpdate: (self) => {
        const progress = self.progress;
        const scale = gsap.utils.interpolate(1, targetScale, progress);

        gsap.set(card, {
          scale: Math.max(scale, targetScale),
          transformOrigin: 'center top',
        });
      },
    });

    return () => {
      trigger.kill();
    };
  }, [index, totalCards]);

  return (
    <div
      ref={containerRef}
      style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'sticky',
        top: 0,
      }}
    >
      <div
        ref={cardRef}
        style={{
          position: 'relative',
          width: '70%',
          height: '450px',
          borderRadius: '24px',
          isolation: 'isolate',
          top: `calc(-5vh + ${index * 25}px)`,
          transformOrigin: 'top',
        }}
        className="card-content"
      >
        {/* Electric Border Effect */}
        <div
          style={{
            position: 'absolute',
            inset: '-3px',
            borderRadius: '27px',
            padding: '3px',
            background: `conic-gradient(
              from 0deg,
              transparent 0deg,
              ${color} 60deg,
              ${color.replace('0.8', '0.6')} 120deg,
              transparent 180deg,
              ${color.replace('0.8', '0.4')} 240deg,
              transparent 360deg
            )`,
            zIndex: -1,
          }}
        />

        {/* Main Card Content */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '2.5rem',
            borderRadius: '24px',
            background: `
              linear-gradient(145deg, 
                rgba(255, 255, 255, 0.1), 
                rgba(255, 255, 255, 0.05)
              )
            `,
            backdropFilter: 'blur(25px) saturate(180%)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: `
              0 8px 32px rgba(0, 0, 0, 0.3),
              0 2px 8px rgba(0, 0, 0, 0.2),
              inset 0 1px 0 rgba(255, 255, 255, 0.3),
              inset 0 -1px 0 rgba(255, 255, 255, 0.1)
            `,
            overflow: 'hidden',
          }}
        >
          {/* Enhanced Glass reflection overlay */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '60%',
              background:
                'linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.1) 50%, transparent 100%)',
              pointerEvents: 'none',
              borderRadius: '24px 24px 0 0',
            }}
          />

          {/* Glass shine effect */}
          <div
            style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              right: '10px',
              height: '2px',
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.6) 50%, transparent 100%)',
              borderRadius: '1px',
              pointerEvents: 'none',
            }}
          />

          {/* Side glass reflection */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '2px',
              height: '100%',
              background:
                'linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, transparent 50%)',
              borderRadius: '24px 0 0 24px',
              pointerEvents: 'none',
            }}
          />

          {/* Frosted glass texture */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage: `
                radial-gradient(circle at 20% 30%, rgba(255,255,255,0.1) 1px, transparent 2px),
                radial-gradient(circle at 80% 70%, rgba(255,255,255,0.08) 1px, transparent 2px),
                radial-gradient(circle at 40% 80%, rgba(255,255,255,0.06) 1px, transparent 2px)
              `,
              backgroundSize: '30px 30px, 25px 25px, 35px 35px',
              pointerEvents: 'none',
              borderRadius: '24px',
              opacity: 0.7,
            }}
          />

          <h3 className="relative z-10 font-display text-2xl font-bold text-white">
            {title}
          </h3>
          <p className="relative z-10 mt-3 max-w-xl text-sm text-white/80">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};

export const StackedCards: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    gsap.fromTo(
      container,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 1.2,
        ease: 'power2.out',
      },
    );
  }, []);

  return (
    <main ref={containerRef} style={{ background: '#000000' }}>
      {/* Hero Section */}
      <section
        style={{
          height: '70vh',
          width: '100%',
          display: 'grid',
          placeContent: 'center',
          position: 'relative',
          color: '#FFFFFF',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `
              linear-gradient(to right, rgba(255, 255, 255, 0.15) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255, 255, 255, 0.15) 1px, transparent 1px)
            `,
            backgroundSize: '54px 54px',
            maskImage:
              'radial-gradient(ellipse 60% 50% at 50% 0%, #000000 70%, transparent 100%)',
          }}
        />
        <h1
          style={{
            fontSize: 'clamp(2rem, 5vw, 4rem)',
            fontWeight: '500',
            textAlign: 'center',
            lineHeight: '1.2',
            padding: '0 2rem',
            position: 'relative',
            zIndex: 1,
          }}
        >
          Stacking Glass Cards with GSAP <br /> Scroll down!
        </h1>
      </section>

      {/* Cards Section */}
      <section
        style={{
          color: '#ffffff',
          width: '100%',
        }}
      >
        {cardData.map((card, index) => (
          <Card
            key={card.id}
            id={card.id}
            title={card.title}
            description={card.description}
            index={index}
            totalCards={cardData.length}
            color={card.color}
          />
        ))}
      </section>
    </main>
  );
};
