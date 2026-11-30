"use client";

import { ArrowUpRight } from "lucide-react";

export function ExploreButton({ target }: { target: string }) {
  return (
    <a
      href={target}
      className="btn btn-volt min-h-13 w-full px-7 text-sm font-bold sm:w-auto"
    >
      Explorar modelos
      <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  );
}
