import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export const OG_CONTENT_TYPE = "image/png";

export interface OgTemplateOptions {
  eyebrow: string;
  title: string;
  subtitle: string;
  badge?: string;
  accent?: string;
  footerLabel?: string;
}

/**
 * Reusable 1200x630 PNG Open Graph card renderer for yatish.io.
 * Supports default brand, products, engineering case studies, digital store items, and future articles.
 */
export function renderOgImage({
  eyebrow,
  title,
  subtitle,
  badge,
  accent = "#10b981",
  footerLabel = "yatish.io",
}: OgTemplateOptions): ImageResponse {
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
          background: "linear-gradient(135deg, #0f0f0e 0%, #191816 58%, #111312 100%)",
          color: "#f8f7f4",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Subtle decorative radial accent */}
        <div
          style={{
            position: "absolute",
            top: "-120px",
            right: "-90px",
            width: "480px",
            height: "480px",
            borderRadius: "9999px",
            background: `radial-gradient(circle, ${accent}2e 0%, transparent 68%)`,
            display: "flex",
          }}
        />

        {/* Top header bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "14px",
                height: "14px",
                borderRadius: "9999px",
                backgroundColor: accent,
                display: "flex",
              }}
            />
            <span
              style={{
                fontSize: "22px",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#c8c4bc",
                fontWeight: 600,
              }}
            >
              {eyebrow}
            </span>
          </div>

          {badge ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 22px",
                borderRadius: "9999px",
                border: "1px solid rgba(248, 247, 244, 0.2)",
                background: "rgba(248, 247, 244, 0.08)",
                fontSize: "20px",
                color: "#f8f7f4",
                fontWeight: 500,
              }}
            >
              {badge}
            </div>
          ) : null}
        </div>

        {/* Center editorial copy */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            maxWidth: "980px",
          }}
        >
          <div
            style={{
              fontSize: title.length > 42 ? "54px" : "66px",
              lineHeight: 1.08,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              color: "#ffffff",
              display: "flex",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#b8b4ac",
              display: "flex",
            }}
          >
            {subtitle.length > 155 ? `${subtitle.slice(0, 152)}...` : subtitle}
          </div>
        </div>

        {/* Footer strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(248, 247, 244, 0.14)",
            paddingTop: "24px",
            width: "100%",
          }}
        >
          <span style={{ fontSize: "24px", fontWeight: 700, color: "#f8f7f4" }}>
            Yatish · Engineer · Founder · Creator
          </span>
          <span style={{ fontSize: "22px", color: "#a8a49c", fontWeight: 500 }}>
            {footerLabel}
          </span>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
    }
  );
}
