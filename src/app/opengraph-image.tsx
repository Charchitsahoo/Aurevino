import { ImageResponse } from "next/og";

export const alt = "Aurevino · Single-origin coffee from India's hills";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 90,
          background: "linear-gradient(135deg,#14100d 0%,#2a1c13 100%)",
          color: "#f4ead8",
        }}
      >
        <div style={{ fontSize: 30, letterSpacing: 8, color: "#d4934a", textTransform: "uppercase" }}>
          Regional Indian coffee
        </div>
        <div style={{ fontSize: 128, fontWeight: 700, marginTop: 20 }}>Aurevino</div>
        <div style={{ fontSize: 40, marginTop: 24, color: "#cbb79c" }}>
          Coorg · Chikmagalur · Araku · Wayanad · Nilgiris · North East
        </div>
      </div>
    ),
    size,
  );
}
