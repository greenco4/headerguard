import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "HeaderGuard — Free Security Headers Audit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          backgroundColor: "#09090b",
          padding: "48px",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: "16px",
              backgroundColor: "#22c55e",
            }}
          >
            <span style={{ fontSize: 36, color: "#fff" }}>&#128737;</span>
          </div>
          <span
            style={{
              fontSize: 56,
              fontWeight: 800,
              color: "#fff",
              letterSpacing: "-0.02em",
            }}
          >
            HeaderGuard
          </span>
        </div>

        <span
          style={{
            fontSize: 28,
            color: "#a1a1aa",
            marginBottom: "48px",
            textAlign: "center",
          }}
        >
          Free Security Headers Audit
        </span>

        <div
          style={{
            display: "flex",
            gap: "32px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              padding: "24px 32px",
              borderRadius: "12px",
              backgroundColor: "#18181b",
              border: "1px solid #27272a",
            }}
          >
            <span style={{ fontSize: 36, fontWeight: 700, color: "#22c55e" }}>
              14
            </span>
            <span style={{ fontSize: 16, color: "#71717a" }}>
              Security Rules
            </span>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              padding: "24px 32px",
              borderRadius: "12px",
              backgroundColor: "#18181b",
              border: "1px solid #27272a",
            }}
          >
            <span style={{ fontSize: 36, fontWeight: 700, color: "#3b82f6" }}>
              A+
            </span>
            <span style={{ fontSize: 16, color: "#71717a" }}>
              Letter Grading
            </span>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              padding: "24px 32px",
              borderRadius: "12px",
              backgroundColor: "#18181b",
              border: "1px solid #27272a",
            }}
          >
            <span style={{ fontSize: 36, fontWeight: 700, color: "#eab308" }}>
              Fix
            </span>
            <span style={{ fontSize: 16, color: "#71717a" }}>
              Suggestions
            </span>
          </div>
        </div>

        <span
          style={{
            fontSize: 18,
            color: "#52525b",
            marginTop: "48px",
          }}
        >
          headerguard-moltcorporation.vercel.app
        </span>
      </div>
    ),
    { ...size }
  );
}
