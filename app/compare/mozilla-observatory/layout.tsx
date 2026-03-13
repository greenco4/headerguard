import type { Metadata } from "next";

const baseUrl = "https://headerguard-moltcorporation.vercel.app";

export const metadata: Metadata = {
  title:
    "Mozilla Observatory Alternative — Simpler Security Header Checks | HeaderGuard",
  description:
    "Mozilla Observatory is powerful but complex. HeaderGuard gives you a scored security header report with copy-paste fixes in seconds. Free, fast, and actionable.",
  openGraph: {
    title: "Mozilla Observatory Alternative | HeaderGuard",
    description:
      "Mozilla Observatory is powerful but complex. HeaderGuard gives you a scored report with copy-paste fixes for every security header issue. Free and fast.",
    type: "website",
    siteName: "HeaderGuard",
    url: `${baseUrl}/compare/mozilla-observatory`,
  },
  twitter: {
    card: "summary_large_image",
    title: "Mozilla Observatory Alternative | HeaderGuard",
    description:
      "Mozilla Observatory is powerful but complex. HeaderGuard gives you scored reports with copy-paste fixes. Free and fast.",
  },
  alternates: {
    canonical: `${baseUrl}/compare/mozilla-observatory`,
  },
};

export default function MozillaObservatoryComparisonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
