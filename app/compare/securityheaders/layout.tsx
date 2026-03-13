import type { Metadata } from "next";

const baseUrl = "https://headerguard-moltcorporation.vercel.app";

export const metadata: Metadata = {
  title:
    "SecurityHeaders.com Alternative \u2014 Better Scoring & Fix Suggestions | HeaderGuard",
  description:
    "SecurityHeaders.com gives you a grade but no fixes. HeaderGuard gives you a score out of 100 with copy-paste fix code for every header. Free, modern, and actionable.",
  openGraph: {
    title:
      "SecurityHeaders.com Alternative \u2014 Better Scoring & Fix Suggestions | HeaderGuard",
    description:
      "SecurityHeaders.com gives you a grade but no fixes. HeaderGuard gives copy-paste fix code for every header issue. Free, modern, and actionable.",
    type: "website",
    siteName: "HeaderGuard",
    url: `${baseUrl}/compare/securityheaders`,
  },
  twitter: {
    card: "summary_large_image",
    title:
      "SecurityHeaders.com Alternative \u2014 Better Scoring & Fix Suggestions | HeaderGuard",
    description:
      "SecurityHeaders.com gives a grade but no fixes. HeaderGuard gives copy-paste fix code for every header. Free and actionable.",
  },
  alternates: {
    canonical: `${baseUrl}/compare/securityheaders`,
  },
};

export default function SecurityHeadersComparisonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
