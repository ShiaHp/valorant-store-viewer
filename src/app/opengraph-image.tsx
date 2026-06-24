import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@lib/seo";

// Static social-share card (1200×630) generated at build time — VALORANT-styled
// so links to the site preview nicely on Twitter/Discord/iMessage etc.
export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          backgroundColor: "#0f1923",
          backgroundImage:
            "radial-gradient(circle at 15% 0%, rgba(255,70,85,0.25), transparent 45%)",
          color: "#ece8e1",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            letterSpacing: 12,
            textTransform: "uppercase",
            color: "#ff4655",
          }}
        >
          VALORANT
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 96,
            fontWeight: 800,
            marginTop: 8,
            lineHeight: 1.05,
          }}
        >
          Store Viewer
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 36,
            marginTop: 28,
            maxWidth: 900,
            color: "#768079",
          }}
        >
          {SITE_TAGLINE}. Favorite skins and get alerted when they hit your shop.
        </div>
      </div>
    ),
    { ...size },
  );
}
