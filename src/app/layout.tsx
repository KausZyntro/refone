import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ReduxProvider from "@/redux/ReduxProvider";
import PreventLeadingSpaces from "@/components/common/PreventLeadingSpaces";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Script from "next/script";
import { Suspense } from "react";
import { Spline_Sans, Playball } from "next/font/google";

const splineSans = Spline_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-spline-sans",
});

// Self-hosted (no blocking Google Fonts @import). preload is disabled because
// this face is only used by the optional seasonal hero slide; the browser fetches
// it only if an element actually uses the font.
const playball = Playball({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-playball",
  preload: false,
});

export const metadata: Metadata = {
  title: "Buy Refurbished iPhones India | Upto 75% Off | Shop Refone",
  metadataBase: new URL("https://refone.co.in"),
  keywords: [
    "buy refurbished iPhone India",
    "certified refurbished iPhone India",
    "refurbished iPhone with warranty India",
    "best refurbished iPhone store India",
  ],
  alternates: {
    canonical: "/",
  },
  description: " Refone sells only SUPER grade certified refurbished iPhones in India. 52-point tested, 90%+ battery, 12-month warranty, 7-day returns. Trusted by 1000+ buyers. Shop now.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playball.variable} ${splineSans.variable}`}
    >
      <head>
        {/* Google Tag Manager */}
        <Script
          id="google-tag-manager"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-N5XD96V3"
          strategy="afterInteractive"
        />

        <Script
          id="google-tag-manager-init"
          strategy="afterInteractive"
        >
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
      </head>
      <body>
        <ReduxProvider>
          <PreventLeadingSpaces />
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>
          
          {children}
          <Footer />
          <ToastContainer position="top-right" autoClose={3000} />
        </ReduxProvider>
      </body>
    </html>
  );
}
