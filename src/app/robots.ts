import type { MetadataRoute } from "next";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://atelierhome.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/collections/",
          "/product/",
          "/lookbook",
          "/about",
          "/shipping",
          "/track",
        ],
        disallow: ["/admin", "/account", "/checkout", "/order/"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
