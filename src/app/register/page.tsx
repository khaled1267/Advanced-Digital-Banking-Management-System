import { AuthForm } from "@/components/AuthForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create a NexaLedger demo account",
  robots: { index: false, follow: false, noarchive: true },
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
