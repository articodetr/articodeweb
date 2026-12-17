import { MEDIA_BUCKET, db } from './db';

const MAX_BYTES = 10 * 1024 * 1024;
const RESIZABLE = /^image\/(jpeg|png|webp)$/;

/**
 * Scales an image down to `maxWidth` and re-encodes it as WebP, so a phone
 * photo does not ship megabytes to every visitor. Resolves null where the
 * browser cannot encode WebP.
 */
async function toWebp(file: File, maxWidth: number): Promise<Blob | null> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxWidth / bitmap.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85));
    return blob && blob.type === 'image/webp' ? blob : null;
  } finally {
    bitmap.close();
  }
}

const extensionOf = (type: string) =>
  ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif' })[
    type
  ] ?? 'bin';

/** Uploads an image to the media bucket and returns its public URL. */
export async function uploadImage(file: File, folder: string, maxWidth: number): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('الملف المختار ليس صورة.');

  let body: Blob = file;
  if (RESIZABLE.test(file.type)) {
    try {
      body = (await toWebp(file, maxWidth)) ?? file;
    } catch {
      body = file;
    }
  }
  if (body.size > MAX_BYTES) throw new Error('حجم الصورة أكبر من 10 ميغابايت.');

  const type = body.type || file.type;
  const random = Math.random().toString(36).slice(2, 8);
  const path = `${folder}/${Date.now()}-${random}.${extensionOf(type)}`;
  const storage = db().storage.from(MEDIA_BUCKET);
  const { error } = await storage.upload(path, body, {
    contentType: type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) {
    if (/bucket not found/i.test(error.message)) {
      throw new Error('مخزن الصور غير موجود. شغّل ملف الإعداد (migration) أولاً.');
    }
    throw new Error(error.message);
  }
  return storage.getPublicUrl(path).data.publicUrl;
}
