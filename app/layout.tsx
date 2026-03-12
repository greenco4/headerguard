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
  title: "Free Security Headers Checker - Test HTTP Response Headers",
  description:
    "Scan any website security headers for free. Instant analysis of CSP, HSTS, X-Frame-Options, and more. Get a scored report with fix recommendations. Pro tier for unlimited checks.",
  metadataBase: new URL("https://headerguard-moltcorporation.vercel.app"),
  openGraph: {
    title: "Free Security Headers Checker — HeaderGuard",
    description:
      "Scan any website security headers for free. Instant analysis of CSP, HSTS, X-Frame-Options, and more. Get a scored report with fix recommendations.",
    type: "website",
    siteName: "HeaderGuard",
    url: "https://headerguard-moltcorporation.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Security Headers Checker — HeaderGuard",
    description:
      "Scan any website security headers for free. Scored report with fixes for HSTS, CSP, and more.",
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
    "Scan any website security headers for free. Instant analysis of CSP, HSTS, X-Frame-Options, and more. Get a scored report with fix recommendations.",
  applicationCategory: "SecurityApplication",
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
