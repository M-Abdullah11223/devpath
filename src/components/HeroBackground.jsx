"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const AeroShards = dynamic(
  () => import("@/components/AeroShards").then((mod) => mod.default ?? mod.AeroShards),
  { ssr: false }
);

// The animated shards only run on a capable desktop. Everyone else gets a cheap still background.
async function canRunShards() {
  if (typeof navigator === "undefined" || !navigator.gpu) return false;

  const bigScreenWithMouse = window.matchMedia(
    "(min-width: 1024px) and (hover: hover) and (pointer: fine)"
  ).matches;
  if (!bigScreenWithMouse) return false;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (navigator.connection?.saveData) return false;
  if ((navigator.hardwareConcurrency ?? 8) < 4) return false;

  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter || adapter.isFallbackAdapter) return false;
  } catch {
    return false;
  }
  return true;
}

export default function HeroBackground() {
  const [animated, setAnimated] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let cancelled = false;

    canRunShards().then((ok) => {
      if (!cancelled) setAnimated(ok);
    });

    const onVisibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Still background: always there, almost free to draw */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 80% 0%, rgba(46,158,79,0.30), transparent 55%), radial-gradient(ellipse at 5% 100%, rgba(46,158,79,0.18), transparent 50%)",
        }}
      />
      <div
        className="absolute right-0 top-0 h-full w-[62%]"
        style={{
          clipPath: "polygon(38% 0, 100% 0, 100% 100%, 0 100%)",
          background:
            "linear-gradient(160deg, rgba(95,208,122,0.15), rgba(46,158,79,0.03) 60%, transparent)",
        }}
      />
      <div
        className="absolute right-0 top-0 h-full w-[38%]"
        style={{
          clipPath: "polygon(55% 0, 100% 0, 100% 100%, 0 100%)",
          background:
            "linear-gradient(170deg, rgba(242,255,245,0.07), rgba(95,208,122,0.03) 55%, transparent)",
        }}
      />
      <div
        className="absolute bottom-0 left-0 h-[55%] w-[45%]"
        style={{
          clipPath: "polygon(0 0, 100% 45%, 100% 100%, 0 100%)",
          background:
            "linear-gradient(20deg, rgba(46,158,79,0.12), rgba(46,158,79,0.02) 60%, transparent)",
        }}
      />

      {/* Animated shards: only on a capable desktop, paused when the tab is hidden */}
      {animated && visible && (
        <div className="absolute inset-0">
          <AeroShards
            shardColor="#2E9E4F"
            accentColor="#5FD07A"
            backgroundColor="transparent"
            onError={() => setAnimated(false)}
          />
        </div>
      )}
    </div>
  );
}
