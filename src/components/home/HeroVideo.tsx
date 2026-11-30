"use client";

import { m, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

const POSTER = "/video/poster.jpg";
const VIDEO_CLASS = "absolute inset-0 h-full w-full object-cover";

/**
 * Cena da abertura: `intro` toca uma vez (a garagem acende e a scooter surge) e
 * emenda sem corte em `loop`, em que a câmera gira devagar ao redor da scooter
 * sem parar. Ao rolar a página, a scooter avança em profundidade.
 * Com "movimento reduzido" (ou autoplay bloqueado) mostra a imagem estática.
 *
 * Posição e tamanho da cena: classe `.hero-stage` em globals.css.
 */
export function HeroVideo() {
  const intro = useRef<HTMLVideoElement>(null);
  const loop = useRef<HTMLVideoElement>(null);
  const reduce = usePrefersReducedMotion();
  const [blocked, setBlocked] = useState(false);
  const [looping, setLooping] = useState(false);

  const { scrollY } = useScroll();
  const scale = useTransform(scrollY, [0, 700], [1, 1.18]);
  const y = useTransform(scrollY, [0, 700], [0, -90]);

  useEffect(() => {
    if (reduce) return;
    intro.current?.play().then(
      () => {
        // Com a entrada já tocando, começa a baixar o loop para emendar sem espera.
        if (loop.current) loop.current.preload = "auto";
      },
      () => setBlocked(true),
    );
  }, [reduce]);

  const startLoop = () => {
    loop.current?.play().then(
      () => setLooping(true),
      () => undefined, // se falhar, fica parado no último quadro da entrada
    );
  };

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {/* Brilho verde ambiente atrás da scooter (desktop) */}
      <div className="absolute inset-0 hidden bg-[radial-gradient(38%_55%_at_70%_62%,rgb(143_227_58/0.12),transparent_70%)] lg:block" />

      <m.div className="hero-stage" style={reduce ? undefined : { scale, y }}>
        {reduce || blocked ? (
          <Image src={POSTER} alt="" fill sizes="(min-width: 1024px) 60vh, 100vw" className="object-cover" />
        ) : (
          <>
            <video ref={loop} className={VIDEO_CLASS} muted playsInline loop preload="none" disablePictureInPicture>
              <source src="/video/loop.webm" type="video/webm" />
              <source src="/video/loop.mp4" type="video/mp4" />
            </video>
            <video
              ref={intro}
              className={`${VIDEO_CLASS} ${looping ? "invisible" : ""}`}
              muted
              playsInline
              preload="metadata"
              disablePictureInPicture
              onEnded={startLoop}
            >
              <source src="/video/intro.webm" type="video/webm" />
              <source src="/video/intro.mp4" type="video/mp4" />
            </video>
          </>
        )}
      </m.div>
    </div>
  );
}
