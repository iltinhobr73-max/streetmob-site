"use client";

import { m, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";

import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

/** Imagem com parallax leve ao rolar (desligado com "movimento reduzido"). */
export function ParallaxImage({ src, alt, sizes, className = "" }: { src: string; alt: string; sizes: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <m.div style={reduce ? undefined : { y }} className="absolute -inset-y-[9%] inset-x-0">
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      </m.div>
    </div>
  );
}
