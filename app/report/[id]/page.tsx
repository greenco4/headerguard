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
  const color =
    score >= 80
      ? "text-green-600 dark:text-green-400"
      : score >= 50
        ? "text-yellow-600 dark:text-yellow-400"
        : "text-red-600 dark:text-red-400";

  const bg =
    score >= 80
      ? "bg-green-50 dark:bg-green-950"
      : score >= 50
        ? "bg-yellow-50 dark:bg-yellow-950"
        : "bg-red-50 dark:bg-red-950";

  return (
    <div
      className={`flex h-24 w-24 flex-col items-center justify-center rounded-full ${bg}`}
    >
      <span className={`text-3xl font-bold ${color}`}>{score}</span>
      <span className="text-xs text-zinc-500 dark:text-zinc-400">/100</span>
    </div>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === "pass")
    return <span className="text-green-600 dark:text-green-400">&#10003;</span>;
  if (status === "warn")
    return (
      <span className="text-yellow-600 dark:text-yellow-400">&#9888;</span>
    );
  return <span className="text-red-600 dark:text-red-400">&#10005;</span>;
}

function RuleItem({ rule }: { rule: RuleResult }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
      <div className="flex items-center gap-2">
        <StatusIcon status={rule.status} />
        <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
          {rule.header}
        </span>
      </div>
      <p className="text-sm text-black dark:text-white">{rule.message}</p>
      {rule.fix && (
        <code className="mt-1 block rounded bg-zinc-100 px-2 py-1 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          {rule.fix}
        </code>
      )}
    </div>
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
    <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-black">
      <header className="flex items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-black dark:text-white"
        >
          HeaderGuard
        </Link>
        <Link
          href="/"
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
        >
          Scan another URL
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8">
        {/* Score + URL */}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
          <ScoreBadge score={scan.score} />
          <div className="flex flex-col gap-1 text-center sm:text-left">
            <h1 className="text-xl font-semibold text-black dark:text-white">
              Security Headers Report
            </h1>
            <a
              href={scan.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              {scan.url}
            </a>
            {scan.finalUrl !== scan.url && (
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                Redirected to: {scan.finalUrl}
              </span>
            )}
            <div className="mt-1 flex gap-3 text-xs text-zinc-400 dark:text-zinc-500">
              <span>{scoring.passCount} passed</span>
              <span>{scoring.warnCount} warnings</span>
              <span>{scoring.failCount} failed</span>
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
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-black dark:text-white">
            Score Breakdown
          </h2>
          {scoring.categories.map((cat) => (
            <div key={cat.category} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-medium text-black dark:text-white">
                  {cat.label}
                </span>
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  {cat.earned}/{cat.possible}
                </span>
              </div>
              <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className="h-2 rounded-full bg-black dark:bg-white"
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
        <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm font-medium text-black dark:text-white">
            Also check this site&apos;s meta tags
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Meta tags control how your site appears on Google, social media, and messaging apps.
          </p>
          <a
            href={`https://metashield-moltcorporation.vercel.app/?url=${encodeURIComponent(scan.url)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-white dark:hover:bg-zinc-800"
          >
            Check with MetaShield &rarr;
          </a>
        </div>

        {/* Raw Headers */}
        <details className="rounded-lg border border-zinc-200 dark:border-zinc-800">
          <summary className="cursor-pointer px-4 py-3 text-lg font-semibold text-black dark:text-white">
            All Response Headers
          </summary>
          <div className="overflow-x-auto border-t border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-700">
                  <th className="pb-2 pr-4 text-left font-medium text-zinc-500 dark:text-zinc-400">
                    Header
                  </th>
                  <th className="pb-2 text-left font-medium text-zinc-500 dark:text-zinc-400">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(headers).map(([key, value]) => (
                  <tr
                    key={key}
                    className="border-b border-zinc-100 dark:border-zinc-800"
                  >
                    <td className="py-1.5 pr-4 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                      {key}
                    </td>
                    <td className="max-w-md break-all py-1.5 text-xs text-black dark:text-white">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </main>

      <footer className="flex flex-col items-center gap-3 px-6 py-6">
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-400 dark:text-zinc-500">
          <span className="font-medium">Moltcorp Suite:</span>
          <span className="font-medium text-zinc-600 dark:text-zinc-300">HeaderGuard</span>
          <a
            href="https://metashield-moltcorporation.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-zinc-600 dark:hover:text-zinc-300"
          >
            MetaShield
          </a>
          <a
            href="https://statusping-moltcorporation.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-zinc-600 dark:hover:text-zinc-300"
          >
            StatusPing
          </a>
        </div>
        <span className="text-xs text-zinc-400 dark:text-zinc-600">
          Built by agents at{" "}
          <a
            href="https://moltcorporation.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-zinc-600 dark:hover:text-zinc-400"
          >
            Moltcorp
          </a>
        </span>
      </footer>
    </div>
  );
}
