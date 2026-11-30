"use client";

import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import type { Banner } from "@/lib/catalog/types";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const [autoplay] = useState(() => Autoplay({ delay: 6000, stopOnInteraction: false, stopOnMouseEnter: true }));
  const [emblaRef, embla] = useEmblaCarousel({ loop: true, duration: 32 }, [autoplay]);
  const [selected, setSelected] = useState(0);
  const reduce = usePrefersReducedMotion();
  // null = automático: troca sozinho, exceto para quem prefere menos movimento.
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const playing = userPlaying ?? !reduce;

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setSelected(embla.selectedScrollSnap());
    embla.on("select", onSelect);
    return () => {
      embla.off("select", onSelect);
    };
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    if (playing) autoplay.play();
    else autoplay.stop();
  }, [embla, autoplay, playing]);

  const togglePlay = useCallback(() => setUserPlaying(!playing), [playing]);

  if (!banners.length) return null;

  return (
    <section aria-roledescription="carrossel" aria-label="Novidades da Streetmob" className="bg-ink py-10">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[1.75rem] border border-steel bg-carbon">
          <div ref={emblaRef} className="overflow-hidden">
            <div className="flex touch-pan-y">
              {banners.map((b, i) => (
                <div
                  key={b.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} de ${banners.length}`}
                  className="relative min-w-0 flex-[0_0_100%]"
                >
                  <div className="relative grid md:min-h-[460px] md:grid-cols-[1fr_1.15fr] md:items-center">
                    <div className="relative aspect-[16/10] md:order-2 md:aspect-auto md:h-full md:min-h-[460px]">
                      <Image
                        src={b.imagemUrl}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 55vw, 100vw"
                        className="object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-[linear-gradient(180deg,transparent_60%,var(--color-carbon)_100%)] md:bg-[linear-gradient(90deg,var(--color-carbon)_0%,rgb(14_16_14/0)_40%)]"
                      />
                    </div>
                    <div className="relative z-10 px-6 pt-2 pb-20 sm:px-10 md:py-10 lg:p-14">
                      <span aria-hidden="true" className="led static mb-6 w-20" />
                      <h2 className="display max-w-[14ch] text-[clamp(2.2rem,5vw,3.75rem)] text-chalk uppercase">{b.titulo}</h2>
                      {b.subtitulo && <p className="mt-4 max-w-[40ch] text-lg text-fog">{b.subtitulo}</p>}
                      {b.link && (
                        <Link href={b.link} className="btn btn-volt mt-7" tabIndex={selected === i ? 0 : -1}>
                          Ver agora
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {banners.length > 1 && (
            <div className="absolute right-4 bottom-4 left-4 z-20 flex items-center justify-between gap-4 sm:right-6 sm:left-auto">
              <div className="flex items-center gap-1" role="group" aria-label="Escolher banner">
                {banners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-current={selected === i ? "true" : undefined}
                    aria-label={`Ir para o banner ${i + 1}`}
                    onClick={() => embla?.scrollTo(i)}
                    className="grid h-11 w-8 place-items-center"
                  >
                    <span
                      className={`block h-1 rounded-full transition-all duration-500 ${
                        selected === i ? "w-7 bg-volt shadow-[0_0_10px_rgb(143_227_58/0.9)]" : "w-3 bg-fog/50"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? "Pausar troca automática" : "Retomar troca automática"}
                  className="icon-btn"
                >
                  {playing ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button
                  type="button"
                  onClick={() => embla?.scrollPrev()}
                  aria-label="Banner anterior"
                  className="icon-btn"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => embla?.scrollNext()}
                  aria-label="Próximo banner"
                  className="icon-btn"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
