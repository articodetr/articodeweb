import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToElement } from '@/lib/scroller';
import {
  refreshScrollProbeMetrics,
  subscribeScrollProbe,
} from '@/lib/scrollProbe';

gsap.registerPlugin(ScrollTrigger);

export type Route = 'home' | 'expertise' | 'projects' | 'about' | 'contact';
export type PageView = 'home' | 'contact' | 'not-found';

// Keep this in the same order as the sections in HomePage. The scroll spy
// walks the list top-to-bottom and lets the last section above the activation
// line win.
const routes: Route[] = ['home', 'expertise', 'projects', 'about', 'contact'];
const validHashes = new Set([
  '',
  'home',
  'expertise',
  'projects',
  'about',
  'contact',
  'team',
  'reviews',
]);

function getRelativePath(): string {
  if (typeof window === 'undefined') return '';
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  let pathname = window.location.pathname.replace(/\/+$/, '');
  if (base && pathname.startsWith(base)) {
    pathname = pathname.slice(base.length);
  }
  return pathname.replace(/^\/+/, '');
}

function isContactPageLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const relPath = getRelativePath();
  const hash = window.location.hash;
  return relPath === 'contact' || hash === '#/contact';
}

function isNotFoundLocation(): boolean {
  if (typeof window === 'undefined') return false;
  if (isContactPageLocation()) return false;

  const relPath = getRelativePath();
  if (relPath !== '' && relPath !== 'index.html') {
    return true;
  }

  const rawHash = window.location.hash;
  if (!rawHash || rawHash === '#') return false;
  const normalizedHash = rawHash.replace(/^#\/?/, '').toLowerCase();
  return !validHashes.has(normalizedHash);
}

function resolvePageView(): PageView {
  if (isContactPageLocation()) return 'contact';
  if (isNotFoundLocation()) return 'not-found';
  return 'home';
}

export function useRouter() {
  const [page, setPage] = useState<PageView>(() => resolvePageView());
  const [route, setRoute] = useState<Route>(() =>
    isContactPageLocation() ? 'contact' : parseHash(),
  );
  const pendingHomeScrollRef = useRef<Route | null>(null);

  useEffect(() => {
    const unsubscribeProbe = subscribeScrollProbe((snapshot) => {
      if (isContactPageLocation()) {
        setRoute((prev) => (prev === 'contact' ? prev : 'contact'));
        return;
      }
      if (isNotFoundLocation()) {
        return;
      }
      setRoute((prev) =>
        prev === snapshot.activeRoute ? prev : snapshot.activeRoute,
      );
    });

    const onHistoryNavigation = () => {
      const nextPage = resolvePageView();
      if (nextPage === 'contact') {
        setPage('contact');
        setRoute('contact');
        window.scrollTo({ top: 0, behavior: 'auto' });
        refreshScrollProbeMetrics();
        return;
      }

      if (nextPage === 'not-found') {
        setPage('not-found');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      const next = parseHash();
      setPage('home');
      setRoute(next);
      pendingHomeScrollRef.current = next;
    };

    const initialPage = resolvePageView();
    if (initialPage === 'contact') {
      setPage('contact');
      setRoute('contact');
      window.scrollTo({ top: 0, behavior: 'auto' });
      refreshScrollProbeMetrics();
    } else if (initialPage === 'not-found') {
      setPage('not-found');
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      const initial = parseHash();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          refreshScrollProbeMetrics();
          scrollToSection(initial, 'auto');
        });
      });
    }

    window.addEventListener('hashchange', onHistoryNavigation);
    window.addEventListener('popstate', onHistoryNavigation);

    return () => {
      unsubscribeProbe();
      window.removeEventListener('hashchange', onHistoryNavigation);
      window.removeEventListener('popstate', onHistoryNavigation);
    };
  }, []);

  // When returning from /contact or 404 to the homepage, wait for
  // HomePage sections to mount, refresh ScrollTrigger, and scroll to target.
  useEffect(() => {
    if (page !== 'home' || !pendingHomeScrollRef.current) return;
    const target = pendingHomeScrollRef.current;
    pendingHomeScrollRef.current = null;

    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        refreshScrollProbeMetrics();
        if (target === 'home') {
          window.scrollTo({ top: 0, behavior: 'auto' });
        } else {
          scrollToSection(target, prefersReducedMotion() ? 'auto' : 'smooth');
        }
      });
      return () => cancelAnimationFrame(raf2);
    });

    return () => cancelAnimationFrame(raf1);
  }, [page]);

  const openContactPage = useCallback(() => {
    if (typeof window !== 'undefined') {
      const currentPath = window.location.pathname.replace(/\/+$/, '');
      if (!currentPath.endsWith('/contact') || window.location.hash) {
        window.history.pushState(null, '', '/contact');
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setPage('contact');
    setRoute('contact');
  }, []);

  const navigate = useCallback((next: Route) => {
    if (resolvePageView() !== 'home') {
      const nextUrl = next === 'home' ? '/' : `/#${next}`;
      window.history.pushState(null, '', nextUrl);
      pendingHomeScrollRef.current = next;
      setPage('home');
      setRoute(next);
      return;
    }

    const hash = `#${next}`;
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash);
    }

    setRoute(next);
    scrollToSection(next, prefersReducedMotion() ? 'auto' : 'smooth');
  }, []);

  return { route, page, navigate, openContactPage };
}

function parseHash(): Route {
  const raw = window.location.hash.replace('#/', '').replace('#', '') as Route;
  return routes.includes(raw) ? raw : 'home';
}

function scrollToSection(route: Route, behavior: ScrollBehavior) {
  const section =
    document.getElementById(`${route}-scroll-anchor`) ??
    document.getElementById(route);
  if (!section) return;

  if (route === 'home' && section.parentElement) {
    scrollToElement(section.parentElement, behavior);
    return;
  }

  scrollToElement(section, behavior);
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}


