"use client";

import { useEffect, useRef, useState } from "react";

interface VoiceNotePlayerProps {
  /** Audio source URL. Undefined in Phase 1 (placeholder). */
  src?: string;
  /** Total duration in seconds (shown even before load) */
  duration?: number;
  onSkip?: () => void;
}

const BAR_COUNT = 32;

/**
 * VoiceNotePlayer
 *
 * A custom audio player with animated waveform bars.
 * Mounts with preload="none" — audio only loads on first play.
 * On mobile, anchored to the bottom of the screen.
 * Waveform bars animate via Web Audio API when playing.
 * prefers-reduced-motion: bars are static.
 */
export function VoiceNotePlayer({ src, duration = 0, onSkip }: VoiceNotePlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(duration);
  const [bars, setBars] = useState<number[]>(Array.from({ length: BAR_COUNT }, () => 0.15));

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const setupAnalyser = () => {
    if (!audioRef.current || analyserRef.current || prefersReduced) return;
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyserRef.current = analyser;
    const source = ctx.createMediaElementSource(audioRef.current);
    sourceRef.current = source;
    source.connect(analyser);
    analyser.connect(ctx.destination);
  };

  const animateBars = () => {
    if (!analyserRef.current || prefersReduced) return;
    const data = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(data);
    const mapped = Array.from({ length: BAR_COUNT }, (_, i) => {
      const bucketIdx = Math.floor((i / BAR_COUNT) * data.length);
      return Math.max(0.1, (data[bucketIdx] || 0) / 255);
    });
    setBars(mapped);
    rafRef.current = requestAnimationFrame(animateBars);
  };

  const handlePlayPause = async () => {
    if (!audioRef.current) return;
    if (!analyserRef.current) setupAnalyser();

    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setBars(Array.from({ length: BAR_COUNT }, () => 0.15));
    } else {
      await audioCtxRef.current?.resume();
      audioRef.current.play().catch(() => {});
      setPlaying(true);
      animateBars();
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMeta = () => setTotalDuration(audio.duration);
    const onEnded = () => {
      setPlaying(false);
      setCurrentTime(0);
      setBars(Array.from({ length: BAR_COUNT }, () => 0.15));
    };
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMeta);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMeta);
      audio.removeEventListener("ended", onEnded);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const progress = totalDuration > 0 ? currentTime / totalDuration : 0;

  return (
    <div
      className="w-full"
      style={{ maxWidth: "480px", margin: "0 auto" }}
      role="region"
      aria-label="Voice note player"
    >
      {/* Waveform bars */}
      <div
        className="flex items-end justify-center gap-[3px] mb-4"
        style={{ height: "48px" }}
        aria-hidden="true"
      >
        {bars.map((h, i) => {
          const isActive = i / BAR_COUNT < progress;
          return (
            <div
              key={i}
              className="rounded-full flex-shrink-0 transition-all"
              style={{
                width: "3px",
                height: `${Math.max(8, h * 48)}px`,
                background: isActive
                  ? "var(--theme-accent, var(--color-accent))"
                  : "rgba(255,255,255,0.2)",
                transitionDuration: "80ms",
                transitionTimingFunction: "var(--ease-default)",
              }}
            />
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        {/* Play/Pause */}
        <button
          onClick={handlePlayPause}
          className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200"
          style={{
            background: "var(--theme-accent, var(--color-accent))",
            color: "var(--color-bg)",
            transitionTimingFunction: "var(--ease-default)",
          }}
          aria-label={playing ? "Pause voice note" : "Play voice note"}
        >
          {playing ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="4" width="4" height="16" rx="1"/>
              <rect x="14" y="4" width="4" height="16" rx="1"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.14v14l11-7-11-7z"/>
            </svg>
          )}
        </button>

        {/* Progress bar */}
        <div className="flex-1 flex flex-col gap-1">
          <div
            className="relative h-1 rounded-full overflow-hidden cursor-pointer"
            style={{ background: "rgba(255,255,255,0.15)" }}
            role="slider"
            aria-label="Playback position"
            aria-valuenow={Math.round(currentTime)}
            aria-valuemin={0}
            aria-valuemax={Math.round(totalDuration)}
            onClick={(e) => {
              if (!audioRef.current || !totalDuration) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = (e.clientX - rect.left) / rect.width;
              audioRef.current.currentTime = ratio * totalDuration;
            }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${progress * 100}%`,
                background: "var(--theme-accent, var(--color-accent))",
                transitionDuration: "80ms",
                transitionTimingFunction: "var(--ease-default)",
              }}
            />
          </div>

          <div
            className="flex justify-between"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-xs)",
              color: "var(--color-text-dark)",
              opacity: 0.5,
            }}
          >
            <span>{formatTime(currentTime)}</span>
            <span>{totalDuration > 0 ? formatTime(totalDuration) : "--:--"}</span>
          </div>
        </div>
      </div>

      {/* Skip */}
      {onSkip && (
        <div className="flex justify-center mt-4">
          <button
            onClick={onSkip}
            className="underline underline-offset-4"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-muted)",
            }}
          >
            Skip to letter
          </button>
        </div>
      )}

      {/* Hidden audio element */}
      {src && (
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <audio ref={audioRef} src={src} preload="none" />
      )}
    </div>
  );
}
