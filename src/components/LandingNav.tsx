"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Landmark, Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "About", href: "#about" },
] as const;

export default function LandingNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 18);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header className={`nl-nav-wrap${scrolled ? " is-scrolled" : ""}`}>
      <nav className="nl-nav" aria-label="Primary navigation">
        <Link
          className="nl-brand"
          href="/"
          aria-label="NexaLedger home"
          onClick={closeMenu}
        >
          <span className="nl-brand-mark" aria-hidden="true">
            <Landmark size={18} strokeWidth={2.2} />
          </span>
          <span className="nl-brand-name">
            NexaLedger<span className="nl-brand-dot">.</span>
          </span>
        </Link>

        <div className="nl-desktop-links">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href} className="nl-nav-link">
              {item.label}
            </a>
          ))}
        </div>

        <div className="nl-nav-actions">
          <ThemeToggle />
          <Link className="nl-btn-ghost" href="/login">
            Sign In
          </Link>
          <Link className="nl-btn-primary nl-btn-sm" href="/register">
            Get Started <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="nl-nav-mobile-controls">
          <ThemeToggle />
          <button
            type="button"
            className="nl-menu-toggle"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="nl-mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <div
        id="nl-mobile-menu"
        className={`nl-mobile-menu${open ? " is-open" : ""}`}
        aria-hidden={!open}
      >
        <div className="nl-mobile-menu-inner">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nl-mobile-link"
              tabIndex={open ? 0 : -1}
              onClick={closeMenu}
            >
              {item.label}
            </a>
          ))}
          <div className="nl-mobile-actions">
            <Link
              className="nl-btn-secondary"
              href="/login"
              tabIndex={open ? 0 : -1}
              onClick={closeMenu}
            >
              Sign In
            </Link>
            <Link
              className="nl-btn-primary"
              href="/register"
              tabIndex={open ? 0 : -1}
              onClick={closeMenu}
            >
              Get Started <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
