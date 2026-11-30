"use client";

import { m, useScroll, useTransform } from "motion/react";

import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

/** Ao rolar, o texto da abertura sobe e some mais rápido que a scooter (efeito de profundidade). */
export function HeroScrollFade({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduce = usePrefersReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, -120]);
  const opacity = useTransform(scrollY, [0, 380], [1, 0]);

  return (
    <m.div className={className} style={reduce ? undefined : { y, opacity }}>
      {children}
    </m.div>
  );
}
