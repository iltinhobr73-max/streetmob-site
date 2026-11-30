import "server-only";

import { requireAdmin } from "./auth";
import type { AdminBanner, AdminProduct } from "./types";

// Leituras do painel: sempre ao vivo (sem cache), com a sessão do administrador.

export async function listProducts(): Promise<AdminProduct[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("produtos").select("*").order("criado_em", { ascending: false });
  if (error) throw new Error(`Não foi possível carregar os produtos: ${error.message}`);
  return (data ?? []) as AdminProduct[];
}

export async function getProduct(id: string): Promise<AdminProduct | null> {
  const { supabase } = await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await supabase.from("produtos").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Não foi possível carregar o produto: ${error.message}`);
  return data as AdminProduct | null;
}

export async function listBanners(): Promise<AdminBanner[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("banners").select("*").order("ordem", { ascending: true });
  if (error) throw new Error(`Não foi possível carregar os banners: ${error.message}`);
  return (data ?? []) as AdminBanner[];
}
