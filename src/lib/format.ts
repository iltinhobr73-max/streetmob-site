import { store } from "@/config/store";

import { effectivePrice } from "./catalog/filters";
import type { Category, Product } from "./catalog/types";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** "R$ 5.490,00". Retorna undefined para valores vazios, zero ou inválidos. */
export function formatPrice(value: number | undefined): string | undefined {
  if (value == null || !Number.isFinite(value) || value <= 0) return undefined;
  return brl.format(value);
}

/** Preço para exibir em textos ("Consulte" quando não houver preço). */
export function priceLabel(p: Product): string {
  return formatPrice(effectivePrice(p)) ?? "Consulte";
}

export function whatsappLink(message: string = store.whatsapp.defaultMessage, number: string = store.whatsapp.number): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Endereço completo (com domínio) para um caminho do site. */
export function absoluteUrl(path: string): string {
  return path.startsWith("http") ? path : `${store.siteUrl}${path}`;
}

export function productPath(slug: string): string {
  return `/modelos/${slug}`;
}

export function productUrl(slug: string): string {
  return absoluteUrl(productPath(slug));
}

export function categoryPath(categoria: Category): string {
  return `/modelos?categoria=${categoria}`;
}

export function productWhatsappLink(p: Product, number?: string): string {
  return whatsappLink(
    `Olá! Tenho interesse no veículo *${p.nome}* (${priceLabel(p)}). Gostaria de saber mais sobre disponibilidade e condições de pagamento. ${productUrl(p.slug)}`,
    number,
  );
}
