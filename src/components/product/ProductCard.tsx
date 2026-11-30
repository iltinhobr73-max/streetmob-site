"use client";

import { m, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { memo, useRef } from "react";

import { useStoreSettings } from "@/components/layout/StoreSettingsProvider";
import { WhatsAppIcon } from "@/components/icons";
import { CATEGORY_META, FALLBACK_IMAGE, hasDiscount } from "@/lib/catalog/filters";
import type { Product } from "@/lib/catalog/types";
import { productPath, productWhatsappLink } from "@/lib/format";

import { FavoriteButton } from "./FavoriteButton";
import { PriceTag } from "./PriceTag";
import { KeySpecs } from "./specs";

const TILT = 7; // graus

/** `eager`: pré-carrega a foto (use só no primeiro card visível da página). */
export const ProductCard = memo(function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const settings = useStoreSettings();
  const reduce = useReducedMotion();
  const rect = useRef<DOMRect | null>(null);
  const rx = useSpring(useMotionValue(0), { stiffness: 220, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 220, damping: 20 });
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const glow = useMotionTemplate`radial-gradient(420px circle at ${glowX}% ${glowY}%, rgb(143 227 58 / 0.14), transparent 60%)`;

  const sold = product.status === "vendido";
  const cover = product.fotos[0] ?? FALLBACK_IMAGE;
  const discount =
    hasDiscount(product) && product.preco && product.precoPromocional
      ? Math.round((1 - product.precoPromocional / product.preco) * 100)
      : 0;

  // Inclinação 3D só com mouse (desktop) e sem "movimento reduzido".
  const onPointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    rect.current = e.currentTarget.getBoundingClientRect(); // mede uma vez por entrada do mouse
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const r = rect.current;
    if (reduce || e.pointerType !== "mouse" || !r) return;
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * TILT * 2);
    rx.set(-(py - 0.5) * TILT * 2);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <m.article
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      whileTap={reduce ? undefined : { scale: 0.985 }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-steel bg-graphite transition-[border-color,box-shadow] duration-300 hover:border-volt/60 hover:shadow-[0_0_0_1px_rgb(143_227_58/0.25),0_20px_50px_-20px_rgb(143_227_58/0.45)]"
    >
      <m.div aria-hidden="true" style={{ background: glow }} className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative aspect-[4/3] overflow-hidden bg-carbon">
        <Image
          src={cover}
          alt={`${product.nome}, ${CATEGORY_META[product.categoria].nome.toLowerCase()} elétrica`}
          fill
          preload={eager}
          loading={eager ? undefined : "lazy"}
          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
          className={`object-contain transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] ${sold ? "grayscale" : ""}`}
        />
        <div className="absolute top-3 left-3 z-20 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-volt px-2.5 py-1 text-xs font-bold text-ink">
            {CATEGORY_META[product.categoria].nome}
          </span>
          {discount > 0 && !sold && (
            <span className="rounded-full bg-chalk px-2.5 py-1 text-xs font-bold text-ink">-{discount}%</span>
          )}
          {product.status === "sob_encomenda" && (
            <span className="rounded-full bg-ink/80 px-2.5 py-1 text-xs font-semibold text-chalk backdrop-blur">Sob encomenda</span>
          )}
        </div>
        {sold && (
          <span className="absolute inset-x-0 bottom-0 z-20 bg-signal/90 py-1.5 text-center font-display text-lg font-extrabold tracking-[0.2em] text-ink italic">
            VENDIDO
          </span>
        )}
        <FavoriteButton id={product.id} nome={product.nome} className="absolute top-2 right-2 z-20" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          {product.marca && <p className="text-sm text-fog">{product.marca}</p>}
          <h3 className="display text-[1.7rem] text-chalk">
            <Link
              href={productPath(product.slug)}
              className="outline-none after:absolute after:inset-0 after:z-[15] after:content-[''] focus-visible:after:rounded-[1.25rem] focus-visible:after:outline-2 focus-visible:after:outline-volt"
            >
              {product.nome}
            </Link>
          </h3>
        </div>
        <KeySpecs specs={product.specs} />
        <div className="mt-auto pt-1">
          <PriceTag product={product} />
        </div>
        {sold ? (
          <p className="relative z-20 flex min-h-11 items-center justify-center rounded-full border border-steel text-sm text-fog">
            Este modelo já foi vendido
          </p>
        ) : (
          <a
            href={productWhatsappLink(product, settings.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-volt relative z-20 min-h-11 w-full"
            aria-label={`Consultar modelo ${product.nome} no WhatsApp`}
          >
            <WhatsAppIcon size={18} />
            Consultar modelo
          </a>
        )}
      </div>
    </m.article>
  );
});
