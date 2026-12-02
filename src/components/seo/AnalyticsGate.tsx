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

  const isAllowed =
    pathname !== null &&
    (ALLOWED_PATHS.has(pathname) ||
      pathname === "/blog" ||
      pathname.startsWith("/blog/"));

  if (!isAllowed) {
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
