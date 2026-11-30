"use client";

import { m, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

const POSTER = "/video/poster.jpg";

// Luzes do chão e das paredes passando pela scooter em direção à câmera
// (ângulo a partir do fundo do túnel; 0° = para baixo). Elas nascem fora da
// silhueta da scooter e só correm para os lados e para baixo, como um túnel passando.
const SPEED_LINES = [50, 62, 75, 100, 116, -50, -62, -75, -100, -116].map((angle, i) => ({
  angle,
  delay: ((i * 3) % 10) * 0.12,
}));

// Faixas de luz no chão, passando por baixo da scooter.
const ROAD_DELAYS = [0, 0.3, 0.6];

/**
 * Cena da abertura: o vídeo toca uma vez (a garagem acende e a scooter entra)
 * e para de frente. A partir daí a scooter segue "andando em linha reta" sem
 * parar: luzes passam pelos lados, faixas de luz correm pelo chão e há uma leve
 * vibração de motor (só CSS, sem
 * outro vídeo). Ao rolar a página, a cena avança em profundidade.
 * Com "movimento reduzido" (ou autoplay bloqueado) mostra só a imagem estática.
 *
 * Posição e tamanho da cena: `.hero-stage` em globals.css.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = usePrefersReducedMotion();
  const [blocked, setBlocked] = useState(false);
  const [riding, setRiding] = useState(false);

  const { scrollY } = useScroll();
  const scale = useTransform(scrollY, [0, 700], [1, 1.18]);
  const y = useTransform(scrollY, [0, 700], [0, -90]);

  useEffect(() => {
    if (reduce) return;
    ref.current?.play().catch(() => setBlocked(true));
  }, [reduce]);

  const moving = (riding || blocked) && !reduce;

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {/* Brilho verde ambiente atrás da scooter (desktop) */}
      <div className="absolute inset-0 hidden bg-[radial-gradient(38%_55%_at_70%_62%,rgb(143_227_58/0.12),transparent_70%)] lg:block" />

      <m.div className="hero-stage" style={reduce ? undefined : { scale, y }}>
        <div className={`absolute inset-0 ${moving ? "hero-ride" : ""}`}>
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
              onEnded={() => setRiding(true)}
            >
              <source src="/video/intro.webm" type="video/webm" />
              <source src="/video/intro.mp4" type="video/mp4" />
            </video>
          )}
        </div>

        {moving && (
          <div className="hero-speed">
            {SPEED_LINES.map(({ angle, delay }) => (
              <span key={angle} className="line" style={{ ["--a" as string]: `${angle}deg`, animationDelay: `${delay}s` }} />
            ))}
            {ROAD_DELAYS.map((delay) => (
              <span key={delay} className="road" style={{ animationDelay: `${delay}s` }} />
            ))}
          </div>
        )}
      </m.div>
    </div>
  );
}
