import { effectivePrice, hasDiscount } from "@/lib/catalog/filters";
import type { Product } from "@/lib/catalog/types";
import { formatPrice } from "@/lib/format";

export function PriceTag({ product, size = "md" }: { product: Product; size?: "md" | "lg" }) {
  const atual = formatPrice(effectivePrice(product));
  const antigo = hasDiscount(product) ? formatPrice(product.preco) : undefined;
  const big = size === "lg";

  if (!atual) {
    return (
      <p className={`font-display font-extrabold text-chalk italic ${big ? "text-4xl" : "text-2xl"}`}>
        Consulte
        <span className="ml-2 align-middle font-sans text-sm font-normal text-fog not-italic">valor pelo WhatsApp</span>
      </p>
    );
  }

  return (
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      {antigo && (
        <span className={`text-fog line-through ${big ? "text-lg" : "text-sm"}`}>
          <span className="sr-only">De </span>
          {antigo}
        </span>
      )}
      <span className={`font-display font-extrabold tracking-tight italic ${antigo ? "text-volt-soft" : "text-chalk"} ${big ? "text-5xl" : "text-[1.75rem]"}`}>
        {antigo && <span className="sr-only">Por </span>}
        {atual}
      </span>
    </p>
  );
}
