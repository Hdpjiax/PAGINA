import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ATELIER HOME | Arquitectura Cálida & Mobiliario Editorial",
    short_name: "ATELIER HOME",
    description:
      "Plataforma e-commerce de mobiliario editorial en roble europeo, lino belga y travertino natural.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F5",
    theme_color: "#1C1917",
    icons: [
      {
        src: "/logo.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
