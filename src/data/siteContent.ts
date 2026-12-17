/**
 * Shapes of the editable site content (projects, team, services) as stored in
 * Supabase and edited from the admin dashboard. Bilingual text is kept as
 * `{ en, ar }` objects so a row maps one-to-one onto these types.
 *
 * Everything read from the network or from localStorage goes through the
 * `normalize*` functions below, so a malformed row can never crash the site.
 */

export type Localized = { en: string; ar: string };

export type ProjectRecord = {
  id: string;
  sort_order: number;
  published: boolean;
  name: Localized;
  category: Localized;
  blurb: Localized;
  tags: Localized[];
  /** Either a path under /public (e.g. `projects/foo.jpg`) or a full URL. */
  image: string;
  /** Optional WebP rendition of `image`, served first where supported. */
  image_webp: string | null;
  /** Deep brand hue of the client (#rrggbb), used to tint the project card. */
  tint: string;
  link: string;
  metric: { value: Localized; label: Localized };
  year: string;
  duration: Localized;
  stack: string[];
  results: { value: string; label: Localized }[];
};

export type TeamMemberRecord = {
  id: string;
  sort_order: number;
  published: boolean;
  name: Localized;
  role: Localized;
  initials: string;
  /** Either a path under /public or a full URL; null shows the initials card. */
  image: string | null;
};

export type ServiceRecord = {
  id: string;
  sort_order: number;
  published: boolean;
  title: Localized;
  tagline: Localized;
  description: Localized;
  /** Name of an icon in `@/lib/serviceIcons`. */
  icon: string;
  features: Localized[];
};

export type SiteContent = {
  projects: ProjectRecord[];
  team: TeamMemberRecord[];
  services: ServiceRecord[];
};

export const DEFAULT_TINT = '#1f262e';

export const emptyLocalized = (): Localized => ({ en: '', ar: '' });

/** Text in the requested language, falling back to the other one when empty. */
export function pick(value: Localized, lang: 'en' | 'ar'): string {
  return value[lang] || value[lang === 'ar' ? 'en' : 'ar'] || '';
}

type Obj = Record<string, unknown>;

const isObj = (value: unknown): value is Obj =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const str = (value: unknown): string => (typeof value === 'string' ? value : '');

const num = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : 0;

export function localized(value: unknown): Localized {
  const o = isObj(value) ? value : {};
  return { en: str(o.en), ar: str(o.ar) };
}

const localizedList = (value: unknown): Localized[] =>
  Array.isArray(value) ? value.map(localized) : [];

const stringList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];

const HEX = /^#[0-9a-f]{6}$/i;

export function normalizeProject(raw: unknown): ProjectRecord | null {
  if (!isObj(raw) || !str(raw.id)) return null;
  const metric = isObj(raw.metric) ? raw.metric : {};
  const tint = str(raw.tint);
  return {
    id: str(raw.id),
    sort_order: num(raw.sort_order),
    published: raw.published !== false,
    name: localized(raw.name),
    category: localized(raw.category),
    blurb: localized(raw.blurb),
    tags: localizedList(raw.tags),
    image: str(raw.image),
    image_webp: str(raw.image_webp) || null,
    tint: HEX.test(tint) ? tint : DEFAULT_TINT,
    link: str(raw.link),
    metric: { value: localized(metric.value), label: localized(metric.label) },
    year: str(raw.year),
    duration: localized(raw.duration),
    stack: stringList(raw.stack),
    results: Array.isArray(raw.results)
      ? raw.results.map((r) => {
          const o = isObj(r) ? r : {};
          return { value: str(o.value), label: localized(o.label) };
        })
      : [],
  };
}

export function normalizeTeamMember(raw: unknown): TeamMemberRecord | null {
  if (!isObj(raw) || !str(raw.id)) return null;
  return {
    id: str(raw.id),
    sort_order: num(raw.sort_order),
    published: raw.published !== false,
    name: localized(raw.name),
    role: localized(raw.role),
    initials: str(raw.initials),
    image: str(raw.image) || null,
  };
}

export function normalizeService(raw: unknown): ServiceRecord | null {
  if (!isObj(raw) || !str(raw.id)) return null;
  return {
    id: str(raw.id),
    sort_order: num(raw.sort_order),
    published: raw.published !== false,
    title: localized(raw.title),
    tagline: localized(raw.tagline),
    description: localized(raw.description),
    icon: str(raw.icon),
    features: localizedList(raw.features),
  };
}

export function normalizeList<T>(rows: unknown, normalize: (row: unknown) => T | null): T[] {
  if (!Array.isArray(rows)) return [];
  return rows.map(normalize).filter((row): row is T => row !== null);
}

/** Two initials from a name, e.g. "Jalal Al-Omari" → "JA". */
export function initialsFrom(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}
