import { Metadata } from "next";
import InvestorsLayoutClient from "./layout.client";

export const metadata: Metadata = {
  title: "Investors Dashboard - Cosmo",
  description:
    "Explore sustainable investment opportunities and manage your portfolio",
};

// Force dynamic rendering for the investors section since it depends on API data
export const dynamic = 'force-dynamic';

export default function InvestorsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
