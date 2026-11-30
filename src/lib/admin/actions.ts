"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { isCategory } from "@/lib/catalog/filters";
import { STORAGE_BUCKET } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";

import { requireAdmin } from "./auth";
import type { ActionResult, BannerInput, ProductInput, SaleInput } from "./types";

const STATUS = ["disponivel", "vendido", "sob_encomenda"] as const;

/** Atualiza o site na hora (a vitrine lê o catálogo com a tag "catalogo"). */
function refreshSite() {
  updateTag("catalogo");
}

async function adminOrError() {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return { supabase: null, error: "Seu usuário não tem permissão de administrador." } as const;
  return { supabase, error: null } as const;
}

/** Converte erros do banco em mensagens que o dono da loja entende. */
function friendly(message: string, code?: string): string {
  if (code === "23505") return "Já existe um produto com esse endereço (slug). Troque o nome ou o slug.";
  if (code === "42501" || /row-level security/i.test(message)) return "Sem permissão para salvar. Saia e entre de novo no painel.";
  if (code === "23514") return "Algum valor está fora do permitido (ex.: preço negativo).";
  if (code === "42P01" || code === "PGRST205") return "Falta criar a tabela no banco: rode o arquivo supabase/vendas.sql no SQL Editor do Supabase.";
  return `Não foi possível salvar: ${message}`;
}

// ---------- Login ------------------------------------------------------------

/** Resultado do login: a mensagem de erro e o e-mail digitado (para não apagar o campo). */
export type SignInState = { error: string | null; email: string };

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Preencha o e-mail e a senha.", email };

  const supabase = await createSupabaseServer();
  if (!supabase) return { error: "O painel ainda não foi ligado ao banco (Supabase).", email };

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "E-mail ou senha incorretos.", email };

  if ((data.user.app_metadata as { role?: string })?.role !== "admin") {
    await supabase.auth.signOut();
    return { error: "Este e-mail não tem acesso ao painel. Peça para liberarem o acesso de administrador.", email };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSupabaseServer();
  await supabase?.auth.signOut();
  redirect("/admin/login");
}

// ---------- Produtos ---------------------------------------------------------

function cleanText(v: unknown): string | null {
  const t = typeof v === "string" ? v.trim() : "";
  return t ? t : null;
}

function cleanNumber(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function validateProduct(input: ProductInput): { row: Record<string, unknown> } | { error: string } {
  const nome = cleanText(input.nome);
  if (!nome) return { error: "Informe o nome do modelo." };
  const slug = cleanText(input.slug);
  if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return { error: "Endereço (slug) inválido: use só letras minúsculas, números e hífen." };
  if (!isCategory(input.categoria)) return { error: "Escolha a categoria." };
  const status = STATUS.includes(input.status as (typeof STATUS)[number]) ? input.status : "disponivel";

  const preco = cleanNumber(input.preco);
  const precoPromocional = cleanNumber(input.preco_promocional);
  if (precoPromocional !== null && preco !== null && precoPromocional >= preco) {
    return { error: "O preço promocional precisa ser menor que o preço normal." };
  }

  const fotos = (input.fotos ?? []).filter((f) => typeof f === "string" && f.length > 0).slice(0, 12);
  const cores = (input.cores ?? []).map((c) => c.trim()).filter(Boolean).slice(0, 12);
  const int = (v: unknown) => {
    const n = cleanNumber(v);
    return n === null ? null : Math.round(n);
  };

  return {
    row: {
      nome,
      slug,
      categoria: input.categoria,
      marca: cleanText(input.marca),
      preco,
      preco_promocional: precoPromocional,
      descricao: cleanText(input.descricao),
      fotos,
      destaque: Boolean(input.destaque),
      status,
      cores: cores.length ? cores : null,
      potencia_w: int(input.potencia_w),
      autonomia_km: int(input.autonomia_km),
      velocidade_max_kmh: int(input.velocidade_max_kmh),
      bateria: cleanText(input.bateria),
      tempo_recarga_h: cleanNumber(input.tempo_recarga_h),
      peso_kg: cleanNumber(input.peso_kg),
      aro: cleanText(input.aro),
    },
  };
}

export async function saveProduct(id: string | null, input: ProductInput): Promise<ActionResult> {
  const { supabase, error } = await adminOrError();
  if (!supabase) return { ok: false, error };

  const result = validateProduct(input);
  if ("error" in result) return { ok: false, error: result.error };

  const query = id
    ? supabase.from("produtos").update(result.row).eq("id", id).select("id").single()
    : supabase.from("produtos").insert(result.row).select("id").single();
  const { data, error: dbError } = await query;
  if (dbError) return { ok: false, error: friendly(dbError.message, dbError.code) };

  refreshSite();
  return { ok: true, id: data.id as string };
}

/** Caminho do arquivo no Storage a partir da URL pública (só fotos do nosso bucket). */
function storagePath(url: string): string | null {
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const { supabase, error } = await adminOrError();
  if (!supabase) return { ok: false, error };

  const { data, error: dbError } = await supabase.from("produtos").delete().eq("id", id).select("fotos").single();
  if (dbError) return { ok: false, error: friendly(dbError.message, dbError.code) };

  const paths = ((data?.fotos as string[] | null) ?? []).map(storagePath).filter((p): p is string => p !== null);
  if (paths.length) await supabase.storage.from(STORAGE_BUCKET).remove(paths);

  refreshSite();
  return { ok: true };
}

/** Alteração rápida na lista (destaque / situação) sem abrir o formulário. */
export async function quickUpdate(
  id: string,
  patch: { destaque?: boolean; status?: (typeof STATUS)[number] },
): Promise<ActionResult> {
  const { supabase, error } = await adminOrError();
  if (!supabase) return { ok: false, error };

  const row: Record<string, unknown> = {};
  if (typeof patch.destaque === "boolean") row.destaque = patch.destaque;
  if (patch.status && STATUS.includes(patch.status)) row.status = patch.status;
  if (!Object.keys(row).length) return { ok: false, error: "Nada para alterar." };

  const { error: dbError } = await supabase.from("produtos").update(row).eq("id", id);
  if (dbError) return { ok: false, error: friendly(dbError.message, dbError.code) };

  refreshSite();
  return { ok: true };
}

/** Apaga do Storage fotos enviadas mas descartadas no formulário (não salvas em nenhum produto). */
export async function discardUploads(urls: string[]): Promise<void> {
  const { supabase } = await adminOrError();
  if (!supabase) return;
  const paths = urls.map(storagePath).filter((p): p is string => p !== null);
  if (paths.length) await supabase.storage.from(STORAGE_BUCKET).remove(paths);
}

// ---------- Banners ----------------------------------------------------------

export async function saveBanner(id: string | null, input: BannerInput): Promise<ActionResult> {
  const { supabase, error } = await adminOrError();
  if (!supabase) return { ok: false, error };

  const titulo = cleanText(input.titulo);
  const imagem = cleanText(input.imagem_url);
  if (!titulo) return { ok: false, error: "Informe o título do banner." };
  if (!imagem) return { ok: false, error: "Envie a imagem do banner." };
  const link = cleanText(input.link);
  if (link && !link.startsWith("/") && !/^https?:\/\//.test(link)) {
    return { ok: false, error: 'O link deve começar com "/" (página do site) ou "https://".' };
  }

  const row = {
    titulo,
    imagem_url: imagem,
    subtitulo: cleanText(input.subtitulo),
    link,
    ordem: Math.round(cleanNumber(input.ordem) ?? 0),
    ativo: Boolean(input.ativo),
  };
  const query = id
    ? supabase.from("banners").update(row).eq("id", id).select("id").single()
    : supabase.from("banners").insert(row).select("id").single();
  const { data, error: dbError } = await query;
  if (dbError) return { ok: false, error: friendly(dbError.message, dbError.code) };

  refreshSite();
  return { ok: true, id: data.id as string };
}

export async function deleteBanner(id: string): Promise<ActionResult> {
  const { supabase, error } = await adminOrError();
  if (!supabase) return { ok: false, error };

  const { data, error: dbError } = await supabase.from("banners").delete().eq("id", id).select("imagem_url").single();
  if (dbError) return { ok: false, error: friendly(dbError.message, dbError.code) };

  const path = storagePath(String(data?.imagem_url ?? ""));
  if (path) await supabase.storage.from(STORAGE_BUCKET).remove([path]);

  refreshSite();
  return { ok: true };
}

// ---------- Vendas -----------------------------------------------------------

const PAYMENTS = ["pix", "cartao", "dinheiro", "financiamento", "outro"] as const;

export async function saveSale(id: string | null, input: SaleInput): Promise<ActionResult> {
  const { supabase, error } = await adminOrError();
  if (!supabase) return { ok: false, error };

  const nome = cleanText(input.produto_nome);
  if (!nome) return { ok: false, error: "Informe o que foi vendido." };
  const valor = cleanNumber(input.valor);
  if (valor === null) return { ok: false, error: "Informe o valor da venda." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.data ?? "")) return { ok: false, error: "Informe a data da venda." };
  const forma = PAYMENTS.includes(input.forma_pagamento) ? input.forma_pagamento : "outro";

  const row = {
    produto_id: input.produto_id || null,
    produto_nome: nome,
    valor,
    data: input.data,
    forma_pagamento: forma,
    observacao: cleanText(input.observacao),
  };
  const query = id
    ? supabase.from("vendas").update(row).eq("id", id).select("id").single()
    : supabase.from("vendas").insert(row).select("id").single();
  const { data, error: dbError } = await query;
  if (dbError) return { ok: false, error: friendly(dbError.message, dbError.code) };
  return { ok: true, id: data.id as string };
}

export async function deleteSale(id: string): Promise<ActionResult> {
  const { supabase, error } = await adminOrError();
  if (!supabase) return { ok: false, error };
  const { error: dbError } = await supabase.from("vendas").delete().eq("id", id);
  if (dbError) return { ok: false, error: friendly(dbError.message, dbError.code) };
  return { ok: true };
}
