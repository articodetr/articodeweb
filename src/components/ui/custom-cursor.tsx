import { useEffect, useRef } from 'react';

const DOT_SIZE = 10;
const INVERTED_SIZE = 64;
const POS_LERP_FACTOR = 0.36;
const SIZE_LERP_FACTOR = 0.24;
const PROXIMITY_PAD_X = 14;
const PROXIMITY_PAD_Y = 10;

function isTargetInHiddenOrClippedSection(target: HTMLElement): boolean {
  let el: HTMLElement | null = target;
  while (el && el !== document.body) {
    if (el.style.pointerEvents === 'none') {
      return true;
    }
    if (el.style.opacity === '0' || el.style.visibility === 'hidden') {
      return true;
    }
    const clip = el.style.clipPath;
    if (clip && clip.includes('0% 0%, 0% 0%, 0% 0%')) {
      return true;
    }
    el = el.parentElement;
  }

  const computed = window.getComputedStyle(target);
  if (
    computed.visibility === 'hidden' ||
    computed.display === 'none' ||
    Number.parseFloat(computed.opacity) === 0
  ) {
    return true;
  }

  return false;
}

function isPointInRectWithPad(
  clientX: number,
  clientY: number,
  rect: DOMRect,
): boolean {
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    clientX >= rect.left - PROXIMITY_PAD_X &&
    clientX <= rect.right + PROXIMITY_PAD_X &&
    clientY >= rect.top - PROXIMITY_PAD_Y &&
    clientY <= rect.bottom + PROXIMITY_PAD_Y
  );
}

/**
 * Checks if the cursor is over or closely approaching any visible
 * [data-cursor-invert="true"] heading or prominent text element.
 */
function isNearOrOverInvertTarget(clientX: number, clientY: number): boolean {
  const targets = document.querySelectorAll<HTMLElement>(
    '[data-cursor-invert="true"]',
  );

  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    if (!target.isConnected) continue;

    const headingRect = target.getBoundingClientRect();
    if (!isPointInRectWithPad(clientX, clientY, headingRect)) {
      continue;
    }

    if (isTargetInHiddenOrClippedSection(target)) {
      continue;
    }

    const wordMasks = target.querySelectorAll<HTMLElement>(
      '.cuberto-word-mask, .projects-heading-word-main, .projects-heading-word-accent',
    );
    if (wordMasks.length > 0) {
      for (let j = 0; j < wordMasks.length; j++) {
        if (
          isPointInRectWithPad(
            clientX,
            clientY,
            wordMasks[j].getBoundingClientRect(),
          )
        ) {
          return true;
        }
      }
      continue;
    }

    if (typeof document.createRange === 'function') {
      const range = document.createRange();
      range.selectNodeContents(target);
      const textRects = range.getClientRects();
      if (textRects.length > 0) {
        let hit = false;
        for (let j = 0; j < textRects.length; j++) {
          if (isPointInRectWithPad(clientX, clientY, textRects[j])) {
            hit = true;
            break;
          }
        }
        if (hit) return true;
        continue;
      }
    }

    return true;
  }

  return false;
}

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cursorEl = cursorRef.current;
    if (!cursorEl) return;

    const finePointerQuery = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    );
    const anyFinePointerQuery = window.matchMedia(
      '(any-hover: hover) and (any-pointer: fine)',
    );

    let isEnabled = false;
    let targetX = -INVERTED_SIZE;
    let targetY = -INVERTED_SIZE;
    let currentX = -INVERTED_SIZE;
    let currentY = -INVERTED_SIZE;
    let currentSize = DOT_SIZE;
    let targetSize = DOT_SIZE;

    let hasMoved = false;
    let isInvertedActive = false;
    let lastProbeTime = 0;
    let lastFrameTime = 0;
    let rafId: number | null = null;
    let scrollProbeRafId: number | null = null;

    const applyTransform = () => {
      const half = INVERTED_SIZE / 2;
      const drawX = currentX - half;
      const drawY = currentY - half;
      const scale = currentSize / INVERTED_SIZE;
      cursorEl.style.transform = `translate3d(${drawX.toFixed(2)}px, ${drawY.toFixed(2)}px, 0) scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;
    };

    const setCursorEnabled = (nextEnabled: boolean) => {
      if (isEnabled === nextEnabled) return;
      isEnabled = nextEnabled;

      if (nextEnabled) {
        cursorEl.style.display = 'block';
        document.documentElement.classList.add('custom-cursor-active');
      } else {
        document.documentElement.classList.remove('custom-cursor-active');
        cursorEl.style.display = 'none';
        cursorEl.style.opacity = '0';
        hasMoved = false;
        isInvertedActive = false;
        targetSize = DOT_SIZE;
        currentSize = DOT_SIZE;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (scrollProbeRafId !== null) {
          cancelAnimationFrame(scrollProbeRafId);
          scrollProbeRafId = null;
        }
      }
    };

    applyTransform();
    setCursorEnabled(finePointerQuery.matches);

    const animate = () => {
      rafId = null;
      if (!isEnabled || !hasMoved) return;

      const now = performance.now();
      const dtMs =
        lastFrameTime > 0
          ? Math.max(1, Math.min(now - lastFrameTime, 100))
          : 16.6667;
      lastFrameTime = now;
      const frameRatio = dtMs / 16.6667;
      const posAlpha = 1 - Math.pow(1 - POS_LERP_FACTOR, frameRatio);
      const sizeAlpha = 1 - Math.pow(1 - SIZE_LERP_FACTOR, frameRatio);

      const dx = targetX - currentX;
      const dy = targetY - currentY;
      const ds = targetSize - currentSize;

      const posSettled = Math.hypot(dx, dy) < 0.12;
      const sizeSettled = Math.abs(ds) < 0.06;

      if (posSettled && sizeSettled) {
        currentX = targetX;
        currentY = targetY;
        currentSize = targetSize;
        applyTransform();
        lastFrameTime = 0;
        return;
      }

      currentX += dx * posAlpha;
      currentY += dy * posAlpha;
      currentSize += ds * sizeAlpha;

      applyTransform();
      rafId = requestAnimationFrame(animate);
    };

    const scheduleAnimation = () => {
      if (rafId === null) {
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const probePointerContext = (clientX: number, clientY: number) => {
      const nextInverted = isNearOrOverInvertTarget(clientX, clientY);
      if (nextInverted !== isInvertedActive) {
        isInvertedActive = nextInverted;
        targetSize = nextInverted ? INVERTED_SIZE : DOT_SIZE;
        scheduleAnimation();
      }
    };

    const updateCursorTarget = (clientX: number, clientY: number) => {
      if (!isEnabled) return;
      targetX = clientX;
      targetY = clientY;

      const isFirstMove = !hasMoved;
      if (isFirstMove) {
        hasMoved = true;
        currentX = clientX;
        currentY = clientY;
        lastProbeTime = performance.now();
        probePointerContext(clientX, clientY);
        applyTransform();
        cursorEl.style.opacity = '1';
      } else {
        if (cursorEl.style.opacity !== '1') {
          cursorEl.style.opacity = '1';
        }
        const now = performance.now();
        if (now - lastProbeTime > 16) {
          lastProbeTime = now;
          probePointerContext(clientX, clientY);
        }
      }

      scheduleAnimation();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setCursorEnabled(false);
        return;
      }
      if (
        (e.pointerType === 'mouse' || e.pointerType === 'pen') &&
        (finePointerQuery.matches || anyFinePointerQuery.matches)
      ) {
        setCursorEnabled(true);
      }
      updateCursorTarget(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setCursorEnabled(false);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isEnabled && (finePointerQuery.matches || anyFinePointerQuery.matches)) {
        setCursorEnabled(true);
      }
      updateCursorTarget(e.clientX, e.clientY);
    };

    const onScroll = () => {
      if (!isEnabled || !hasMoved || scrollProbeRafId !== null) return;
      scrollProbeRafId = requestAnimationFrame(() => {
        scrollProbeRafId = null;
        lastProbeTime = performance.now();
        probePointerContext(targetX, targetY);
      });
    };

    const onMouseLeaveViewport = (e: MouseEvent) => {
      if (e.relatedTarget !== null) return;
      cursorEl.style.opacity = '0';
      hasMoved = false;
      isInvertedActive = false;
      targetSize = DOT_SIZE;
      currentSize = DOT_SIZE;
      lastFrameTime = 0;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onMouseEnterViewport = (e: MouseEvent) => {
      if (!isEnabled && finePointerQuery.matches) {
        setCursorEnabled(true);
      }
      updateCursorTarget(e.clientX, e.clientY);
    };

    const onMediaChange = () => {
      setCursorEnabled(finePointerQuery.matches);
    };

    if (typeof finePointerQuery.addEventListener === 'function') {
      finePointerQuery.addEventListener('change', onMediaChange);
    } else {
      finePointerQuery.addListener(onMediaChange);
    }

    window.addEventListener('pointermove', onPointerMove, {
      passive: true,
      capture: true,
    });
    window.addEventListener('pointerdown', onPointerDown, {
      passive: true,
      capture: true,
    });
    window.addEventListener('mousemove', onMouseMove, {
      passive: true,
      capture: true,
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.documentElement.addEventListener(
      'mouseleave',
      onMouseLeaveViewport,
    );
    document.documentElement.addEventListener(
      'mouseenter',
      onMouseEnterViewport,
    );

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      if (scrollProbeRafId !== null) {
        cancelAnimationFrame(scrollProbeRafId);
      }
      if (typeof finePointerQuery.removeEventListener === 'function') {
        finePointerQuery.removeEventListener('change', onMediaChange);
      } else {
        finePointerQuery.removeListener(onMediaChange);
      }
      window.removeEventListener('pointermove', onPointerMove, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('mousemove', onMouseMove, true);
      window.removeEventListener('scroll', onScroll);
      document.documentElement.removeEventListener(
        'mouseleave',
        onMouseLeaveViewport,
      );
      document.documentElement.removeEventListener(
        'mouseenter',
        onMouseEnterViewport,
      );
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-testid="custom-dot-cursor"
      style={{
        display: 'none',
        width: INVERTED_SIZE,
        height: INVERTED_SIZE,
        opacity: 0,
        transform: `translate3d(-100px, -100px, 0) scale3d(${(DOT_SIZE / INVERTED_SIZE).toFixed(4)}, ${(DOT_SIZE / INVERTED_SIZE).toFixed(4)}, 1)`,
      }}
      className="pointer-events-none fixed top-0 left-0 z-[9999] rounded-full bg-white mix-blend-difference transition-opacity duration-200 will-change-transform"
    />
  );
}
