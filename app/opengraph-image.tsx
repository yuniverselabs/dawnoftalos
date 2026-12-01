import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "Dawn of Talos — clear intelligence on artificial intelligence";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", color: "#ffffff", background: "radial-gradient(circle at 82% 18%, #315efb 0%, #121b70 25%, #02093d 62%, #010421 100%)", padding: "72px 82px" }}>
      <div style={{ position: "absolute", width: 560, height: 560, right: -120, bottom: -280, borderRadius: "50%", border: "2px solid rgba(131,213,191,.65)", boxShadow: "0 0 100px rgba(8,191,197,.25)" }} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 22, letterSpacing: 10, color: "#83d5bf", marginBottom: 92 }}>DAWN OF TALOS</div>
        <div style={{ fontFamily: "serif", fontSize: 79, lineHeight: 1.04 }}>Know what changed.</div>
        <div style={{ fontFamily: "serif", fontSize: 79, lineHeight: 1.04 }}>Understand what matters.</div>
        <div style={{ color: "#c9cee2", fontSize: 22, letterSpacing: 5, marginTop: 42 }}>AI NEWS · TOOLS · TUTORIALS · GLOSSARY</div>
      </div>
    </div>,
    size,
  );
}
