import { createContext, useContext, useMemo } from 'react';
import { localizeProjects, localizeServices, localizeTeam } from '@/data/content';
import { defaultContent } from '@/data/defaults';
import type { SiteContent } from '@/data/siteContent';
import { useLang } from '@/i18n';

export const SiteContentContext = createContext<SiteContent>(defaultContent);

export function useProjects() {
  const { lang } = useLang();
  const { projects } = useContext(SiteContentContext);
  return useMemo(() => localizeProjects(projects, lang), [projects, lang]);
}

export function useServices() {
  const { lang } = useLang();
  const { services } = useContext(SiteContentContext);
  return useMemo(() => localizeServices(services, lang), [services, lang]);
}

export function useTeam() {
  const { lang } = useLang();
  const { team } = useContext(SiteContentContext);
  return useMemo(() => localizeTeam(team, lang), [team, lang]);
}
