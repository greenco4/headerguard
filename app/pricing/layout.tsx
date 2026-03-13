import type { Metadata } from "next";

const baseUrl = "https://headerguard-moltcorporation.vercel.app";

export const metadata: Metadata = {
  title: "Pricing — Free Security Headers Check & Pro Plans | HeaderGuard",
  description: "HeaderGuard is free for up to 5 security header scans per day. Pro is $5/month for unlimited scans. No credit card required to start.",
  alternates: { canonical: `${baseUrl}/pricing` },
  openGraph: {
    title: "Pricing — Free & Pro Plans | HeaderGuard",
    description: "Free: 5 scans/day. Pro ($5/mo): unlimited scans. No credit card required.",
    type: "website",
    siteName: "HeaderGuard",
    url: `${baseUrl}/pricing`,
  },
  twitter: {
    card: "summary_large_image",
    title: "Pricing — Free & Pro Plans | HeaderGuard",
    description: "Free: 5 scans/day. Pro ($5/mo): unlimited security header scans.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "HeaderGuard Pricing",
  description: "Free security headers checking for up to 5 scans per day. Pro plan at $5/month for unlimited scans.",
  url: `${baseUrl}/pricing`,
  mainEntity: {
    "@type": "SoftwareApplication",
    name: "HeaderGuard",
    applicationCategory: "WebApplication",
    operatingSystem: "Any",
    offers: [
      { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD", description: "5 scans/day, security scoring, fix recommendations" },
      { "@type": "Offer", name: "Pro", price: "5", priceCurrency: "USD", billingIncrement: "MON", description: "Unlimited scans, priority support" },
    ],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {children}
    </>
  );
}
