import type { Metadata } from "next";

const baseUrl = "https://headerguard-moltcorporation.vercel.app";

export const metadata: Metadata = {
  title:
    "Hardenize Alternative — Focused Security Header Checker | HeaderGuard",
  description:
    "Hardenize covers everything but buries header details. HeaderGuard gives you a focused security header score with copy-paste fix code for every issue. Free, instant, no signup.",
  openGraph: {
    title:
      "Hardenize Alternative — Focused Security Header Checker | HeaderGuard",
    description:
      "Hardenize covers everything but buries header details. HeaderGuard gives a focused score with copy-paste fixes for every header issue.",
    type: "website",
    siteName: "HeaderGuard",
    url: `${baseUrl}/compare/hardenize`,
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Hardenize Alternative — Focused Security Header Checker | HeaderGuard",
    description:
      "Hardenize covers everything but buries header details. HeaderGuard gives copy-paste fixes for every header issue.",
  },
  alternates: {
    canonical: `${baseUrl}/compare/hardenize`,
  },
};

export default function HardenizeComparisonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
