"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { SceneComplexity } from "./HeroSceneLoader";

type HeroThreeSceneProps = {
  complexity: SceneComplexity;
  onUnavailable: () => void;
};

type CardTextures = {
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createRoundedPanelGeometry(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  shape.moveTo(-hw + radius, -hh);
  shape.lineTo(hw - radius, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + radius);
  shape.lineTo(hw, hh - radius);
  shape.quadraticCurveTo(hw, hh, hw - radius, hh);
  shape.lineTo(-hw + radius, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - radius);
  shape.lineTo(-hw, -hh + radius);
  shape.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);

  return new THREE.ShapeGeometry(shape, 10);
}

function createParticleSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
    gradient.addColorStop(0.3, "rgba(34, 211, 238, 0.7)");
    gradient.addColorStop(0.7, "rgba(59, 130, 246, 0.2)");
    gradient.addColorStop(1, "rgba(7, 11, 24, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAccountCardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 560;
  canvas.height = 340;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 560, 340);
    bg.addColorStop(0, "rgba(17, 27, 51, 0.96)");
    bg.addColorStop(1, "rgba(11, 19, 38, 0.96)");
    drawRoundedRect(ctx, 4, 4, 552, 332, 26);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(59, 130, 246, 0.45)";
    ctx.stroke();

    // Header badge
    ctx.fillStyle = "#22D3EE";
    ctx.font = "700 16px Inter, system-ui, sans-serif";
    ctx.fillText("ACCOUNT MANAGEMENT", 32, 46);

    drawRoundedRect(ctx, 396, 24, 132, 30, 15);
    ctx.fillStyle = "rgba(34, 211, 238, 0.14)";
    ctx.fill();
    ctx.strokeStyle = "rgba(34, 211, 238, 0.42)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#22D3EE";
    ctx.font = "600 13px Inter, system-ui, sans-serif";
    ctx.fillText("SIMULATED", 424, 44);

    // Title
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "700 28px Inter, system-ui, sans-serif";
    ctx.fillText("Illustrative Workspace", 32, 98);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "400 16px Inter, system-ui, sans-serif";
    ctx.fillText("Account records • Role-scoped access", 32, 128);

    // Three clean illustrative status bars
    const rows = [
      { label: "Checking & Savings Structure", status: "Organized", pct: 0.84, color: "#3B82F6" },
      { label: "Verification & Profile State", status: "Tracked", pct: 0.72, color: "#22D3EE" },
      { label: "Statement Export Readiness", status: "PDF / CSV", pct: 0.9, color: "#60A5FA" },
    ];

    rows.forEach((row, idx) => {
      const y = 172 + idx * 52;
      ctx.fillStyle = "#CBD5E1";
      ctx.font = "500 15px Inter, system-ui, sans-serif";
      ctx.fillText(row.label, 32, y);

      ctx.fillStyle = "#22D3EE";
      ctx.font = "600 14px Inter, system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(row.status, 526, y);
      ctx.textAlign = "left";

      drawRoundedRect(ctx, 32, y + 10, 494, 10, 5);
      ctx.fillStyle = "rgba(30, 41, 59, 0.95)";
      ctx.fill();

      drawRoundedRect(ctx, 32, y + 10, 494 * row.pct, 10, 5);
      ctx.fillStyle = row.color;
      ctx.fill();
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createTransactionCardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 520;
  canvas.height = 310;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 520, 310);
    bg.addColorStop(0, "rgba(15, 25, 48, 0.96)");
    bg.addColorStop(1, "rgba(10, 17, 34, 0.96)");
    drawRoundedRect(ctx, 4, 4, 512, 302, 24);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(34, 211, 238, 0.36)";
    ctx.stroke();

    ctx.fillStyle = "#3B82F6";
    ctx.font = "700 15px Inter, system-ui, sans-serif";
    ctx.fillText("TRANSACTION WORKFLOWS", 28, 44);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "400 14px Inter, system-ui, sans-serif";
    ctx.fillText("Illustrative queue & ledger steps", 28, 70);

    const items = [
      { name: "Deposit Request", meta: "Staff review queue", tag: "Checked", dot: "#22D3EE" },
      { name: "Account Transfer", meta: "Server-side validation", tag: "Verified", dot: "#3B82F6" },
      { name: "Loan Repayment", meta: "Schedule installment", tag: "Active", dot: "#60A5FA" },
    ];

    items.forEach((item, idx) => {
      const y = 96 + idx * 64;
      drawRoundedRect(ctx, 26, y, 468, 52, 14);
      ctx.fillStyle = "rgba(7, 11, 24, 0.68)";
      ctx.fill();
      ctx.strokeStyle = "rgba(30, 41, 59, 0.95)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(50, y + 26, 6, 0, Math.PI * 2);
      ctx.fillStyle = item.dot;
      ctx.fill();

      ctx.fillStyle = "#F8FAFC";
      ctx.font = "600 16px Inter, system-ui, sans-serif";
      ctx.fillText(item.name, 70, y + 23);

      ctx.fillStyle = "#94A3B8";
      ctx.font = "400 13px Inter, system-ui, sans-serif";
      ctx.fillText(item.meta, 70, y + 41);

      drawRoundedRect(ctx, 386, y + 13, 92, 26, 13);
      ctx.fillStyle = "rgba(37, 99, 235, 0.2)";
      ctx.fill();
      ctx.fillStyle = "#93C5FD";
      ctx.font = "600 12px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(item.tag, 432, y + 30);
      ctx.textAlign = "left";
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createAnalyticsPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 330;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 480, 330);
    bg.addColorStop(0, "rgba(17, 27, 51, 0.94)");
    bg.addColorStop(1, "rgba(9, 15, 30, 0.95)");
    drawRoundedRect(ctx, 4, 4, 472, 322, 24);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(59, 130, 246, 0.35)";
    ctx.stroke();

    ctx.fillStyle = "#22D3EE";
    ctx.font = "700 15px Inter, system-ui, sans-serif";
    ctx.fillText("ANALYTICS & REPORTING", 28, 44);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "400 14px Inter, system-ui, sans-serif";
    ctx.fillText("Illustrative activity overview", 28, 70);

    // Subtle chart grid lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const y = 115 + i * 48;
      ctx.beginPath();
      ctx.moveTo(32, y);
      ctx.lineTo(448, y);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createChipTexture(label: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 260;
  canvas.height = 76;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    drawRoundedRect(ctx, 4, 4, 252, 68, 34);
    ctx.fillStyle = "rgba(13, 20, 40, 0.94)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = accent;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(36, 38, 8, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.fillStyle = "#F8FAFC";
    ctx.font = "600 20px Inter, system-ui, sans-serif";
    ctx.fillText(label, 58, 45);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function HeroThreeScene({ complexity, onUnavailable }: HeroThreeSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onUnavailable();
      return;
    }

    const resources: CardTextures = {
      textures: [],
      geometries: [],
      materials: [],
    };

    const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
      resources.geometries.push(geo);
      return geo;
    };
    const trackMat = <T extends THREE.Material>(mat: T): T => {
      resources.materials.push(mat);
      return mat;
    };
    const trackTex = <T extends THREE.Texture>(tex: T): T => {
      resources.textures.push(tex);
      return tex;
    };

    const isFull = complexity === "full";
    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isFull ? 2 : 1.5));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(39, width / height, 0.1, 60);
    camera.position.set(0, 0.12, isFull ? 7.4 : 8.1);

    // Lighting
    const ambient = new THREE.AmbientLight(0xbcd4ff, 1.05);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0x3b82f6, 2.2);
    keyLight.position.set(4.5, 4.2, 5.5);
    scene.add(keyLight);

    const cyanLight = new THREE.PointLight(0x22d3ee, 4.2, 16, 1.6);
    cyanLight.position.set(2.4, 1.5, 2.6);
    scene.add(cyanLight);

    const blueFillLight = new THREE.PointLight(0x2563eb, 3.6, 16, 1.6);
    blueFillLight.position.set(-3.0, -1.6, 3.0);
    scene.add(blueFillLight);

    // Master parallax rig
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Background frosted glass backplate
    const backplateGeo = trackGeo(createRoundedPanelGeometry(4.9, 3.5, 0.24));
    const backplateMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x0d1428,
        transparent: true,
        opacity: 0.56,
        roughness: 0.3,
        metalness: 0.12,
        clearcoat: 0.65,
        clearcoatRoughness: 0.25,
      }),
    );
    const backplate = new THREE.Mesh(backplateGeo, backplateMat);
    backplate.position.set(0.05, -0.05, -0.95);
    backplate.rotation.y = -0.14;
    rootGroup.add(backplate);

    const backplateEdges = trackGeo(new THREE.EdgesGeometry(backplateGeo));
    const backplateLineMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.34,
      }),
    );
    const backplateFrame = new THREE.LineSegments(backplateEdges, backplateLineMat);
    backplate.add(backplateFrame);

    // 2. Abstract geometric core (sphere + wireframe shell + orbital torus rings)
    const abstractGroup = new THREE.Group();
    abstractGroup.position.set(1.45, 0.72, -0.32);
    rootGroup.add(abstractGroup);

    const coreGeo = trackGeo(new THREE.IcosahedronGeometry(0.66, isFull ? 2 : 1));
    const coreMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        emissive: 0x0f296b,
        emissiveIntensity: 0.65,
        roughness: 0.22,
        metalness: 0.78,
      }),
    );
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    abstractGroup.add(coreMesh);

    const wireGeo = trackGeo(new THREE.IcosahedronGeometry(0.74, 1));
    const wireEdges = trackGeo(new THREE.EdgesGeometry(wireGeo));
    const wireMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.65,
      }),
    );
    const wireMesh = new THREE.LineSegments(wireEdges, wireMat);
    abstractGroup.add(wireMesh);

    const torusOuterGeo = trackGeo(new THREE.TorusGeometry(1.06, 0.024, 16, isFull ? 72 : 44));
    const torusOuterMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        emissive: 0x22d3ee,
        emissiveIntensity: 0.5,
        roughness: 0.25,
        metalness: 0.8,
      }),
    );
    const torusOuter = new THREE.Mesh(torusOuterGeo, torusOuterMat);
    torusOuter.rotation.set(1.05, 0.35, 0.2);
    abstractGroup.add(torusOuter);

    const torusInnerGeo = trackGeo(new THREE.TorusGeometry(0.88, 0.016, 12, isFull ? 60 : 36));
    const torusInnerMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x2563eb,
        emissiveIntensity: 0.55,
        roughness: 0.3,
        metalness: 0.7,
      }),
    );
    const torusInner = new THREE.Mesh(torusInnerGeo, torusInnerMat);
    torusInner.rotation.set(-0.85, 0.65, -0.3);
    abstractGroup.add(torusInner);

    // 3. Floating Account Management Card (top-left)
    const accountTex = trackTex(createAccountCardTexture());
    const accountGeo = trackGeo(new THREE.PlaneGeometry(2.72, 1.65));
    const accountMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: accountTex,
        transparent: true,
      }),
    );
    const accountCard = new THREE.Mesh(accountGeo, accountMat);
    accountCard.position.set(-1.02, 0.84, 0.55);
    accountCard.rotation.set(0.04, 0.22, -0.02);
    rootGroup.add(accountCard);

    // 4. Floating Transaction Activity Card (bottom-left)
    const txTex = trackTex(createTransactionCardTexture());
    const txGeo = trackGeo(new THREE.PlaneGeometry(2.55, 1.52));
    const txMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: txTex,
        transparent: true,
      }),
    );
    const txCard = new THREE.Mesh(txGeo, txMat);
    txCard.position.set(-0.78, -0.98, 0.78);
    txCard.rotation.set(-0.05, 0.16, 0.015);
    rootGroup.add(txCard);

    // 5. Analytics Chart Panel + 3D Extruded Bars & Spline (bottom-right)
    const analyticsGroup = new THREE.Group();
    analyticsGroup.position.set(1.26, -0.78, 0.32);
    analyticsGroup.rotation.set(-0.04, -0.24, 0);
    rootGroup.add(analyticsGroup);

    const analyticsTex = trackTex(createAnalyticsPanelTexture());
    const analyticsGeo = trackGeo(new THREE.PlaneGeometry(2.38, 1.64));
    const analyticsMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: analyticsTex,
        transparent: true,
      }),
    );
    const analyticsPanel = new THREE.Mesh(analyticsGeo, analyticsMat);
    analyticsGroup.add(analyticsPanel);

    const barHeights = [0.28, 0.44, 0.36, 0.62, 0.5, 0.74];
    const barGeo = trackGeo(new THREE.BoxGeometry(0.16, 1, 0.12));
    const barBlueMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.4,
      }),
    );
    const barCyanMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x0891b2,
        emissiveIntensity: 0.5,
        roughness: 0.22,
        metalness: 0.45,
      }),
    );

    const barMeshes: THREE.Mesh[] = [];
    barHeights.forEach((h, i) => {
      const mesh = new THREE.Mesh(barGeo, i % 2 === 0 ? barBlueMat : barCyanMat);
      mesh.scale.y = h;
      mesh.position.set(-0.7 + i * 0.28, -0.52 + h * 0.5, 0.1);
      analyticsGroup.add(mesh);
      barMeshes.push(mesh);
    });

    // Glowing trend spline across the 3D bars
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.76, -0.22, 0.22),
      new THREE.Vector3(-0.42, -0.02, 0.22),
      new THREE.Vector3(-0.12, -0.1, 0.22),
      new THREE.Vector3(0.18, 0.14, 0.22),
      new THREE.Vector3(0.46, 0.04, 0.22),
      new THREE.Vector3(0.76, 0.28, 0.22),
    ]);
    const splineGeo = trackGeo(new THREE.TubeGeometry(curve, 32, 0.018, 8, false));
    const splineMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
      }),
    );
    const splineMesh = new THREE.Mesh(splineGeo, splineMat);
    analyticsGroup.add(splineMesh);

    // 6. Small floating UI chips
    const chipOneTex = trackTex(createChipTexture("Role Access", "#22D3EE"));
    const chipOneGeo = trackGeo(new THREE.PlaneGeometry(1.16, 0.34));
    const chipOneMat = trackMat(new THREE.MeshBasicMaterial({ map: chipOneTex, transparent: true }));
    const chipOne = new THREE.Mesh(chipOneGeo, chipOneMat);
    chipOne.position.set(0.26, 1.52, 0.95);
    rootGroup.add(chipOne);

    const chipTwoTex = trackTex(createChipTexture("Ledger Sync", "#3B82F6"));
    const chipTwoMat = trackMat(new THREE.MeshBasicMaterial({ map: chipTwoTex, transparent: true }));
    const chipTwo = new THREE.Mesh(chipOneGeo, chipTwoMat);
    chipTwo.position.set(-1.82, -0.04, 1.04);
    rootGroup.add(chipTwo);

    // 7. Subtle particle field
    const particleCount = isFull ? 80 : 36;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const colorBlue = new THREE.Color(0x3b82f6);
    const colorCyan = new THREE.Color(0x22d3ee);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8.2;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3.6 - 0.6;

      const c = i % 3 === 0 ? colorCyan : colorBlue;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particleGeo = trackGeo(new THREE.BufferGeometry());
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleSprite = trackTex(createParticleSpriteTexture());
    const particleMat = trackMat(
      new THREE.PointsMaterial({
        size: isFull ? 0.14 : 0.12,
        map: particleSprite,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Mouse parallax state (subtle and smoothed)
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };

    function handlePointerMove(event: PointerEvent) {
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = -(event.clientY / window.innerHeight) * 2 + 1;
      targetPointer.x = Math.max(-1, Math.min(1, nx));
      targetPointer.y = Math.max(-1, Math.min(1, ny));
    }

    function handlePointerLeave() {
      targetPointer.x = 0;
      targetPointer.y = 0;
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    function handleContextLost(event: Event) {
      event.preventDefault();
      onUnavailable();
    }
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 280);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    // Visibility & offscreen pausing to save GPU
    let isInView = true;
    let isTabVisible = !document.hidden;
    let rafId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function renderFrame() {
      if (disposed) return;

      if (!isInView || !isTabVisible) {
        rafId = 0;
        return;
      }

      const t = clock.getElapsedTime();

      // Smooth damped mouse parallax
      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.045;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.045;

      rootGroup.rotation.y = currentPointer.x * 0.14 + Math.sin(t * 0.35) * 0.03;
      rootGroup.rotation.x = -currentPointer.y * 0.08 + Math.cos(t * 0.3) * 0.02;

      camera.position.x = currentPointer.x * 0.25;
      camera.position.y = 0.12 + currentPointer.y * 0.16;
      camera.lookAt(0, 0, 0);

      // Gentle floating UI panels
      accountCard.position.y = 0.84 + Math.sin(t * 0.9) * 0.055;
      txCard.position.y = -0.98 + Math.sin(t * 0.85 + 1.4) * 0.048;
      analyticsGroup.position.y = -0.78 + Math.sin(t * 0.8 + 2.5) * 0.045;
      chipOne.position.y = 1.52 + Math.sin(t * 1.15 + 0.7) * 0.06;
      chipTwo.position.y = -0.04 + Math.sin(t * 1.05 + 2.1) * 0.055;

      // Subtle bar breathing
      barMeshes.forEach((bar, idx) => {
        const base = barHeights[idx];
        const nextScale = base * (0.94 + 0.06 * Math.sin(t * 1.4 + idx * 0.65));
        bar.scale.y = nextScale;
        bar.position.y = -0.52 + nextScale * 0.5;
      });

      // Abstract sphere & rings rotation + float
      abstractGroup.position.y = 0.72 + Math.sin(t * 0.72 + 1.0) * 0.07;
      coreMesh.rotation.y = t * 0.22;
      coreMesh.rotation.x = t * 0.12;
      wireMesh.rotation.y = -t * 0.16;
      wireMesh.rotation.z = t * 0.08;
      torusOuter.rotation.z = t * 0.2;
      torusInner.rotation.x = -0.85 + t * 0.18;

      // Subtle lighting pulse
      cyanLight.intensity = 4.0 + Math.sin(t * 1.2) * 0.45;
      blueFillLight.intensity = 3.4 + Math.cos(t * 0.95) * 0.35;

      // Gentle particle drift
      particles.rotation.y = t * 0.025;
      particles.position.y = Math.sin(t * 0.4) * 0.08;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderFrame);
    }

    function ensureRunning() {
      if (!disposed && isInView && isTabVisible && rafId === 0) {
        clock.getDelta();
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isInView = entry.isIntersecting;
          ensureRunning();
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    function handleVisibilityChange() {
      isTabVisible = !document.hidden;
      ensureRunning();
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);

    ensureRunning();

    return () => {
      disposed = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);

      resources.geometries.forEach((geo) => geo.dispose());
      resources.materials.forEach((mat) => mat.dispose());
      resources.textures.forEach((tex) => tex.dispose());
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [complexity, onUnavailable]);

  return (
    <div
      ref={containerRef}
      className="nl-scene-canvas-wrap"
      aria-hidden="true"
    />
  );
}
