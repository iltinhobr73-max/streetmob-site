"use client";

import { ArrowUpRight } from "lucide-react";
import { scrollToElement } from "@/components/layout/SmoothScroll";

export function ExploreButton({ target }: { target: string }) {
  return (
    <a
      href={target}
      onClick={(e) => {
        e.preventDefault();
        scrollToElement(target);
      }}
      className="btn btn-volt min-h-13 w-full px-7 text-sm font-bold sm:w-auto"
    >
      Explorar modelos
      <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  );
}
