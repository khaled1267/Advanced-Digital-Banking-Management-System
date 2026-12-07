import type { Metadata } from "next";
import LandingPage from "@/components/LandingPage";

export const metadata: Metadata = {
  title: "NexaLedger Banking Simulator | Educational Demo",
  description:
    "An educational software project demonstrating simulated banking workflows. Not a real bank or financial service.",
  openGraph: {
    title: "NexaLedger Banking Simulator | Educational Demo",
    description:
      "An educational software project demonstrating simulated banking workflows. Not a real bank or financial service.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NexaLedger Banking Simulator | Educational Demo",
    description:
      "An educational software project demonstrating simulated banking workflows. Not a real bank or financial service.",
  },
};

export default function HomePage() {
  return <LandingPage />;
}
