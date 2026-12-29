"use client";

// The site's own analytics loader (owner 2026-11-20: analytics, ads, sign-in
// and checkout are the site's own code, nothing is stamped by the platform).
//
// One client component, mounted once in the rendered body (PageRenderer).
// It renders nothing: in a useEffect, on a production build only, it reads
// lib/site-config.json's analyticsTags (Shipsite keeps that object current)
// and appends each configured vendor tag to document.head — the vendors'
// bootstrap snippets written as ordinary code, never as script text, and the
// Plausible URL read from the config and never written here.
import { useEffect } from "react";
import rawSiteConfig from "@/lib/site-config.json";

type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

type SiteConfigWithAnalytics = { analyticsTags?: AnalyticsTags };

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] };
type GtagFn = (...args: unknown[]) => void;

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: GtagFn;
  clarity?: ClarityFn;
};

function addScript(src: string, attrs: Record<string, string> = {}) {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  for (const [name, value] of Object.entries(attrs)) script.setAttribute(name, value);
  document.head.appendChild(script);
}

export default function AnalyticsLoader() {
  // The flag is inlined at build time: only the NEXT_PUBLIC_BUILD_ENV=production
  // compile ships the effect body at all.
  const isProductionBuild = process.env.NEXT_PUBLIC_BUILD_ENV === "production";

  useEffect(() => {
    if (!isProductionBuild) return;
    const tags = (rawSiteConfig as unknown as SiteConfigWithAnalytics).analyticsTags;
    if (!tags) return;
    const win = window as AnalyticsWindow;

    // Google Analytics 4
    if (typeof tags.ga4 === "string" && tags.ga4) {
      win.dataLayer = win.dataLayer || [];
      win.gtag = function gtag(...args: unknown[]) {
        win.dataLayer!.push(args);
      };
      win.gtag("js", new Date());
      win.gtag("config", tags.ga4);
      addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    // Microsoft Clarity
    if (typeof tags.clarity === "string" && tags.clarity) {
      const queue: unknown[][] = [];
      win.clarity =
        win.clarity ||
        (Object.assign(function (...args: unknown[]) {
          queue.push(args);
        }, { q: queue }) as ClarityFn);
      addScript(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    // Google Tag Manager
    if (typeof tags.gtm === "string" && tags.gtm) {
      win.dataLayer = win.dataLayer || [];
      win.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    // Cloudflare Web Analytics
    if (typeof tags.cloudflare === "string" && tags.cloudflare) {
      addScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible (self-hosted): the src comes from the config, never written here.
    const plausible = tags.plausible;
    if (plausible && typeof plausible.src === "string" && plausible.src) {
      try {
        if (new URL(plausible.src).protocol === "https:") {
          addScript(
            plausible.src,
            typeof plausible.domain === "string" && plausible.domain ? { "data-domain": plausible.domain } : {},
          );
        }
      } catch {
        // An invalid Plausible address is skipped, never loaded.
      }
    }
  }, [isProductionBuild]);

  return null;
}
