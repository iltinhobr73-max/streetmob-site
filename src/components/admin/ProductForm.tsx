"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import { discardUploads, saveProduct } from "@/lib/admin/actions";
import { slugify } from "@/lib/admin/slug";
import type { AdminProduct, ProductInput } from "@/lib/admin/types";
import { CATEGORY_META } from "@/lib/catalog/filters";
import { CATEGORIES } from "@/lib/catalog/types";

import { Field, inputClass } from "./Field";
import { ImageUploader } from "./ImageUploader";

const EMPTY: ProductInput = {
  nome: "",
  slug: "",
  categoria: "scooter",
  marca: null,
  preco: null,
  preco_promocional: null,
  descricao: null,
  fotos: [],
  destaque: false,
  status: "disponivel",
  cores: null,
  potencia_w: null,
  autonomia_km: null,
  velocidade_max_kmh: null,
  bateria: null,
  tempo_recarga_h: null,
  peso_kg: null,
  aro: null,
};

function fromRow(p: AdminProduct): ProductInput {
  const n = (v: number | string | null) => (v === null || v === "" ? null : Number(v));
  return {
    ...EMPTY,
    ...p,
    preco: n(p.preco),
    preco_promocional: n(p.preco_promocional),
    aro: p.aro === null ? null : String(p.aro),
    fotos: p.fotos ?? [],
  };
}

/** Campo numérico: aceita vírgula ("5.490,00" ou "5490,5") e deixa vazio = sem valor. */
function NumberInput({
  value,
  onChange,
  placeholder,
  decimals = true,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  placeholder?: string;
  decimals?: boolean;
}) {
  const [text, setText] = useState(value === null ? "" : String(value).replace(".", ","));
  return (
    <input
      inputMode={decimals ? "decimal" : "numeric"}
      value={text}
      placeholder={placeholder}
      onChange={(e) => {
        const raw = e.target.value.replace(/[^\d.,]/g, "");
        setText(raw);
        const normalized = raw.includes(",") ? raw.replace(/\./g, "").replace(",", ".") : raw;
        const n = normalized === "" ? null : Number(normalized);
        onChange(n === null || Number.isNaN(n) ? null : n);
      }}
      className={inputClass}
    />
  );
}

export function ProductForm({ product }: { product?: AdminProduct }) {
  const router = useRouter();
  const [form, setForm] = useState<ProductInput>(product ? fromRow(product) : EMPTY);
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [coresText, setCoresText] = useState((product?.cores ?? []).join(", "));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  // Fotos enviadas nesta edição: se sair sem salvar, são apagadas do Storage.
  const uploaded = useRef<string[]>([]);

  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cores = coresText
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    startTransition(async () => {
      const result = await saveProduct(product?.id ?? null, { ...form, cores: cores.length ? cores : null });
      if (!result.ok) {
        setError(result.error);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      // Fotos que foram removidas antes de salvar não estão em uso: apaga.
      const unused = uploaded.current.filter((u) => !form.fotos?.includes(u));
      const removedOriginals = (product?.fotos ?? []).filter((u) => !form.fotos?.includes(u));
      if (unused.length || removedOriginals.length) await discardUploads([...unused, ...removedOriginals]);
      uploaded.current = [];
      router.push("/admin");
      router.refresh();
    });
  };

  const cancel = async () => {
    if (uploaded.current.length) await discardUploads(uploaded.current);
    router.push("/admin");
  };

  return (
    <form onSubmit={submit} className="space-y-8" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={cancel} className="flex min-h-11 items-center gap-2 text-fog hover:text-chalk">
          <ArrowLeft size={18} aria-hidden="true" />
          Voltar para a lista
        </button>
        {product && (
          <Link href={`/modelos/${product.slug}`} target="_blank" className="text-sm text-fog underline underline-offset-4 hover:text-chalk">
            Ver no site
          </Link>
        )}
      </div>

      <h1 className="display text-4xl text-chalk uppercase sm:text-5xl">{product ? `Editar ${product.nome}` : "Novo produto"}</h1>

      {error && (
        <p role="alert" className="rounded-xl border border-signal/40 bg-signal/10 p-4 text-signal-soft">
          {error}
        </p>
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-chalk">Fotos</h2>
        <ImageUploader
          folder="produtos"
          value={form.fotos ?? []}
          onChange={(fotos) => set("fotos", fotos)}
          onUploaded={(url) => uploaded.current.push(url)}
        />
        <p className="text-xs text-fog">A primeira foto é a capa. Dá para escolher várias de uma vez ou tirar pela câmera do celular.</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <h2 className="text-lg font-semibold text-chalk sm:col-span-2">Informações</h2>
        <Field label="Nome do modelo *" className="sm:col-span-2">
          <input
            value={form.nome}
            required
            onChange={(e) => {
              const nome = e.target.value;
              setForm((f) => ({ ...f, nome, slug: slugTouched ? f.slug : slugify(nome) }));
            }}
            placeholder="Ex.: Neon GTS 2000"
            className={inputClass}
          />
        </Field>
        <Field label="Categoria *">
          <select value={form.categoria} onChange={(e) => set("categoria", e.target.value)} className={inputClass}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_META[c].nome}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Marca">
          <input value={form.marca ?? ""} onChange={(e) => set("marca", e.target.value)} placeholder="Ex.: Neon" className={inputClass} />
        </Field>
        <Field label="Preço (R$)" hint="Deixe vazio para mostrar “Consulte”.">
          <NumberInput value={form.preco} onChange={(v) => set("preco", v)} placeholder="13.990,00" />
        </Field>
        <Field label="Preço promocional (R$)" hint="Opcional. Precisa ser menor que o preço.">
          <NumberInput value={form.preco_promocional} onChange={(v) => set("preco_promocional", v)} placeholder="12.490,00" />
        </Field>
        <Field label="Situação">
          <select value={form.status ?? "disponivel"} onChange={(e) => set("status", e.target.value)} className={inputClass}>
            <option value="disponivel">Disponível</option>
            <option value="sob_encomenda">Sob encomenda</option>
            <option value="vendido">Vendido</option>
          </select>
        </Field>
        <label className="flex min-h-12 cursor-pointer items-center gap-3 self-end rounded-xl border border-steel bg-carbon px-4">
          <input
            type="checkbox"
            checked={Boolean(form.destaque)}
            onChange={(e) => set("destaque", e.target.checked)}
            className="size-5 accent-[var(--color-volt)]"
          />
          <span className="text-chalk">Destaque na página inicial</span>
        </label>
        <Field label="Cores disponíveis" hint="Separe por vírgula. Ex.: Branco, Preto" className="sm:col-span-2">
          <input value={coresText} onChange={(e) => setCoresText(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Descrição" className="sm:col-span-2">
          <textarea
            value={form.descricao ?? ""}
            onChange={(e) => set("descricao", e.target.value)}
            rows={5}
            placeholder="O que esse modelo tem de bom? Conforto, autonomia, para quem é indicado…"
            className={`${inputClass} h-auto py-3`}
          />
        </Field>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-3">
          <h2 className="text-lg font-semibold text-chalk">Ficha técnica</h2>
          <p className="text-xs text-fog">Tudo opcional: o que ficar vazio não aparece no site.</p>
        </div>
        <Field label="Autonomia (km)">
          <NumberInput decimals={false} value={form.autonomia_km} onChange={(v) => set("autonomia_km", v)} placeholder="70" />
        </Field>
        <Field label="Velocidade máx. (km/h)">
          <NumberInput decimals={false} value={form.velocidade_max_kmh} onChange={(v) => set("velocidade_max_kmh", v)} placeholder="60" />
        </Field>
        <Field label="Potência (W)">
          <NumberInput decimals={false} value={form.potencia_w} onChange={(v) => set("potencia_w", v)} placeholder="2000" />
        </Field>
        <Field label="Bateria">
          <input value={form.bateria ?? ""} onChange={(e) => set("bateria", e.target.value)} placeholder="60V 30Ah lítio" className={inputClass} />
        </Field>
        <Field label="Recarga (horas)">
          <NumberInput value={form.tempo_recarga_h} onChange={(v) => set("tempo_recarga_h", v)} placeholder="7" />
        </Field>
        <Field label="Peso (kg)">
          <NumberInput value={form.peso_kg} onChange={(v) => set("peso_kg", v)} placeholder="85" />
        </Field>
        <Field label="Aro">
          <input value={form.aro ?? ""} onChange={(e) => set("aro", e.target.value)} placeholder="12" className={inputClass} />
        </Field>
      </section>

      <details className="rounded-xl border border-steel p-4">
        <summary className="cursor-pointer text-sm text-fog">Avançado: endereço da página</summary>
        <Field label="Endereço (slug)" hint="Aparece no link: /modelos/esse-texto. Só letras minúsculas, números e hífen." className="mt-4">
          <input
            value={form.slug}
            onChange={(e) => {
              setSlugTouched(true);
              set("slug", slugify(e.target.value));
            }}
            className={inputClass}
          />
        </Field>
      </details>

      <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-steel bg-ink/95 px-4 py-4 backdrop-blur">
        <button type="submit" disabled={pending} className="btn btn-volt flex-1 disabled:opacity-60 sm:flex-none">
          {pending ? "Salvando…" : product ? "Salvar alterações" : "Cadastrar produto"}
        </button>
        <button type="button" onClick={cancel} disabled={pending} className="btn btn-ghost">
          Cancelar
        </button>
      </div>
    </form>
  );
}
