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

export function whatsappLink(message: string = store.whatsapp.defaultMessage): string {
  return `https://wa.me/${store.whatsapp.number}?text=${encodeURIComponent(message)}`;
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

export function productWhatsappLink(p: Product): string {
  return whatsappLink(
    `Olá, Streetmob! Vi no site e tenho interesse no modelo *${p.nome}* (${priceLabel(p)}). Ainda está disponível? ${productUrl(p.slug)}`,
  );
}
