import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { StorefrontOverlays } from "@/components/store/StorefrontOverlays";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://nomahome.us"
  ),
  title: {
    default: "NOMA HOME | Arquitectura Cálida & Mobiliario Editorial",
    template: "%s | NOMA HOME",
  },
  description:
    "Plataforma e-commerce de mobiliario de lujo accesible. Diseño editorial en roble europeo, lino belga y travertino natural.",
  keywords: [
    "muebles de diseño",
    "luxury furniture",
    "roble europeo",
    "lino belga",
    "travertino",
    "interior design",
  ],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "NOMA HOME | Arquitectura Cálida & Mobiliario Editorial",
    description:
      "Diseño editorial que convierte cada espacio en refugio. Lujo accesible con entrega directa.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${playfair.variable} ${plusJakarta.variable} h-full overflow-x-clip`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-[#1C1917] font-sans overflow-x-clip">
        {children}
        <StorefrontOverlays />
      </body>
    </html>
  );
}
