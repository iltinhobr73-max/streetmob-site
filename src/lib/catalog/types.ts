export const CATEGORIES = ["bicicleta", "scooter", "motinha"] as const;
export type Category = (typeof CATEGORIES)[number];

export type ProductStatus = "disponivel" | "vendido" | "sob_encomenda";

export interface ProductSpecs {
  potenciaW?: number;
  autonomiaKm?: number;
  velocidadeMaxKmh?: number;
  bateria?: string;
  tempoRecargaH?: number;
  pesoKg?: number;
  aro?: string;
}

export interface Product {
  id: string;
  slug: string;
  nome: string;
  categoria: Category;
  marca?: string;
  /** Preço em reais. Ausente = "Consulte". */
  preco?: number;
  precoPromocional?: number;
  /** URLs das fotos. A primeira é a capa. Pode vir vazio. */
  fotos: string[];
  descricao?: string;
  destaque: boolean;
  status: ProductStatus;
  cores?: string[];
  specs?: ProductSpecs;
  /** Data ISO 8601. */
  criadoEm: string;
}

export interface Banner {
  id: string;
  imagemUrl: string;
  titulo: string;
  subtitulo?: string;
  link?: string;
  ordem: number;
}

export interface CategoryInfo {
  slug: Category;
  nome: string;
  plural: string;
  descricao: string;
  imagem: string;
  total: number;
}

export type SortOrder = "destaques" | "menor-preco" | "maior-preco" | "recentes" | "nome";

export interface ProductFilters {
  categoria?: Category;
  busca?: string;
  precoMin?: number;
  precoMax?: number;
  ordem?: SortOrder;
  somenteDisponiveis?: boolean;
}
