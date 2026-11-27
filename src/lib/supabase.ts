import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export const isSupabaseConfigured = Boolean(
  rawUrl &&
    rawKey &&
    /^https?:\/\//i.test(rawUrl) &&
    !rawUrl.includes('your-project-ref') &&
    !rawKey.includes('your-supabase-anon-key')
);

function createSafeSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !rawUrl || !rawKey) return null;
  try {
    return createClient(rawUrl, rawKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    });
  } catch (err) {
    console.error('Supabase init failed:', err);
    return null;
  }
}

export const supabase: SupabaseClient | null = createSafeSupabaseClient();

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Format file harus JPG, PNG, atau WebP.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Ukuran foto maksimal 5 MB.';
  }
  return null;
}

export async function uploadReportPhoto(
  file: File,
  folder: 'reports' | 'repairs',
  userId: string
): Promise<{ path: string | null; error: string | null }> {
  const validationError = validateImageFile(file);
  if (validationError) {
    return { path: null, error: validationError };
  }

  if (!supabase) {
    const objectUrl = URL.createObjectURL(file);
    return { path: objectUrl, error: null };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg';
  const filePath = `${folder}/${userId}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error } = await supabase.storage.from('report-photos').upload(filePath, file, {
    contentType: file.type,
    upsert: false
  });

  if (error) {
    return { path: null, error: error.message };
  }

  return { path: filePath, error: null };
}

export async function resolvePhotoUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('blob:') || path.startsWith('data:')) {
    return path;
  }
  if (!supabase) return null;

  const { data, error } = await supabase.storage
    .from('report-photos')
    .createSignedUrl(path, 3600);

  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
