"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

import { useOverlay } from "@/components/layout/SmoothScroll";
import { FALLBACK_IMAGE } from "@/lib/catalog/filters";
import { EASE_OUT_EXPO } from "@/lib/motion";

export function Gallery({ fotos, nome, grayscale = false }: { fotos: string[]; nome: string; grayscale?: boolean }) {
  const images = fotos.length ? fotos : [FALLBACK_IMAGE];
  const multiple = images.length > 1;
  const [emblaRef, embla] = useEmblaCarousel({ loop: multiple });
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setIndex(embla.selectedScrollSnap());
    embla.on("select", onSelect);
    return () => {
      embla.off("select", onSelect);
    };
  }, [embla]);

  const go = useCallback(
    (i: number) => {
      const next = (i + images.length) % images.length;
      setIndex(next);
      embla?.scrollTo(next);
    },
    [embla, images.length],
  );

  // Lightbox: trava o scroll, Esc fecha e as setas do teclado navegam.
  useOverlay(lightbox, () => setLightbox(false), (e) => {
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  });

  const alt = (i: number) => `${nome}, foto ${i + 1} de ${images.length}`;

  return (
    <div>
      <div className="relative overflow-hidden rounded-[1.5rem] border border-steel bg-carbon">
        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex touch-pan-y">
            {images.map((src, i) => (
              <button
                key={`${src}-${i}`}
                type="button"
                onClick={() => setLightbox(true)}
                aria-label={`Ampliar ${alt(i)}`}
                className="relative aspect-[4/3] min-w-0 flex-[0_0_100%] cursor-zoom-in"
              >
                <Image
                  src={src}
                  alt={alt(i)}
                  fill
                  // A primeira foto é o maior elemento da página: pré-carregada já no <head>.
                  preload={i === 0}
                  loading={i === 0 ? undefined : "lazy"}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className={`object-contain ${grayscale ? "grayscale" : ""}`}
                />
              </button>
            ))}
          </div>
        </div>
        <span className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1.5 text-xs text-chalk backdrop-blur">
          <Expand size={14} aria-hidden="true" />
          {multiple ? `${index + 1} / ${images.length}` : "Ampliar"}
        </span>
        {multiple && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Foto anterior"
              className="icon-btn absolute top-1/2 left-3 -translate-y-1/2"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Próxima foto"
              className="icon-btn absolute top-1/2 right-3 -translate-y-1/2"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>

      {multiple && (
        <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5" aria-label="Miniaturas">
          {images.map((src, i) => (
            <li key={`${src}-thumb-${i}`}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`Ver ${alt(i)}`}
                aria-current={index === i}
                className={`relative block aspect-[4/3] w-full overflow-hidden rounded-xl border-2 transition-[border-color,opacity] ${
                  index === i ? "border-volt" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <Image src={src} alt="" fill sizes="120px" className={`object-cover ${grayscale ? "grayscale" : ""}`} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {lightbox && (
          <m.div
            role="dialog"
            aria-modal="true"
            aria-label={`Fotos de ${nome}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/95 p-4 backdrop-blur"
            onClick={() => setLightbox(false)}
          >
            <m.div
              key={index}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
              className="relative aspect-[4/3] w-full max-w-6xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image src={images[index]} alt={alt(index)} fill sizes="100vw" className="object-contain" />
            </m.div>
            <button
              type="button"
              autoFocus
              onClick={() => setLightbox(false)}
              aria-label="Fechar fotos"
              className="absolute top-4 right-4 grid size-12 place-items-center rounded-full bg-graphite text-chalk hover:text-volt"
            >
              <X size={24} />
            </button>
            {multiple && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    go(index - 1);
                  }}
                  aria-label="Foto anterior"
                  className="absolute bottom-6 left-1/2 grid size-12 -translate-x-[calc(100%+8px)] place-items-center rounded-full bg-graphite text-chalk hover:text-volt sm:top-1/2 sm:bottom-auto sm:left-4 sm:translate-x-0 sm:-translate-y-1/2"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    go(index + 1);
                  }}
                  aria-label="Próxima foto"
                  className="absolute bottom-6 left-1/2 grid size-12 translate-x-2 place-items-center rounded-full bg-graphite text-chalk hover:text-volt sm:top-1/2 sm:right-4 sm:bottom-auto sm:left-auto sm:translate-x-0 sm:-translate-y-1/2"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
