"use client";

import { m, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

const POSTER = "/video/poster.jpg";

/**
 * Cena da abertura: o vídeo toca uma vez (a garagem acende e a scooter surge)
 * e para no último quadro. Depois disso a cena continua viva: o farol "respira"
 * e a câmera se aproxima devagar. Ao rolar a página, a scooter avança em
 * profundidade. Com "movimento reduzido" (ou autoplay bloqueado) mostra a
 * imagem estática, sem nenhum desses efeitos.
 *
 * Posição e tamanho da cena: classe `.hero-stage` em globals.css.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = usePrefersReducedMotion();
  const [blocked, setBlocked] = useState(false);
  const [ended, setEnded] = useState(false);
  const showImage = reduce || blocked;

  const { scrollY } = useScroll();
  const scale = useTransform(scrollY, [0, 700], [1, 1.18]);
  const y = useTransform(scrollY, [0, 700], [0, -90]);

  useEffect(() => {
    if (reduce) return;
    ref.current?.play().catch(() => setBlocked(true));
  }, [reduce]);

  // Os efeitos "vivos" começam quando o vídeo termina (ou já com a imagem estática).
  const alive = ended || blocked;

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {/* Brilho verde ambiente atrás da scooter (desktop) */}
      <div className="absolute inset-0 hidden bg-[radial-gradient(38%_55%_at_70%_62%,rgb(143_227_58/0.12),transparent_70%)] lg:block" />

      <m.div className="hero-stage" style={reduce ? undefined : { scale, y }}>
        <div className={`relative h-full w-full ${alive && !reduce ? "hero-drift" : ""}`}>
          {showImage ? (
            <Image src={POSTER} alt="" fill sizes="(min-width: 1024px) 60vh, 100vw" className="object-cover" />
          ) : (
            <video
              ref={ref}
              className="absolute inset-0 h-full w-full object-cover"
              muted
              playsInline
              preload="metadata"
              disablePictureInPicture
              onEnded={() => setEnded(true)}
            >
              <source src="/video/intro.webm" type="video/webm" />
              <source src="/video/intro.mp4" type="video/mp4" />
            </video>
          )}

          {/* Farol: brilho que pulsa sobre o farol da scooter (41,4% × 48,2% do quadro) */}
          <span className={`hero-headlight ${alive || showImage ? "is-on" : ""}`} />
          <span className={`hero-flare ${alive || showImage ? "is-on" : ""}`} />
        </div>
      </m.div>
    </div>
  );
}
