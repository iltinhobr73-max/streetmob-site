import "server-only";

import { redirect } from "next/navigation";

import { createSupabaseServer } from "@/lib/supabase/server";

/**
 * Garante que quem está acessando é administrador. Usar no começo de toda
 * página e ação do painel. (O banco também confere isso pelo RLS.)
 */
export async function requireAdmin() {
  const supabase = await createSupabaseServer();
  if (!supabase) redirect("/admin/login");

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/admin/login");

  const isAdmin = (claims.app_metadata as { role?: string } | undefined)?.role === "admin";
  return { supabase, email: (claims.email as string | undefined) ?? "", isAdmin };
}
