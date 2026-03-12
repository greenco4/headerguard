"use client";

import { useState } from "react";

export function RawHeadersSection({
  headers,
}: {
  headers: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  async function copyValue(key: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-lg font-semibold text-black dark:text-white"
      >
        <span
          className="inline-block transition-transform"
          style={{ transform: open ? "rotate(90deg)" : "rotate(0deg)" }}
        >
          &rsaquo;
        </span>
        Raw Response Headers
      </button>
      {open && (
        <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-700">
                <th className="px-4 py-2 text-left font-medium text-zinc-500 dark:text-zinc-400">
                  Header
                </th>
                <th className="px-4 py-2 text-left font-medium text-zinc-500 dark:text-zinc-400">
                  Value
                </th>
                <th className="w-16" />
              </tr>
            </thead>
            <tbody>
              {Object.entries(headers)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([key, value]) => (
                  <tr
                    key={key}
                    className="border-b border-zinc-100 last:border-0 dark:border-zinc-800"
                  >
                    <td className="px-4 py-2 font-mono text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {key}
                    </td>
                    <td className="px-4 py-2 font-mono text-xs text-zinc-600 dark:text-zinc-400 break-all">
                      {value}
                    </td>
                    <td className="px-4 py-2">
                      <button
                        onClick={() => copyValue(key, value)}
                        className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                      >
                        {copied === key ? "Copied" : "Copy"}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
