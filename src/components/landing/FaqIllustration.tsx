"use client";

import React from "react";
import Image from "next/image";

interface FaqIllustrationProps {
  className?: string;
}

export function FaqIllustration({ className = "" }: FaqIllustrationProps) {
  return (
    <Image
      src="/images/faq/teddy-bear-letter.png"
      alt="Cute 3D teddy bear mascot holding a sealed blush-pink birthday letter with a rose-gold heart"
      width={640}
      height={640}
      priority={false}
      sizes="(max-width: 768px) 280px, 320px"
      className={className}
      style={{
        display: "block",
        width: "100%",
        height: "auto",
        objectFit: "contain",
        filter: "drop-shadow(0 12px 28px rgba(168, 90, 100, 0.12))",
      }}
    />
  );
}
