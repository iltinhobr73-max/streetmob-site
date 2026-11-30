"use client";

import { m, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

const POSTER = "/video/poster.jpg";

/**
 * Cena da abertura: o vídeo toca uma vez (a garagem acende e a scooter entra) e,
 * no final, desacelera em câmera lenta até parar de frente (a desaceleração já
 * está no próprio arquivo de vídeo). Ao rolar a página, a cena avança em
 * profundidade. Com "movimento reduzido" (ou autoplay bloqueado) mostra só a
 * imagem estática.
 *
 * Posição e tamanho da cena: `.hero-stage` em globals.css.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = usePrefersReducedMotion();
  const [blocked, setBlocked] = useState(false);

  const { scrollY } = useScroll();
  const scale = useTransform(scrollY, [0, 700], [1, 1.18]);
  const y = useTransform(scrollY, [0, 700], [0, -90]);

  useEffect(() => {
    if (reduce) return;
    ref.current?.play().catch(() => setBlocked(true));
  }, [reduce]);

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {/* Brilho verde ambiente atrás da scooter (desktop) */}
      <div className="absolute inset-0 hidden bg-[radial-gradient(38%_55%_at_70%_62%,rgb(143_227_58/0.12),transparent_70%)] lg:block" />

      <m.div className="hero-stage" style={reduce ? undefined : { scale, y }}>
        {reduce || blocked ? (
          <Image src={POSTER} alt="" fill sizes="(min-width: 1024px) 60vh, 100vw" className="object-cover" />
        ) : (
          <video
            ref={ref}
            className="absolute inset-0 h-full w-full object-cover"
            muted
            playsInline
            preload="metadata"
            disablePictureInPicture
          >
            <source src="/video/intro.webm" type="video/webm" />
            <source src="/video/intro.mp4" type="video/mp4" />
          </video>
        )}
      </m.div>
    </div>
  );
}
