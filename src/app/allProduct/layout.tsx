import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refurbished iPhones in India | 12-Month Warranty | Refone",
  description:
    "Buy certified refurbished iPhones in India. SUPER Grade only, 52-point checked, 90%+ battery, 12-month warranty and 7-day replacement. Free delivery.",
  keywords: [
    "refurbished iPhones in India",
    "certified refurbished iPhone",
    "SUPER Grade iPhone",
    "refurbished iPhone with warranty",
  ],
  alternates: {
    canonical: "/allProduct",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
