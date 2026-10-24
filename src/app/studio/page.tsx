import { Suspense } from "react";
import { StudioShell } from "@/components/studio/StudioShell";

export default function StudioPage() {
  return (
    <Suspense>
      <StudioShell />
    </Suspense>
  );
}
