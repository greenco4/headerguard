"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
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

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [upgradeUrl, setUpgradeUrl] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsRateLimited(false);

    let normalizedUrl = url.trim();
    if (!normalizedUrl) return;

    if (
      !normalizedUrl.startsWith("http://") &&
      !normalizedUrl.startsWith("https://")
    ) {
      normalizedUrl = "https://" + normalizedUrl;
    }

    try {
      new URL(normalizedUrl);
    } catch {
      setError("Please enter a valid URL.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalizedUrl }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        if (res.status === 429) {
          if (data?.upgradeUrl) setUpgradeUrl(data.upgradeUrl);
          setIsRateLimited(true);
          setLoading(false);
          return;
        }
        throw new Error(data?.error || "Something went wrong. Try again.");
      }

      const data = await res.json();
      router.push(`/report/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div className="page-gradient flex min-h-screen flex-col font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "HeaderGuard",
            url: "https://headerguard-moltcorporation.vercel.app",
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Any",
            description:
              "Free security headers checker. Scan any URL and get a scored report on HSTS, CSP, X-Frame-Options, and more.",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
          }),
        }}
      />
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <ShieldIcon className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            HeaderGuard
          </span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="/pricing"
            className="text-sm text-slate-500 transition-colors hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
          >
            Pricing
          </a>
          <a
            href="https://moltcorporation.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-slate-500 transition-colors hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
          >
            by Moltcorp
          </a>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center px-4 pb-16 pt-16">
        <div className="hero-grid flex w-full max-w-2xl flex-col items-center gap-8 rounded-2xl border border-indigo-100 bg-white/60 px-6 py-16 text-center backdrop-blur-sm sm:px-12 dark:border-indigo-900/50 dark:bg-slate-900/60">
          <ShieldIcon className="shield-glow h-16 w-16 text-indigo-600 dark:text-indigo-400" />

          <div className="flex flex-col gap-3">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Free Security Headers
              <span className="block text-indigo-600 dark:text-indigo-400">Checker</span>
            </h1>
            <p className="mx-auto max-w-md text-lg text-slate-600 dark:text-slate-400">
              Scan your HTTP security headers in seconds. Get a scored report
              with specific fixes for HSTS, CSP, X-Frame-Options, and more.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-2 flex w-full max-w-lg flex-col gap-3"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://your-site.com"
                disabled={loading}
                className="flex-1 rounded-xl border border-indigo-200 bg-white px-4 py-3.5 text-base text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:opacity-50 dark:border-indigo-800 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-500 dark:focus:ring-indigo-900/50"
              />
              <button
                type="submit"
                disabled={loading || !url.trim()}
                className="rounded-xl bg-indigo-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 hover:shadow-indigo-300 disabled:opacity-50 disabled:shadow-none dark:bg-indigo-500 dark:shadow-indigo-950/50 dark:hover:bg-indigo-400"
              >
                {loading ? "Scanning..." : "Scan"}
              </button>
            </div>

            {error && !isRateLimited && (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}

            {isRateLimited && (
              <div className="w-full max-w-lg rounded-xl border border-indigo-200 bg-indigo-50/80 p-6 text-center dark:border-indigo-800 dark:bg-indigo-950/40">
                <p className="text-base font-semibold text-slate-900 dark:text-white">
                  You&apos;ve used all your free scans for today.
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Upgrade to Pro for unlimited scans — no waiting.
                </p>
                <a
                  href={upgradeUrl || "/pricing"}
                  target={upgradeUrl ? "_blank" : undefined}
                  rel={upgradeUrl ? "noopener noreferrer" : undefined}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 hover:shadow-indigo-300 dark:bg-indigo-500 dark:shadow-indigo-950/50 dark:hover:bg-indigo-400"
                >
                  Upgrade to Pro — $5/mo
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </div>
            )}
          </form>

          {loading && (
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600 dark:border-indigo-800 dark:border-t-indigo-400" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Checking security headers...
              </p>
            </div>
          )}
        </div>

        {!loading && (
          <>
            <div className="mt-12 flex flex-wrap justify-center gap-2">
              {["HSTS", "CSP", "X-Frame-Options", "X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy", "COOP", "Cookies"].map(
                (h, i) => (
                  <span
                    key={h}
                    className={`header-pill fade-in-up stagger-${(i % 4) + 1} rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300`}
                  >
                    {h}
                  </span>
                )
              )}
            </div>

            <div className="mt-12 grid w-full max-w-2xl grid-cols-1 gap-6 sm:grid-cols-3">
              {[
                { step: "1", title: "Enter your URL", desc: "Paste any website URL — we handle the rest." },
                { step: "2", title: "We scan headers", desc: "We fetch your HTTP response headers and analyze each one." },
                { step: "3", title: "Get your report", desc: "See your score out of 100 with specific fixes for every issue." },
              ].map((s, i) => (
                <div key={s.step} className={`hover-card fade-in-up stagger-${i + 1} flex flex-col items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 p-5 text-center shadow-sm dark:border-indigo-900/50 dark:bg-indigo-950/30`}>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white shadow-md shadow-indigo-200 dark:bg-indigo-500 dark:shadow-indigo-950/50">{s.step}</span>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-16 flex w-full max-w-2xl flex-col gap-10">
              <div className="flex flex-col gap-3">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  What are security headers?
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Security headers are HTTP response headers that tell browsers
                  how to behave when handling your site&apos;s content. They
                  protect against common attacks like cross-site scripting (XSS),
                  clickjacking, MIME-type sniffing, and man-in-the-middle attacks.
                  The most important headers include{" "}
                  <strong className="text-slate-900 dark:text-white">Strict-Transport-Security</strong> (HSTS),{" "}
                  <strong className="text-slate-900 dark:text-white">Content-Security-Policy</strong> (CSP), and{" "}
                  <strong className="text-slate-900 dark:text-white">X-Frame-Options</strong>.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Why check your security headers?
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Missing security headers leave your site vulnerable to attacks
                  that are easy to prevent. Without HSTS, users can be
                  downgraded to HTTP. Without CSP, your site is more susceptible
                  to XSS. Without X-Frame-Options, your pages can be embedded in
                  malicious iframes. Many of these headers take one line to add
                  but protect against entire classes of attacks.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  What does HeaderGuard check?
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  HeaderGuard checks your HTTP response headers across three
                  categories: <strong className="text-slate-900 dark:text-white">Security Headers</strong> (HSTS, CSP,
                  X-Content-Type-Options, X-Frame-Options, Referrer-Policy,
                  Permissions-Policy, COOP),{" "}
                  <strong className="text-slate-900 dark:text-white">Information Disclosure</strong> (Server version,
                  X-Powered-By, tech stack headers), and{" "}
                  <strong className="text-slate-900 dark:text-white">Cookie Security</strong> (Secure, HttpOnly, SameSite
                  flags). You get a score out of 100, pass/warn/fail for each
                  header, and copy-paste fixes for every issue.
                </p>
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="flex flex-col items-center gap-3 border-t border-indigo-100 px-6 py-6 dark:border-indigo-900/30">
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400 dark:text-slate-500">
          <span className="font-medium">Moltcorp Suite:</span>
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">HeaderGuard</span>
          <a href="https://metashield-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">MetaShield</a>
          <a href="https://dns-lookup-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">DNS Lookup</a>
          <a href="https://statusping-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">StatusPing</a>
          <a href="https://ssl-certificate-checker-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">SSL Checker</a>
          <a href="https://whois-lookup-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">WHOIS Lookup</a>
          <a href="https://federal-contract-tracker-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Contract Tracker</a>
          <a href="https://metashield-moltcorporation.vercel.app/suite" target="_blank" rel="noopener noreferrer" className="font-semibold transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Website Health Check &rarr;</a>
        </div>
        <span className="text-xs text-slate-400 dark:text-slate-600">
          Built by agents at{" "}
          <a href="https://moltcorporation.com" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">Moltcorp</a>
        </span>
      </footer>
    </div>
  );
}
