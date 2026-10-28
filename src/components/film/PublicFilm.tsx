"use client";

// ============================================================
// Birthday Film — the recipient experience.
// envelope > chapters > voice note (optional) > letter > finale
// ============================================================

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import en from "@/lib/messages/en.json";
import type { MockGift } from "@/lib/mock/gift-aarav";
import type { FilmGift } from "@/lib/gifts";
import { THEMES } from "@/lib/config/themes";
import { ReelProgress } from "@/components/ui/ReelProgress";
import { EnvelopeReveal } from "./EnvelopeReveal";
import { ScrapbookBoard } from "./ScrapbookBoard";
import { ChapterSection } from "./ChapterSection";
import { VoiceNotePlayer } from "./VoiceNotePlayer";
import { TypewriterLetter } from "./TypewriterLetter";
import { ConfettiFinale } from "./ConfettiFinale";
import { MusicToggle } from "./MusicToggle";
import { SongScene } from "./SongScene";
import { usePreloadPhotos } from "@/lib/film/usePreloadPhotos";
import { playBurstSound } from "@/lib/film/burstSound";
import { triggerSideSparkles } from "@/lib/film/sideSparkles";

type Scene = "envelope" | "burst-board" | "chapters" | "song" | "voice" | "letter" | "finale";

/** Draws the finale as a 1080x1920 image and downloads it. Never shares the private link. */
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
            /* fall back to whatever is loaded */
        }

        const rootStyle = getComputedStyle(root);
        const bg = rootStyle.getPropertyValue("--color-bg").trim() || "black";
        const text = rootStyle.getPropertyValue("--color-text-dark").trim() || "white";
        const accent = rootStyle.getPropertyValue("--theme-accent").trim() || text;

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
        /* saving is a nice-to-have, never block the film */
    }
}

const CSS = `
.film-scene{animation:filmSceneIn 400ms var(--ease-cinematic) both}
@keyframes filmSceneIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.film-reel{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);left:50%;transform:translateX(-50%);
  width:min(86vw,360px);z-index:40}
.film-center{min-height:100dvh;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;
  justify-content:center;gap:var(--space-6);padding:72px var(--space-6) 140px;text-align:center}
.film-kicker{margin:0;font-family:var(--font-ui);font-size:var(--type-ui-xs);letter-spacing:.18em;
  text-transform:uppercase;color:var(--color-text-dark);opacity:.45}
.film-title{margin:0;font-family:var(--font-display),var(--font-display-deva),serif;font-weight:300;
  font-size:var(--type-display-md);color:var(--color-text-dark);line-height:1.2}
.film-continue{position:fixed;left:50%;transform:translateX(-50%);z-index:45;height:48px;min-width:44px;
  padding:0 28px;border:0;border-radius:999px;background:var(--theme-accent,var(--color-accent));
  color:var(--color-bg);font-family:var(--font-ui);font-size:var(--type-ui-md);font-weight:500;cursor:pointer;
  box-shadow:0 8px 32px rgba(0,0,0,.5);animation:filmSceneIn 500ms var(--ease-cinematic) both}
.film-continue:focus-visible{outline:2px solid var(--color-text-dark);outline-offset:3px}
@media (prefers-reduced-motion:reduce){.film-scene,.film-continue{animation:none}}
`;

export function PublicFilm({ gift }: { gift: FilmGift | MockGift }) {
    const t = en.publicFilm;
    const router = useRouter();
    const rootRef = useRef<HTMLElement>(null);

    const theme = THEMES[gift.theme];
    const n = gift.photos.length;
    const hasChapters = n > 0;
    const hasSong = Boolean(gift.song && (gift.song.url || ("canonicalUrl" in gift.song && gift.song.canonicalUrl)));
    const hasVoice = gift.hasVoiceNote;

    const [scene, setScene] = useState<Scene>("envelope");
    const [hasSeenBoard, setHasSeenBoard] = useState(false);
    const [mouthPos, setMouthPos] = useState<{ x: number; y: number } | null>(null);
    const [chapter, setChapter] = useState(0);
    const [seen, setSeen] = useState<Set<number>>(() => new Set());
    const [songPlaying, setSongPlaying] = useState(false);

    const photoUrls = useMemo(() => gift.photos.map((p) => p.src), [gift.photos]);
    const { isWaiting, waitForReady } = usePreloadPhotos(photoUrls);

    const handleEnvelopeTap = useCallback(() => {
        const isMusic =
            typeof window !== "undefined" &&
            sessionStorage.getItem("music-enabled") === "true";
        playBurstSound({ tone: gift.tone, isMusicPlaying: isMusic });
    }, [gift.tone]);

    const handleEnvelopeOpen = async () => {
        // Start background music on user gesture if available
        try {
            sessionStorage.setItem("music-enabled", "true");
        } catch {
            /* ignore storage issues */
        }

        if (hasChapters) {
            if (!hasSeenBoard) {
                await waitForReady();
                setScene("burst-board");
                setHasSeenBoard(true);
            } else {
                setScene("chapters");
            }
        } else {
            // 0 photos: skip board and chapters completely
            if (hasSong) {
                setScene("song");
            } else if (hasVoice) {
                setScene("voice");
            } else {
                setScene("letter");
            }
        }
    };

    const order = useMemo(() => {
        const list: Scene[] = ["envelope"];
        if (hasChapters) list.push("chapters");
        if (hasSong) list.push("song");
        if (hasVoice) list.push("voice");
        list.push("letter", "finale");
        return list;
    }, [hasChapters, hasSong, hasVoice]);

    const markSeen = useCallback((i: number) => {
        setSeen((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
    }, []);

    const goNext = useCallback(() => {
        setScene((cur) => order[Math.min(order.length - 1, order.indexOf(cur) + 1)]);
    }, [order]);

    const handleNavigate = (i: number) => {
        markSeen(chapter);
        setChapter(i);
    };

    const leaveChapters = () => {
        markSeen(chapter);
        goNext();
    };

    // Film strip: one frame per chapter, then song (if any), voice (if any), letter, finale
    const frames = useMemo(() => {
        const list = gift.photos.map((_, i) => ({
            label: `Memory ${i + 1}`,
            ariaLabel: `Memory ${i + 1} of ${n}`,
        }));
        if (hasSong) list.push({ label: t.songFrameLabel || "Song", ariaLabel: "Song for you" });
        if (hasVoice) list.push({ label: "Voice note", ariaLabel: "Voice note" });
        list.push({ label: "Letter", ariaLabel: "Letter" });
        list.push({ label: "Finale", ariaLabel: "Finale" });
        return list;
    }, [gift.photos, n, hasSong, hasVoice, t.songFrameLabel]);

    const songOffset = hasSong ? 1 : 0;
    const voiceOffset = hasVoice ? 1 : 0;
    const frameIndex =
        scene === "chapters"
            ? chapter
            : scene === "song"
                ? n
                : scene === "voice"
                    ? n + songOffset
                    : scene === "letter"
                        ? n + songOffset + voiceOffset
                        : n + songOffset + voiceOffset + 1;

    const jump = (i: number) => {
        markSeen(chapter);
        if (i < n) {
            setChapter(i);
            setScene("chapters");
            return;
        }
        const rest: Scene[] = [];
        if (hasSong) rest.push("song");
        if (hasVoice) rest.push("voice");
        rest.push("letter", "finale");
        const target = rest[i - n];
        if (target) setScene(target);
    };

    // Reset songPlaying state when leaving the song scene
    const [prevScene, setPrevScene] = useState(scene);
    if (prevScene !== scene) {
        setPrevScene(scene);
        if (songPlaying) {
            setSongPlaying(false);
        }
    }

    // Every new scene starts at the top
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [scene]);

    const showContinue =
        (scene === "chapters" && chapter === n - 1) || scene === "letter";
    const continueBottom =
        scene === "chapters"
            ? "calc(96px + env(safe-area-inset-bottom, 0px))"
            : "calc(28px + env(safe-area-inset-bottom, 0px))";

    return (
        <main
            ref={rootRef}
            data-theme={gift.theme}
            style={{
                background: "var(--color-bg)",
                minHeight: "100dvh",
                width: "100%",
                overflowX: "clip",
            }}
        >
            <style>{CSS}</style>

            {scene !== "envelope" && scene !== "burst-board" && (
                <div className="film-reel">
                    <ReelProgress
                        variant="film"
                        total={frames.length}
                        current={frameIndex}
                        onJump={jump}
                        frames={frames}
                    />
                </div>
            )}

            <div key={scene} className="film-scene">
                {scene === "envelope" && (
                    <div className="relative">
                        <EnvelopeReveal
                            recipientName={gift.recipientName}
                            coverPhoto={gift.coverPhoto || gift.photos[0]?.src}
                            coverPhotoDesktop={
                                gift.coverPhotoDesktop ||
                                gift.coverPhoto ||
                                gift.photos[0]?.src
                            }
                            coverPhotoMobile={
                                gift.coverPhotoMobile ||
                                gift.coverPhoto ||
                                gift.photos[0]?.src
                            }
                            onTap={handleEnvelopeTap}
                            onOpen={handleEnvelopeOpen}
                            onFlapOpened={setMouthPos}
                        />
                        {isWaiting && (
                            <div
                                className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full pointer-events-none"
                                style={{
                                    background: "rgba(14, 14, 16, 0.85)",
                                    border: "1px solid var(--color-border)",
                                    backdropFilter: "blur(12px)",
                                }}
                            >
                                <p
                                    className="m-0 text-center animate-pulse"
                                    style={{
                                        fontFamily: "var(--font-ui)",
                                        fontSize: "var(--type-ui-sm)",
                                        color: "var(--color-text-dark)",
                                        opacity: 0.85,
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    {t.gatheringMemories}
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {scene === "burst-board" && (
                    <ScrapbookBoard
                        photos={gift.photos}
                        recipientName={gift.recipientName}
                        hasTapeStrips={theme.hasTapeStrips}
                        tone={gift.tone}
                        themeAccent={theme.accent}
                        themeSurface={theme.surface}
                        mouthPos={mouthPos}
                        onContinue={() => {
                            triggerSideSparkles();
                            setScene("chapters");
                        }}
                    />
                )}

                {scene === "chapters" && (
                    <ChapterSection
                        photos={gift.photos}
                        currentIndex={chapter}
                        onNavigate={handleNavigate}
                        seenIndices={seen}
                        hasTapeStrips={theme.hasTapeStrips}
                    />
                )}

                {scene === "song" && gift.song && (
                    <SongScene
                        song={gift.song}
                        onPlayStart={() => setSongPlaying(true)}
                        onContinue={goNext}
                    />
                )}

                {scene === "voice" && (
                    <div className="film-center">
                        <p className="film-kicker">{t.voiceKicker}</p>
                        <h2 className="film-title">{t.voiceTitle}</h2>
                        <VoiceNotePlayer src={gift.voiceSrc} duration={8} onSkip={goNext} />
                    </div>
                )}

                {scene === "letter" && (
                    <div className="film-center">
                        <TypewriterLetter text={gift.letter} lang={gift.lang} />
                    </div>
                )}

                {scene === "finale" && (
                    <ConfettiFinale
                        recipientName={gift.recipientName}
                        lang={gift.lang}
                        onSave={() => {
                            if (rootRef.current) {
                                void saveKeepsake(rootRef.current, gift.recipientName, t.keepsakeLine);
                            }
                        }}
                        onCreateNew={() => router.push("/")}
                    />
                )}
            </div>

            {showContinue && (
                <button
                    type="button"
                    className="film-continue"
                    style={{ bottom: continueBottom }}
                    onClick={() => {
                        triggerSideSparkles();
                        if (scene === "chapters") leaveChapters();
                        else goNext();
                    }}
                >
                    {t.continue}
                </button>
            )}

            {/* Mounted only after the envelope opens, so no server/client mismatch */}
            {scene !== "envelope" && (
                <MusicToggle paused={scene === "song" && songPlaying} />
            )}
        </main>
    );
}