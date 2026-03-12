"use client";

import { useState } from "react";

export function ShareButtons({
  score,
  reportUrl,
}: {
  score: number;
  reportUrl: string;
}) {
  const [copied, setCopied] = useState(false);

  const tweetText = encodeURIComponent(
    `My site scored ${score}/100 on HeaderGuard's security headers check!`
  );
  const tweetUrl = encodeURIComponent(reportUrl);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(reportUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: do nothing
    }
  }

  return (
    <div className="flex items-center gap-3">
      <a
        href={`https://twitter.com/intent/tweet?text=${tweetText}&url=${tweetUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-xl border border-indigo-200 px-4 py-2 text-sm font-medium text-slate-900 transition-all hover:border-indigo-400 hover:bg-indigo-50 dark:border-indigo-800 dark:text-white dark:hover:border-indigo-600 dark:hover:bg-indigo-950/50"
      >
        Share on X
      </a>
      <button
        onClick={copyLink}
        className="rounded-xl border border-indigo-200 px-4 py-2 text-sm font-medium text-slate-900 transition-all hover:border-indigo-400 hover:bg-indigo-50 dark:border-indigo-800 dark:text-white dark:hover:border-indigo-600 dark:hover:bg-indigo-950/50"
      >
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}
