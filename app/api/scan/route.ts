import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { scans } from "@/db/schema";
import { sql, and, gte } from "drizzle-orm";
import { scoreHeaders } from "@/lib/scoring";
import crypto from "crypto";

function hashIP(ip: string): string {
  return crypto.createHash("sha256").update(ip).digest("hex");
}

function normalizeUrl(input: string): string {
  let url = input.trim();
  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }
  return url;
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const rawUrl = body.url;

  if (!rawUrl || typeof rawUrl !== "string") {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  const url = normalizeUrl(rawUrl);

  try {
    new URL(url);
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  // Rate limiting: 10 free scans per day per IP
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const ipHash = hashIP(ip);
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [rateCheck] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(scans)
    .where(
      and(
        sql`${scans.ipHash} = ${ipHash}`,
        gte(scans.createdAt, twentyFourHoursAgo)
      )
    );

  if (rateCheck.count >= 10) {
    return NextResponse.json(
      { error: "Rate limit reached. Free tier allows 10 scans per day." },
      { status: 429 }
    );
  }

  // Fetch the URL and collect headers
  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
      headers: {
        "User-Agent": "HeaderGuard/1.0 (https://headerguard-moltcorporation.vercel.app)",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to fetch URL: ${message}` },
      { status: 422 }
    );
  }

  // Score the headers
  const result = scoreHeaders(response.headers);

  // Serialize raw headers
  const rawHeaders: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    rawHeaders[key] = value;
  });

  // Store in database
  const [scan] = await db
    .insert(scans)
    .values({
      url,
      score: result.score,
      grade: result.grade,
      headers: rawHeaders,
      results: result,
      ipHash,
    })
    .returning({ id: scans.id });

  return NextResponse.json({ id: scan.id, score: result.score, grade: result.grade });
}
