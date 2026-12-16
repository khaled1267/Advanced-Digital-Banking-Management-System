"use client";

import { useEffect, useRef } from "react";

export default function BackgroundEffects() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

    let targetX = window.innerWidth * 0.44;
    let targetY = window.innerHeight * 0.34;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = 0;
    let listening = false;

    const applyPosition = (x: number, y: number) => {
      layer.style.setProperty("--nl-mouse-x", `${x.toFixed(1)}px`);
      layer.style.setProperty("--nl-mouse-y", `${y.toFixed(1)}px`);
    };

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
        currentX = targetX;
        currentY = targetY;
        applyPosition(currentX, currentY);
        rafId = 0;
        return;
      }

      currentX += dx * 0.14;
      currentY += dy * 0.14;
      applyPosition(currentX, currentY);
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const syncListeners = () => {
      const enabled = !motionQuery.matches && pointerQuery.matches;

      if (enabled && !listening) {
        applyPosition(currentX, currentY);
        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        listening = true;
      } else if (!enabled && listening) {
        window.removeEventListener("pointermove", handlePointerMove);
        listening = false;
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    };

    syncListeners();
    motionQuery.addEventListener("change", syncListeners);
    pointerQuery.addEventListener("change", syncListeners);

    return () => {
      if (listening) {
        window.removeEventListener("pointermove", handlePointerMove);
      }
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      motionQuery.removeEventListener("change", syncListeners);
      pointerQuery.removeEventListener("change", syncListeners);
    };
  }, []);

  return (
    <div ref={layerRef} className="nl-bg-system" aria-hidden="true">
      {/* Deep charcoal-black base */}
      <div className="nl-bg-base" />

      {/* Layered atmospheric teal & subtle cyan radial illumination */}
      <div className="nl-bg-atmosphere" />

      {/* Fine 28px teal engineering grid + subtle 112px major alignment lines */}
      <div className="nl-bg-grid" />

      {/* Illuminated teal/cyan grid highlights in center-left & focal pockets */}
      <div className="nl-bg-grid-lit" />

      {/* Section-aligned atmospheric teal/cyan pools */}
      <div className="nl-bg-glows">
        <span className="nl-glow-orb nl-glow-hero-teal" />
        <span className="nl-glow-orb nl-glow-hero-cyan" />
        <span className="nl-glow-orb nl-glow-mid-left-teal" />
        <span className="nl-glow-orb nl-glow-mid-left-cyan" />
        <span className="nl-glow-orb nl-glow-roles-teal" />
        <span className="nl-glow-orb nl-glow-about-cyan" />
        <span className="nl-glow-orb nl-glow-footer-teal" />
      </div>

      {/* Subtle cursor-following radial illumination (desktop fine pointer only) */}
      <div className="nl-bg-mouse-glow" />

      {/* Outer-edge cinematic dark vignette */}
      <div className="nl-bg-vignette" />

      {/* Decorative technical edge rulers, registration marks & cyan indicators */}
      <div className="nl-bg-tech-frame">
        <div className="nl-tech-ruler nl-tech-ruler-left" />
        <div className="nl-tech-ruler nl-tech-ruler-right" />

        <span className="nl-corner-mark nl-corner-tl" />
        <span className="nl-corner-mark nl-corner-tr" />
        <span className="nl-corner-mark nl-corner-bl" />
        <span className="nl-corner-mark nl-corner-br" />

        <div className="nl-side-label nl-side-label-left">
          <span className="nl-side-line" />
          <span>NEXALEDGER // SYS.ARCH.01</span>
          <span className="nl-side-sub">GRID 28PX · SIMULATOR</span>
        </div>

        <div className="nl-tech-coord nl-tech-coord-left">
          <span>REF // 00-LEDGER</span>
        </div>

        <div className="nl-right-indicators">
          <div className="nl-right-tick is-primary">
            <span className="nl-right-tick-label">01</span>
            <span className="nl-right-tick-bar" />
          </div>
          <div className="nl-right-tick is-node">
            <span className="nl-right-dot" />
            <span className="nl-right-tick-bar" />
          </div>
          <div className="nl-right-tick">
            <span className="nl-right-tick-label">SYS</span>
            <span className="nl-right-tick-bar" />
          </div>
        </div>

        {/* Subtle glowing cyan grid-intersection markers */}
        <span className="nl-grid-node nl-grid-node-hero" />
        <span className="nl-grid-node nl-grid-node-mid" />
      </div>
    </div>
  );
}
