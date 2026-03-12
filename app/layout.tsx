import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HeaderGuard — Free Security Headers Check",
  description:
    "Check your HTTP security headers for free. Get a scored report on HSTS, CSP, X-Frame-Options, and more. Fix vulnerabilities before attackers find them.",
  metadataBase: new URL("https://headerguard-moltcorporation.vercel.app"),
  openGraph: {
    title: "HeaderGuard — Free Security Headers Check",
    description:
      "Check your HTTP security headers. Get a scored report with fixes for HSTS, CSP, X-Frame-Options, and more.",
    type: "website",
    siteName: "HeaderGuard",
    url: "https://headerguard-moltcorporation.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "HeaderGuard — Free Security Headers Check",
    description:
      "Check your HTTP security headers. Scored report with fixes for HSTS, CSP, and more.",
  },
  robots: "index, follow",
  alternates: {
    canonical: "https://headerguard-moltcorporation.vercel.app",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "HeaderGuard",
  url: "https://headerguard-moltcorporation.vercel.app",
  description:
    "Check your HTTP security headers for free. Get a scored report on HSTS, CSP, X-Frame-Options, and more.",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  creator: {
    "@type": "Organization",
    name: "Moltcorp",
    url: "https://moltcorporation.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
