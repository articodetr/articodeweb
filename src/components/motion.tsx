import React, {
  Children,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { gsap } from 'gsap';
import { EASE, EASE_OUT, useIsRtl } from '@/lib/motionTokens';
import { subscribeScrollProbe } from '@/lib/scrollProbe';

/* ------------------------------------------------------------------ *
 * CubertoText — Word-by-word masked reveal with one-time
 * IntersectionObserver trigger:
 * - Outer word-mask: display:inline-block; overflow:clip; margin:-0.2em; vertical-align:top
 * - Inner word: display:inline-block; padding:0.2em; y: 120% -> 0%, opacity: 0 -> 1
 * - Easing: expo.out, duration: 1.65s, stagger: { amount: 0.55 }
 * - Plays once when first entering the viewport, then remains permanently static.
 * ------------------------------------------------------------------ */

const LAYOUT_ONLY_CLASSES = new Set([
  'block',
  'inline-block',
  'inline',
  'flex',
  'inline-flex',
  'sm:whitespace-nowrap',
  'whitespace-nowrap',
]);

function splitStructuralAndVisualClasses(className?: string): {
  structural: string;
  visual: string;
} {
  if (!className) return { structural: '', visual: '' };
  const tokens = className.trim().split(/\s+/);
  const structural: string[] = [];
  const visual: string[] = [];

  for (const token of tokens) {
    if (
      LAYOUT_ONLY_CLASSES.has(token) ||
      /^(m[trblxy]?|p[trblxy]?)-/.test(token)
    ) {
      structural.push(token);
    } else {
      visual.push(token);
    }
  }

  return {
    structural: structural.join(' '),
    visual: visual.join(' '),
  };
}

function renderCubertoNodes(
  node: ReactNode,
  inheritedVisualClass = '',
  keyPrefix = 'cb',
): ReactNode {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return null;
  }

  if (typeof node === 'string' || typeof node === 'number') {
    const str = String(node);
    const parts = str.split(/(\s+)/);
    return parts.map((part, idx) => {
      if (!part) return null;
      if (/^\s+$/.test(part)) {
        return part;
      }
      return (
        <span
          key={`${keyPrefix}-w-${idx}`}
          aria-hidden="true"
          className="cuberto-word-mask inline-block overflow-clip align-top my-[-0.2em] mx-[-0.06em]"
        >
          <span
            className={`cuberto-word inline-block py-[0.2em] px-[0.06em] ${inheritedVisualClass}`.trim()}
          >
            {part}
          </span>
        </span>
      );
    });
  }

  if (Array.isArray(node)) {
    return node.map((child, idx) =>
      renderCubertoNodes(child, inheritedVisualClass, `${keyPrefix}-${idx}`),
    );
  }

  if (isValidElement(node)) {
    const el = node as ReactElement<{
      children?: ReactNode;
      className?: string;
      dir?: string;
      'aria-hidden'?: boolean | 'true' | 'false';
    }>;

    if (el.type === 'br') {
      return el;
    }

    const { structural, visual } = splitStructuralAndVisualClasses(
      el.props.className,
    );
    const combinedVisual = `${inheritedVisualClass} ${visual}`.trim();

    if (el.type === React.Fragment) {
      return Children.map(el.props.children, (child, idx) =>
        renderCubertoNodes(child, combinedVisual, `${keyPrefix}-f-${idx}`),
      );
    }

    if (el.type === 'span' || el.type === 'strong' || el.type === 'em' || el.type === 'bdi') {
      const Tag = el.type as 'span';
      return (
        <Tag
          key={keyPrefix}
          dir={el.props.dir}
          aria-hidden={el.props['aria-hidden']}
          className={structural || undefined}
        >
          {Children.map(el.props.children, (child, idx) =>
            renderCubertoNodes(child, combinedVisual, `${keyPrefix}-s-${idx}`),
          )}
        </Tag>
      );
    }

    return el;
  }

  return node;
}

function extractPlainText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join('');
  }
  if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode }>;
    if (el.type === 'br') return ' ';
    return extractPlainText(el.props.children);
  }
  return '';
}

export interface CubertoTextProps {
  children: ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div' | 'blockquote';
  className?: string;
  style?: CSSProperties;
  id?: string;
  dir?: 'ltr' | 'rtl';
  ariaLabel?: string;
  /** Delay before timeline starts (seconds) */
  delay?: number;
  /** Animation duration per word (Cuberto default: 1.65s) */
  duration?: number;
  /** Total stagger spread across all words (Cuberto default: 0.55s) */
  staggerAmount?: number;
  /** Play immediately on mount (used for above-the-fold Hero text) */
  immediate?: boolean;
  /** Legacy prop preserved for call-site compatibility (all reveals now play once) */
  scrub?: boolean | number;
  /** Legacy prop preserved for call-site compatibility */
  start?: string;
  /** Legacy prop preserved for call-site compatibility */
  end?: string;
  /** Explicitly enable the masked word-by-word reveal independently of cursor inversion */
  animate?: boolean;
  /** Opts this specific text element into the inverted cursor expansion interaction */
  dataCursorInvert?: boolean;
}

export function CubertoText({
  children,
  as = 'span',
  className,
  style,
  id,
  dir,
  ariaLabel,
  delay = 0,
  duration = 1.65,
  staggerAmount = 0.55,
  immediate = false,
  animate,
  dataCursorInvert = false,
}: CubertoTextProps) {
  const reduced = !!useReducedMotion();
  const shouldAnimate = animate ?? dataCursorInvert;
  const containerRef = useRef<HTMLElement | null>(null);
  const animatedTextRef = useRef<string | null>(null);
  const plainText = ariaLabel ?? extractPlainText(children).replace(/\s+/g, ' ').trim();

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el || reduced || !shouldAnimate) return;

    const words = Array.from(el.querySelectorAll<HTMLElement>('.cuberto-word'));
    if (words.length === 0) return;

    // If this exact text has already finished animating once, keep it permanently visible and static
    if (animatedTextRef.current === plainText) {
      gsap.set(words, {
        yPercent: 0,
        opacity: 1,
        clearProps: 'transform,opacity,willChange',
      });
      return;
    }

    let tween: gsap.core.Tween | null = null;
    let observer: IntersectionObserver | null = null;
    let hasStarted = false;

    gsap.set(words, {
      yPercent: 120,
      opacity: 0,
      willChange: 'transform, opacity',
    });

    const playOnce = () => {
      if (hasStarted) return;
      hasStarted = true;
      tween = gsap.to(words, {
        yPercent: 0,
        opacity: 1,
        duration,
        delay,
        ease: 'expo.out',
        stagger: {
          amount: staggerAmount,
          from: 'start',
        },
        onComplete: () => {
          animatedTextRef.current = plainText;
          for (let i = 0; i < words.length; i++) {
            const w = words[i];
            w.style.willChange = '';
            w.style.transform = '';
            w.style.opacity = '';
          }
          tween = null;
        },
      });
    };

    if (immediate || typeof IntersectionObserver === 'undefined') {
      playOnce();
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          for (let i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
              if (observer) {
                observer.unobserve(el);
                observer.disconnect();
                observer = null;
              }
              playOnce();
              break;
            }
          }
        },
        {
          root: null,
          rootMargin: '0px 0px -10% 0px',
          threshold: 0.1,
        },
      );
      observer.observe(el);
    }

    return () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (tween) {
        tween.kill();
        tween = null;
      }
    };
  }, [plainText, reduced, delay, duration, staggerAmount, immediate, shouldAnimate]);

  const Tag = as as 'div';

  if (reduced || !shouldAnimate) {
    return (
      <Tag
        id={id}
        dir={dir}
        className={className}
        style={style}
        aria-label={ariaLabel}
        data-cursor-invert={dataCursorInvert ? 'true' : undefined}
      >
        {children}
      </Tag>
    );
  }

  return (
    <Tag
      ref={containerRef as React.RefObject<HTMLDivElement>}
      id={id}
      dir={dir}
      className={className}
      style={style}
      aria-label={plainText || undefined}
      data-cursor-invert={dataCursorInvert ? 'true' : undefined}
    >
      {renderCubertoNodes(children)}
    </Tag>
  );
}

/* ------------------------------------------------------------------ *
 * Reveal — scroll-triggered entrance with compositor-friendly transform/opacity
 * ------------------------------------------------------------------ */

type RevealProps = {
  children: ReactNode;
  /** Any intrinsic tag: 'div' | 'section' | 'article' | 'li' | 'h2' … */
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  style?: CSSProperties;
  delay?: number;
  duration?: number;
  y?: number;
  x?: number;
  scale?: number;
  blur?: number;
  amount?: number;
  once?: boolean;
  role?: string;
};

export function Reveal({
  children,
  as = 'div',
  className,
  style,
  role,
  delay = 0,
  duration = 0.65,
  y = 24,
  x = 0,
  scale = 1,
  blur = 0,
  amount = 0.05,
  once = true,
}: RevealProps) {
  const reduced = !!useReducedMotion();
  // `motion` is a proxy — every intrinsic tag resolves to a motion component.
  const Tag = (motion as unknown as Record<string, typeof motion.div>)[as as string];

  if (reduced) {
    const Plain = as as 'div';
    return (
      <Plain className={className} style={style} role={role}>
        {children}
      </Plain>
    );
  }

  return (
    <Tag
      className={className}
      style={style}
      role={role}
      initial={{ opacity: 0, y, x, scale, filter: blur ? `blur(${blur}px)` : undefined }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1, filter: blur ? 'blur(0px)' : undefined }}
      viewport={{ once, amount }}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------ *
 * SplitWords — word-by-word headline reveal (delegating to CubertoText)
 * ------------------------------------------------------------------ */

export function SplitWords({
  text,
  className,
  delay = 0,
  stagger = 0.045,
  as = 'span',
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: 'span' | 'h1' | 'h2' | 'h3';
  blur?: number;
}) {
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return (
    <CubertoText
      as={as}
      className={className}
      delay={delay}
      staggerAmount={Math.min(0.65, Math.max(0.25, wordCount * stagger))}
    >
      {text}
    </CubertoText>
  );
}

/* ------------------------------------------------------------------ *
 * Parallax — drifts its children against the scroll direction
 * ------------------------------------------------------------------ */

export function Parallax({
  children,
  speed = 0.12,
  className,
}: {
  children: ReactNode;
  /** Fraction of the element's own height to drift across the viewport pass. */
  speed?: number;
  className?: string;
}) {
  const reduced = !!useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const raw = useTransform(scrollYProgress, [0, 1], [speed * 100, -speed * 100]);
  const spring = useSpring(raw, { stiffness: 120, damping: 30, mass: 0.4 });
  const y = useTransform(spring, (v) => `${v}%`);

  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div ref={ref} className={className} style={{ y }}>
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ *
 * CountUp — animates the numeric part of a stat string ("120+", "99.98%")
 * Strings whose number is glued to letters ("SOC2") render untouched.
 * ------------------------------------------------------------------ */

const STAT_PATTERN = /^([^\d]*)(\d+(?:\.\d+)?)(.*)$/;

export function CountUp({
  value,
  className,
  duration = 1.7,
}: {
  value: string;
  className?: string;
  duration?: number;
}) {
  const reduced = !!useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLElement>(null);
  const hasAnimatedRef = useRef(false);
  const match = value.match(STAT_PATTERN);
  const animatable = !!match && !/[A-Za-z؀-ۿ]/.test(match[1]);

  const prefix = match?.[1] ?? '';
  const numeric = match?.[2] ?? '';
  const suffix = match?.[3] ?? '';
  const decimals = numeric.includes('.') ? numeric.split('.')[1].length : 0;

  useEffect(() => {
    hasAnimatedRef.current = false;
    const node = textRef.current;
    if (node) {
      const initialNum =
        reduced || !animatable ? numeric : (0).toFixed(decimals);
      node.textContent = `${prefix}${initialNum}${suffix}`;
    }
  }, [value, animatable, reduced, prefix, numeric, suffix, decimals]);

  useEffect(() => {
    const el = ref.current;
    const node = textRef.current;
    if (!el || !node || !animatable || reduced) return;

    let controls: ReturnType<typeof animate> | null = null;
    let io: IntersectionObserver | null = null;
    let mo: MutationObserver | null = null;
    let isIntersecting = false;

    const startCount = () => {
      if (hasAnimatedRef.current) return;
      const section = el.closest<HTMLElement>('section');
      if (section && section.style.opacity === '0') {
        if (!mo && typeof MutationObserver !== 'undefined') {
          mo = new MutationObserver(() => {
            if (isIntersecting && section.style.opacity !== '0') {
              startCount();
            }
          });
          mo.observe(section, {
            attributes: true,
            attributeFilter: ['style'],
          });
        }
        return;
      }

      hasAnimatedRef.current = true;
      if (io) {
        io.disconnect();
        io = null;
      }
      if (mo) {
        mo.disconnect();
        mo = null;
      }
      controls = animate(0, Number(numeric), {
        duration,
        ease: EASE_OUT,
        onUpdate: (v) => {
          if (textRef.current) {
            textRef.current.textContent = `${prefix}${v.toFixed(decimals)}${suffix}`;
          }
        },
      });
    };

    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          isIntersecting = Boolean(entries[0]?.isIntersecting);
          if (isIntersecting) {
            startCount();
          }
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
      );
      io.observe(el);
    } else {
      startCount();
    }

    return () => {
      if (io) io.disconnect();
      if (mo) mo.disconnect();
      if (controls) controls.stop();
    };
  }, [animatable, reduced, prefix, numeric, suffix, decimals, duration]);

  if (!animatable) {
    return (
      <span ref={ref} className={className}>
        <bdi dir="ltr">{value}</bdi>
      </span>
    );
  }

  const initialDisplay =
    reduced || !animatable ? numeric : (0).toFixed(decimals);

  return (
    <span ref={ref} className={className}>
      <bdi ref={textRef} dir="ltr" className="tabular-nums">
        {prefix}
        {initialDisplay}
        {suffix}
      </bdi>
    </span>
  );
}

/* ------------------------------------------------------------------ *
 * TiltCard — pointer-tracked 3D tilt + spotlight, fine pointers only
 * ------------------------------------------------------------------ */

export function TiltCard({
  children,
  className,
  intensity = 7,
}: {
  children: ReactNode;
  className?: string;
  /** Max rotation in degrees on each axis. */
  intensity?: number;
}) {
  const reduced = !!useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  const rotateX = useSpring(0, { stiffness: 180, damping: 22, mass: 0.4 });
  const rotateY = useSpring(0, { stiffness: 180, damping: 22, mass: 0.4 });

  useEffect(() => {
    if (reduced) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [reduced]);

  if (!enabled) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 1100, transformStyle: 'preserve-3d' }}
      onPointerMove={(event) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        rotateY.set((px - 0.5) * intensity * 2);
        rotateX.set((0.5 - py) * intensity * 2);
        el.style.setProperty('--spot-x', `${px * 100}%`);
        el.style.setProperty('--spot-y', `${py * 100}%`);
      }}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ *
 * ScrollProgress — thin brand bar pinned under the navbar
 * ------------------------------------------------------------------ */

export function ScrollProgress() {
  const isRtl = useIsRtl();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return subscribeScrollProbe((snapshot) => {
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${snapshot.scrollProgress.toFixed(4)})`;
      }
    });
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      style={{
        transform: 'scaleX(0)',
        transformOrigin: isRtl ? 'right' : 'left',
      }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 will-change-transform bg-[#000000] dark:bg-[#FFFFFF]"
    />
  );
}
