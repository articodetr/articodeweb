import { createClient, type PostgrestError, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isConfigured = Boolean(url && anonKey);

/**
 * The dashboard's own client: unlike the public site's, it keeps the signed-in
 * session in localStorage (under its own key) so a reload stays signed in.
 */
const client: SupabaseClient | null = isConfigured
  ? createClient(url as string, anonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storageKey: 'articode-admin-auth',
      },
    })
  : null;

/** Only called below `AdminApp`, which renders nothing else when unconfigured. */
export function db(): SupabaseClient {
  if (!client) throw new Error('Supabase is not configured');
  return client;
}

export const MEDIA_BUCKET = 'site-media';

/** A Supabase/PostgREST error as a sentence for the dashboard. */
export function describeError(error: Pick<PostgrestError, 'message'> & { code?: string }): string {
  switch (error.code) {
    case '23505':
      return 'هذا المعرّف مستخدم من قبل. اختر معرّفاً آخر.';
    case '23514':
      return 'بعض القيم غير صالحة (تحقق من المعرّف واللون).';
    case '42501':
      return 'لا تملك صلاحية تنفيذ هذا الإجراء.';
    case '42P01':
    case 'PGRST205':
      return 'جداول المحتوى غير موجودة في قاعدة البيانات. شغّل ملف الإعداد (migration) أولاً.';
    default:
      break;
  }
  if (/failed to fetch|network/i.test(error.message)) {
    return 'تعذّر الاتصال بقاعدة البيانات. تحقق من الاتصال بالإنترنت.';
  }
  return error.message;
}
