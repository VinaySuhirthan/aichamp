import { ImageResponse } from "next/og";
import { allServices, getServiceBySlug } from "@/data/services";
import { seoConfig } from "@/lib/seo";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return allServices.map((s) => ({ slug: s.slug }));
}

export default async function ServiceOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  const title = service ? service.name : seoConfig.brandName;
  const category = service ? service.categoryLabel : "AI Services";
  const desc = service ? service.description : seoConfig.defaultDescription;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px",
          background: "linear-gradient(135deg, #090909 0%, #141414 65%, #241005 100%)",
          color: "#FFF4E5",
          border: "8px solid #FF5A00",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "2px solid #FF5A00",
              background: "#141414",
              fontSize: "22px",
              fontWeight: 800,
              color: "#FF8533",
              textTransform: "uppercase",
            }}
          >
            {`${seoConfig.brandName} · ${category}`}
          </div>
          <div style={{ fontSize: "24px", fontWeight: 700, color: "#F7E4C8" }}>
            aibizchamp.com
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "58px", fontWeight: 900, lineHeight: 1.1, color: "#FFF4E5" }}>
            {title}
          </div>
          <div
            style={{
              fontSize: "28px",
              fontWeight: 600,
              lineHeight: 1.35,
              color: "#F7E4C8",
              maxWidth: "980px",
            }}
          >
            {desc}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(255,90,0,0.5)",
            paddingTop: "22px",
            fontSize: "22px",
            fontWeight: 700,
            color: "#F7E4C8",
          }}
        >
          <span>{service?.sla || "Tailored Delivery"}</span>
          <span style={{ color: "#FF5A00" }}>{seoConfig.tagline}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
