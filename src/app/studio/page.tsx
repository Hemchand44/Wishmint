import { Suspense } from "react";
import { StudioShell } from "@/components/studio/StudioShell";

export default function StudioPage() {
  return (
    <div data-surface="blush">
      <Suspense>
        <StudioShell />
      </Suspense>
    </div>
  );
}
