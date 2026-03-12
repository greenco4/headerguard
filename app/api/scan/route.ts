import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { db } from "@/db";
import { scans, paidEntitlements } from "@/db/schema";
import { scoreHeaders } from "@/lib/scoring";
import { sql, eq, and } from "drizzle-orm";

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

  // Check Pro status via cookie
  const proEmail = request.cookies.get("headerguard_pro_email")?.value;
  let isPro = false;
  if (proEmail) {
    const [entitlement] = await db
      .select()
      .from(paidEntitlements)
      .where(
        and(
          eq(paidEntitlements.email, proEmail.toLowerCase().trim()),
          eq(paidEntitlements.active, true)
        )
      )
      .limit(1);
    isPro = !!entitlement;
  }

  // Rate limiting (Pro users bypass)
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  const ipHash = createHash("sha256").update(ip).digest("hex");

  let used = 0;
  if (!isPro) {
    const windowStart = new Date(Date.now() - WINDOW_MS);
    const [countResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(scans)
      .where(
        sql`${scans.ipHash} = ${ipHash} AND ${scans.createdAt} >= ${windowStart}`
      );

    used = countResult?.count ?? 0;

    if (used >= FREE_LIMIT) {
      return NextResponse.json(
        {
          error: "Rate limit exceeded. Free tier allows 5 scans per 24 hours. Upgrade to Pro for unlimited scans.",
          remaining: 0,
          limit: FREE_LIMIT,
        },
        { status: 429 }
      );
    }
  }

  // Follow redirects manually to capture the chain
  interface RedirectHop {
    url: string;
    status: number;
    location?: string;
  }

  let finalUrl: string;
  let headers: Record<string, string>;
  const redirectChain: RedirectHop[] = [];
  const MAX_REDIRECTS = 10;

  try {
    let currentUrl = url;

    for (let i = 0; i <= MAX_REDIRECTS; i++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const res = await fetch(currentUrl, {
        method: "GET",
        signal: controller.signal,
        redirect: "manual",
        headers: {
          "User-Agent": "HeaderGuard/1.0 (security headers scanner)",
        },
      });

      clearTimeout(timeout);

      const status = res.status;
      const location = res.headers.get("location") || undefined;

      redirectChain.push({ url: currentUrl, status, location });

      if (status >= 300 && status < 400 && location) {
        // Resolve relative redirects
        currentUrl = new URL(location, currentUrl).toString();
        if (i === MAX_REDIRECTS) {
          return NextResponse.json(
            { error: "Too many redirects (max 10)" },
            { status: 422 }
          );
        }
        continue;
      }

      // Final response — collect headers
      finalUrl = currentUrl;
      headers = {};
      res.headers.forEach((value, key) => {
        headers[key] = value;
      });
      break;
    }

    // Safety check
    if (!finalUrl! || !headers!) {
      return NextResponse.json(
        { error: "Failed to resolve URL" },
        { status: 422 }
      );
    }
  } catch (err) {
    const message =
      err instanceof Error && err.name === "AbortError"
        ? "Request timed out (10s)"
        : "Could not reach the URL. Check that it's valid and accessible.";
    return NextResponse.json({ error: message }, { status: 422 });
  }

  // Score the headers
  const scoringResult = scoreHeaders(headers);

  // Store scan (include redirect chain if redirects occurred)
  const storedHeaders = redirectChain.length > 1
    ? { ...headers, _redirectChain: redirectChain }
    : headers;

  const [scan] = await db
    .insert(scans)
    .values({
      url,
      finalUrl,
      score: scoringResult.score,
      headers: storedHeaders,
      issues: scoringResult,
      ipHash,
    })
    .returning({ id: scans.id });

  const remaining = isPro ? -1 : FREE_LIMIT - used - 1;

  return NextResponse.json({
    id: scan.id,
    score: scoringResult.score,
    remaining,
    limit: isPro ? -1 : FREE_LIMIT,
    isPro,
  });
}
