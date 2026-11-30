"use client";

import { useState, useTransition } from "react";
import { saveStoreSettings } from "@/lib/admin/actions";
import type { StoreSettings } from "@/lib/storeSettingsDefaults";
import { Field, inputClass } from "./Field";
import { ImageUploader } from "./ImageUploader";

const fields = [
  { key: "name", label: "Nome da loja" },
  { key: "description", label: "Descrição institucional" },
  { key: "whatsapp", label: "WhatsApp (55 + DDD + número, somente dígitos)" },
  { key: "phoneDisplay", label: "Telefone exibido" },
  { key: "address", label: "Endereço / localização" },
  { key: "instagramUrl", label: "URL do Instagram" },
  { key: "instagramHandle", label: "Usuário do Instagram" },
  { key: "mapsUrl", label: "Link do Google Maps" },
  { key: "reviewUrl", label: "Link das avaliações (opcional)" },
  { key: "heroTitle", label: "Título principal" },
  { key: "heroSubtitle", label: "Texto de apoio da abertura" },
  { key: "aboutTitle", label: "Título da seção sobre a loja" },
  { key: "aboutText", label: "Descrição da loja" },
] as const;

export function StoreSettingsForm({ initial }: { initial: StoreSettings }) {
  const [data, setData] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const set = (key: keyof StoreSettings, value: string) => setData((current) => ({ ...current, [key]: value }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    startTransition(async () => {
      try {
        const result = await saveStoreSettings(data);
        setMessage(result.ok ? "Configurações salvas com sucesso." : result.error);
      } catch {
        setMessage("Não foi possível salvar. Confira a conexão e tente novamente.");
      }
    });
  };
  return (
    <form onSubmit={submit} className="mt-8 space-y-8">
      <section className="rounded-2xl border border-steel bg-graphite p-5 sm:p-8">
        <h2 className="display text-3xl text-chalk">Identidade visual</h2>
        <p className="mt-2 text-sm text-fog">A imagem cadastrada será usada no cabeçalho e no rodapé. O arquivo original permanece no projeto.</p>
        <div className="mt-5 max-w-sm">
          <ImageUploader folder="banners" multiple={false} max={1}
            value={data.logoUrl ? [data.logoUrl] : []}
            onChange={(urls) => set("logoUrl", urls[0] ?? "/img/logo.png")} />
        </div>
      </section>
      <section className="grid gap-5 rounded-2xl border border-steel bg-graphite p-5 sm:grid-cols-2 sm:p-8">
        {fields.map(({ key, label }) => (
          <Field key={key} label={label} className={["description", "aboutText"].includes(key) ? "sm:col-span-2" : ""}>
            {["description", "aboutText"].includes(key) ? (
              <textarea rows={3} className={`${inputClass} h-auto py-3`} value={data[key]} onChange={(e) => set(key, e.target.value)} />
            ) : (
              <input className={inputClass} value={data[key]} onChange={(e) => set(key, e.target.value)} />
            )}
          </Field>
        ))}
      </section>
      <section className="rounded-2xl border border-steel bg-graphite p-5 sm:p-8">
        <h2 className="display text-3xl text-chalk">Horários de funcionamento</h2>
        <p className="mt-2 text-sm text-fog">Preencha abertura e fechamento no formato 09:00. Deixe ambos vazios para fechado.</p>
        <div className="mt-5 grid gap-3">
          {data.hours.map((h, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,1fr)_90px_90px] items-center gap-3">
              <span className="text-sm text-chalk">{h.label}</span>
              {(["open", "close"] as const).map((part) => (
                <input key={part} type="time" value={h[part] ?? ""} aria-label={`${h.label}: ${part === "open" ? "abertura" : "fechamento"}`}
                  onChange={(e) => setData((current) => ({ ...current, hours: current.hours.map((row, j) => j === i ? { ...row, [part]: e.target.value || null } : row) }))}
                  className="h-11 min-w-0 rounded-lg border border-steel bg-carbon px-2 text-sm text-chalk" />
              ))}
            </div>
          ))}
        </div>
      </section>
      <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-4 border-t border-steel bg-ink/95 py-4 backdrop-blur">
        <button type="submit" disabled={pending} className="btn btn-volt disabled:opacity-50">{pending ? "Salvando..." : "Salvar configurações"}</button>
        <span role="status" aria-live="polite" className="text-sm text-fog">{message}</span>
      </div>
    </form>
  );
}
