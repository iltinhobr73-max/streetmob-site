import type { MetadataRoute } from "next";

import { getProducts } from "@/lib/catalog";
import { absoluteUrl as url, productPath } from "@/lib/format";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();

  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/modelos"), changeFrequency: "daily", priority: 0.9 },
    { url: url("/contato"), changeFrequency: "monthly", priority: 0.6 },
    ...products.map((p) => ({
      url: url(productPath(p.slug)),
      lastModified: p.criadoEm,
      changeFrequency: "weekly" as const,
      priority: p.status === "vendido" ? 0.3 : 0.8,
    })),
  ];
}
