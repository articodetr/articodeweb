import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Route } from '@/hooks/useRouter';
import type { Theme } from '@/theme';

const ROUTES: Route[] = ['home', 'expertise', 'projects', 'about', 'contact'];

interface CachedSectionMetric {
  el: HTMLElement;
  id: string;
  naturalDocTop: number;
  height: number;
  isStickyDesktop: boolean;
  isAlwaysSticky: boolean;
  stickyTopPx: number;
  parentDocTop: number;
  parentHeight: number;
}

export interface ScrollProbeSnapshot {
  scrollY: number;
  scrolled: boolean;
  whatsappVisible: boolean;
  navTheme: Theme | null;
  whatsappTheme: Theme | null;
  activeRoute: Route;
  scrollProgress: number;
}

type ScrollProbeListener = (snapshot: ScrollProbeSnapshot) => void;

const listeners = new Set<ScrollProbeListener>();
let cachedSections: CachedSectionMetric[] = [];
let cachedRouteAnchors: { id: Route; docTop: number }[] = [];
let cachedMaxScrollY = 1;
let cachedVw = typeof window !== 'undefined' ? window.innerWidth : 1440;
let cachedVh = typeof window !== 'undefined' ? window.innerHeight : 900;
let rafId = 0;
let initialized = false;

let currentSnapshot: ScrollProbeSnapshot = {
  scrollY: 0,
  scrolled: false,
  whatsappVisible: false,
  navTheme: 'dark',
  whatsappTheme: 'dark',
  activeRoute: 'home',
  scrollProgress: 0,
};

function computeNaturalDocTop(el: HTMLElement): number {
  let top = 0;
  let curr: HTMLElement | null = el;
  while (curr) {
    top += curr.offsetTop || 0;
    curr = curr.offsetParent as HTMLElement | null;
  }
  return top;
}

export function refreshScrollProbeMetrics(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  cachedVw = window.innerWidth || 1;
  cachedVh = window.innerHeight || 1;
  const docHeight = document.documentElement.scrollHeight || cachedVh;
  cachedMaxScrollY = Math.max(1, docHeight - cachedVh);

  const nodeList = document.querySelectorAll<HTMLElement>(
    'main [data-section-theme], footer[data-section-theme]',
  );

  const nextSections: CachedSectionMetric[] = [];
  nodeList.forEach((el) => {
    const id = el.id || '';
    const parent = el.parentElement;
    const isAlwaysSticky = id === 'home';
    const isStickyDesktop =
      isAlwaysSticky ||
      id === 'expertise' ||
      id === 'projects' ||
      id === 'about';

    const height = el.offsetHeight || cachedVh;
    const parentDocTop = parent ? computeNaturalDocTop(parent) : 0;
    const parentHeight = parent ? parent.offsetHeight || height : height;

    let naturalDocTop: number;
    if (id === 'home') {
      naturalDocTop = parentDocTop;
    } else if (id === 'expertise') {
      const prevSibling = el.previousElementSibling as HTMLElement | null;
      naturalDocTop = parentDocTop + (prevSibling ? prevSibling.offsetHeight : cachedVh);
    } else if (id === 'projects' || id === 'about') {
      naturalDocTop = parentDocTop;
    } else if (id === 'reviews') {
      const nextSibling = el.nextElementSibling as HTMLElement | null;
      naturalDocTop = nextSibling
        ? computeNaturalDocTop(nextSibling) - height
        : computeNaturalDocTop(el);
    } else {
      naturalDocTop = computeNaturalDocTop(el);
    }

    let stickyTopPx = 0;
    if (id === 'expertise' && cachedVw >= 768) {
      stickyTopPx = Math.min(0, cachedVh - height);
    }

    nextSections.push({
      el,
      id,
      naturalDocTop,
      height,
      isStickyDesktop,
      isAlwaysSticky,
      stickyTopPx,
      parentDocTop,
      parentHeight,
    });
  });
  cachedSections = nextSections;

  const nextAnchors: { id: Route; docTop: number }[] = [];
  for (let i = 0; i < ROUTES.length; i++) {
    const id = ROUTES[i];
    if (id === 'home') {
      nextAnchors.push({ id, docTop: 0 });
      continue;
    }
    if (id === 'expertise') {
      const expSec = nextSections.find((s) => s.id === 'expertise');
      if (expSec) {
        nextAnchors.push({ id, docTop: expSec.naturalDocTop });
        continue;
      }
    }
    const anchorEl =
      document.getElementById(`${id}-scroll-anchor`) ??
      document.getElementById(id);
    if (anchorEl) {
      nextAnchors.push({
        id,
        docTop: computeNaturalDocTop(anchorEl),
      });
    }
  }
  cachedRouteAnchors = nextAnchors;

  evaluateSnapshot();
}

function evaluateSnapshot(): void {
  rafId = 0;
  if (typeof window === 'undefined') return;

  const scrollY = window.scrollY || 0;
  const vw = cachedVw;
  const vh = cachedVh;
  const isDesktop = vw >= 768;

  const navProbeY = vw < 1024 ? 32 : 38;
  const waProbeY = Math.max(0, vh - 44);

  let navTheme: Theme | null = null;
  let whatsappTheme: Theme | null = null;

  for (let i = 0; i < cachedSections.length; i++) {
    const sec = cachedSections[i];
    let top: number;
    if (sec.id === 'reviews') {
      const naturalBottom = sec.naturalDocTop + sec.height;
      const pinStartScroll =
        sec.height > vh ? naturalBottom - vh : sec.naturalDocTop;
      const pinEndScroll = pinStartScroll + vh;
      const pinnedTop = sec.height > vh ? vh - sec.height : 0;

      if (scrollY < pinStartScroll) {
        top = sec.naturalDocTop - scrollY;
      } else if (scrollY <= pinEndScroll) {
        top = pinnedTop;
      } else {
        top = sec.naturalDocTop + vh - scrollY;
      }
    } else if (sec.isAlwaysSticky || (sec.isStickyDesktop && isDesktop)) {
      const naturalTop = sec.naturalDocTop - scrollY;
      const maxStuckTop =
        sec.parentDocTop + sec.parentHeight - scrollY - sec.height;
      top =
        naturalTop > sec.stickyTopPx
          ? naturalTop
          : Math.min(sec.stickyTopPx, maxStuckTop);
    } else {
      top = sec.naturalDocTop - scrollY;
    }
    const bottom = top + sec.height;

    const attr = sec.el.getAttribute('data-section-theme');
    if (attr === 'light' || attr === 'dark') {
      if (top <= navProbeY && bottom > navProbeY) {
        navTheme = attr;
      }
      if (top <= waProbeY && bottom >= waProbeY) {
        whatsappTheme = attr;
      }
    }
  }

  const activationLine = 120;
  let activeRoute: Route = 'home';
  for (let i = 0; i < cachedRouteAnchors.length; i++) {
    const anchor = cachedRouteAnchors[i];
    if (anchor.docTop - scrollY <= activationLine) {
      activeRoute = anchor.id;
    }
  }
  if (scrollY >= cachedMaxScrollY - 2) {
    activeRoute = 'contact';
  }

  const scrollProgress =
    cachedMaxScrollY > 0
      ? Math.min(1, Math.max(0, scrollY / cachedMaxScrollY))
      : 0;

  currentSnapshot = {
    scrollY,
    scrolled: scrollY > 16,
    whatsappVisible: scrollY > 160,
    navTheme,
    whatsappTheme,
    activeRoute,
    scrollProgress,
  };

  listeners.forEach((fn) => fn(currentSnapshot));
}

function scheduleEvaluate(): void {
  if (rafId) return;
  rafId = window.requestAnimationFrame(evaluateSnapshot);
}

function ensureInitialized(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  refreshScrollProbeMetrics();
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      refreshScrollProbeMetrics();
    });
  });

  window.addEventListener('scroll', scheduleEvaluate, { passive: true });
  window.addEventListener(
    'resize',
    () => {
      refreshScrollProbeMetrics();
    },
    { passive: true },
  );

  try {
    ScrollTrigger.addEventListener('refresh', refreshScrollProbeMetrics);
  } catch {
    // Ignore if ScrollTrigger is not yet ready
  }

  if (typeof ResizeObserver !== 'undefined' && document.body) {
    let lastBodyHeight = document.body.offsetHeight;
    const ro = new ResizeObserver(() => {
      const nextHeight = document.body.offsetHeight;
      if (Math.abs(nextHeight - lastBodyHeight) >= 2) {
        lastBodyHeight = nextHeight;
        refreshScrollProbeMetrics();
      }
    });
    ro.observe(document.body);
  }
}

export function subscribeScrollProbe(
  listener: ScrollProbeListener,
): () => void {
  ensureInitialized();
  listeners.add(listener);
  listener(currentSnapshot);
  return () => {
    listeners.delete(listener);
  };
}

export function notifySectionThemeChanged(): void {
  scheduleEvaluate();
}
