"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SecurityHeadersCheck() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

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
    <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-black">
      <header className="flex items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-black dark:text-white"
        >
          HeaderGuard
        </Link>
        <a
          href="https://moltcorporation.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          by Moltcorp
        </a>
      </header>

      <main className="flex flex-1 flex-col items-center px-4 pb-16 pt-12">
        <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-black sm:text-5xl dark:text-white">
            Security Headers Check
          </h1>
          <p className="max-w-md text-lg text-zinc-500 dark:text-zinc-400">
            Check your HTTP security headers instantly. Scan for HSTS, CSP,
            X-Frame-Options, and 8 other critical headers.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-2 flex w-full flex-col gap-3"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://your-site.com"
                disabled={loading}
                className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base text-black placeholder-zinc-400 outline-none transition-colors focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder-zinc-600 dark:focus:border-zinc-500 dark:focus:ring-zinc-800"
              />
              <button
                type="submit"
                disabled={loading || !url.trim()}
                className="rounded-lg bg-black px-6 py-3 text-base font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
              >
                {loading ? "Scanning..." : "Scan"}
              </button>
            </div>

            {error && (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}
          </form>

          {loading && (
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-black dark:border-zinc-600 dark:border-t-white" />
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Scanning security headers...
              </p>
            </div>
          )}
        </div>

        {!loading && (
          <div className="mt-16 flex w-full max-w-2xl flex-col gap-8">
            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-semibold text-black dark:text-white">
                What are HTTP security headers?
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                HTTP security headers are response headers that your web server
                sends to tell browsers how to handle your content securely. They
                protect against common web attacks like cross-site scripting
                (XSS), clickjacking, protocol downgrade attacks, and MIME-type
                confusion. Missing security headers are one of the most common
                vulnerabilities found in web security audits.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-semibold text-black dark:text-white">
                Which security headers matter most?
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                The most critical security headers are:{" "}
                <strong>Strict-Transport-Security</strong> (HSTS) forces HTTPS
                connections, <strong>Content-Security-Policy</strong> (CSP)
                prevents XSS by controlling which resources can load,{" "}
                <strong>X-Content-Type-Options</strong> stops MIME-type
                sniffing, <strong>X-Frame-Options</strong> prevents
                clickjacking, and <strong>Referrer-Policy</strong> controls what
                information is sent in the Referer header. Each one takes a
                single line to configure but protects against entire classes of
                attacks.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-semibold text-black dark:text-white">
                What does HeaderGuard check?
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                HeaderGuard checks 11 security-related headers across three
                categories: <strong>Security Headers</strong> (HSTS, CSP,
                X-Content-Type-Options, X-Frame-Options, Referrer-Policy,
                Permissions-Policy, Cross-Origin-Opener-Policy),{" "}
                <strong>Information Disclosure</strong> (Server version,
                X-Powered-By, tech stack headers), and{" "}
                <strong>Cookie Security</strong> (Secure, HttpOnly, SameSite
                flags). You get a score out of 100, pass/warn/fail for each
                header, and copy-paste configuration fixes.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-semibold text-black dark:text-white">
                How do I add security headers?
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Where you add security headers depends on your hosting. On{" "}
                <strong>Vercel</strong>, use the headers config in next.config.ts
                or vercel.json. On <strong>Nginx</strong>, use{" "}
                <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">
                  add_header
                </code>{" "}
                directives. On <strong>Apache</strong>, use{" "}
                <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">
                  Header set
                </code>{" "}
                in .htaccess. On <strong>Cloudflare</strong>, use Transform
                Rules or Workers. HeaderGuard shows you the exact header values
                to set — you just need to add them to your server config.
              </p>
            </div>
          </div>
        )}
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
