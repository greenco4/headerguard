import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Security Headers Check | HeaderGuard",
  description:
    "Check your HTTP security headers for free. Scan for HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and more. Get a scored report with fix suggestions.",
  openGraph: {
    title: "Free Security Headers Check | HeaderGuard",
    description:
      "Check your HTTP security headers. Scan for HSTS, CSP, X-Frame-Options, and get a scored report.",
    type: "website",
    siteName: "HeaderGuard",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Security Headers Check | HeaderGuard",
    description:
      "Check your HTTP security headers. Scan for HSTS, CSP, X-Frame-Options, and get a scored report.",
  },
};

export default function SecurityHeadersCheckLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
