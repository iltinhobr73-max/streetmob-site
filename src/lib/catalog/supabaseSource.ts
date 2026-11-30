import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { isCategory } from "./filters";
import type { CatalogSource } from "./source";
import type { Banner, Product, ProductSpecs, ProductStatus } from "./types";

/**
 * Fonte de dados PREPARADA para o Supabase (desligada por padrão).
 * Ative com CATALOG_SOURCE=supabase + as variáveis do .env.example.
 *
 * A estrutura das tabelas abaixo é PROVISÓRIA. Se o banco do painel admin
 * usar nomes diferentes, ajuste SOMENTE as funções mapRowToProduct() e
 * mapRowToBanner() e as constantes de tabela/colunas.
 */

const TABLE_PRODUCTS = "produtos";
const TABLE_BANNERS = "banners";
const STORAGE_BUCKET = "produtos";

/** Linha da tabela `produtos` como vem do banco (estrutura provisória). */
export interface ProdutoRow {
  id: string;
  slug: string;
  nome: string;
  categoria: string;
  marca: string | null;
  preco: number | string | null;
  preco_promocional: number | string | null;
  descricao: string | null;
  fotos: string[] | null;
  destaque: boolean | null;
  status: string | null;
  cores: string[] | null;
  potencia_w: number | null;
  autonomia_km: number | null;
  velocidade_max_kmh: number | null;
  bateria: string | null;
  tempo_recarga_h: number | null;
  peso_kg: number | null;
  aro: string | number | null;
  criado_em: string;
}

export interface BannerRow {
  id: string;
  imagem_url: string;
  titulo: string;
  subtitulo: string | null;
  link: string | null;
  ordem: number | null;
  ativo: boolean | null;
}

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Chave PÚBLICA de leitura. Preferir a "publishable key"; a "anon key" (legada) também funciona.
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "CATALOG_SOURCE=supabase, mas faltam NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (ou NEXT_PUBLIC_SUPABASE_ANON_KEY). Veja .env.example.",
    );
  }
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

/** Converte número que pode vir como string (tipo numeric do Postgres) e descarta valores inválidos. */
function num(value: number | string | null | undefined): number | undefined {
  if (value == null || value === "") return undefined;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function text(value: string | number | null | undefined): string | undefined {
  if (value == null) return undefined;
  const t = String(value).trim();
  return t ? t : undefined;
}

/** Aceita URL completa ou caminho dentro do bucket do Storage. */
function photoUrl(pathOrUrl: string): string {
  if (/^https?:\/\//.test(pathOrUrl) || pathOrUrl.startsWith("/")) return pathOrUrl;
  return getClient().storage.from(STORAGE_BUCKET).getPublicUrl(pathOrUrl).data.publicUrl;
}

const STATUS: ProductStatus[] = ["disponivel", "vendido", "sob_encomenda"];

/** ÚNICO ponto que conhece os nomes das colunas do banco. */
export function mapRowToProduct(row: ProdutoRow): Product | null {
  if (!isCategory(row.categoria)) return null; // categoria desconhecida: não exibe

  const specs: ProductSpecs = {
    potenciaW: num(row.potencia_w),
    autonomiaKm: num(row.autonomia_km),
    velocidadeMaxKmh: num(row.velocidade_max_kmh),
    bateria: text(row.bateria),
    tempoRecargaH: num(row.tempo_recarga_h),
    pesoKg: num(row.peso_kg),
    aro: text(row.aro),
  };
  const hasSpecs = Object.values(specs).some((v) => v !== undefined);

  return {
    id: String(row.id),
    slug: row.slug,
    nome: row.nome,
    categoria: row.categoria,
    marca: text(row.marca),
    preco: num(row.preco),
    precoPromocional: num(row.preco_promocional),
    fotos: (row.fotos ?? []).filter(Boolean).map(photoUrl),
    descricao: text(row.descricao),
    destaque: Boolean(row.destaque),
    status: STATUS.includes(row.status as ProductStatus) ? (row.status as ProductStatus) : "disponivel",
    cores: row.cores?.filter(Boolean),
    specs: hasSpecs ? specs : undefined,
    criadoEm: row.criado_em,
  };
}

export function mapRowToBanner(row: BannerRow): Banner {
  return {
    id: String(row.id),
    imagemUrl: photoUrl(row.imagem_url),
    titulo: row.titulo,
    subtitulo: text(row.subtitulo),
    link: text(row.link),
    ordem: row.ordem ?? 0,
  };
}

export const supabaseSource: CatalogSource = {
  async listProducts() {
    const { data, error } = await getClient().from(TABLE_PRODUCTS).select("*").returns<ProdutoRow[]>();
    if (error) throw new Error(`Supabase (${TABLE_PRODUCTS}): ${error.message}`);
    return (data ?? []).map(mapRowToProduct).filter((p): p is Product => p !== null);
  },
  async getProductBySlug(slug) {
    const { data, error } = await getClient()
      .from(TABLE_PRODUCTS)
      .select("*")
      .eq("slug", slug)
      .maybeSingle<ProdutoRow>();
    if (error) throw new Error(`Supabase (${TABLE_PRODUCTS}): ${error.message}`);
    return data ? mapRowToProduct(data) : null;
  },
  async listBanners() {
    const { data, error } = await getClient()
      .from(TABLE_BANNERS)
      .select("*")
      .eq("ativo", true)
      .returns<BannerRow[]>();
    if (error) throw new Error(`Supabase (${TABLE_BANNERS}): ${error.message}`);
    return (data ?? []).map(mapRowToBanner);
  },
};
