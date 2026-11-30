import { defaultSettings, type StoreSettings } from "@/lib/storeSettingsDefaults";
import { store } from "@/config/store";

import { CATEGORY_META, effectivePrice } from "./catalog/filters";
import type { Product } from "./catalog/types";
import { absoluteUrl, productUrl } from "./format";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function localBusinessJsonLd(settings: StoreSettings = defaultSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "BicycleStore",
    "@id": `${store.siteUrl}/#loja`,
    name: settings.name,
    description: `${settings.description} em ${settings.address}.`,
    url: store.siteUrl,
    logo: absoluteUrl(settings.logoUrl),
    image: absoluteUrl("/img/loja.jpg"),
    telephone: `+${settings.whatsapp}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: store.city,
      addressRegion: store.state,
      addressCountry: "BR",
    },
    hasMap: settings.mapsUrl,
    sameAs: [settings.instagramUrl],
    openingHoursSpecification: settings.hours
      .filter((h) => h.open && h.close)
      .map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: h.days.map((d) => DAY_NAMES[d]),
        opens: h.open,
        closes: h.close,
      })),
  };
}

const AVAILABILITY = {
  disponivel: "https://schema.org/InStock",
  vendido: "https://schema.org/SoldOut",
  sob_encomenda: "https://schema.org/PreOrder",
} as const;

export function productJsonLd(p: Product) {
  const price = effectivePrice(p);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.nome,
    description: p.descricao,
    category: CATEGORY_META[p.categoria].nome,
    image: p.fotos.map(absoluteUrl),
    ...(p.marca ? { brand: { "@type": "Brand", name: p.marca } } : {}),
    ...(price
      ? {
          offers: {
            "@type": "Offer",
            url: productUrl(p.slug),
            priceCurrency: "BRL",
            price: price.toFixed(2),
            availability: AVAILABILITY[p.status],
            seller: { "@id": `${store.siteUrl}/#loja` },
          },
        }
      : {}),
  };
}
