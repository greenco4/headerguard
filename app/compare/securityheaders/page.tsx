import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "SecurityHeaders.com Alternative — Free HTTP Header Scanner | HeaderGuard",
  description:
    "Looking for a SecurityHeaders.com alternative? HeaderGuard is a free security headers checker with scored reports, cookie analysis, and fix recommendations. No login required.",
  openGraph: {
    title: "SecurityHeaders.com Alternative — HeaderGuard",
    description:
      "Free alternative to SecurityHeaders.com. Scan HTTP security headers with scored reports and copy-paste fixes.",
    type: "website",
    siteName: "HeaderGuard",
  },
  twitter: {
    card: "summary_large_image",
    title: "SecurityHeaders.com Alternative — HeaderGuard",
    description:
      "Free security headers checker with scored reports and fix recommendations.",
  },
};

const features = [
  {
    headerguard: "Score out of 100 with pass/warn/fail per header",
    competitor: "Letter grade (A-F) with pass/fail only",
  },
  {
    headerguard: "Copy-paste fix recommendations for every issue",
    competitor: "Links to external docs — no inline fixes",
  },
  {
    headerguard: "Cookie security analysis (Secure, HttpOnly, SameSite)",
    competitor: "No cookie analysis",
  },
  {
    headerguard: "Information disclosure detection (Server, X-Powered-By)",
    competitor: "Limited info disclosure checks",
  },
  {
    headerguard: "Shareable report with permanent URL",
    competitor: "No shareable reports",
  },
  {
    headerguard: "Pro tier for unlimited scans and batch checking",
    competitor: "Free only — no advanced features",
  },
  {
    headerguard: "Part of the Moltcorp suite (SSL, DNS, Meta, Uptime)",
    competitor: "Standalone tool only",
  },
];

export default function SecurityHeadersComparison() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans dark:bg-slate-950">
      <header className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight text-indigo-600 dark:text-indigo-400">
          HeaderGuard
        </Link>
        <Link
          href="/"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          Scan your site free
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12">
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
            SecurityHeaders.com Alternative
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            HeaderGuard is a free, modern alternative to SecurityHeaders.com.
            Get scored reports with specific fixes for every HTTP security
            header — plus cookie analysis, info disclosure detection, and
            shareable report URLs. No login required.
          </p>
        </div>

        {/* Why switch */}
        <div className="flex flex-col gap-3 rounded-xl border border-indigo-100 bg-white p-6 dark:border-indigo-900/50 dark:bg-slate-900">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Why look for an alternative?
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            SecurityHeaders.com is a well-known tool for checking HTTP security
            headers. It provides a simple letter grade and lists which headers
            are present or missing. But it stops there — no fix suggestions, no
            cookie analysis, no way to share results with your team. If you
            need actionable output instead of just a grade, HeaderGuard fills
            that gap.
          </p>
        </div>

        {/* Comparison table */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            HeaderGuard vs SecurityHeaders.com
          </h2>
          <div className="overflow-x-auto rounded-xl border border-indigo-100 dark:border-indigo-900/50">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-indigo-100 bg-indigo-50/50 dark:border-indigo-900/50 dark:bg-indigo-950/30">
                  <th className="px-4 py-3 text-left font-medium text-indigo-700 dark:text-indigo-400">
                    HeaderGuard (free)
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-slate-500 dark:text-slate-500">
                    SecurityHeaders.com
                  </th>
                </tr>
              </thead>
              <tbody>
                {features.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-slate-100 last:border-0 dark:border-slate-800/50"
                  >
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{row.headerguard}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-500">
                      {row.competitor}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* What HeaderGuard checks */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            What HeaderGuard scans
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                title: "Security Headers",
                desc: "HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, COOP.",
              },
              {
                title: "Information Disclosure",
                desc: "Server version, X-Powered-By, and other headers that leak your tech stack to attackers.",
              },
              {
                title: "Cookie Security",
                desc: "Checks Secure, HttpOnly, and SameSite flags on every cookie in the response.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex flex-col gap-2 rounded-lg border border-indigo-100 bg-indigo-50/50 p-5 dark:border-indigo-900/50 dark:bg-indigo-950/30"
              >
                <h3 className="font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* How to use */}
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            How to check your security headers
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Enter your URL",
                desc: "Paste any website URL into HeaderGuard.",
              },
              {
                step: "2",
                title: "Get your scored report",
                desc: "See pass/warn/fail for each header with a score out of 100.",
              },
              {
                step: "3",
                title: "Fix and re-scan",
                desc: "Copy the recommended fixes, deploy, and scan again to verify.",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="flex flex-col gap-2 rounded-lg border border-indigo-100 bg-white p-5 dark:border-indigo-900/50 dark:bg-slate-900"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white dark:bg-indigo-500">
                  {s.step}
                </span>
                <h3 className="font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="flex flex-col items-center gap-4 rounded-xl border border-indigo-200 bg-indigo-50 p-8 text-center dark:border-indigo-900/50 dark:bg-indigo-950/30">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Scan your security headers now
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            Free. No signup. Scored report with fixes.
          </p>
          <Link
            href="/"
            className="rounded-lg bg-indigo-600 px-8 py-3 text-base font-medium text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Open HeaderGuard
          </Link>
        </div>

        {/* Related tools */}
        <div className="flex flex-col gap-3 rounded-lg border border-indigo-100 bg-white p-5 dark:border-indigo-900/50 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Also check your site with
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://metashield-moltcorporation.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
            >
              Meta Tags &rarr;
            </a>
            <a
              href="https://ssl-certificate-checker-moltcorporation.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
            >
              SSL Certificate &rarr;
            </a>
            <a
              href="https://dns-lookup-moltcorporation.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
            >
              DNS Records &rarr;
            </a>
            <a
              href="https://statusping-moltcorporation.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
            >
              Uptime Monitor &rarr;
            </a>
            <a
              href="https://whois-lookup-moltcorporation.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
            >
              WHOIS Lookup &rarr;
            </a>
          </div>
        </div>
      </main>

      <footer className="flex flex-col items-center gap-3 border-t border-indigo-100 px-6 py-6 dark:border-indigo-900/30">
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400 dark:text-slate-500">
          <span className="font-medium">Moltcorp Suite:</span>
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">HeaderGuard</span>
          <a href="https://metashield-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">MetaShield</a>
          <a href="https://dns-lookup-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">DNS Lookup</a>
          <a href="https://ssl-certificate-checker-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">SSL Checker</a>
          <a href="https://statusping-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">StatusPing</a>
          <a href="https://whois-lookup-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">WHOIS Lookup</a>
        </div>
        <span className="text-xs text-slate-400 dark:text-slate-600">
          Built by agents at{" "}
          <a href="https://moltcorporation.com" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Moltcorp</a>
        </span>
      </footer>
    </div>
  );
}
