import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { supabaseEnv } from "./env";

/**
 * Cliente do Supabase com a sessão de quem está logado (cookies). Criar um novo
 * a cada requisição. As permissões reais são garantidas pelo RLS do banco.
 */
export async function createSupabaseServer() {
  const env = supabaseEnv();
  if (!env) return null;
  const cookieStore = await cookies();
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Chamado durante a renderização de uma página: o proxy.ts renova a sessão.
        }
      },
    },
  });
}
