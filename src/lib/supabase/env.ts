/**
 * Endereço e chave PÚBLICA do Supabase (ficam visíveis no navegador por natureza).
 * Preferir a "publishable key"; a "anon key" (legada) também funciona.
 */
export function supabaseEnv(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? { url, key } : null;
}

/** Bucket público do Storage onde ficam as fotos dos produtos e banners. */
export const STORAGE_BUCKET = "produtos";
