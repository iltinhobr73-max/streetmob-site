import "server-only";

import { requireAdmin } from "./auth";
import type { AdminBanner, AdminProduct, SaleRow } from "./types";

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

/** Vendas dos últimos 12 meses até o mês escolhido (inclusive), mais recentes primeiro. */
export async function listSales(year: number, month: number): Promise<{ sales: SaleRow[]; missingTable: boolean }> {
  const { supabase } = await requireAdmin();
  const from = new Date(Date.UTC(year, month - 12, 1)).toISOString().slice(0, 10);
  const to = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from("vendas")
    .select("*")
    .gte("data", from)
    .lt("data", to)
    .order("data", { ascending: false })
    .order("criado_em", { ascending: false });
  // Tabela ainda não criada (rodar supabase/vendas.sql).
  if (error && (error.code === "42P01" || error.code === "PGRST205")) return { sales: [], missingTable: true };
  if (error) throw new Error(`Não foi possível carregar as vendas: ${error.message}`);
  return { sales: (data ?? []) as SaleRow[], missingTable: false };
}
