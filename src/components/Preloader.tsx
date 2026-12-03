import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import WeightSweepPreloader from '@/components/ui/weight-sweep-preloader';
import { pauseScroller, resumeScroller } from '@/lib/scroller';

let hasCompletedInMemory = false;

const FONT_READY_TIMEOUT_MS = 1200;

function getNavigationType(): string {
  if (typeof window === 'undefined' || typeof performance === 'undefined') {
    return 'navigate';
  }
  try {
    const entries = performance.getEntriesByType(
      'navigation',
    ) as PerformanceNavigationTiming[];
    if (entries && entries.length > 0 && entries[0].type) {
      return entries[0].type;
    }
  } catch {
    /* ignore */
  }
  return 'navigate';
}

function shouldShowPreloader(): boolean {
  if (typeof window === 'undefined') return false;
  if (hasCompletedInMemory) return false;

  const navType = getNavigationType();
  if (navType === 'back_forward') {
    return false;
  }

  return true;
}

function cleanupBootCover(): void {
  if (typeof document === 'undefined') return;
  const bootCover = document.getElementById('preloader-boot-cover');
  if (bootCover) {
    bootCover.remove();
  }
}

function releaseScrollLock(): void {
  if (typeof document !== 'undefined') {
    document.documentElement.removeAttribute('data-preloader-active');
  }
  resumeScroller();
}

function waitWithTimeout(promise: Promise<unknown>, ms: number): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(done, ms);
    promise.then(done, done);
  });
}

export function Preloader() {
  const [visible, setVisible] = useState<boolean>(() => shouldShowPreloader());
  const [tabVisible, setTabVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden',
  );
  const [contentReady, setContentReady] = useState<boolean>(false);

  useEffect(() => {
    if (tabVisible || typeof document === 'undefined') return;
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setTabVisible(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [tabVisible]);

  // Verify critical content readiness (DOM interactive/complete + web fonts ready)
  useEffect(() => {
    if (!visible || typeof document === 'undefined') return;
    let cancelled = false;

    const domReadyPromise =
      document.readyState === 'complete' || document.readyState === 'interactive'
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            const onReady = () => {
              document.removeEventListener('DOMContentLoaded', onReady);
              resolve();
            };
            document.addEventListener('DOMContentLoaded', onReady, { once: true });
          });

    const fontsReadyPromise =
      'fonts' in document && document.fonts?.ready
        ? waitWithTimeout(document.fonts.ready, FONT_READY_TIMEOUT_MS)
        : Promise.resolve();

    Promise.all([domReadyPromise, fontsReadyPromise]).then(() => {
      if (!cancelled) {
        setContentReady(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [visible]);

  useLayoutEffect(() => {
    cleanupBootCover();

    if (!visible) {
      releaseScrollLock();
      return;
    }

    document.documentElement.setAttribute('data-preloader-active', 'true');
    pauseScroller();

    const preventWheelOrTouch = (e: Event) => {
      if (e.cancelable) e.preventDefault();
    };
    const preventScrollKeys = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === 'Space' ||
        e.key === ' '
      ) {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', preventWheelOrTouch, { passive: false });
    window.addEventListener('touchmove', preventWheelOrTouch, { passive: false });
    window.addEventListener('keydown', preventScrollKeys);

    return () => {
      window.removeEventListener('wheel', preventWheelOrTouch);
      window.removeEventListener('touchmove', preventWheelOrTouch);
      window.removeEventListener('keydown', preventScrollKeys);
      releaseScrollLock();
    };
  }, [visible]);

  const handleComplete = useCallback(() => {
    hasCompletedInMemory = true;
    releaseScrollLock();
    setVisible(false);
  }, []);

  if (!visible || typeof document === 'undefined') return null;

  return createPortal(
    <div
      id="articode-preloader"
      dir="ltr"
      lang="en"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        zIndex: 2147483647,
        backgroundColor: 'transparent',
        pointerEvents: 'auto',
      }}
    >
      {tabVisible ? (
        <WeightSweepPreloader
          preset="ink"
          palette={{ paper: '#000000', ink: '#FFFFFF' }}
          ready={contentReady}
          label="ARTICODE — SYSTEMS & AI"
          caption="Initializing architecture"
          weights={[100, 900]}
          durationMs={3600}
          height="100dvh"
          hud
          showLogo
          onComplete={handleComplete}
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            backgroundColor: '#000000',
          }}
        />
      )}
    </div>,
    document.body,
  );
}
