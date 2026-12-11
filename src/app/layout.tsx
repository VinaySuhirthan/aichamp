import type { Metadata, Viewport } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import "../styles/globals.css";
import { seoConfig, absoluteUrl } from "@/lib/seo";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/layout/MobileCTABar";
import SmoothScrollProvider from "@/components/layout/SmoothScrollProvider";
import AIChatbot from "@/components/chat/AIChatbot";
import GoogleAnalytics from "@/components/seo/GoogleAnalytics";
import PromoDiscountModal from "@/components/ui/PromoDiscountModal";
import RazorpayCheckoutManager from "@/components/payments/RazorpayCheckoutManager";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FF5A00",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(seoConfig.siteUrl),
  title: {
    default: seoConfig.defaultTitle,
    template: seoConfig.titleTemplate,
  },
  description: seoConfig.defaultDescription,
  applicationName: seoConfig.brandName,
  authors: [{ name: seoConfig.founder.name, url: seoConfig.siteUrl }],
  creator: seoConfig.brandName,
  publisher: seoConfig.brandName,
  keywords: [...seoConfig.keywords],
  alternates: {
    canonical: "/",
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
    url: seoConfig.siteUrl,
    siteName: seoConfig.brandName,
    images: [
      {
        url: absoluteUrl(seoConfig.ogImagePath),
        width: 1200,
        height: 630,
        alt: `${seoConfig.brandName} (${seoConfig.alternateNames[0]}) — ${seoConfig.tagline}`,
      },
    ],
    locale: seoConfig.locale,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
    images: [absoluteUrl(seoConfig.ogImagePath)],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: "/manifest.webmanifest",
  verification: {
    google: seoConfig.verification.google,
    other: seoConfig.verification.bing
      ? { "msvalidate.01": seoConfig.verification.bing }
      : undefined,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body className="grain">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {/* <Preloader /> */}
        <SmoothScrollProvider>
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
        </SmoothScrollProvider>
        <AIChatbot />
        <MobileCTABar />
        <PromoDiscountModal />
        <RazorpayCheckoutManager />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
