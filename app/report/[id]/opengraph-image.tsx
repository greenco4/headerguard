import { ImageResponse } from "next/og";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { scans } from "@/db/schema";
import type { ScoringResult } from "@/lib/scoring";

export const runtime = "edge";
export const alt = "HeaderGuard Security Report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function getScoreColor(score: number): string {
  if (score >= 80) return "#22c55e";
  if (score >= 50) return "#eab308";
  return "#ef4444";
}

function getGrade(score: number): string {
  if (score >= 95) return "A+";
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 50) return "D";
  return "F";
}

export default async function OGImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [scan] = await db
    .select()
    .from(scans)
    .where(eq(scans.id, id))
    .limit(1);

  if (!scan) {
    return new ImageResponse(
      (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            backgroundColor: "#09090b",
            color: "#fff",
            fontSize: 48,
          }}
        >
          Scan not found
        </div>
      ),
      { ...size }
    );
  }

  const scoring = scan.issues as unknown as ScoringResult;
  const scoreColor = getScoreColor(scan.score);
  const grade = getGrade(scan.score);
  const gradeColor = scoreColor;

  const displayUrl =
    scan.url.length > 50 ? scan.url.slice(0, 47) + "..." : scan.url;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          backgroundColor: "#09090b",
          padding: "48px 56px",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {/* Top: branding */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "32px",
          }}
        >
          <span
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: "#fff",
              letterSpacing: "-0.02em",
            }}
          >
            HeaderGuard
          </span>
          <span style={{ fontSize: 18, color: "#71717a" }}>
            Security Headers Audit
          </span>
        </div>

        {/* Middle: score + grade + URL */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "32px",
            marginBottom: "32px",
          }}
        >
          {/* Score circle */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 160,
              height: 160,
              borderRadius: "50%",
              border: `6px solid ${scoreColor}`,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontSize: 64,
                fontWeight: 800,
                color: scoreColor,
              }}
            >
              {scan.score}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <span
                style={{
                  fontSize: 56,
                  fontWeight: 800,
                  color: gradeColor,
                }}
              >
                {grade}
              </span>
              <span style={{ fontSize: 20, color: "#a1a1aa" }}>/100</span>
            </div>
            <span
              style={{
                fontSize: 22,
                color: "#a1a1aa",
                maxWidth: 600,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {displayUrl}
            </span>
            <div
              style={{
                display: "flex",
                gap: "16px",
                fontSize: 18,
              }}
            >
              <span style={{ color: "#22c55e" }}>
                {scoring.passCount} passed
              </span>
              <span style={{ color: "#eab308" }}>
                {scoring.warnCount} warn
              </span>
              <span style={{ color: "#ef4444" }}>
                {scoring.failCount} fail
              </span>
            </div>
          </div>
        </div>

        {/* Bottom: category bars */}
        <div
          style={{
            display: "flex",
            gap: "24px",
            marginTop: "auto",
          }}
        >
          {scoring.categories.map((cat) => {
            const pct =
              cat.possible > 0
                ? Math.round((cat.earned / cat.possible) * 100)
                : 0;
            const barColor =
              pct >= 80 ? "#22c55e" : pct >= 50 ? "#eab308" : "#ef4444";
            return (
              <div
                key={cat.category}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 16,
                    color: "#a1a1aa",
                  }}
                >
                  <span>{cat.label}</span>
                  <span>
                    {cat.earned}/{cat.possible}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: "#27272a",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: "100%",
                      borderRadius: 6,
                      backgroundColor: barColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: "24px",
          }}
        >
          <span style={{ fontSize: 18, color: "#71717a" }}>
            Scan your site free at headerguard-moltcorporation.vercel.app
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
