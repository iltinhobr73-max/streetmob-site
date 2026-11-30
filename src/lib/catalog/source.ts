import type { Banner, Product } from "./types";

/**
 * Contrato que toda fonte de dados do catálogo precisa cumprir: só entregar os
 * dados crus, já no formato interno (types.ts). Filtros, destaques e contagem
 * por categoria são calculados uma única vez em ./index.ts, para todas as fontes.
 *
 * Para ligar um banco novo (Supabase, Firebase, API própria...), crie um
 * arquivo que implemente esta interface e registre-o em ./index.ts.
 */
export interface CatalogSource {
  /** Todos os produtos (qualquer ordem). */
  listProducts(): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  /** Banners ativos, em qualquer ordem. */
  listBanners(): Promise<Banner[]>;
}
