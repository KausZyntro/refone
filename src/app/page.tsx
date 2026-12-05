import { Suspense } from "react";
import type { Metadata } from "next";
import HeroSlider from "@/components/home/HeroSlider";
import AppLink from "@/components/home/AppLink";
import PhoneDetail from "@/components/home/PhoneDetail";
import Testimonials from "@/components/home/Testimonial";
import FAQSection from "@/components/home/FaqSection";
import FeaturesBanner from "@/components/home/FeaturesBanner";
import HomePageSeoData from "@/components/HomePageSeoData/HomePageSeoData";
import HomeBlogSlider from "@/components/blog/HomeBlogSlider";
import HomeBlogSkeleton from "@/components/blog/HomeBlogSkeleton";
import ReelsSection from "@/components/home/ReelsSection";
import { blogService } from "@/services/blogService";

export const metadata: Metadata = {
  title: "Buy Refurbished iPhone India | 100% Certified SUPER Grade | Refone",
  description:
    "Buy certified refurbished iPhones in India at up to 70% off the retail price. Every phone features 90%+ battery health, 52-point inspection, 12-month warranty & 7-day replacement. Shop now!",
  keywords: [
    "buy refurbished iPhone India",
    "certified refurbished iPhone",
    "SUPER grade refurbished iPhone",
    "refurbished iPhone with warranty India",
    "refurbished iPhone 13",
    "refurbished iPhone 14",
    "refurbished iPhone 15",
    "best refurbished iPhone store India",
  ],
  alternates: {
    canonical: "/",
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
  openGraph: {
    title: "Buy Refurbished iPhone India | 100% Certified SUPER Grade | Refone",
    description:
      "Buy certified refurbished iPhones in India at up to 70% off the retail price. Every phone features 90%+ battery health, 52-point inspection, 12-month warranty & 7-day replacement. Shop now!",
    url: "https://refone.co.in/",
    siteName: "Refone",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/logo-original.png",
        width: 1800,
        height: 900,
        alt: "Refone — certified SUPER Grade refurbished iPhones in India",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Buy Refurbished iPhone India | 100% Certified SUPER Grade | Refone",
    description:
      "Buy certified refurbished iPhones across India from Refone. 52-point check, 90%+ battery, 12-month warranty & 7-day replacement.",
    images: ["/logo-original.png"],
  },
};

// Non-critical, below-the-fold content. It is streamed in after the page shell
// so a slow WordPress response cannot delay the hero (or the page render).
async function RecentArticles() {
  const blogs = await blogService.getBlogs(4);
  return <HomeBlogSlider blogs={blogs} />;
}

export default function Home() {
  return (
    <main>
      <HeroSlider />
      <PhoneDetail />
      {/* <ProductSlider products={products} /> */}
      {/* <ProductSlider/> */}
      {/* <Testimonials /> */}
      {/* <FAQSection /> */}
      <ReelsSection />
      <FeaturesBanner />
      <Suspense fallback={<HomeBlogSkeleton />}>
        <RecentArticles />
      </Suspense>
      <Testimonials />
      <FAQSection />
      <AppLink />
      {/* Resolves the price-table links from the live product list, so it is
          streamed in after the page shell like the articles below. */}
      <Suspense fallback={null}>
        <HomePageSeoData />
      </Suspense>
      {/* <ExchangePopup /> */}
    </main>
  );
}
