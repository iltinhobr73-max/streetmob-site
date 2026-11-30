import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { defaultSettings, type StoreSettings } from "@/lib/storeSettingsDefaults";

export function whatsappUrl(message: string, settings: StoreSettings): string {
  return `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** Configuração pública; quando não há Supabase configurado, usa os dados atuais. */
export async function getStoreSettings(): Promise<StoreSettings> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("catalogo");
  if (process.env.CATALOG_SOURCE !== "supabase") return defaultSettings;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return defaultSettings;
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.from("configuracoes_loja").select("dados").eq("id", 1).maybeSingle();
  if (error) {
    // Migração ainda não aplicada: manter o site acessível.
    if (error.code === "42P01" || error.code === "PGRST205") return defaultSettings;
    throw new Error("Falha ao carregar as configurações da loja.");
  }
  if (!data?.dados || typeof data.dados !== "object" || Array.isArray(data.dados)) return defaultSettings;
  const raw = data.dados as Partial<StoreSettings>;
  const settings: StoreSettings = { ...defaultSettings };
  for (const key of Object.keys(defaultSettings) as (keyof StoreSettings)[]) {
    if (key === "hours") continue;
    if (typeof raw[key] === "string") (settings as unknown as Record<string, unknown>)[key] = raw[key];
  }
  if (Array.isArray(raw.hours) && raw.hours.length === 7) settings.hours = raw.hours;
  return settings;
}
