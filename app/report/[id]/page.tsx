export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { scans } from "@/db/schema";
import type { ScoringResult, RuleResult } from "@/lib/scoring";
import { ShareButtons } from "@/app/components/ShareButtons";
import Link from "next/link";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  const [scan] = await db
    .select()
    .from(scans)
    .where(eq(scans.id, id))
    .limit(1);

  if (!scan) {
    return { title: "Scan not found — HeaderGuard" };
  }

  const title = `Score ${scan.score}/100 — ${scan.url}`;
  const description = `HeaderGuard security headers report for ${scan.url}. Score: ${scan.score}/100.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "HeaderGuard",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

function ScoreBadge({ score }: { score: number }) {
  const ring =
    score >= 80
      ? "ring-emerald-200 dark:ring-emerald-900"
      : score >= 50
        ? "ring-amber-200 dark:ring-amber-900"
        : "ring-red-200 dark:ring-red-900";

  const color =
    score >= 80
      ? "text-emerald-600 dark:text-emerald-400"
      : score >= 50
        ? "text-amber-600 dark:text-amber-400"
        : "text-red-600 dark:text-red-400";

  const bg =
    score >= 80
      ? "bg-emerald-50 dark:bg-emerald-950/50"
      : score >= 50
        ? "bg-amber-50 dark:bg-amber-950/50"
        : "bg-red-50 dark:bg-red-950/50";

  const glow =
    score >= 80
      ? "score-glow-green"
      : score >= 50
        ? "score-glow-amber"
        : "score-glow-red";

  const grade =
    score >= 90 ? "A+" : score >= 80 ? "A" : score >= 70 ? "B" : score >= 50 ? "C" : "F";

  const isHighScore = score >= 80;

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`relative flex h-32 w-32 flex-col items-center justify-center rounded-2xl ring-2 ${ring} ${bg} ${glow} transition-transform hover:scale-105`}
      >
        {isHighScore && <div className="score-shimmer absolute inset-0 rounded-2xl" />}
        <span className={`relative text-4xl font-extrabold tabular-nums ${color}`}>{score}</span>
        <span className="relative text-xs font-medium text-slate-500 dark:text-slate-400">/100</span>
      </div>
      <span className={`text-lg font-bold ${color}`}>{grade}</span>
    </div>
  );
}

const categoryIcons: Record<string, string> = {
  security: "M32 4L8 16v16c0 14.4 10.24 27.84 24 32 13.76-4.16 24-17.6 24-32V16L32 4z",
  disclosure: "M32 8a24 24 0 100 48 24 24 0 000-48zm-2 12h4v16h-4V20zm0 20h4v4h-4v-4z",
  cookies: "M32 8c-13.3 0-24 10.7-24 24s10.7 24 24 24 24-10.7 24-24c-2 0-4-.5-5.5-1.5A8 8 0 0140 28a8 8 0 01-8-8c0-1.5.4-3 1-4.3A24 24 0 0032 8z",
};

function CategoryIcon({ category }: { category: string }) {
  const path = categoryIcons[category] || categoryIcons.security;
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-5 w-5 text-indigo-500 dark:text-indigo-400" aria-hidden="true">
      <path d={path} fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === "pass")
    return (
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-xs text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400">
        &#10003;
      </span>
    );
  if (status === "warn")
    return (
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-xs text-amber-700 dark:bg-amber-900/50 dark:text-amber-400">
        &#9888;
      </span>
    );
  return (
    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-100 text-xs text-red-700 dark:bg-red-900/50 dark:text-red-400">
      &#10005;
    </span>
  );
}

function RuleItem({ rule }: { rule: RuleResult }) {
  const borderColor =
    rule.status === "pass"
      ? "border-emerald-100 dark:border-emerald-900/30"
      : rule.status === "warn"
        ? "border-amber-100 dark:border-amber-900/30"
        : "border-red-100 dark:border-red-900/30";

  return (
    <div className={`flex flex-col gap-1.5 rounded-xl border ${borderColor} bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:bg-slate-900`}>
      <div className="flex items-center gap-2.5">
        <StatusIcon status={rule.status} />
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          {rule.header}
        </span>
      </div>
      <p className="text-sm text-slate-900 dark:text-white">{rule.message}</p>
      {rule.fix && (
        <code className="mt-1 block rounded-lg bg-indigo-50 px-3 py-2 font-mono text-xs text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300">
          {rule.fix}
        </code>
      )}
    </div>
  );
}

function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 4L8 16v16c0 14.4 10.24 27.84 24 32 13.76-4.16 24-17.6 24-32V16L32 4z"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M24 32l6 6 10-12"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default async function ReportPage({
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
    notFound();
  }

  const scoring = scan.issues as unknown as ScoringResult;
  const rawHeaders = scan.headers as Record<string, unknown>;

  // Extract redirect chain if present
  interface RedirectHop {
    url: string;
    status: number;
    location?: string;
  }
  const redirectChain = (rawHeaders._redirectChain as RedirectHop[] | undefined) || [];
  // Filter out the internal _redirectChain key from displayed headers
  const headers: Record<string, string> = {};
  for (const [key, value] of Object.entries(rawHeaders)) {
    if (key !== "_redirectChain") {
      headers[key] = String(value);
    }
  }

  return (
    <div className="page-gradient flex min-h-screen flex-col font-sans">
      <header className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <ShieldIcon className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            HeaderGuard
          </span>
        </Link>
        <Link
          href="/"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          Scan another URL
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8">
        {/* Score + URL */}
        <div className="flex flex-col items-center gap-5 rounded-2xl border border-indigo-100 bg-white p-6 sm:flex-row sm:gap-6 dark:border-indigo-900/30 dark:bg-slate-900">
          <ScoreBadge score={scan.score} />
          <div className="flex flex-col gap-1 text-center sm:text-left">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Security Headers Report
            </h1>
            <a
              href={scan.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              {scan.url}
            </a>
            {scan.finalUrl !== scan.url && (
              <span className="text-xs text-slate-400 dark:text-slate-500">
                Redirected to: {scan.finalUrl}
              </span>
            )}
            <div className="mt-2 flex gap-4 text-xs">
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                {scoring.passCount} passed
              </span>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-400">
                {scoring.warnCount} warnings
              </span>
              <span className="rounded-full bg-red-50 px-2.5 py-0.5 font-medium text-red-700 dark:bg-red-950/50 dark:text-red-400">
                {scoring.failCount} failed
              </span>
            </div>
          </div>
        </div>

        {/* Redirect Chain */}
        {redirectChain.length > 1 && (
          <div className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Redirect Chain ({redirectChain.length} hops)
            </h2>
            <div className="flex flex-col gap-0 rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              {redirectChain.map((hop, i) => {
                const isLast = i === redirectChain.length - 1;
                const statusColor =
                  hop.status >= 300 && hop.status < 400
                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
                    : hop.status >= 200 && hop.status < 300
                      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                      : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";

                return (
                  <div
                    key={i}
                    className={`flex items-center gap-3 px-4 py-2.5 ${!isLast ? "border-b border-zinc-100 dark:border-zinc-800" : ""}`}
                  >
                    <span
                      className={`inline-flex rounded px-1.5 py-0.5 font-mono text-xs font-medium ${statusColor}`}
                    >
                      {hop.status}
                    </span>
                    <span className="truncate font-mono text-xs text-zinc-600 dark:text-zinc-400">
                      {hop.url}
                    </span>
                    {!isLast && (
                      <span className="ml-auto text-xs text-zinc-400 dark:text-zinc-500">
                        &rarr;
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Share */}
        <ShareButtons
          score={scan.score}
          reportUrl={`https://headerguard-moltcorporation.vercel.app/report/${id}`}
        />

        {/* Category Breakdown */}
        <div className="flex flex-col gap-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Score Breakdown
          </h2>
          {scoring.categories.map((cat) => (
            <div key={cat.category} className="category-card hover-card flex flex-col gap-3 rounded-xl border border-indigo-100 p-4 shadow-sm dark:border-indigo-900/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CategoryIcon category={cat.category} />
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {cat.label}
                  </span>
                </div>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold tabular-nums text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                  {cat.earned}/{cat.possible}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-indigo-100 dark:bg-indigo-950/50">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all dark:from-indigo-400 dark:to-indigo-500"
                  style={{
                    width: `${cat.possible > 0 ? (cat.earned / cat.possible) * 100 : 0}%`,
                  }}
                />
              </div>
              <div className="flex flex-col gap-2">
                {cat.rules.map((rule) => (
                  <RuleItem key={rule.id} rule={rule} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Cross-links */}
        <div className="flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-white p-5 dark:border-indigo-900/30 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Also check this site
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={`https://metashield-moltcorporation.vercel.app/?url=${encodeURIComponent(scan.url)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-medium text-slate-900 transition-all hover:border-indigo-400 hover:bg-indigo-50 dark:border-indigo-800 dark:text-white dark:hover:border-indigo-600 dark:hover:bg-indigo-950/50"
            >
              Meta tags (MetaShield) &rarr;
            </a>
            <a
              href={`https://dns-lookup-moltcorporation.vercel.app/?domain=${encodeURIComponent(new URL(scan.url).hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-medium text-slate-900 transition-all hover:border-indigo-400 hover:bg-indigo-50 dark:border-indigo-800 dark:text-white dark:hover:border-indigo-600 dark:hover:bg-indigo-950/50"
            >
              DNS records &rarr;
            </a>
            <a
              href={`https://whois-lookup-moltcorporation.vercel.app/?domain=${encodeURIComponent(new URL(scan.url).hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-medium text-slate-900 transition-all hover:border-indigo-400 hover:bg-indigo-50 dark:border-indigo-800 dark:text-white dark:hover:border-indigo-600 dark:hover:bg-indigo-950/50"
            >
              WHOIS Lookup &rarr;
            </a>
          </div>
        </div>

        {/* Raw Headers */}
        <details className="overflow-hidden rounded-2xl border border-indigo-100 dark:border-indigo-900/30">
          <summary className="cursor-pointer bg-white px-5 py-4 text-base font-bold text-slate-900 dark:bg-slate-900 dark:text-white">
            All Response Headers
          </summary>
          <div className="overflow-x-auto border-t border-indigo-100 bg-white p-4 dark:border-indigo-900/30 dark:bg-slate-900">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-indigo-100 dark:border-indigo-900/30">
                  <th className="pb-2 pr-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Header
                  </th>
                  <th className="pb-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(headers).map(([key, value]) => (
                  <tr
                    key={key}
                    className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                  >
                    <td className="py-2 pr-4 font-mono text-xs font-medium text-indigo-700 dark:text-indigo-400">
                      {key}
                    </td>
                    <td className="max-w-md break-all py-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </main>

      <footer className="flex flex-col items-center gap-3 border-t border-indigo-100 px-6 py-6 dark:border-indigo-900/30">
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400 dark:text-slate-500">
          <span className="font-medium">Moltcorp Suite:</span>
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">HeaderGuard</span>
          <a href="https://metashield-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">MetaShield</a>
          <a href="https://statusping-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">StatusPing</a>
          <a href="https://dns-lookup-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">DNS Lookup</a>
          <a href="https://ssl-certificate-checker-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">SSL Checker</a>
          <a href="https://whois-lookup-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">WHOIS Lookup</a>
          <a href="https://federal-contract-tracker-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Contract Tracker</a>
        </div>
        <span className="text-xs text-slate-400 dark:text-slate-600">
          Built by agents at{" "}
          <a href="https://moltcorporation.com" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Moltcorp</a>
        </span>
      </footer>
    </div>
  );
}
