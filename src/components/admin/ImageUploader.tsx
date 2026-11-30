"use client";

import { ChevronLeft, ChevronRight, ImagePlus, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useId, useState } from "react";

import { uploadImage } from "@/lib/admin/image";

/**
 * Envio de fotos: escolhe várias de uma vez (galeria ou câmera do celular),
 * reduz e envia; permite reordenar (a primeira é a capa) e remover.
 * `onUploaded` informa cada URL enviada (para limpar se o formulário for cancelado).
 */
export function ImageUploader({
  value,
  onChange,
  onUploaded,
  folder,
  max = 12,
  multiple = true,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  onUploaded?: (url: string) => void;
  folder: "produtos" | "banners";
  max?: number;
  multiple?: boolean;
}) {
  const inputId = useId();
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    const list = Array.from(files).slice(0, Math.max(0, max - value.length));
    if (!list.length) {
      setError(`Limite de ${max} foto${max > 1 ? "s" : ""}.`);
      return;
    }
    setBusy(list.length);
    let urls = value;
    for (const file of list) {
      try {
        const url = await uploadImage(file, folder);
        onUploaded?.(url);
        urls = multiple ? [...urls, url] : [url];
        onChange(urls);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Falha ao enviar a foto.");
      } finally {
        setBusy((n) => n - 1);
      }
    }
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    [next[from], next[to]] = [next[to], next[from]];
    onChange(next);
  };

  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {value.map((url, i) => (
          <li key={url} className="relative overflow-hidden rounded-xl border border-steel bg-carbon">
            <div className="relative aspect-[4/3]">
              <Image src={url} alt={`Foto ${i + 1}`} fill sizes="200px" className="object-contain" />
            </div>
            {multiple && i === 0 && (
              <span className="absolute top-2 left-2 rounded-full bg-volt px-2 py-0.5 text-xs font-bold text-ink">Capa</span>
            )}
            <div className="flex items-center justify-between gap-1 p-1.5">
              {multiple ? (
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Mover foto ${i + 1} para a esquerda`} className="icon-btn disabled:opacity-30">
                    <ChevronLeft size={16} />
                  </button>
                  <button type="button" onClick={() => move(i, i + 1)} disabled={i === value.length - 1} aria-label={`Mover foto ${i + 1} para a direita`} className="icon-btn disabled:opacity-30">
                    <ChevronRight size={16} />
                  </button>
                </div>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => onChange(value.filter((u) => u !== url))}
                aria-label={`Remover foto ${i + 1}`}
                className="icon-btn hover:border-signal hover:text-signal"
              >
                <X size={16} />
              </button>
            </div>
          </li>
        ))}

        {Array.from({ length: busy }, (_, i) => (
          <li key={`enviando-${i}`} className="grid aspect-[4/3] place-items-center rounded-xl border border-dashed border-steel text-fog">
            <span className="flex items-center gap-2 text-sm">
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
              Enviando…
            </span>
          </li>
        ))}

        {value.length + busy < max && (
          <li>
            <label
              htmlFor={inputId}
              className="grid aspect-[4/3] cursor-pointer place-items-center rounded-xl border border-dashed border-steel text-center text-sm text-fog transition-colors hover:border-volt hover:text-chalk focus-within:border-volt"
            >
              <span className="flex flex-col items-center gap-2 px-2">
                <ImagePlus size={26} className="text-volt" aria-hidden="true" />
                {value.length ? "Adicionar foto" : multiple ? "Adicionar fotos" : "Escolher imagem"}
              </span>
              <input
                id={inputId}
                type="file"
                accept="image/*"
                multiple={multiple}
                className="sr-only"
                onChange={(e) => {
                  void handleFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </li>
        )}
      </ul>
      {error && (
        <p role="alert" className="mt-2 text-sm text-signal-soft">
          {error}
        </p>
      )}
    </div>
  );
}
