import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { db } from "@/db";
import { scans } from "@/db/schema";
import { scoreHeaders } from "@/lib/scoring";
import { sql } from "drizzle-orm";

const FREE_LIMIT = 5;
const WINDOW_MS = 24 * 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  let body: { url?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { url } = body;
  if (!url || typeof url !== "string") {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  if (url.length > 2048) {
    return NextResponse.json(
      { error: "URL is too long (max 2048 characters)" },
      { status: 400 }
    );
  }

  // Rate limiting
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  const ipHash = createHash("sha256").update(ip).digest("hex");

  const windowStart = new Date(Date.now() - WINDOW_MS);
  const [countResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(scans)
    .where(
      sql`${scans.ipHash} = ${ipHash} AND ${scans.createdAt} >= ${windowStart}`
    );

  const used = countResult?.count ?? 0;

  if (used >= FREE_LIMIT) {
    return NextResponse.json(
      {
        error: "Rate limit exceeded. Free tier allows 5 scans per 24 hours.",
        remaining: 0,
        limit: FREE_LIMIT,
      },
      { status: 429 }
    );
  }

  // Fetch URL and collect headers
  let finalUrl: string;
  let headers: Record<string, string>;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(url, {
      method: "GET",
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": "HeaderGuard/1.0 (security headers scanner)",
      },
    });

    clearTimeout(timeout);

    finalUrl = res.url;
    headers = {};
    res.headers.forEach((value, key) => {
      headers[key] = value;
    });
  } catch (err) {
    const message =
      err instanceof Error && err.name === "AbortError"
        ? "Request timed out (10s)"
        : "Could not reach the URL. Check that it's valid and accessible.";
    return NextResponse.json({ error: message }, { status: 422 });
  }

  // Score the headers
  const scoringResult = scoreHeaders(headers);

  // Store scan
  const [scan] = await db
    .insert(scans)
    .values({
      url,
      finalUrl,
      score: scoringResult.score,
      headers,
      issues: scoringResult,
      ipHash,
    })
    .returning({ id: scans.id });

  const remaining = FREE_LIMIT - used - 1;

  return NextResponse.json({
    id: scan.id,
    score: scoringResult.score,
    remaining,
    limit: FREE_LIMIT,
  });
}
