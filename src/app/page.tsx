import type { Metadata } from "next";
import LandingPage from "@/components/LandingPage";
import { SITE_ORIGIN } from "@/lib/site";

export const metadata: Metadata = {
  title: "NexaLedger Banking Management System | Software Simulator",
  description:
    "A role-based banking management software simulator for educational use. Not a real bank or financial service.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "NexaLedger Banking Management System | Software Simulator",
    description:
      "A role-based banking management software simulator for educational use. Not a real bank or financial service.",
    type: "website",
    url: SITE_ORIGIN,
  },
  twitter: {
    card: "summary_large_image",
    title: "NexaLedger Banking Management System | Software Simulator",
    description:
      "A role-based banking management software simulator for educational use. Not a real bank or financial service.",
  },
};

export default function HomePage() {
  return <LandingPage />;
}
