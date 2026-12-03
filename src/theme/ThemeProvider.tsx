import { useLayoutEffect, useCallback, type ReactNode } from 'react';
import {
  ThemeContext,
  initialTheme,
  resolveSectionTheme,
  type SectionId,
  type Theme,
} from './ThemeContext';

const FIXED_THEME: Theme = initialTheme();
const noop = () => {};

export function ThemeProvider({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    // Ensure html root does not hold a global `.dark` class that would override
    // light-themed sections via `(&:where(.dark, .dark *))`. Each section scopes its own theme.
    root.classList.remove('dark');
    const heroTheme = resolveSectionTheme('home', FIXED_THEME);
    root.setAttribute('data-hero-theme', heroTheme);
    root.style.colorScheme = heroTheme;

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', heroTheme === 'dark' ? '#000000' : '#FFFFFF');
    }

    const faviconLink = document.querySelector<HTMLLinkElement>('link#site-favicon, link[rel="icon"]');
    if (faviconLink) {
      const base = import.meta.env.BASE_URL || '/';
      faviconLink.href = `${base}${heroTheme === 'dark' ? 'logo_white.png' : 'logo_black.png'}`;
    }
  }, []);

  const getSectionTheme = useCallback(
    (section: SectionId): Theme => resolveSectionTheme(section, FIXED_THEME),
    []
  );

  return (
    <ThemeContext.Provider value={{ theme: FIXED_THEME, setTheme: noop, toggleTheme: noop, getSectionTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
