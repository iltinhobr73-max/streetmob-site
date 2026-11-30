import { store } from "@/config/store";

export type ShopHours = { label: string; days: readonly number[]; open: string | null; close: string | null };
export interface StoreSettings {
  name: string;
  description: string;
  whatsapp: string;
  phoneDisplay: string;
  address: string;
  instagramUrl: string;
  instagramHandle: string;
  mapsUrl: string;
  reviewUrl: string;
  logoUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutTitle: string;
  aboutText: string;
  hours: ShopHours[];
}
export const defaultSettings: StoreSettings = {
  name: store.name,
  description: store.segment,
  whatsapp: store.whatsapp.number,
  phoneDisplay: store.whatsapp.display,
  address: store.cityLabel,
  instagramUrl: store.instagram.url,
  instagramHandle: store.instagram.handle,
  mapsUrl: store.mapsUrl,
  reviewUrl: store.reviewUrl,
  logoUrl: "/img/logo.png",
  heroTitle: "Sua liberdade tem um novo caminho.",
  heroSubtitle: "Descubra bicicletas, scooters e motinhas elétricas para viver a cidade do seu jeito.",
  aboutTitle: "Venha ver de perto",
  aboutText: "Teste o conforto do banco, sinta a arrancada e tire suas dúvidas sobre bateria e recarga com quem entende.",
  hours: store.hours.map((h) => ({ label: h.label, days: [...h.days], open: h.open, close: h.close })),
};

export function whatsappUrl(message: string, settings: StoreSettings): string {
  return `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(message)}`;
}

