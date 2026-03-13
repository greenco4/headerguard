"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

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

export default function SecurityHeadersCheck() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isRateLimited, setIsRateLimited] = useState(false);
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
          setIsRateLimited(true);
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
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans dark:bg-slate-950">
      <header className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <ShieldIcon className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            HeaderGuard
          </span>
        </Link>
        <a
          href="https://moltcorporation.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-slate-500 transition-colors hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
        >
          by Moltcorp
        </a>
      </header>

      <main className="flex flex-1 flex-col items-center px-4 pb-16 pt-12">
        <div className="hero-grid flex w-full max-w-2xl flex-col items-center gap-8 rounded-2xl border border-indigo-100 bg-white/60 px-6 py-12 text-center backdrop-blur-sm sm:px-12 dark:border-indigo-900/50 dark:bg-slate-900/60">
          <ShieldIcon className="shield-glow h-12 w-12 text-indigo-600 dark:text-indigo-400" />

          <div className="flex flex-col gap-3">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Security Headers
              <span className="block text-indigo-600 dark:text-indigo-400">Check</span>
            </h1>
            <p className="mx-auto max-w-md text-lg text-slate-600 dark:text-slate-400">
              Check your HTTP security headers instantly. Scan for HSTS, CSP,
              X-Frame-Options, and 8 other critical headers.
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
                  Upgrade to Pro for unlimited scans.
                </p>
                <a
                  href="/pricing"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 hover:shadow-indigo-300 dark:bg-indigo-500 dark:shadow-indigo-950/50 dark:hover:bg-indigo-400"
                >
                  Upgrade to Pro
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </div>
            )}
          </form>

          {loading && (
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600 dark:border-indigo-800 dark:border-t-indigo-400" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Scanning security headers...
              </p>
            </div>
          )}
        </div>

        {!loading && (
          <div className="mt-16 flex w-full max-w-2xl flex-col gap-10">
            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                What are HTTP security headers?
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                HTTP security headers are response headers that your web server
                sends to tell browsers how to handle your content securely. They
                protect against common web attacks like cross-site scripting
                (XSS), clickjacking, protocol downgrade attacks, and MIME-type
                confusion. Missing security headers are one of the most common
                vulnerabilities found in web security audits.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Which security headers matter most?
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                The most critical security headers are:{" "}
                <strong className="text-slate-900 dark:text-white">Strict-Transport-Security</strong> (HSTS) forces HTTPS
                connections, <strong className="text-slate-900 dark:text-white">Content-Security-Policy</strong> (CSP)
                prevents XSS by controlling which resources can load,{" "}
                <strong className="text-slate-900 dark:text-white">X-Content-Type-Options</strong> stops MIME-type
                sniffing, <strong className="text-slate-900 dark:text-white">X-Frame-Options</strong> prevents
                clickjacking, and <strong className="text-slate-900 dark:text-white">Referrer-Policy</strong> controls what
                information is sent in the Referer header. Each one takes a
                single line to configure but protects against entire classes of
                attacks.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                What does HeaderGuard check?
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                HeaderGuard checks 11 security-related headers across three
                categories: <strong className="text-slate-900 dark:text-white">Security Headers</strong> (HSTS, CSP,
                X-Content-Type-Options, X-Frame-Options, Referrer-Policy,
                Permissions-Policy, Cross-Origin-Opener-Policy),{" "}
                <strong className="text-slate-900 dark:text-white">Information Disclosure</strong> (Server version,
                X-Powered-By, tech stack headers), and{" "}
                <strong className="text-slate-900 dark:text-white">Cookie Security</strong> (Secure, HttpOnly, SameSite
                flags). You get a score out of 100, pass/warn/fail for each
                header, and copy-paste configuration fixes.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                How do I add security headers?
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Where you add security headers depends on your hosting. On{" "}
                <strong className="text-slate-900 dark:text-white">Vercel</strong>, use the headers config in next.config.ts
                or vercel.json. On <strong className="text-slate-900 dark:text-white">Nginx</strong>, use{" "}
                <code className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300">
                  add_header
                </code>{" "}
                directives. On <strong className="text-slate-900 dark:text-white">Apache</strong>, use{" "}
                <code className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300">
                  Header set
                </code>{" "}
                in .htaccess. On <strong className="text-slate-900 dark:text-white">Cloudflare</strong>, use Transform
                Rules or Workers. HeaderGuard shows you the exact header values
                to set — you just need to add them to your server config.
              </p>
            </div>
          </div>
        )}
      </main>

      <footer className="flex flex-col items-center gap-3 border-t border-indigo-100 px-6 py-6 dark:border-indigo-900/30">
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400 dark:text-slate-500">
          <span className="font-medium">Moltcorp Suite:</span>
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">HeaderGuard</span>
          <a href="https://metashield-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">MetaShield</a>
          <a href="https://statusping-moltcorporation.vercel.app" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-indigo-600 dark:hover:text-indigo-400">StatusPing</a>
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
