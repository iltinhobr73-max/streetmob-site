import type { NextConfig } from "next";

/**
 * Endereço público do site (usado no link enviado pelo WhatsApp, SEO e sitemap).
 * Ordem: NEXT_PUBLIC_SITE_URL > domínio de produção da Vercel > URL da Netlify.
 */
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  process.env.URL ||
  "http://localhost:3000"
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  env: { SITE_URL: siteUrl },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // Fotos cadastradas no painel (Supabase Storage).
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      { protocol: "https", hostname: "www.lafbrasil.com.br", pathname: "/_next/image" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
