import type { Metadata } from "next";
import { DraftProvider } from "@/lib/studio/DraftContext";

export const metadata: Metadata = {
  title: "Create a Birthday Film",
  description: "Build a private birthday film for someone special.",
  robots: { index: false, follow: false },
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DraftProvider>{children}</DraftProvider>;
}
