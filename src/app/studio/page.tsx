import type { Metadata } from "next";
import { Suspense } from "react";
import { StudioShell } from "@/components/studio/StudioShell";
import { DraftProvider } from "@/lib/studio/DraftContext";
import { isOccasionId } from "@/lib/config/occasions";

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

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ occasion?: string }>;
}) {
  const { occasion } = await searchParams;
  return (
    <div data-surface="blush">
      <DraftProvider initialOccasion={isOccasionId(occasion) ? occasion : undefined}>
        <Suspense>
          <StudioShell />
        </Suspense>
      </DraftProvider>
    </div>
  );
}
