import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { applyFilters, CATEGORY_META } from "./filters";
import { mockSource } from "./mockSource";
import type { CatalogSource } from "./source";
import { supabaseSource } from "./supabaseSource";
import { CATEGORIES, type CategoryInfo, type ProductFilters } from "./types";

/**
 * PONTO ÚNICO de acesso aos dados do catálogo. Páginas e componentes só
 * buscam dados por aqui. A fonte é escolhida pela variável CATALOG_SOURCE:
 *   - "mock" (padrão): dados de exemplo de ./mockSource.ts
 *   - "supabase": banco do painel administrativo (./supabaseSource.ts)
 */
const sources: Record<string, CatalogSource> = {
  mock: mockSource,
  supabase: supabaseSource,
};

function source(): CatalogSource {
  const name = process.env.CATALOG_SOURCE || "mock";
  const selected = sources[name];
  if (!selected) {
    throw new Error(`CATALOG_SOURCE="${name}" inválido. Use: ${Object.keys(sources).join(", ")}.`);
  }
  return selected;
}

/**
 * Cache: o que o dono cadastrar no painel aparece no site em até ~60 s.
 * O site serve a versão em cache e atualiza em segundo plano a cada 60 s.
 */
function catalogCache() {
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag("catalogo");
}

// ---------- Leituras do banco (com cache) ----------

async function allProducts() {
  "use cache";
  catalogCache();
  return source().listProducts();
}

export async function getProductBySlug(slug: string) {
  "use cache";
  catalogCache();
  return source().getProductBySlug(slug);
}

export async function getBanners() {
  "use cache";
  catalogCache();
  return [...(await source().listBanners())].sort((a, b) => a.ordem - b.ordem);
}

// ---------- Derivados (regras do site, iguais para qualquer fonte) ----------

export async function getProducts(filtros?: ProductFilters) {
  return applyFilters(await allProducts(), filtros);
}

/** Produtos marcados como destaque e ainda à venda. */
export async function getFeatured() {
  return (await allProducts()).filter((p) => p.destaque && p.status !== "vendido");
}

export async function getCategories(): Promise<CategoryInfo[]> {
  const all = await allProducts();
  return CATEGORIES.map((slug) => ({
    slug,
    ...CATEGORY_META[slug],
    imagem: all.find((p) => p.categoria === slug && p.status !== "vendido" && p.fotos[0])?.fotos[0] ?? CATEGORY_META[slug].imagem,
    total: all.filter((p) => p.categoria === slug).length,
  }));
}

export type * from "./types";
