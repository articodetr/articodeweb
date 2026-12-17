import { useEffect, useState, type ReactNode } from 'react';
import { defaultContent } from '@/data/defaults';
import {
  normalizeList,
  normalizeProject,
  normalizeService,
  normalizeTeamMember,
  type SiteContent,
} from '@/data/siteContent';
import { supabase } from '@/lib/supabase';
import { SiteContentContext } from './siteContentContext';

const CACHE_KEY = 'articode-site-content-v1';

/**
 * The last content fetched from Supabase, so returning visitors see current
 * content on first paint instead of the built-in copy.
 */
function readCache(): Partial<SiteContent> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return {};
    const cached = parsed as Record<string, unknown>;
    const result: Partial<SiteContent> = {};
    if (Array.isArray(cached.projects)) result.projects = normalizeList(cached.projects, normalizeProject);
    if (Array.isArray(cached.team)) result.team = normalizeList(cached.team, normalizeTeamMember);
    if (Array.isArray(cached.services)) result.services = normalizeList(cached.services, normalizeService);
    return result;
  } catch {
    return {};
  }
}

function writeCache(content: SiteContent) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(content));
  } catch {
    /* storage unavailable or full */
  }
}

/**
 * Serves projects, team and services to the site. Renders the cached (or
 * built-in) content at once, then swaps in the published content from
 * Supabase. A table that cannot be read keeps what is already shown, so the
 * site never goes blank when the database is down or not set up yet.
 */
export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(() => ({ ...defaultContent, ...readCache() }));

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let cancelled = false;

    const published = (table: string) =>
      client
        .from(table)
        .select('*')
        .eq('published', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

    Promise.all([published('projects'), published('team_members'), published('services')])
      .then(([projects, team, services]) => {
        if (cancelled) return;
        const next: Partial<SiteContent> = {};
        if (!projects.error) next.projects = normalizeList(projects.data, normalizeProject);
        if (!team.error) next.team = normalizeList(team.data, normalizeTeamMember);
        if (!services.error) next.services = normalizeList(services.data, normalizeService);
        if (Object.keys(next).length === 0) return;
        setContent((prev) => {
          const merged = { ...prev, ...next };
          writeCache(merged);
          return merged;
        });
      })
      .catch(() => {
        /* network failure: keep the content already on screen */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return <SiteContentContext.Provider value={content}>{children}</SiteContentContext.Provider>;
}
