import type { Metadata, Viewport } from "next";
import { Anek_Kannada, Instrument_Sans, Instrument_Serif, Noto_Serif_Malayalam } from "next/font/google";
import { SITE_URL } from "@/lib/siteUrl";
import "./globals.css";

// Instrument Serif for display (headlines, names, titles), Instrument Sans for everything you read.
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Instrument_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["wdth"],
  variable: "--font-sans",
  display: "swap",
});

// Welcome signs in Malayalam (Kochi) and Kannada (Karnataka); not preloaded, fetched only when shown
const malayalam = Noto_Serif_Malayalam({
  subsets: ["malayalam"],
  weight: "500",
  variable: "--font-ml",
  display: "swap",
  preload: false,
});

const kannada = Anek_Kannada({
  subsets: ["kannada"],
  variable: "--font-kn",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "The Wedding Times · Sneha & Sudhanva",
  description:
    "Sneha & Sudhanva are getting married. Sangeet 25 Nov and Wedding 26 Nov in Kochi, Reception 29 Nov in Karkala.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "The Wedding Times · Sneha & Sudhanva",
    description: "Sangeet 25 Nov and Wedding 26 Nov in Kochi, Reception 29 Nov in Karkala.",
    images: [{ url: "/og/public", width: 1200, height: 630 }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1a110b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${malayalam.variable} ${kannada.variable}`}>
      <head>
        <link rel="preload" as="image" href="/delivery/roll.webp" type="image/webp" />
        <link rel="preload" as="image" href="/delivery/seal.webp" type="image/webp" />
        <link rel="preload" as="image" href="/delivery/tag.webp" type="image/webp" />
        <link rel="preload" as="image" href="/scene/table-portrait-oil.webp" type="image/webp" media="(max-aspect-ratio: 1/1)" />
        <link rel="preload" as="image" href="/scene/table-landscape-oil.webp" type="image/webp" media="(min-aspect-ratio: 1/1)" />
      </head>
      <body>
        {children}
        <noscript>
          <style>{`[data-front]{clip-path:none!important}[data-rest],[data-rest] [data-sheet]{visibility:visible!important;opacity:1!important;transform:none!important}[data-delivery]{display:none!important}[data-sign]{visibility:visible!important;opacity:1!important}html{overflow:auto!important}`}</style>
        </noscript>
      </body>
    </html>
  );
}
