"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { ConfettiFinale } from "@/components/film/ConfettiFinale";
import type { SceneProps } from "../types";

/** Draws a 1080×1920 keepsake PNG and downloads it. Never shares the private link. */
async function saveKeepsake(root: HTMLElement, name: string, line: string) {
  try {
    const docStyle = getComputedStyle(document.documentElement);
    const family = [
      docStyle.getPropertyValue("--font-display").trim(),
      docStyle.getPropertyValue("--font-display-deva").trim(),
      "serif",
    ]
      .filter(Boolean)
      .join(", ");
    try {
      await document.fonts.load(`300 100px ${family}`);
    } catch {
      /* fall back */
    }

    const rootStyle = getComputedStyle(root);
    const bg = rootStyle.getPropertyValue("--color-bg").trim() || "black";
    const text =
      rootStyle.getPropertyValue("--color-text-dark").trim() || "white";
    const accent =
      rootStyle.getPropertyValue("--theme-accent").trim() || text;

    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.globalAlpha = 0.6;
    ctx.fillStyle = text;
    ctx.font = `italic 300 56px ${family}`;
    ctx.fillText(line, 540, 860);

    ctx.globalAlpha = 1;
    let size = 160;
    ctx.font = `300 ${size}px ${family}`;
    while (ctx.measureText(name).width > 880 && size > 48) {
      size -= 8;
      ctx.font = `300 ${size}px ${family}`;
    }
    ctx.fillText(name, 540, 1000);

    ctx.fillStyle = accent;
    ctx.fillRect(480, 1100, 120, 3);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png")
    );
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "birthday-film-keepsake.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    /* saving is a nice-to-have */
  }
}

export function LegacyFinaleScene({ gift }: SceneProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const giftSlug =
    "slug" in gift && typeof gift.slug === "string" ? gift.slug : undefined;

  return (
    <div ref={wrapRef} className="story-legacy">
      <ConfettiFinale
        recipientName={gift.recipientName}
        lang={gift.lang}
        giftSlug={giftSlug}
        onSave={() => {
          if (wrapRef.current) {
            void saveKeepsake(
              wrapRef.current,
              gift.recipientName,
              "Happy Birthday"
            );
          }
        }}
        onCreateNew={() => router.push("/")}
      />
    </div>
  );
}

