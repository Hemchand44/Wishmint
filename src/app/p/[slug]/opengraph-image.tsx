import { ImageResponse } from "next/og";
import { getGiftBySlug, getPublicPreviewName } from "@/lib/mock";
import { THEMES } from "@/lib/config/themes";

export const alt = "A birthday film is waiting";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Social crawlers cannot read CSS variables, so this file uses literal colours.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const gift = getGiftBySlug(slug);
    const name = gift ? getPublicPreviewName(gift) : null;
    const theme = THEMES[gift ? gift.theme : "warm-letters"];

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#0E0E10",
                }}
            >
                <svg width="420" height="288" viewBox="0 0 320 220" fill="none">
                    <rect x="4" y="4" width="312" height="212" rx="12" fill={theme.surface} stroke={theme.accent} strokeWidth="2" />
                    <path d="M4 100 L160 150 L316 100" stroke="#7A7670" strokeWidth="1" opacity="0.5" />
                    <path d="M4 4 L160 105 L316 4" fill={theme.surface} stroke={theme.accent} strokeWidth="2" strokeLinejoin="round" />
                    <circle cx="160" cy="110" r="22" fill={theme.accent} />
                </svg>
                <div
                    style={{
                        display: "flex",
                        marginTop: 36,
                        fontSize: 60,
                        color: theme.accent,
                        letterSpacing: 2,
                    }}
                >
                    {name ? `For ${name}` : "A birthday film"}
                </div>
            </div>
        ),
        { ...size }
    );
}