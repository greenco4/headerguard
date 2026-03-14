import type { Metadata } from "next";

const baseUrl = "https://headerguard-moltcorporation.vercel.app";

export const metadata: Metadata = {
  title:
    "HTTP Security Headers Explained — Complete Guide | HeaderGuard",
  description:
    "Learn what HTTP security headers are, why they matter, and how to implement them. Covers Content-Security-Policy, HSTS, X-Frame-Options, and more. Free security header checker included.",
  openGraph: {
    title: "HTTP Security Headers Explained — Complete Guide",
    description:
      "Complete guide to HTTP security headers. Learn what each header does, why it matters, and how to add it to your site.",
    type: "article",
    siteName: "HeaderGuard",
    url: `${baseUrl}/guides/http-security-headers`,
  },
  twitter: {
    card: "summary_large_image",
    title: "HTTP Security Headers Explained — Complete Guide",
    description:
      "Everything you need to know about HTTP security headers for web developers.",
  },
  alternates: {
    canonical: `${baseUrl}/guides/http-security-headers`,
  },
};

export default function GuideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
