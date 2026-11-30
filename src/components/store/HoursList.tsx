import type { ShopHours } from "@/lib/storeSettingsDefaults";
import { store } from "@/config/store";

export function HoursList({ className = "", hours = store.hours }: { className?: string; hours?: readonly ShopHours[] }) {
  return (
    <dl className={`divide-y divide-steel/70 ${className}`}>
      {hours.map((h) => (
        <div key={h.label} className="flex items-baseline justify-between gap-6 py-2.5">
          <dt className="text-fog">{h.label}</dt>
          <dd className="font-semibold tabular-nums text-chalk">
            {h.open && h.close ? `${h.open} às ${h.close}` : "Fechado"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
