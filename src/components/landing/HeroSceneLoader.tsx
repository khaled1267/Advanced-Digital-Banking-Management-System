"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

export type SceneComplexity = "full" | "compact";

function HeroStaticFallback() {
  return (
    <div className="nl-fallback-stage" aria-label="Illustrative banking workspace composition">
      <div className="nl-fallback-orb" aria-hidden="true" />

      <div className="nl-fallback-card">
        <div className="nl-fallback-card-head">
          <span>Account Overview</span>
          <span className="nl-fallback-pill">Simulated</span>
        </div>
        <p className="nl-fallback-card-title">Illustrative Workspace Ledger</p>
        <p className="nl-fallback-card-sub">
          Role-aware account organization, status tracking, and structured workflow state.
        </p>
      </div>

      <div className="nl-fallback-grid">
        <div className="nl-fallback-card">
          <div className="nl-fallback-card-head">
            <span>Activity</span>
          </div>
          <div className="nl-fallback-bars" aria-hidden="true">
            <span style={{ height: "44%" }} />
            <span style={{ height: "68%" }} />
            <span style={{ height: "52%" }} />
            <span style={{ height: "86%" }} />
            <span style={{ height: "64%" }} />
            <span style={{ height: "92%" }} />
          </div>
        </div>

        <div className="nl-fallback-card">
          <div className="nl-fallback-card-head">
            <span>Workflows</span>
          </div>
          <div className="nl-fallback-rows">
            <div className="nl-fallback-row">
              <span>Transfers</span>
              <span className="nl-fallback-pill">Checked</span>
            </div>
            <div className="nl-fallback-row">
              <span>Loans</span>
              <span className="nl-fallback-pill">Tracked</span>
            </div>
            <div className="nl-fallback-row">
              <span>Reports</span>
              <span className="nl-fallback-pill">Ready</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const HeroThreeScene = dynamic(() => import("./HeroThreeScene"), {
  ssr: false,
  loading: () => <HeroStaticFallback />,
});

function hasWebGLSupport(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ??
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
    return Boolean(gl);
  } catch {
    return false;
  }
}

function isLowPerformanceDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const cores = navigator.hardwareConcurrency;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (typeof cores === "number" && cores > 0 && cores <= 2) return true;
  if (typeof mem === "number" && mem > 0 && mem <= 2) return true;
  return false;
}

export default function HeroSceneLoader() {
  const [canRender3D, setCanRender3D] = useState(false);
  const [complexity, setComplexity] = useState<SceneComplexity>("full");
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tabletQuery = window.matchMedia("(max-width: 1024px)");

    function evaluateEnvironment() {
      const reducedMotion = motionQuery.matches;
      const lowPerf = isLowPerformanceDevice();
      const webgl = hasWebGLSupport();

      setComplexity(tabletQuery.matches ? "compact" : "full");
      setCanRender3D(!reducedMotion && !lowPerf && webgl);
    }

    const frame = window.requestAnimationFrame(evaluateEnvironment);

    motionQuery.addEventListener("change", evaluateEnvironment);
    tabletQuery.addEventListener("change", evaluateEnvironment);
    return () => {
      window.cancelAnimationFrame(frame);
      motionQuery.removeEventListener("change", evaluateEnvironment);
      tabletQuery.removeEventListener("change", evaluateEnvironment);
    };
  }, []);

  const show3D = canRender3D && !webglFailed;

  return (
    <div className="nl-scene-stage">
      {show3D ? (
        <>
          <HeroThreeScene
            complexity={complexity}
            onUnavailable={() => setWebglFailed(true)}
          />
          <div className="nl-scene-tag" aria-hidden="true">
            <span className="nl-scene-tag-dot" />
            Interactive 3D Workspace Preview · Illustrative Only
          </div>
        </>
      ) : (
        <HeroStaticFallback />
      )}
    </div>
  );
}
