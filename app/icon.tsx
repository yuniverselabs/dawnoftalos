import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: "#02093d", border: "3px solid #83d5bf", color: "#ffffff", fontFamily: "serif", fontSize: 38, fontWeight: 700 }}>T</div>,
    size,
  );
}
