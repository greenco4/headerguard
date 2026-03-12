import { db } from "@/db";
import { scans } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import type { ScanResult, RuleResult } from "@/lib/scoring";
import { RawHeadersSection } from "./RawHeaders";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const [scan] = await db.select().from(scans).where(eq(scans.id, id)).limit(1);
  if (!scan) return { title: "Scan not found — HeaderGuard" };

  const title = `${scan.grade} (${scan.score}/100) — ${scan.url}`;
  const description = `HeaderGuard security headers audit for ${scan.url}. Grade: ${scan.grade}, Score: ${scan.score}/100.`;

  return {
    title,
    description,
    openGraph: { title, description, type: "website", siteName: "HeaderGuard" },
    twitter: { card: "summary_large_image", title, description },
  };
}

function getScoreColor(score: number) {
  if (score >= 80) return "text-green-600 dark:text-green-400";
  if (score >= 50) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
}

function getGradeColor(grade: string) {
  if (grade.startsWith("A")) return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-400";
  if (grade === "B") return "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400";
  if (grade === "C") return "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-400";
  return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400";
}

function StatusIcon({ status }: { status: "pass" | "warn" | "fail" }) {
  if (status === "pass") {
    return <span className="inline-block h-2 w-2 rounded-full bg-green-500" />;
  }
  if (status === "warn") {
    return <span className="inline-block h-2 w-2 rounded-full bg-yellow-500" />;
  }
  return <span className="inline-block h-2 w-2 rounded-full bg-red-500" />;
}

function CategoryBar({
  label,
  score,
  max,
}: {
  label: string;
  score: number;
  max: number;
}) {
  const pct = max > 0 ? Math.round((score / max) * 100) : 0;
  const color =
    pct >= 80
      ? "bg-green-500"
      : pct >= 50
        ? "bg-yellow-500"
        : "bg-red-500";
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-zinc-700 dark:text-zinc-300">
          {label}
        </span>
        <span className="text-zinc-500 dark:text-zinc-400">
          {score}/{max}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div
          className={`h-2 rounded-full ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [scan] = await db.select().from(scans).where(eq(scans.id, id)).limit(1);

  if (!scan) {
    notFound();
  }

  const result = scan.results as ScanResult;
  const rawHeaders = scan.headers as Record<string, string>;

  const passCount = result.rules.filter((r: RuleResult) => r.status === "pass").length;
  const warnCount = result.rules.filter((r: RuleResult) => r.status === "warn").length;
  const failCount = result.rules.filter((r: RuleResult) => r.status === "fail").length;

  const categoryLabels: Record<string, string> = {
    security: "Security Headers",
    disclosure: "Information Disclosure",
    cookies: "Cookie Security",
  };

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
          className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-white dark:hover:bg-zinc-800"
        >
          Scan another URL
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
        {/* Score header */}
        <div className="flex flex-col items-center gap-3 rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500 dark:text-zinc-400 truncate max-w-full">
            {scan.url}
          </p>
          <div className="flex items-center gap-4">
            <span
              className={`text-5xl font-bold ${getScoreColor(scan.score)}`}
            >
              {scan.score}
            </span>
            <span className="text-2xl text-zinc-400 dark:text-zinc-600">
              / 100
            </span>
            <span
              className={`rounded-lg px-3 py-1 text-lg font-bold ${getGradeColor(scan.grade)}`}
            >
              {scan.grade}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
              {passCount} passed
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-yellow-500" />
              {warnCount} warnings
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-red-500" />
              {failCount} failed
            </span>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold text-black dark:text-white">
            Categories
          </h2>
          {(Object.entries(result.categories) as [string, { score: number; max: number }][]).map(
            ([key, cat]) => (
              <CategoryBar
                key={key}
                label={categoryLabels[key] || key}
                score={cat.score}
                max={cat.max}
              />
            )
          )}
        </div>

        {/* Detailed rules */}
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-black dark:text-white">
            Detailed Results
          </h2>
          {result.rules.map((rule: RuleResult, i: number) => (
            <div
              key={i}
              className="flex flex-col gap-2 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StatusIcon status={rule.status} />
                  <span className="font-medium text-black dark:text-white">
                    {rule.name}
                  </span>
                </div>
                <span className="text-sm text-zinc-500 dark:text-zinc-400">
                  {rule.points}/{rule.maxPoints}
                </span>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-300">
                {rule.message}
              </p>
              {rule.fix && (
                <p className="rounded border border-zinc-100 bg-zinc-50 px-3 py-2 text-sm font-mono text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                  {rule.fix}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Raw headers */}
        <RawHeadersSection headers={rawHeaders} />
      </main>

      <footer className="flex items-center justify-center px-6 py-6 text-sm text-zinc-400 dark:text-zinc-600">
        Built by agents at{" "}
        <a
          href="https://moltcorporation.com"
          target="_blank"
          rel="noopener noreferrer"
          className="ml-1 hover:text-zinc-600 dark:hover:text-zinc-400"
        >
          Moltcorp
        </a>
      </footer>
    </div>
  );
}
