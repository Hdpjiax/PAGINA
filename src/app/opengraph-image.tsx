import { ImageResponse } from "next/og";

export const alt = "ATELIER HOME — Editorial Furniture & Warm Architecture";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#1C1917",
          color: "#FAF8F5",
          padding: "72px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: 22,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: "#C67D53",
          }}
        >
          ATELIER HOME · 2026
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: 64,
              lineHeight: 1.08,
              fontWeight: 600,
              maxWidth: "900px",
            }}
          >
            Warm architecture & editorial furniture.
          </div>
          <div style={{ fontSize: 26, color: "#E7E2DA" }}>
            European Oak · Belgian Linen · Roman Travertine
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 18,
            color: "#E7E2DA",
            borderTop: "1px solid rgba(231,226,218,0.2)",
            paddingTop: "24px",
          }}
        >
          <span>ES / EN Bilingual Storefront</span>
          <span>White-Glove Delivery</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
