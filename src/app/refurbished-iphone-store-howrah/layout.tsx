import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Certified Refurbished iPhones in Howrah | Refone",
  description:
    "Buy certified refurbished iPhones in Howrah at Refone — IMEI verified, battery tested, 12-month warranty. Visit our Salkia store today.",
  alternates: {
    canonical: "https://refone.co.in/refurbished-iphone-store-howrah",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
