import { ImageResponse } from "next/og";
import { seoConfig } from "@/lib/seo";

export const alt = `${seoConfig.brandName} (${seoConfig.alternateNames[0]}) — ${seoConfig.tagline}`;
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
          padding: "64px 72px",
          background: "linear-gradient(135deg, #090909 0%, #141414 60%, #241005 100%)",
          color: "#FFF4E5",
          border: "8px solid #FF5A00",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "2px solid #FF5A00",
              background: "#141414",
              fontSize: "22px",
              fontWeight: 800,
              color: "#FF8533",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {`${seoConfig.brandName} · ${seoConfig.tagline}`}
          </div>
          <div style={{ fontSize: "24px", fontWeight: 700, color: "#F7E4C8" }}>
            aibizchamp.com
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              gap: "16px",
              fontSize: "64px",
              fontWeight: 900,
              lineHeight: 1.08,
              color: "#FFF4E5",
            }}
          >
            <span>20 Specialized</span>
            <span style={{ color: "#FF5A00" }}>AI Services</span>
          </div>
          <div
            style={{
              fontSize: "30px",
              fontWeight: 600,
              lineHeight: 1.35,
              color: "#F7E4C8",
              maxWidth: "980px",
            }}
          >
            AI Design, Video &amp; AI Film, Websites, Chatbots, AI Agents, E-Books &amp; Research Assistance
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(255,90,0,0.5)",
            paddingTop: "24px",
            fontSize: "24px",
            fontWeight: 700,
            color: "#F7E4C8",
          }}
        >
          <span>Led by {seoConfig.founder.name}</span>
          <span style={{ color: "#FF5A00" }}>India &amp; Worldwide</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
