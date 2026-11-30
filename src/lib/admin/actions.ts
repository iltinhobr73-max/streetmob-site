"use server";

import { updateTag } from "next/cache";
import { supabaseEnv } from "@/lib/supabase/env";
import type { StoreSettings } from "@/lib/storeSettingsDefaults";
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
  if (code === "42P01" || code === "PGRST205") return "Falta criar uma tabela no banco: rode os arquivos supabase/vendas.sql e supabase/configuracoes.sql no SQL Editor do Supabase.";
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
  if (fotos.some((f) => !f.startsWith("/") && !/^https:\/\//.test(f))) return { error: "Foto inválida. Envie a imagem pelo painel." };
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
  const env = supabaseEnv();
  if (!env) return null;
  try {
    const parsed = new URL(url);
    if (parsed.origin !== new URL(env.url).origin) return null;
    const prefix = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
    if (!parsed.pathname.startsWith(prefix)) return null;
    const path = decodeURIComponent(parsed.pathname.slice(prefix.length));
    // Só arquivos criados pelo upload do painel; nunca remover fotos antigas ou externas.
    return /^(produtos|banners)\/\d{4}\/[0-9a-f-]{36}\.(?:webp|png|jpe?g)$/i.test(path) ? path : null;
  } catch {
    return null;
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const { supabase, error } = await adminOrError();
  if (!supabase) return { ok: false, error };

  const { data: removed, error: dbError } = await supabase.from("produtos").delete().eq("id", id).select("fotos").single();
  if (dbError) return { ok: false, error: friendly(dbError.message, dbError.code) };

  // Apaga do Storage só as fotos que nenhum outro produto (ex.: duplicado), banner ou logo usa.
  await removeIfUnused(supabase, (removed?.fotos as string[] | null) ?? []);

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
  await removeIfUnused(supabase, urls);
}

type AdminClient = NonNullable<Awaited<ReturnType<typeof adminOrError>>["supabase"]>;

/** Remove do Storage as imagens da lista que não estão em uso em nenhum produto, banner ou logo. */
async function removeIfUnused(supabase: AdminClient, urls: string[]): Promise<void> {
  const paths = urls.map(storagePath).filter((p): p is string => p !== null);
  if (!paths.length) return;
  // Nunca apagar uma imagem atualmente referenciada por um produto ou banner.
  const [products, banners, settings] = await Promise.all([
    supabase.from("produtos").select("fotos"),
    supabase.from("banners").select("imagem_url"),
    supabase.from("configuracoes_loja").select("dados").eq("id", 1).maybeSingle(),
  ]);
  // Tabela de configurações ainda não criada = não há logo enviada; qualquer outro erro: na dúvida, preservar.
  const settingsMissing = settings.error?.code === "42P01" || settings.error?.code === "PGRST205";
  if (products.error || banners.error || (settings.error && !settingsMissing)) return;
  const used = new Set<string>();
  for (const product of products.data ?? []) {
    for (const url of product.fotos ?? []) {
      const path = storagePath(url);
      if (path) used.add(path);
    }
  }
  for (const banner of banners.data ?? []) {
    const path = storagePath(banner.imagem_url);
    if (path) used.add(path);
  }
  const logo = (settings.data?.dados as { logoUrl?: string } | null)?.logoUrl;
  if (logo) {
    const logoPath = storagePath(logo);
    if (logoPath) used.add(logoPath);
  }
  const safe = paths.filter((p) => !used.has(p));
  if (safe.length) await supabase.storage.from(STORAGE_BUCKET).remove(safe);
}

/** Duplica cadastro e referências de fotos sem modificar os arquivos originais. */
export async function duplicateProduct(id: string): Promise<ActionResult> {
  const { supabase, error } = await adminOrError();
  if (!supabase) return { ok: false, error };
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, error: "Produto inválido." };
  const { data: original, error: readError } = await supabase.from("produtos").select("*").eq("id", id).single();
  if (readError || !original) return { ok: false, error: "Produto não encontrado." };

  const { id: _id, criado_em: _created, atualizado_em: _updated, ...copy } = original;
  void _id; void _created; void _updated;
  // Slug com sufixo único: cópia nunca sobrescreve o produto original.
  const slug = `${String(original.slug).slice(0, 100)}-copia-${crypto.randomUUID().slice(0, 8)}`;
  const { data, error: dbError } = await supabase.from("produtos")
    .insert({ ...copy, slug, nome: `${original.nome} (cópia)`, destaque: false })
    .select("id").single();
  if (dbError) return { ok: false, error: friendly(dbError.message, dbError.code) };
  refreshSite();
  return { ok: true, id: data.id as string };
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
  if (link && (!link.startsWith("/") || link.startsWith("//")) && !/^https:\/\//.test(link)) {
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

  const { data: removed, error: dbError } = await supabase.from("banners").delete().eq("id", id).select("imagem_url").single();
  if (dbError) return { ok: false, error: friendly(dbError.message, dbError.code) };

  // Não apaga imagem compartilhada com outros banners/produtos/logo.
  if (removed?.imagem_url) await removeIfUnused(supabase, [removed.imagem_url as string]);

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

/** Dados públicos da loja, persistidos em uma única linha com RLS de administrador. */
export async function saveStoreSettings(input: StoreSettings): Promise<ActionResult> {
  const { supabase, error } = await adminOrError();
  if (!supabase) return { ok: false, error };
  const values = { ...input };
  const required = ["name", "description", "whatsapp", "address", "heroTitle"] as const;
  for (const field of required) {
    if (typeof values[field] !== "string" || !values[field].trim()) {
      return { ok: false, error: "Preencha os dados obrigatórios da loja." };
    }
  }
  values.whatsapp = values.whatsapp.replace(/\D/g, "");
  if (!/^\d{10,15}$/.test(values.whatsapp)) return { ok: false, error: "WhatsApp inválido. Use DDI + DDD + número." };
  for (const key of ["instagramUrl", "mapsUrl", "reviewUrl"] as const) {
    const value = values[key].trim();
    if (!value) continue;
    try {
      const url = new URL(value);
      if (url.protocol !== "https:") throw new Error();
    } catch {
      return { ok: false, error: `O campo ${key} precisa de um link HTTPS válido.` };
    }
  }
  if (values.logoUrl !== "/img/logo.png" && !storagePath(values.logoUrl)) {
    return { ok: false, error: "Para alterar a logo, envie a imagem pelo painel." };
  }
  if (!Array.isArray(values.hours) || values.hours.length < 1 || values.hours.length > 7) {
    return { ok: false, error: "Horários inválidos." };
  }
  const seen = new Set<number>();
  for (const h of values.hours) {
    if (!h || typeof h.label !== "string" || !Array.isArray(h.days) || !h.days.length) return { ok: false, error: "Dia ou horário inválido." };
    for (const day of h.days) {
      if (!Number.isInteger(day) || day < 0 || day > 6 || seen.has(day)) return { ok: false, error: "Dias da semana duplicados ou inválidos." };
      seen.add(day);
    }
    const validTime = (t: string | null) => t === null || /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
    if (!validTime(h.open) || !validTime(h.close) || Boolean(h.open) !== Boolean(h.close)) {
      return { ok: false, error: "Informe abertura e fechamento juntos, ou deixe ambos vazios." };
    }
    if (h.open && h.close && h.open >= h.close) return { ok: false, error: "Abertura precisa ser anterior ao fechamento." };
  }
  if (seen.size !== 7) return { ok: false, error: "Configure todos os sete dias da semana." };
  const { error: dbError } = await supabase.from("configuracoes_loja")
    .upsert({ id: 1, dados: values, atualizado_em: new Date().toISOString() }, { onConflict: "id" });
  if (dbError) return { ok: false, error: friendly(dbError.message, dbError.code) };
  refreshSite();
  return { ok: true };
}
