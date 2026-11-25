import { ImageResponse } from "next/og";

export const alt = "Fernlight Yoga Studio — small-group yoga in Denver";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px 96px",
          background: "linear-gradient(225deg, #f6e3cc 0%, #f8f3e6 45%, #dfe9d3 100%)",
          color: "#1f3327",
          fontFamily: "serif",
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color: "#4c6150", fontFamily: "sans-serif" }}>
          Denver, Colorado · All levels welcome
        </div>
        <div style={{ fontSize: 132, lineHeight: 1, marginTop: 28, fontWeight: 300 }}>Fernlight</div>
        <div style={{ fontSize: 132, lineHeight: 1, marginLeft: 90 }}>Yoga Studio</div>
        <div style={{ display: "flex", marginTop: 44, fontSize: 28, color: "#4c6150", fontFamily: "sans-serif" }}>
          Small group classes · Book in under a minute
        </div>
      </div>
    ),
    size,
  );
}
