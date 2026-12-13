"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Landmark, Menu, X } from "lucide-react";

const links = [
  ["Platform", "#platform"],
  ["Workspaces", "#workspaces"],
  ["Controls", "#controls"],
] as const;

export default function LandingNav() {
  const [open, setOpen] = useState(false);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header className="landing-nav-wrap">
      <nav className="landing-nav" aria-label="Main navigation">
        <Link className="landing-brand" href="/" aria-label="NexaLedger home" onClick={closeMenu}>
          <span className="landing-brand-mark"><Landmark size={19} strokeWidth={2.2} /></span>
          <span>NexaLedger<span className="landing-brand-dot">.</span></span>
        </Link>

        <div className="landing-desktop-links">
          {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        </div>

        <div className="landing-nav-actions">
          <Link className="landing-login" href="/login">Sign in</Link>
          <Link className="landing-button landing-button-small" href="/register">Create account <ArrowRight size={15} /></Link>
        </div>

        <button
          type="button"
          className="landing-menu-toggle"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="landing-mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>
      <div id="landing-mobile-menu" className={`landing-mobile-menu${open ? " is-open" : ""}`} aria-hidden={!open}>
        {links.map(([label, href]) => <a key={href} href={href} tabIndex={open ? 0 : -1} onClick={closeMenu}>{label}</a>)}
        <Link href="/login" tabIndex={open ? 0 : -1} onClick={closeMenu}>Sign in</Link>
        <Link className="landing-button" href="/register" tabIndex={open ? 0 : -1} onClick={closeMenu}>Create customer account <ArrowRight size={16} /></Link>
      </div>
    </header>
  );
}
