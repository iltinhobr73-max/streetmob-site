"use client";

import { useSyncExternalStore } from "react";

/**
 * Favoritos salvos no navegador do visitante (localStorage).
 * Se o navegador bloquear o armazenamento, os favoritos funcionam só
 * enquanto a página estiver aberta.
 */
const KEY = "streetmob:favoritos";
const EMPTY: string[] = [];

let memory: string[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function read(): string[] {
  if (loaded) return memory;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    memory = Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : EMPTY;
  } catch {
    memory = EMPTY;
  }
  return memory;
}

// Outra aba alterou os favoritos: relê e avisa os componentes.
function onStorage(e: StorageEvent) {
  if (e.key !== KEY) return;
  loaded = false;
  notify();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function toggleFavorite(id: string) {
  const current = read();
  memory = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
  try {
    window.localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // Armazenamento indisponível: mantém só em memória.
  }
  notify();
}

/** Lista de ids favoritados (re-renderiza quando qualquer favorito muda). */
export function useFavoriteIds(): string[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Se um produto está favoritado (só re-renderiza quando ESTE produto muda). */
export function useIsFavorite(id: string): boolean {
  return useSyncExternalStore(
    subscribe,
    () => read().includes(id),
    () => false,
  );
}
