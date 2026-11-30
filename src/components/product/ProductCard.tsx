"use client";

import Image from "next/image";
import Link from "next/link";
import { memo } from "react";

import { useStoreSettings } from "@/components/layout/StoreSettingsProvider";
import { WhatsAppIcon } from "@/components/icons";
import { CATEGORY_META, FALLBACK_IMAGE, hasDiscount } from "@/lib/catalog/filters";
import type { Product } from "@/lib/catalog/types";
import { productPath, productWhatsappLink } from "@/lib/format";

import { FavoriteButton } from "./FavoriteButton";
import { PriceTag } from "./PriceTag";
import { KeySpecs } from "./specs";

/** Cards sem animação 3D ou listeners de movimento: melhores no celular e desktop. */
export const ProductCard = memo(function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const settings = useStoreSettings();
  const sold = product.status === "vendido";
  const cover = product.fotos[0] ?? FALLBACK_IMAGE;
  const discount = hasDiscount(product) && product.preco && product.precoPromocional
    ? Math.round((1 - product.precoPromocional / product.preco) * 100) : 0;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-steel bg-graphite transition-colors duration-200 hover:border-volt/50">
      <div className="relative aspect-[4/3] overflow-hidden bg-carbon">
        <Image
          src={cover}
          alt={`${product.nome}, ${CATEGORY_META[product.categoria].nome.toLowerCase()} elétrica`}
          fill
          priority={eager}
          loading={eager ? undefined : "lazy"}
          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
          className={`object-contain ${sold ? "grayscale" : ""}`}
        />
        <div className="absolute top-3 left-3 z-20 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-volt px-2.5 py-1 text-xs font-bold text-ink">{CATEGORY_META[product.categoria].nome}</span>
          {discount > 0 && !sold && <span className="rounded-full bg-chalk px-2.5 py-1 text-xs font-bold text-ink">-{discount}%</span>}
          {product.status === "sob_encomenda" && <span className="rounded-full bg-ink/80 px-2.5 py-1 text-xs font-semibold text-chalk">Sob encomenda</span>}
        </div>
        {sold && <span className="absolute inset-x-0 bottom-0 z-20 bg-signal/90 py-1.5 text-center text-sm font-bold tracking-widest text-ink">VENDIDO</span>}
        <FavoriteButton id={product.id} nome={product.nome} className="absolute top-2 right-2 z-20" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          {product.marca && <p className="text-sm text-fog">{product.marca}</p>}
          <h3 className="display text-[1.7rem] text-chalk">
            <Link href={productPath(product.slug)} className="outline-none after:absolute after:inset-0 after:z-[15] after:content-[''] focus-visible:after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-volt">
              {product.nome}
            </Link>
          </h3>
        </div>
        <KeySpecs specs={product.specs} />
        <div className="mt-auto pt-1"><PriceTag product={product} /></div>
        {sold ? (
          <p className="relative z-20 flex min-h-11 items-center justify-center rounded-full border border-steel text-sm text-fog">Este modelo já foi vendido</p>
        ) : (
          <a href={productWhatsappLink(product, settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn btn-volt relative z-20 min-h-11 w-full" aria-label={`Consultar modelo ${product.nome} no WhatsApp`}>
            <WhatsAppIcon size={18} /> Consultar modelo
          </a>
        )}
      </div>
    </article>
  );
});
