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
  title: "HeaderGuard — Free Security Headers Audit",
  description:
    "Paste any URL to instantly audit its HTTP security headers. Get a scored report with HSTS, CSP, X-Frame-Options, cookie security, and more — with copy-paste fixes.",
  openGraph: {
    title: "HeaderGuard — Free Security Headers Audit",
    description:
      "Instant security headers audit with scored report and actionable fixes.",
    type: "website",
    siteName: "HeaderGuard",
  },
  twitter: {
    card: "summary_large_image",
    title: "HeaderGuard — Free Security Headers Audit",
    description:
      "Instant security headers audit with scored report and actionable fixes.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
