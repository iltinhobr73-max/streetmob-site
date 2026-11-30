"use client";

import { m } from "motion/react";

import { EASE_OUT_EXPO } from "@/lib/motion";

/** Linha de LED que "acende" (desenha da esquerda para a direita) ao entrar na tela. */
export function LedLine({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  return (
    <m.span
      aria-hidden="true"
      className={`led block origin-left ${className}`}
      initial={{ scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.1, delay, ease: EASE_OUT_EXPO }}
    />
  );
}
