import { publicAsset } from '@/lib/publicAsset';

/**
 * Content images are either files bundled under /public (stored as a relative
 * path such as `projects/foo.jpg`) or uploads stored as a full URL.
 */
export function resolveMedia(path: string | null | undefined): string {
  if (!path) return '';
  if (/^(https?:)?\/\//i.test(path) || /^(data|blob):/i.test(path)) return path;
  return publicAsset(path);
}
