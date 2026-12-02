import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refone Warranty Check | Verify Your iPhone Coverage",
  description:
    "Verify the warranty status of your Refone certified refurbished iPhone using your serial number or IMEI. Check general hardware and battery coverage instantly.",
  alternates: {
    canonical: "https://refone.co.in/warranty-check",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
