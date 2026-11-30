import { Battery, BatteryCharging, CircleDot, Gauge, PlugZap, Weight, Zap, type LucideIcon } from "lucide-react";

import type { ProductSpecs } from "@/lib/catalog/types";

interface SpecDef {
  key: keyof ProductSpecs;
  label: string;
  icon: LucideIcon;
  format: (v: number | string) => string;
}

const n = (v: number | string) => (typeof v === "number" ? v.toLocaleString("pt-BR") : v);

const SPECS: SpecDef[] = [
  { key: "autonomiaKm", label: "Autonomia", icon: BatteryCharging, format: (v) => `${n(v)} km` },
  { key: "velocidadeMaxKmh", label: "Velocidade máx.", icon: Gauge, format: (v) => `${n(v)} km/h` },
  { key: "potenciaW", label: "Potência", icon: Zap, format: (v) => `${n(v)} W` },
  { key: "bateria", label: "Bateria", icon: Battery, format: (v) => String(v) },
  { key: "tempoRecargaH", label: "Recarga", icon: PlugZap, format: (v) => `${n(v)} h` },
  { key: "pesoKg", label: "Peso", icon: Weight, format: (v) => `${n(v)} kg` },
  { key: "aro", label: "Aro", icon: CircleDot, format: (v) => String(v) },
];

function present(specs: ProductSpecs | undefined) {
  if (!specs) return [];
  return SPECS.flatMap((def) => {
    const value = specs[def.key];
    return value === undefined || value === null || value === "" ? [] : [{ ...def, value: def.format(value) }];
  });
}

/** Até 3 especificações principais, para os cards. */
export function KeySpecs({ specs }: { specs?: ProductSpecs }) {
  const items = present(specs).slice(0, 3);
  if (!items.length) return null;
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-fog">
      {items.map(({ key, label, icon: Icon, value }) => (
        <li key={key} className="flex items-center gap-1.5" title={label}>
          <Icon size={15} className="text-volt" aria-hidden="true" />
          <span className="sr-only">{label}: </span>
          {value}
        </li>
      ))}
    </ul>
  );
}

/** Ficha técnica completa, para a página do produto. */
export function SpecList({ specs }: { specs?: ProductSpecs }) {
  const items = present(specs);
  if (!items.length) return null;
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map(({ key, label, icon: Icon, value }) => (
        <div key={key} className="flex flex-col gap-2 rounded-xl border border-steel bg-graphite p-4">
          <dt className="flex items-center gap-2 text-sm text-fog">
            <Icon size={16} className="text-volt" aria-hidden="true" />
            {label}
          </dt>
          <dd className="font-display text-2xl font-extrabold text-chalk italic">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
