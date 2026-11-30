"use client";

import Lenis from "lenis";
import { useEffect, useEffectEvent } from "react";

import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

let instance: Lenis | null = null;
let locks = 0;

/**
 * Rola suavemente até um elemento. A folga para o cabeçalho fixo vem do
 * `scroll-margin-top` do próprio elemento (ex.: classe `scroll-mt-20`).
 */
export function scrollToElement(selector: string) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return;
  if (instance) instance.scrollTo(el, { duration: 1.2 });
  else el.scrollIntoView({ behavior: "smooth" });
}

/** Trava a rolagem da página (o Lenis rola via JavaScript, então também é pausado). */
function lockScroll(): () => void {
  locks += 1;
  document.documentElement.style.overflow = "hidden";
  instance?.stop();
  return () => {
    locks = Math.max(0, locks - 1);
    if (locks === 0) {
      document.documentElement.style.overflow = "";
      instance?.start();
    }
  };
}

/**
 * Comportamento comum de camadas em tela cheia (menu, galeria): enquanto
 * `open`, trava a rolagem da página e fecha com Esc. `onKey` recebe as demais teclas.
 */
export function useOverlay(open: boolean, onClose: () => void, onKey?: (e: KeyboardEvent) => void) {
  const handleKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else onKey?.(e);
  });

  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll();
    window.addEventListener("keydown", handleKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);
}

/**
 * Scroll suave (Lenis) no computador. Desligado no toque e quando o visitante
 * prefere menos movimento.
 * A posição ao trocar de página (topo ao abrir, posição anterior ao voltar)
 * fica a cargo do próprio Next.js.
 */
export function SmoothScroll() {
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    // Celular/tablet (toque) já tem rolagem suave nativa: sem Lenis, menos JavaScript rodando.
    if (reduce || window.matchMedia("(pointer: coarse)").matches) return;
    instance = new Lenis({ autoRaf: true, lerp: 0.12 });
    if (locks > 0) instance.stop();
    return () => {
      instance?.destroy();
      instance = null;
    };
  }, [reduce]);

  return null;
}
