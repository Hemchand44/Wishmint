"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { GoogleAnalytics } from "@next/third-parties/google";

const ALLOWED_PATHS = new Set([
  "/",
  "/privacy",
  "/terms",
  "/refund",
  "/contact",
]);

function AnalyticsGateInner() {
  const pathname = usePathname();

  if (!pathname || !ALLOWED_PATHS.has(pathname)) {
    return null;
  }

  return <GoogleAnalytics gaId="G-CVN6XLCCD0" />;
}

export function AnalyticsGate() {
  return (
    <Suspense fallback={null}>
      <AnalyticsGateInner />
    </Suspense>
  );
}
