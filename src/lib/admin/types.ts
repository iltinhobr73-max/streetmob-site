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

export const PAYMENT_METHODS = {
  pix: "Pix",
  cartao: "Cartão",
  dinheiro: "Dinheiro",
  financiamento: "Financiamento",
  outro: "Outro",
} as const;
export type PaymentMethod = keyof typeof PAYMENT_METHODS;

export interface SaleRow {
  id: string;
  produto_id: string | null;
  produto_nome: string;
  valor: number | string;
  /** "AAAA-MM-DD" */
  data: string;
  forma_pagamento: PaymentMethod;
  observacao: string | null;
}

export type SaleInput = Omit<SaleRow, "id" | "valor"> & { valor: number | null };
