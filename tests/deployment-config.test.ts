import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { NextRequest } from "next/server";
import nextConfig from "../next.config";
import robots from "../src/app/robots";
import sitemap from "../src/app/sitemap";
import { proxy } from "../src/proxy";

async function withVercelEnv<T>(value: string | undefined, callback: () => T | Promise<T>) {
  const original = process.env.VERCEL_ENV;
  if (value === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = value;
  try {
    return await callback();
  } finally {
    if (original === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = original;
  }
}

test("production sitemap contains only the canonical public landing page", async () => {
  await withVercelEnv("production", () => {
    const result = sitemap();
    assert.equal(result.length, 1);
    assert.equal(result[0].url, "https://advanced-digital-banking-management.vercel.app");
  });
});

test("robots allows public disclaimer pages and excludes private application routes", async () => {
  await withVercelEnv("production", () => {
    const result = robots();
    assert.equal(result.sitemap, "https://advanced-digital-banking-management.vercel.app/sitemap.xml");
    const rules = JSON.stringify(result.rules);
    assert.match(rules, /"\/"/);
    assert.match(rules, /\/api\//);
    assert.doesNotMatch(rules, /\/dashboard|\/admin/);
  });
});

test("preview robots and sitemap prevent indexing and production canonical URLs", async () => {
  await withVercelEnv("preview", () => {
    assert.deepEqual(sitemap(), []);
    assert.deepEqual(robots(), { rules: { userAgent: "*", disallow: "/" } });
  });
});

test("page CSP uses a request nonce and allows only required external image upload hosts", () => {
  const response = proxy(new NextRequest("https://example.test/"));
  const policy = response.headers.get("content-security-policy") ?? "";
  assert.match(policy, /script-src 'self' 'nonce-[A-Za-z0-9+/]+=*' 'strict-dynamic'/);
  assert.match(policy, /connect-src 'self' https:\/\/api\.cloudinary\.com/);
  assert.match(policy, /img-src 'self' data: blob: https:\/\/res\.cloudinary\.com/);
  assert.match(policy, /object-src 'none'/);
  assert.match(policy, /frame-ancestors 'none'/);
  assert.doesNotMatch(policy, /(?:script-src|connect-src|img-src)[^;]*\*/);
});

test("page CSP allows only Sonner's exact nonce-less injected stylesheet", () => {
  const bundle = readFileSync(
    new URL("../node_modules/sonner/dist/index.mjs", import.meta.url),
    "utf8",
  );
  const stylesheetMatch = bundle.match(/__insertCSS\(("(?:\\.|[^"\\])*")\)/);
  assert.ok(stylesheetMatch?.[1], "Sonner's injected stylesheet should exist");

  const stylesheet = JSON.parse(stylesheetMatch[1]) as string;
  const stylesheetHash = createHash("sha256").update(stylesheet).digest("base64");
  const response = proxy(new NextRequest("https://example.test/"));
  const policy = response.headers.get("content-security-policy") ?? "";

  assert.ok(policy.includes(`'sha256-${stylesheetHash}'`));
});

test("Next headers configure browser hardening and mark private routes noindex", async () => {
  const rules = await nextConfig.headers?.();
  assert.ok(rules);
  const generalRule = rules.find((rule) => rule.source === "/:path*");
  assert.ok(generalRule);
  const headerNames = generalRule.headers.map((header) => header.key.toLowerCase());
  assert.ok(headerNames.includes("x-content-type-options"));
  assert.ok(headerNames.includes("referrer-policy"));
  assert.ok(headerNames.includes("permissions-policy"));
  assert.ok(headerNames.includes("x-frame-options"));
  assert.ok(rules.some((rule) => rule.source === "/dashboard/:path*" && rule.headers.some((header) => header.key === "X-Robots-Tag")));
});
