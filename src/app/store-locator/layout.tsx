import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refone Store Locator | Refurbished iPhone Store in Howrah",
  description:
    "Visit the Refone refurbished iPhone store in Salkia, Howrah. Certified iPhones with IMEI verification, 85%+ battery health and up to 12 months warranty. Open daily, 10:00 AM - 10:00 PM.",
  alternates: {
    canonical: "https://refone.co.in/store-locator",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
