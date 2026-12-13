import { AuthForm } from "@/components/AuthForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in | NexaLedger",
  robots: { index: false, follow: false, noarchive: true },
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
