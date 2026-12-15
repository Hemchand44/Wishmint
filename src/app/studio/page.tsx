import type { Metadata } from "next";
import { Suspense } from "react";
import { StudioShell } from "@/components/studio/StudioShell";

export const metadata: Metadata = {
  title: "Create Their Surprise",
  alternates: {
    canonical: "/studio",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudioPage() {
  return (
    <div data-surface="blush">
      <Suspense>
        <StudioShell />
      </Suspense>
    </div>
  );
}
