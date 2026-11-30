"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import { deleteBanner, discardUploads, saveBanner } from "@/lib/admin/actions";
import type { AdminBanner, BannerInput } from "@/lib/admin/types";

import { Field, inputClass } from "./Field";
import { ImageUploader } from "./ImageUploader";

const EMPTY: BannerInput = { titulo: "", subtitulo: null, link: "/modelos", imagem_url: "", ordem: 0, ativo: true };

export function BannerManager({ banners }: { banners: AdminBanner[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<{ id: string | null; form: BannerInput } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const uploaded = useRef<string[]>([]);

  const open = (b?: AdminBanner) => {
    setError(null);
    uploaded.current = [];
    setEditing(
      b
        ? { id: b.id, form: { titulo: b.titulo, subtitulo: b.subtitulo, link: b.link, imagem_url: b.imagem_url, ordem: b.ordem ?? 0, ativo: b.ativo ?? true } }
        : { id: null, form: { ...EMPTY, ordem: banners.length + 1 } },
    );
  };

  const close = async () => {
    if (uploaded.current.length) await discardUploads(uploaded.current);
    uploaded.current = [];
    setEditing(null);
  };

  const set = <K extends keyof BannerInput>(key: K, value: BannerInput[K]) =>
    setEditing((e) => (e ? { ...e, form: { ...e.form, [key]: value } } : e));

  const save = () =>
    editing &&
    startTransition(async () => {
      const result = await saveBanner(editing.id, editing.form);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const original = banners.find((b) => b.id === editing.id)?.imagem_url;
      const unused = [...uploaded.current, ...(original ? [original] : [])].filter((u) => u !== editing.form.imagem_url);
      if (unused.length) await discardUploads(unused);
      uploaded.current = [];
      setEditing(null);
      router.refresh();
    });

  const remove = (b: AdminBanner) => {
    if (!window.confirm(`Excluir o banner "${b.titulo}"?`)) return;
    startTransition(async () => {
      const result = await deleteBanner(b.id);
      if (!result.ok) setError(result.error);
      else router.refresh();
    });
  };

  return (
    <div className="mt-8 space-y-6">
      {error && !editing && (
        <p role="alert" className="rounded-xl border border-signal/40 bg-signal/10 p-3 text-sm text-signal-soft">
          {error}
        </p>
      )}

      {editing ? (
        <div className="space-y-4 rounded-2xl border border-steel bg-graphite p-4 sm:p-6">
          <h2 className="display text-3xl text-chalk uppercase">{editing.id ? "Editar banner" : "Novo banner"}</h2>
          {error && (
            <p role="alert" className="rounded-xl border border-signal/40 bg-signal/10 p-3 text-sm text-signal-soft">
              {error}
            </p>
          )}
          <div>
            <p className="mb-1.5 text-sm font-semibold text-chalk">Imagem *</p>
            <ImageUploader
              folder="banners"
              multiple={false}
              max={1}
              value={editing.form.imagem_url ? [editing.form.imagem_url] : []}
              onChange={(urls) => set("imagem_url", urls[0] ?? "")}
              onUploaded={(url) => uploaded.current.push(url)}
            />
            <p className="mt-1 text-xs text-fog">Use foto na horizontal (paisagem).</p>
          </div>
          <Field label="Título *">
            <input value={editing.form.titulo} onChange={(e) => set("titulo", e.target.value)} placeholder="Ex.: Liberdade para ir além" className={inputClass} />
          </Field>
          <Field label="Texto de apoio">
            <input value={editing.form.subtitulo ?? ""} onChange={(e) => set("subtitulo", e.target.value)} className={inputClass} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Link do botão" hint='Ex.: /modelos ou /modelos/neon-gts-2000' className="sm:col-span-2">
              <input value={editing.form.link ?? ""} onChange={(e) => set("link", e.target.value)} className={inputClass} />
            </Field>
            <Field label="Ordem" hint="1 aparece primeiro">
              <input
                inputMode="numeric"
                value={String(editing.form.ordem)}
                onChange={(e) => set("ordem", Number(e.target.value.replace(/\D/g, "")) || 0)}
                className={inputClass}
              />
            </Field>
          </div>
          <label className="flex min-h-12 cursor-pointer items-center gap-3">
            <input type="checkbox" checked={editing.form.ativo} onChange={(e) => set("ativo", e.target.checked)} className="size-5 accent-[var(--color-volt)]" />
            <span className="text-chalk">Mostrar no site</span>
          </label>
          <div className="flex gap-3">
            <button type="button" onClick={save} disabled={pending} className="btn btn-volt disabled:opacity-60">
              {pending ? "Salvando…" : "Salvar banner"}
            </button>
            <button type="button" onClick={close} disabled={pending} className="btn btn-ghost">
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => open()} className="btn btn-volt">
          <Plus size={18} aria-hidden="true" />
          Novo banner
        </button>
      )}

      {banners.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {banners.map((b) => (
            <li key={b.id} className="overflow-hidden rounded-2xl border border-steel bg-graphite">
              <div className="relative aspect-[16/9] bg-carbon">
                <Image src={b.imagem_url} alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className={`object-cover ${b.ativo ? "" : "opacity-40"}`} />
                <span className={`absolute top-2 left-2 rounded-full px-2.5 py-1 text-xs font-bold ${b.ativo ? "bg-volt text-ink" : "bg-ink/80 text-fog"}`}>
                  {b.ativo ? `Ativo · ordem ${b.ordem ?? 0}` : "Oculto"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-chalk">{b.titulo}</p>
                  {b.link && <p className="truncate text-sm text-fog">{b.link}</p>}
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => open(b)} className="icon-btn" aria-label={`Editar banner ${b.titulo}`}>
                    <Pencil size={17} />
                  </button>
                  <button type="button" onClick={() => remove(b)} className="icon-btn hover:border-signal hover:text-signal" aria-label={`Excluir banner ${b.titulo}`}>
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
