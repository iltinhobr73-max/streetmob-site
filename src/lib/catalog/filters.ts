/**
 * Funções puras do catálogo (sem acesso a dados). Podem ser usadas tanto no
 * servidor quanto em componentes de cliente.
 */
import {
  CATEGORIES,
  type Category,
  type Product,
  type ProductFilters,
  type SortOrder,
} from "./types";

export const CATEGORY_META: Record<
  Category,
  { nome: string; plural: string; descricao: string; imagem: string }
> = {
  bicicleta: {
    nome: "Bicicleta",
    plural: "Bicicletas",
    descricao: "Pedal assistido para subir ladeira sem chegar suado.",
    imagem: "/mock/bike-urbana-verde-1.webp",
  },
  scooter: {
    nome: "Scooter",
    plural: "Scooters",
    descricao: "Assoalho livre, baú e conforto para o dia a dia na cidade.",
    imagem: "/mock/scooter-branca-1.webp",
  },
  motinha: {
    nome: "Motinha",
    plural: "Motinhas",
    descricao: "Compacta, econômica e pronta para o trajeto curto.",
    imagem: "/mock/motinha-grafite-1.webp",
  },
};

export const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: "destaques", label: "Destaques" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
  { value: "recentes", label: "Mais recentes" },
  { value: "nome", label: "Nome: A a Z" },
];

export const FALLBACK_IMAGE = "/mock/sem-foto.webp";

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && (CATEGORIES as readonly string[]).includes(value);
}

export function isSortOrder(value: unknown): value is SortOrder {
  return SORT_OPTIONS.some((o) => o.value === value);
}

/** Preço que o cliente paga (promocional, se for menor que o normal). */
export function effectivePrice(p: Product): number | undefined {
  if (p.precoPromocional != null && (p.preco == null || p.precoPromocional < p.preco)) {
    return p.precoPromocional;
  }
  return p.preco;
}

export function hasDiscount(p: Product): boolean {
  return p.preco != null && p.precoPromocional != null && p.precoPromocional < p.preco;
}

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

const statusWeight = (p: Product) => (p.status === "vendido" ? 1 : 0);

export function applyFilters(products: Product[], filtros: ProductFilters = {}): Product[] {
  const { categoria, busca, precoMin, precoMax, ordem = "destaques", somenteDisponiveis } = filtros;
  const termo = busca ? normalize(busca) : "";

  const list = products.filter((p) => {
    if (categoria && p.categoria !== categoria) return false;
    if (somenteDisponiveis && p.status === "vendido") return false;
    const price = effectivePrice(p);
    if (precoMin !== undefined && (price === undefined || price < precoMin)) return false;
    if (precoMax !== undefined && (price === undefined || price > precoMax)) return false;
    if (termo) {
      const alvo = normalize(`${p.nome} ${p.marca ?? ""} ${CATEGORY_META[p.categoria].nome}`);
      if (!alvo.includes(termo)) return false;
    }
    return true;
  });

  const byDate = (a: Product, b: Product) => b.criadoEm.localeCompare(a.criadoEm);
  // Sem preço vai para o fim nas ordenações por preço.
  const price = (p: Product, fallback: number) => effectivePrice(p) ?? fallback;

  const compare: Record<SortOrder, (a: Product, b: Product) => number> = {
    destaques: (a, b) => Number(b.destaque) - Number(a.destaque) || byDate(a, b),
    "menor-preco": (a, b) => price(a, Infinity) - price(b, Infinity),
    "maior-preco": (a, b) => price(b, -Infinity) - price(a, -Infinity),
    recentes: byDate,
    nome: (a, b) => a.nome.localeCompare(b.nome, "pt-BR"),
  };

  // Vendidos sempre no fim da lista.
  return list.sort((a, b) => statusWeight(a) - statusWeight(b) || compare[ordem](a, b));
}

/**
 * Filtros do catálogo <-> query string da URL (?categoria=scooter&ordem=menor-preco&busca=...&disponiveis=1).
 * Valores inválidos são ignorados; valores padrão não aparecem na URL.
 */
function parsePriceParam(value: string | null): number | undefined {
  if (!value || !/^\\d+(?:\\.\\d{1,2})?$/.test(value)) return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 100000000 ? n : undefined;
}

export function filtersFromParams(params: URLSearchParams) {
  const categoria = params.get("categoria");
  const ordem = params.get("ordem");
  return {
    categoria: isCategory(categoria) ? categoria : undefined,
    ordem: isSortOrder(ordem) ? ordem : ("destaques" as SortOrder),
    busca: params.get("busca") ?? "",
    somenteDisponiveis: params.get("disponiveis") === "1",
    precoMin: parsePriceParam(params.get("min")),
    precoMax: parsePriceParam(params.get("max")),
  };
}

export function filtersToParams(f: ProductFilters): string {
  const params = new URLSearchParams();
  if (f.categoria) params.set("categoria", f.categoria);
  if (f.ordem && f.ordem !== "destaques") params.set("ordem", f.ordem);
  if (f.busca?.trim()) params.set("busca", f.busca.trim());
  if (f.somenteDisponiveis) params.set("disponiveis", "1");
  if (f.precoMin !== undefined && Number.isFinite(f.precoMin)) params.set("min", String(f.precoMin));
  if (f.precoMax !== undefined && Number.isFinite(f.precoMax)) params.set("max", String(f.precoMax));
  return params.toString();
}
