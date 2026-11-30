"use client";

import { Heart } from "lucide-react";
import { m, useReducedMotion } from "motion/react";

import { toggleFavorite, useIsFavorite } from "@/lib/favorites";

export function FavoriteButton({ id, nome, className = "" }: { id: string; nome: string; className?: string }) {
  const reduce = useReducedMotion();
  const active = useIsFavorite(id);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(id);
      }}
      aria-pressed={active}
      aria-label={active ? `Remover ${nome} dos favoritos` : `Salvar ${nome} nos favoritos`}
      className={`grid size-11 place-items-center rounded-full bg-ink/70 backdrop-blur transition-colors hover:bg-ink ${
        active ? "text-volt" : "text-chalk"
      } ${className}`}
    >
      <m.span
        key={String(active)}
        initial={reduce || !active ? false : { scale: 0.4 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 15 }}
        className="grid place-items-center"
      >
        <Heart size={20} strokeWidth={2} fill={active ? "currentColor" : "none"} />
      </m.span>
    </button>
  );
}
