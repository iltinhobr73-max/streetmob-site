import type { BannerRow, ProdutoRow } from "@/lib/catalog/supabaseSource";

/** Dados do formulário de produto (mesmos nomes das colunas do banco). */
export type ProductInput = Omit<ProdutoRow, "id" | "criado_em" | "preco" | "preco_promocional" | "aro"> & {
  preco: number | null;
  preco_promocional: number | null;
  aro: string | null;
};

export type BannerInput = Omit<BannerRow, "id" | "ordem" | "ativo"> & { ordem: number; ativo: boolean };

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

export type AdminProduct = ProdutoRow;
export type AdminBanner = BannerRow;
