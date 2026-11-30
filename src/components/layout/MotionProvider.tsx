"use client";

import { LazyMotion, MotionConfig } from "motion/react";

// O código das animações é baixado só depois da primeira pintura da página,
// deixando o carregamento inicial mais leve.
const loadFeatures = () => import("./motionFeatures").then((mod) => mod.default);

/** Animações carregadas sob demanda + respeito à preferência por menos movimento. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
