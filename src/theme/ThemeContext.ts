import { createContext, useContext } from 'react';

export type Theme = 'light' | 'dark';

export type SectionId =
  | 'home'
  | 'expertise'
  | 'projects'
  | 'about'
  | 'contact'
  | 'footer';

export const THEME_STORAGE_KEY = 'articode-section-rhythm-v2';

/**
 * Art-directed default section theme distribution for ArtiCode:
 * - Header / Hero (`home`): Dark (#000000)
 * - Expert / Services (`expertise`): Light (#FFFFFF)
 * - Our Projects (`projects`): Dark (#000000)
 * - About, Stats & Team (`about`): Dark (#000000) / Light (#FFFFFF)
 * - Contact (`contact`): Dark (#000000)
 * - Footer (`footer`): Dark (#000000)
 */
export const SECTION_BASE_THEMES: Record<SectionId, Theme> = {
  home: 'dark',
  expertise: 'light',
  projects: 'dark',
  about: 'dark',
  contact: 'dark',
  footer: 'dark',
};

export function initialTheme(): Theme {
  return 'dark';
}

export function resolveSectionTheme(section: SectionId, globalPolarity: Theme): Theme {
  const base = SECTION_BASE_THEMES[section];
  if (globalPolarity === 'dark') {
    return base;
  }
  return base === 'dark' ? 'light' : 'dark';
}

export const ThemeContext = createContext<{
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  getSectionTheme: (section: SectionId) => Theme;
}>({
  theme: 'dark',
  setTheme: () => {},
  toggleTheme: () => {},
  getSectionTheme: (section) => SECTION_BASE_THEMES[section],
});

export function useTheme() {
  return useContext(ThemeContext);
}

export function useSectionTheme(section: SectionId): Theme {
  const { getSectionTheme } = useContext(ThemeContext);
  return getSectionTheme(section);
}
