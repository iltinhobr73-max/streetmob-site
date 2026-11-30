import { Reveal, RevealItem } from "@/components/ui/Reveal";
import type { Product } from "@/lib/catalog/types";

import { ProductCard } from "./ProductCard";

export const COLUMNS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
} as const;

/** Grade de produtos que entra em cascata ao rolar. */
export function ProductGrid({
  products,
  className = "",
  columns = 4,
}: {
  products: Product[];
  className?: string;
  /** Máximo de colunas no desktop. */
  columns?: keyof typeof COLUMNS;
}) {
  return (
    <Reveal stagger as="ul" className={`grid gap-5 ${COLUMNS[columns]} ${className}`}>
      {products.map((p) => (
        <RevealItem as="li" key={p.id}>
          <ProductCard product={p} />
        </RevealItem>
      ))}
    </Reveal>
  );
}

export function ProductGridSkeleton() {
  return (
    <ul className={`grid gap-5 ${COLUMNS[4]}`} aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-[1.25rem] border border-steel bg-graphite">
          <div className="aspect-[4/3] animate-pulse bg-carbon" />
          <div className="space-y-3 p-5">
            <div className="h-7 w-2/3 animate-pulse rounded bg-steel/60" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-steel/40" />
            <div className="h-8 w-1/3 animate-pulse rounded bg-steel/60" />
            <div className="h-11 animate-pulse rounded-full bg-steel/40" />
          </div>
        </li>
      ))}
    </ul>
  );
}
