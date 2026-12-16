"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Landmark,
  MapPin,
  Phone,
} from "lucide-react";

const SUPPORT_EMAIL = "support@digitalbank.com";

const SERVICE_LINKS = [
  { label: "Personal Banking", href: "#features" },
  { label: "Business Accounts", href: "#roles" },
  { label: "Instant Transfers", href: "#features" },
  { label: "Virtual Cards", href: "#features" },
  { label: "Loans & Credit", href: "#features" },
  { label: "Wealth Management", href: "#roles" },
] as const;

const PRODUCT_LINKS = [
  { label: "Savings Vaults", href: "#features" },
  { label: "Crypto & Forex", href: "#features" },
  { label: "Bill Payments", href: "#how-it-works" },
  { label: "Mobile App", href: "#how-it-works" },
  { label: "API Integration", href: "#about" },
  { label: "Security Center", href: "#about" },
] as const;

const COMPANY_LINKS = [
  { label: "About Us", href: "#about" },
  { label: "Careers", href: "#roles" },
  { label: "Privacy Policy", href: "#about" },
  { label: "Terms of Service", href: "#about" },
  { label: "Compliance", href: "#about" },
  { label: "Contact", href: "/login" },
  { label: "Help Center", href: "/register" },
] as const;

export default function LandingFooter() {
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  async function handleCopyEmail() {
    if (copying) return;

    setCopying(true);
    const toastId = toast.loading("Copying support email…");
    let didCopy = false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(SUPPORT_EMAIL);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy && typeof document !== "undefined") {
      try {
        const helper = document.createElement("textarea");
        helper.value = SUPPORT_EMAIL;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        didCopy = document.execCommand("copy");
        document.body.removeChild(helper);
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      setCopied(true);
      toast.success("Support email copied to clipboard.", { id: toastId });
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        resetTimerRef.current = null;
      }, 2200);
    } else {
      toast.error("Could not copy the support email. Please copy it manually.", {
        id: toastId,
      });
    }
    setCopying(false);
  }

  function handleBackToTop() {
    if (typeof window === "undefined") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }

  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 px-4 pt-6 pb-8 sm:px-6 lg:px-8">
      <div className="nl-footer-panel relative mx-auto max-w-[1240px] overflow-hidden rounded-[26px] border border-teal-400/20 bg-[#061418] shadow-[0_30px_90px_rgba(2,6,8,0.78),inset_0_1px_0_rgba(255,255,255,0.08)]">
        {/* Base dark teal/slate gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(145deg,#072328_0%,#051318_48%,#06181D_100%)]"
        />

        {/* Glowing cyan-teal top-left & warm subtle amber mid-right radial accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_56%_at_22%_6%,rgba(20,148,144,0.34)_0%,rgba(12,78,82,0.16)_46%,transparent_74%),radial-gradient(circle_260px_at_84%_18%,rgba(34,211,238,0.16)_0%,transparent_72%),radial-gradient(ellipse_38%_38%_at_79%_58%,rgba(196,118,48,0.16)_0%,rgba(140,78,28,0.05)_52%,transparent_74%)]"
        />

        {/* Subtle inner architectural grid matching reference texture */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(45, 212, 191, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(45, 212, 191, 0.055) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
          className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_90%_90%_at_50%_40%,#000_45%,transparent_100%)]"
        />

        {/* Giant low-opacity brand watermark anchored to bottom edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-2 z-0 flex justify-center overflow-hidden select-none sm:-bottom-4"
        >
          <span className="whitespace-nowrap font-extrabold uppercase tracking-[0.06em] text-[clamp(3.2rem,12.5vw,9.5rem)] leading-[0.82] text-white/[0.045]">
            NEXALEDGER
          </span>
        </div>

        {/* Main Footer Content */}
        <div className="relative z-10 mx-auto max-w-[1080px] px-6 pt-11 pb-7 sm:px-10 lg:px-12 lg:pt-14">
          {/* Top CTA Row */}
          <div className="flex flex-col justify-between gap-8 border-b border-white/[0.08] pb-10 md:flex-row md:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-200/80">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.95)]"
                />
                READY TO GET STARTED?
              </div>

              <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] leading-[1.12] text-white sm:text-4xl lg:text-[42px]">
                Let&apos;s secure your{" "}
                <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-purple-400 bg-clip-text text-transparent">
                  financial future.
                </span>
              </h2>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  disabled={copying}
                  aria-label={
                    copied
                      ? "Support email copied to clipboard"
                      : `Copy ${SUPPORT_EMAIL} to clipboard`
                  }
                  className="group inline-flex cursor-pointer items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-cyan-400/45 hover:bg-white/[0.08] disabled:cursor-wait disabled:opacity-70 sm:text-[13px]"
                >
                  <span>{SUPPORT_EMAIL}</span>
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full border transition ${
                      copied
                        ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-300"
                        : "border-white/15 bg-white/[0.05] text-slate-300 group-hover:border-cyan-300/40 group-hover:text-cyan-200"
                    }`}
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="sr-only" aria-live="polite">
                    {copied ? "Copied support email" : ""}
                  </span>
                </button>

                <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-200 backdrop-blur-md sm:text-[13px]">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70 motion-reduce:animate-none" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.95)]" />
                  </span>
                  <span>
                    24/7 Support <span className="text-slate-400">• System Online</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Glowing Cyan Rotating Circular Badge */}
            <div className="flex shrink-0 items-center md:justify-end">
              <Link
                href="/register"
                aria-label="Open an account"
                className="group relative inline-flex h-28 w-28 items-center justify-center rounded-full bg-[#3CE7F5] text-[#041418] shadow-[0_0_36px_rgba(34,211,238,0.52),0_0_76px_rgba(34,211,238,0.22)] transition-transform duration-300 hover:scale-105 sm:h-32 sm:w-32"
              >
                <svg
                  viewBox="0 0 120 120"
                  aria-hidden="true"
                  className="h-full w-full animate-[spin_16s_linear_infinite] motion-reduce:animate-none"
                >
                  <defs>
                    <path
                      id="nl-footer-open-account-circle"
                      d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
                    />
                  </defs>
                  <text className="fill-[#041418] text-[8.4px] font-bold uppercase tracking-[0.2em]">
                    <textPath href="#nl-footer-open-account-circle" startOffset="2%">
                      OPEN AN ACCOUNT • OPEN AN ACCOUNT •
                    </textPath>
                  </text>
                </svg>

                <span className="absolute flex h-11 w-11 items-center justify-center rounded-full bg-[#041014] text-cyan-300 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.25)] transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12">
                  <ArrowUpRight
                    className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </div>
          </div>

          {/* 4-Column Directory */}
          <div className="grid grid-cols-1 gap-10 pt-11 pb-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-8">
            {/* Column 1: Brand & Contact Info */}
            <div>
              <Link
                href="/"
                aria-label="NexaLedger home"
                className="inline-flex items-center gap-2.5 text-[19px] font-bold tracking-[-0.03em] text-white"
              >
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 place-items-center rounded-[10px] border border-blue-400/35 bg-gradient-to-br from-blue-600 to-blue-700 text-slate-50 shadow-[0_8px_22px_rgba(37,99,235,0.28),inset_0_1px_0_rgba(255,255,255,0.16)]"
                >
                  <Landmark size={18} strokeWidth={2.2} />
                </span>
                <span>
                  NexaLedger<span className="text-teal-300">.</span>
                </span>
              </Link>

              <p className="mt-4 max-w-[270px] text-[13px] leading-[1.65] text-slate-300/85">
                Advanced digital banking management platform built for accounts,
                instant transfers, loans, and real-time analytics.
              </p>

              <ul className="mt-6 space-y-3 text-[13px] text-slate-300/90">
                <li className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-400"
                    aria-hidden="true"
                  />
                  <span>204 Financial Plaza, Suite 400, New York, NY 10005</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock
                    className="h-4 w-4 shrink-0 text-teal-400"
                    aria-hidden="true"
                  />
                  <span>24/7 Digital Banking &amp; Support</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone
                    className="h-4 w-4 shrink-0 text-teal-400"
                    aria-hidden="true"
                  />
                  <a
                    href="tel:+18005550199"
                    className="transition hover:text-cyan-300"
                  >
                    +1 (800) 555-0199
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 2: SERVICES */}
            <div>
              <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                SERVICES
              </h3>
              <ul className="space-y-2.5 text-[13px]">
                {SERVICE_LINKS.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="text-slate-300/85 transition hover:text-cyan-300"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li className="pt-1">
                  <a
                    href="#features"
                    className="inline-flex items-center gap-1 font-semibold text-white transition hover:text-cyan-300"
                  >
                    <span>All services</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: PRODUCTS */}
            <div>
              <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                PRODUCTS
              </h3>
              <ul className="space-y-2.5 text-[13px]">
                {PRODUCT_LINKS.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="text-slate-300/85 transition hover:text-cyan-300"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li className="pt-1">
                  <a
                    href="#features"
                    className="inline-flex items-center gap-1 font-semibold text-white transition hover:text-cyan-300"
                  >
                    <span>All features</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: COMPANY */}
            <div>
              <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                COMPANY
              </h3>
              <ul className="space-y-2.5 text-[13px]">
                {COMPANY_LINKS.map((item) => (
                  <li key={item.label}>
                    {item.href.startsWith("/") ? (
                      <Link
                        href={item.href}
                        className="text-slate-300/85 transition hover:text-cyan-300"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <a
                        href={item.href}
                        className="text-slate-300/85 transition hover:text-cyan-300"
                      >
                        {item.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Subtle educational simulator notice */}
          <p
            role="note"
            className="mb-4 text-[11px] leading-relaxed text-slate-400/80"
          >
            NexaLedger is an educational banking management simulator — not a
            real bank or licensed financial institution.
          </p>

          {/* Bottom Copyright, Social Links & Back to Top */}
          <div className="flex flex-col gap-4 border-t border-white/[0.08] pt-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>© {currentYear} NexaLedger • Digital Banking Management</span>

            <span>Developed by Khaled Mahmud </span>

            <div className="flex flex-wrap items-center gap-5">
              <a
                href="https://www.linkedin.com/in/khaledmahmud67/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-300/85 transition hover:text-cyan-300"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://github.com/khaled1267"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-300/85 transition hover:text-cyan-300"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={handleBackToTop}
                className="group inline-flex cursor-pointer items-center gap-2 text-slate-200 transition hover:text-cyan-300"
              >
                <span>Back to top</span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] transition group-hover:border-cyan-400/40 group-hover:bg-white/[0.08]">
                  <ArrowUp
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
