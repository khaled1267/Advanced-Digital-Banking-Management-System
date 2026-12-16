import type { Metadata } from "next";
import { headers } from "next/headers";
import Script from "next/script";
import { ToastProvider } from "@/components/ToastProvider";
import { SITE_ORIGIN } from "@/lib/site";
import { StoreProvider } from "@/store/StoreProvider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "NexaLedger Banking Management System | Software Simulator",
  description:
    "A role-based banking management software simulator for educational use. Not a real bank or financial service.",
  robots: process.env.VERCEL_ENV === "production"
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en" data-theme="dark" data-landing-theme="dark" suppressHydrationWarning>
      <body>
        <StoreProvider>
          {children}
          <ToastProvider />
        </StoreProvider>
        <Script id="northstar-dashboard-theme-init" nonce={nonce} strategy="beforeInteractive">
          {'(function(){try{var s=localStorage.getItem("northstar-dashboard-theme");var t=s==="light"||s==="dark"?s:(window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");var r=document.documentElement;r.setAttribute("data-theme",t);r.setAttribute("data-landing-theme",t);r.style.colorScheme=t;}catch(e){}})()'}
        </Script>
      </body>
    </html>
  );
}
