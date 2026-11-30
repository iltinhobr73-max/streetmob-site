import { store } from "@/config/store";
import type { ShopHours } from "@/lib/storeSettingsDefaults";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Dia da semana (0–6) e minutos desde 00:00 no fuso da loja. */
function nowInStoreTimezone(date: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: store.timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: WEEKDAYS.indexOf(get("weekday")),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export interface OpenStatus {
  open: boolean;
  /** Ex.: "Fecha às 18:00" ou "Abre amanhã às 09:00". */
  detail: string;
}

export function getOpenStatus(date: Date = new Date(), hours: readonly ShopHours[] = store.hours): OpenStatus {
  const { day, minutes } = nowInStoreTimezone(date);
  const rangeFor = (d: number) => hours.find((h) => (h.days as readonly number[]).includes(d));

  const today = rangeFor(day);
  if (today?.open && today.close) {
    const start = toMinutes(today.open);
    const end = toMinutes(today.close);
    if (minutes >= start && minutes < end) return { open: true, detail: `Fecha às ${today.close}` };
    if (minutes < start) return { open: false, detail: `Abre hoje às ${today.open}` };
  }

  // Procura o próximo dia com expediente.
  for (let i = 1; i <= 7; i++) {
    const next = rangeFor((day + i) % 7);
    if (next?.open) {
      const when = i === 1 ? "amanhã" : next.label.toLowerCase().split(" ")[0];
      return { open: false, detail: `Abre ${when} às ${next.open}` };
    }
  }
  return { open: false, detail: "Consulte o horário pelo WhatsApp" };
}
