import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, DM_Sans } from "next/font/google";

import { MotionProvider } from "@/components/layout/MotionProvider";
import { store } from "@/config/store";
import { getStoreSettings } from "@/lib/storeSettings";

import "./globals.css";

const display = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  // Só o peso e o estilo usados nos títulos: um único arquivo de fonte para baixar.
  weight: "800",
  style: "italic",
  display: "swap",
});

const sans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  const description = `${settings.description}. Veja os modelos, preços e fale com ${settings.name} pelo WhatsApp.`;
  return {
  metadataBase: new URL(store.siteUrl),
  title: {
    default: `${settings.name} | Mobilidade elétrica`,
    template: `%s | ${settings.name}`,
  },
  description,
  applicationName: settings.name,
  keywords: [
    "bicicleta elétrica",
    "scooter elétrica",
    "motinha elétrica",
    "Pedro Leopoldo",
    "mobilidade elétrica",
    "Streetmob",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: settings.name,
    title: `${settings.name} | Mobilidade elétrica`,
    description,
    images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: "Scooter elétrica no showroom da Streetmob" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Streetmob | Mobilidade elétrica em Pedro Leopoldo",
    description,
    images: ["/img/og.jpg"],
  },
  formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#070807",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${sans.variable} antialiased`}>
      <body className="flex min-h-svh flex-col">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
