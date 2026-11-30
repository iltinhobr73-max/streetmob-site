"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import { ProductGrid } from "@/components/product/ProductGrid";
import type { Product } from "@/lib/catalog/types";
import { useFavoriteIds } from "@/lib/favorites";

const noop = () => () => {};

export function FavoritesView({ products }: { products: Product[] }) {
  const ids = useFavoriteIds();
  // Os favoritos só existem no navegador: até montar, mostra um esqueleto.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const saved = products.filter((p) => ids.includes(p.id));

  if (!mounted) {
    return <div className="mt-12 h-64 animate-pulse rounded-[1.5rem] bg-graphite" aria-hidden="true" />;
  }

  if (!saved.length) {
    return (
      <div className="mt-12 flex flex-col items-center rounded-[1.5rem] border border-dashed border-steel px-6 py-20 text-center">
        <Heart size={36} className="text-volt" aria-hidden="true" />
        <h2 className="display mt-5 text-4xl text-chalk uppercase">Nenhum favorito ainda</h2>
        <p className="mt-3 max-w-[42ch] text-fog">
          Toque no coração dos modelos que chamarem sua atenção para comparar depois aqui.
        </p>
        <Link href="/modelos" className="btn btn-volt mt-7">
          Ver modelos
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mt-6 text-sm text-fog" aria-live="polite">
        {saved.length} {saved.length === 1 ? "modelo salvo" : "modelos salvos"} neste navegador
      </p>
      <h2 className="sr-only">Modelos salvos</h2>
      <ProductGrid products={saved} className="mt-6" />
    </>
  );
}
