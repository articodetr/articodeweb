import { publicAsset } from '@/lib/publicAsset';

export interface ResponsiveImageSpec {
  webpSrcSet: string;
  sizes: string;
  fallbackSrc: string;
}

export const SERVICE_IMAGE_SIZES =
  '(max-width: 639px) 180px, (max-width: 1023px) 260px, 340px';

export const PROJECT_IMAGE_SIZES =
  '(max-width: 639px) calc(100vw - 32px), (max-width: 1279px) calc(100vw - 96px), 1120px';

export const ABOUT_PLATFORM_SIZES = '(max-width: 639px) 210px, 360px';

export const TEAM_PORTRAIT_SIZES = '(min-width: 1024px) 25vw, 50vw';

export const LOGO_ASSETS = {
  black: {
    webp: publicAsset('optimized/logos/logo-black.webp'),
    png: publicAsset('optimized/logos/logo-black.png'),
  },
  white: {
    webp: publicAsset('optimized/logos/logo-white.webp'),
    png: publicAsset('optimized/logos/logo-white.png'),
  },
} as const;

export const SERVICE_ARTWORK_SPECS: Record<string, ResponsiveImageSpec> = {
  software: {
    webpSrcSet: `${publicAsset('optimized/services/software-400.webp')} 400w, ${publicAsset('optimized/services/software-800.webp')} 800w`,
    sizes: SERVICE_IMAGE_SIZES,
    fallbackSrc: publicAsset('optimized/services/software-800.png'),
  },
  web: {
    webpSrcSet: `${publicAsset('optimized/services/web-400.webp')} 400w, ${publicAsset('optimized/services/web-800.webp')} 800w`,
    sizes: SERVICE_IMAGE_SIZES,
    fallbackSrc: publicAsset('optimized/services/web-800.png'),
  },
  mobile: {
    webpSrcSet: `${publicAsset('optimized/services/mobile-400.webp')} 400w, ${publicAsset('optimized/services/mobile-800.webp')} 800w`,
    sizes: SERVICE_IMAGE_SIZES,
    fallbackSrc: publicAsset('optimized/services/mobile-800.png'),
  },
  ai: {
    webpSrcSet: `${publicAsset('optimized/services/ai-400.webp')} 400w, ${publicAsset('optimized/services/ai-800.webp')} 800w`,
    sizes: SERVICE_IMAGE_SIZES,
    fallbackSrc: publicAsset('optimized/services/ai-800.png'),
  },
  iot: {
    webpSrcSet: `${publicAsset('optimized/services/iot-400.webp')} 400w, ${publicAsset('optimized/services/iot-800.webp')} 800w`,
    sizes: SERVICE_IMAGE_SIZES,
    fallbackSrc: publicAsset('optimized/services/iot-800.png'),
  },
  cybersecurity: {
    webpSrcSet: `${publicAsset('optimized/services/cybersecurity-400.webp')} 400w, ${publicAsset('optimized/services/cybersecurity-800.webp')} 800w`,
    sizes: SERVICE_IMAGE_SIZES,
    fallbackSrc: publicAsset('optimized/services/cybersecurity-800.png'),
  },
};

export const PROJECT_IMAGE_SPECS: Record<string, ResponsiveImageSpec> = {
  alsaddah: {
    webpSrcSet: `${publicAsset('optimized/projects/alsaddah-640.webp')} 640w, ${publicAsset('optimized/projects/alsaddah-1280.webp')} 1280w`,
    sizes: PROJECT_IMAGE_SIZES,
    fallbackSrc: publicAsset('optimized/projects/alsaddah-1280.jpg'),
  },
  laqmah: {
    webpSrcSet: `${publicAsset('optimized/projects/laqmah-640.webp')} 640w, ${publicAsset('optimized/projects/laqmah-1280.webp')} 1280w`,
    sizes: PROJECT_IMAGE_SIZES,
    fallbackSrc: publicAsset('optimized/projects/laqmah-1280.jpg'),
  },
  niola: {
    webpSrcSet: `${publicAsset('optimized/projects/niola-640.webp')} 640w, ${publicAsset('optimized/projects/niola-1280.webp')} 1280w`,
    sizes: PROJECT_IMAGE_SIZES,
    fallbackSrc: publicAsset('optimized/projects/niola-1280.jpg'),
  },
  yca: {
    webpSrcSet: `${publicAsset('optimized/projects/yca-640.webp')} 640w, ${publicAsset('optimized/projects/yca-1280.webp')} 1280w`,
    sizes: PROJECT_IMAGE_SIZES,
    fallbackSrc: publicAsset('optimized/projects/yca-1280.jpg'),
  },
  owis: {
    webpSrcSet: `${publicAsset('optimized/projects/owis-640.webp')} 640w, ${publicAsset('optimized/projects/owis-1280.webp')} 1280w`,
    sizes: PROJECT_IMAGE_SIZES,
    fallbackSrc: publicAsset('optimized/projects/owis-1280.jpg'),
  },
  beckah: {
    webpSrcSet: `${publicAsset('optimized/projects/beckah-640.webp')} 640w, ${publicAsset('optimized/projects/beckah-1280.webp')} 1280w`,
    sizes: PROJECT_IMAGE_SIZES,
    fallbackSrc: publicAsset('optimized/projects/beckah-1280.jpg'),
  },
};

export const ABOUT_PLATFORM_SPEC: ResponsiveImageSpec = {
  webpSrcSet: `${publicAsset('optimized/about/robot-platform-400.webp')} 400w, ${publicAsset('optimized/about/robot-platform-800.webp')} 800w`,
  sizes: ABOUT_PLATFORM_SIZES,
  fallbackSrc: publicAsset('optimized/about/robot-platform-800.png'),
};

export const TEAM_IMAGE_SPECS: Record<string, ResponsiveImageSpec> = {
  JA: {
    webpSrcSet: `${publicAsset('optimized/team/jalal-alomari-360.webp')} 360w, ${publicAsset('optimized/team/jalal-alomari-720.webp')} 720w`,
    sizes: TEAM_PORTRAIT_SIZES,
    fallbackSrc: publicAsset('optimized/team/jalal-alomari-720.jpg'),
  },
  MA: {
    webpSrcSet: `${publicAsset('optimized/team/mohammed-al-dhaheri-360.webp')} 360w, ${publicAsset('optimized/team/mohammed-al-dhaheri-720.webp')} 720w`,
    sizes: TEAM_PORTRAIT_SIZES,
    fallbackSrc: publicAsset('optimized/team/mohammed-al-dhaheri-720.jpg'),
  },
  EA: {
    webpSrcSet: `${publicAsset('optimized/team/emad-al-shabati-360.webp')} 360w, ${publicAsset('optimized/team/emad-al-shabati-720.webp')} 720w`,
    sizes: TEAM_PORTRAIT_SIZES,
    fallbackSrc: publicAsset('optimized/team/emad-al-shabati-720.jpg'),
  },
};

const warmedKeys = new Set<string>();
const keptImages: HTMLImageElement[] = [];

function supportsWebpSync(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    if (canvas.getContext && canvas.getContext('2d')) {
      return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    }
  } catch {
    // Fallback to true on modern browsers
  }
  return true;
}

let cachedWebpSupport: boolean | null = null;

function isSaveDataEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

/**
 * Pre-fetches and asynchronously decodes responsive images using the exact same
 * `srcset` and `sizes` descriptors rendered in `<picture>`, ensuring zero duplicate
 * requests while making below-the-fold sections appear immediately on scroll.
 */
export function warmResponsiveImages(specs: ResponsiveImageSpec[]): Promise<void> {
  if (typeof window === 'undefined' || isSaveDataEnabled()) {
    return Promise.resolve();
  }

  if (cachedWebpSupport === null) {
    cachedWebpSupport = supportsWebpSync();
  }

  const tasks: Promise<void>[] = [];

  for (const spec of specs) {
    const cacheKey = `${spec.webpSrcSet}|${spec.sizes}`;
    if (warmedKeys.has(cacheKey)) continue;
    warmedKeys.add(cacheKey);

    tasks.push(
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        keptImages.push(img);

        const done = () => {
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {}).finally(resolve);
          } else {
            resolve();
          }
        };

        img.onload = done;
        img.onerror = () => resolve();

        if (cachedWebpSupport) {
          img.sizes = spec.sizes;
          img.srcset = spec.webpSrcSet;
        } else {
          img.src = spec.fallbackSrc;
        }
      }),
    );
  }

  return Promise.all(tasks).then(() => undefined);
}

let homepageWarmupStarted = false;

/**
 * Schedules progressive, non-blocking warmup of homepage imagery strictly after
 * initial above-the-fold paint so Hero LCP stays untouched while Services, Projects,
 * About, and Team images are already cached before the visitor scrolls to them.
 */
export function scheduleHomepageImageWarmup(): () => void {
  if (typeof window === 'undefined' || homepageWarmupStarted || isSaveDataEnabled()) {
    return () => {};
  }
  homepageWarmupStarted = true;

  let cancelled = false;
  let timer1: number | null = null;
  let timer2: number | null = null;
  let idleId: number | null = null;

  const wave1: ResponsiveImageSpec[] = [
    SERVICE_ARTWORK_SPECS.software,
    SERVICE_ARTWORK_SPECS.web,
    SERVICE_ARTWORK_SPECS.mobile,
    SERVICE_ARTWORK_SPECS.ai,
    SERVICE_ARTWORK_SPECS.iot,
    SERVICE_ARTWORK_SPECS.cybersecurity,
    PROJECT_IMAGE_SPECS.alsaddah,
    PROJECT_IMAGE_SPECS.laqmah,
  ];

  const wave2: ResponsiveImageSpec[] = [
    PROJECT_IMAGE_SPECS.niola,
    PROJECT_IMAGE_SPECS.yca,
    PROJECT_IMAGE_SPECS.owis,
    ABOUT_PLATFORM_SPEC,
    TEAM_IMAGE_SPECS.JA,
    TEAM_IMAGE_SPECS.MA,
    TEAM_IMAGE_SPECS.EA,
  ];

  const startWave2 = () => {
    if (cancelled) return;
    void warmResponsiveImages(wave2);
  };

  const startWave1 = () => {
    if (cancelled) return;
    void warmResponsiveImages(wave1).then(() => {
      if (cancelled) return;
      timer2 = window.setTimeout(startWave2, 120);
    });
  };

  const runAfterFirstPaint = () => {
    const ric = (window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    }).requestIdleCallback;
    if (typeof ric === 'function') {
      idleId = ric(startWave1, { timeout: 350 });
    } else {
      timer1 = window.setTimeout(startWave1, 180);
    }
  };

  // Also kick off wave 2 immediately if the visitor starts scrolling early
  const onFirstScroll = () => {
    window.removeEventListener('scroll', onFirstScroll);
    startWave1();
    startWave2();
  };
  window.addEventListener('scroll', onFirstScroll, { passive: true });

  if (document.readyState === 'complete') {
    runAfterFirstPaint();
  } else {
    window.addEventListener('load', runAfterFirstPaint, { once: true });
  }

  return () => {
    cancelled = true;
    window.removeEventListener('scroll', onFirstScroll);
    window.removeEventListener('load', runAfterFirstPaint);
    if (timer1 !== null) window.clearTimeout(timer1);
    if (timer2 !== null) window.clearTimeout(timer2);
    const cic = (window as Window & { cancelIdleCallback?: (id: number) => void })
      .cancelIdleCallback;
    if (idleId !== null && typeof cic === 'function') {
      cic(idleId);
    }
  };
}
