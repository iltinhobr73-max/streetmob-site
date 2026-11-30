"use client";

import { scrollToElement } from "@/components/layout/SmoothScroll";

export function ExploreButton({ target }: { target: string }) {
  return (
    <a
      href={target}
      onClick={(e) => {
        e.preventDefault();
        scrollToElement(target);
      }}
      className="btn display min-h-14 animate-pulse-glow bg-ink/40 px-8 text-xl tracking-wide text-chalk uppercase backdrop-blur-sm hover:bg-volt hover:text-ink"
    >
      [ Explorar modelos ]
    </a>
  );
}
