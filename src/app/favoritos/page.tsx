import type { Metadata } from "next";

import { FavoritesView } from "@/components/catalog/FavoritesView";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Favoritos",
  description: "Os modelos que você salvou para comparar.",
  robots: { index: false, follow: true },
};

export default async function FavoritosPage() {
  const products = await getProducts();
  return (
    <div className="pt-28 pb-24 sm:pt-32">
      <div className="container-x">
        <h1 className="display text-[clamp(2.8rem,8vw,5.5rem)] text-chalk uppercase">Seus favoritos</h1>
        <FavoritesView products={products} />
      </div>
    </div>
  );
}
