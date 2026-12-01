// ============================================================
// Web Audio API Synthesizer for Photo Burst
// Generates:
// 1. Airy paper "whoosh" (band-pass filtered noise sweep, ~0.5s)
// 2. 4-6 soft chime notes (pentatonic sine with soft decay, ~1.2s)
// 3. Subtle settle tick (~1.4s)
// Tone intensities:
// - funny: brighter, slightly more notes, faster tempo
// - romantic: softer, fewer notes, slower tempo
// - family / best-friend: joyful pentatonic harmony
// ============================================================

import { ToneId } from "@/lib/config/themes";

export interface PlayBurstSoundOptions {
    tone?: ToneId | string;
    isMusicPlaying?: boolean;
}

export interface BurstSoundHandle {
    stop: () => void;
}

let activeStop: (() => void) | null = null;

/**
 * Stops any currently playing burst sound immediately and frees audio resources.
 */
export function stopBurstSound(): void {
    if (activeStop) {
        activeStop();
        activeStop = null;
    }
}

/**
 * Synthesizes the envelope burst sound using Web Audio API on a user gesture.
 * Safe for SSR and environments without Web Audio support (fails silently).
 */
export function playBurstSound(options?: PlayBurstSoundOptions): BurstSoundHandle {
    // SSR guard
    if (typeof window === "undefined") {
        return { stop: () => {} };
    }

    // Tab hidden guard
    if (document.visibilityState === "hidden") {
        return { stop: () => {} };
    }

    // AudioContext compatibility check
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
        return { stop: () => {} };
    }

    // Stop any existing sound
    stopBurstSound();

    let ctx: AudioContext | null = null;
    try {
        ctx = new AudioCtx();
    } catch {
        return { stop: () => {} };
    }

    if (!ctx) {
        return { stop: () => {} };
    }

    // Resume if suspended (user gesture compliance)
    if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
    }

    const startTime = ctx.currentTime;
    const tone = options?.tone || "best-friend";
    const isMusicPlaying = Boolean(options?.isMusicPlaying);

    // Master volume: ~0.25 normal, ~0.15 if background music is already active
    const masterVolume = isMusicPlaying ? 0.15 : 0.25;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(masterVolume, startTime);
    // Smooth master fade-out before 2s so nothing clicks
    masterGain.gain.setValueAtTime(masterVolume, startTime + 1.65);
    masterGain.gain.linearRampToValueAtTime(0.0001, startTime + 1.9);
    masterGain.connect(ctx.destination);

    // ----------------------------------------------------
    // A) Short airy paper "whoosh" (band-pass filtered noise)
    // ----------------------------------------------------
    try {
        const noiseDuration = 0.5;
        const bufferSize = Math.floor(ctx.sampleRate * noiseDuration);
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;

        const bandpass = ctx.createBiquadFilter();
        bandpass.type = "bandpass";
        bandpass.Q.setValueAtTime(2.1, startTime);
        // Rising then falling filter sweep: 320Hz -> 1350Hz -> 280Hz
        bandpass.frequency.setValueAtTime(320, startTime);
        bandpass.frequency.exponentialRampToValueAtTime(1350, startTime + 0.22);
        bandpass.frequency.exponentialRampToValueAtTime(280, startTime + 0.5);

        const whooshGain = ctx.createGain();
        whooshGain.gain.setValueAtTime(0.0001, startTime);
        whooshGain.gain.linearRampToValueAtTime(0.32, startTime + 0.12);
        whooshGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.5);

        noiseSource.connect(bandpass);
        bandpass.connect(whooshGain);
        whooshGain.connect(masterGain);

        noiseSource.start(startTime);
        noiseSource.stop(startTime + 0.52);
    } catch {
        /* fail silently */
    }

    // ----------------------------------------------------
    // B) 4 to 6 soft chime notes (pentatonic sine waves)
    // ----------------------------------------------------
    let chimeNotes: { freq: number; delay: number; peak: number }[] = [];

    if (tone === "funny") {
        // Brighter, 6 notes, slightly faster tempo
        chimeNotes = [
            { freq: 587.33, delay: 0.10, peak: 0.22 }, // D5
            { freq: 739.99, delay: 0.26, peak: 0.24 }, // F#5
            { freq: 880.00, delay: 0.44, peak: 0.25 }, // A5
            { freq: 987.77, delay: 0.64, peak: 0.24 }, // B5
            { freq: 1174.66, delay: 0.86, peak: 0.22 }, // D6
            { freq: 1479.98, delay: 1.10, peak: 0.18 }, // F#6
        ];
    } else if (tone === "romantic") {
        // Softer, 4 notes, slower spread
        chimeNotes = [
            { freq: 523.25, delay: 0.18, peak: 0.16 }, // C5
            { freq: 659.25, delay: 0.48, peak: 0.18 }, // E5
            { freq: 783.99, delay: 0.82, peak: 0.18 }, // G5
            { freq: 1046.50, delay: 1.18, peak: 0.15 }, // C6
        ];
    } else {
        // Family / Best-friend / default: 5 joyful notes
        chimeNotes = [
            { freq: 523.25, delay: 0.12, peak: 0.20 }, // C5
            { freq: 587.33, delay: 0.32, peak: 0.22 }, // D5
            { freq: 659.25, delay: 0.55, peak: 0.22 }, // E5
            { freq: 783.99, delay: 0.80, peak: 0.20 }, // G5
            { freq: 880.00, delay: 1.08, peak: 0.18 }, // A5
        ];
    }

    chimeNotes.forEach(({ freq, delay, peak }) => {
        if (!ctx) return;
        try {
            const noteTime = startTime + delay;
            const osc = ctx.createOscillator();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, noteTime);

            const noteGain = ctx.createGain();
            // Quick soft attack (no click)
            noteGain.gain.setValueAtTime(0.0001, noteTime);
            noteGain.gain.linearRampToValueAtTime(peak, noteTime + 0.015);
            // Long soft exponential decay
            noteGain.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.85);

            osc.connect(noteGain);
            noteGain.connect(masterGain);

            osc.start(noteTime);
            osc.stop(noteTime + 0.88);
        } catch {
            /* ignore individual note failure */
        }
    });

    // ----------------------------------------------------
    // C) One very quiet "settle" tick when photos land (~1.4s)
    // ----------------------------------------------------
    try {
        const settleTime = startTime + 1.38;
        const tickOsc = ctx.createOscillator();
        tickOsc.type = "sine";
        tickOsc.frequency.setValueAtTime(95, settleTime);
        tickOsc.frequency.exponentialRampToValueAtTime(45, settleTime + 0.04);

        const tickGain = ctx.createGain();
        tickGain.gain.setValueAtTime(0.0001, settleTime);
        tickGain.gain.linearRampToValueAtTime(0.08, settleTime + 0.008);
        tickGain.gain.exponentialRampToValueAtTime(0.0001, settleTime + 0.045);

        tickOsc.connect(tickGain);
        tickGain.connect(masterGain);

        tickOsc.start(settleTime);
        tickOsc.stop(settleTime + 0.05);
    } catch {
        /* ignore */
    }

    // ----------------------------------------------------
    // Cleanup & Lifetime Management
    // ----------------------------------------------------
    let isCleanedUp = false;

    const cleanup = () => {
        if (isCleanedUp) return;
        isCleanedUp = true;
        document.removeEventListener("visibilitychange", handleVisibility);
        clearTimeout(endTimer);
        activeStop = null;

        if (!ctx) return;
        try {
            masterGain.gain.cancelScheduledValues(ctx.currentTime);
            masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.03);
            setTimeout(() => {
                try {
                    ctx?.close();
                } catch {
                    /* ignore */
                }
            }, 50);
        } catch {
            /* ignore */
        }
    };

    const handleVisibility = () => {
        if (document.visibilityState === "hidden") {
            cleanup();
        }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    // Auto-terminate after 1.95s (total sound under 2s)
    const endTimer = setTimeout(cleanup, 1950);

    const handle: BurstSoundHandle = {
        stop: cleanup,
    };
    activeStop = cleanup;

    return handle;
}
