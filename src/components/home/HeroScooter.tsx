"use client";

import { m, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

const SRC = "/img/gts.webp"; // foto real da GTS da loja, recortada (fundo transparente)

/**
 * Cena da abertura feita em código sobre a foto real (sem vídeo):
 * o holofote acende, a scooter entra deslizando e para, o farol acende e um
 * reflexo de luz percorre a carenagem de tempos em tempos. No desktop há um
 * parallax leve com o mouse; ao rolar, a scooter se aproxima.
 * Com "movimento reduzido", tudo aparece direto no estado final (CSS global).
 * Estilos: bloco "Cena da scooter na abertura" em globals.css.
 */
export function HeroScooter() {
  const reduce = usePrefersReducedMotion();
  // O reflexo da carenagem usa a foto original como máscara (mais um download):
  // só entra depois da abertura, para não disputar banda com o carregamento da página.
  const [sheen, setSheen] = useState(false);
  useEffect(() => {
    if (reduce) return;
    const id = window.setTimeout(() => setSheen(true), 1300);
    return () => window.clearTimeout(id);
  }, [reduce]);

  // Rolagem: a scooter se aproxima e sobe um pouco.
  const { scrollY } = useScroll();
  const scrollScale = useTransform(scrollY, [0, 700], [1, 1.08]);
  const scrollY2 = useTransform(scrollY, [0, 700], [0, -60]);

  // Mouse (desktop): scooter e fundo andam em sentidos opostos, no máximo ~10px.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });
  const bgX = useTransform(sx, (v) => -v * 0.6);
  const bgY = useTransform(sy, (v) => -v * 0.6);

  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      mx.set(((e.clientX / window.innerWidth) - 0.5) * 20);
      my.set(((e.clientY / window.innerHeight) - 0.5) * 12);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, mx, my]);

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {/* Fundo: holofote de cima, piso de concreto escuro e linhas de LED discretas */}
      <m.div className="hero-spot absolute inset-0" style={reduce ? undefined : { x: bgX, y: bgY }}>
        <div className="absolute inset-0 bg-[radial-gradient(42%_60%_at_50%_30%,rgb(255_255_255/0.10),transparent_70%)] lg:bg-[radial-gradient(30%_62%_at_70%_32%,rgb(255_255_255/0.11),transparent_70%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[26%] bg-[linear-gradient(180deg,transparent,rgb(30_34_30/0.55)_35%,var(--color-ink))] lg:h-[24%]" />
        <span className="led top-[30%] right-[4%] w-[22%] -rotate-[8deg] opacity-40" />
        <span className="led top-[40%] right-[10%] hidden w-[14%] -rotate-[8deg] opacity-25 lg:block" />
      </m.div>

      <m.div className="hero-stage" style={reduce ? undefined : { scale: scrollScale, y: scrollY2, x: sx }}>
        <div className="scooter-enter absolute inset-0">
          <div className="scooter-shadow" />
          <Image src={SRC} alt="" fill sizes="(min-width: 1024px) 48vh, 44vh" className="object-contain" />
          <div className="scooter-reflection">
            <Image src={SRC} alt="" fill sizes="(min-width: 1024px) 48vh, 44vh" className="object-contain" />
          </div>
          {sheen && <div className="scooter-sheen" />}
          <div className="scooter-headlight" />
        </div>
      </m.div>
    </div>
  );
}
