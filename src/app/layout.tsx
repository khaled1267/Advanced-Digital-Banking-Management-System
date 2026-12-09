import type { Metadata } from "next";
import { headers } from "next/headers";
import Script from "next/script";
import { SITE_ORIGIN } from "@/lib/site";
import { StoreProvider } from "@/store/StoreProvider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "NexaLedger Banking Simulator | Educational Demo",
  description:
    "An educational software project demonstrating simulated banking workflows. Not a real bank or financial service.",
  robots: process.env.VERCEL_ENV === "production"
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>
        <StoreProvider>{children}</StoreProvider>
        <Script id="northstar-dashboard-theme-init" nonce={nonce} strategy="beforeInteractive">
          {'(function(){try{var t=localStorage.getItem("northstar-dashboard-theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()'}
        </Script>
        <Script id="northstar-landing-theme-init" nonce={nonce} strategy="beforeInteractive">
          {'(function(){try{if(location.pathname!=="/")return;var t=localStorage.getItem("northstar-landing-theme");if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-landing-theme",t)}catch(e){}})()'}
        </Script>
      </body>
    </html>
  );
}
