"use client";

// ReplyScene — recipient reply scene (finale plays after it): recipient sends an emoji / short message /
// voice reply (max 60s) back to the sender. Public mode posts to
// /api/gifts/[slug]/reply; preview/demo simulate success locally.

import { useEffect, useRef, useState } from "react";
import { SceneFrame } from "../SceneFrame";
import type { SceneProps } from "../types";

const EMOJIS = ["❤️", "🥹", "😍", "🎂", "🙏", "😂"];
const MAX_VOICE_SECONDS = 60;

export function ReplyScene({ gift, mode, next, markDone }: SceneProps) {
  const slug = "slug" in gift && typeof gift.slug === "string" ? gift.slug : undefined;
  const [emoji, setEmoji] = useState<string>("");
  const [message, setMessage] = useState("");
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [voiceUrl, setVoiceUrl] = useState<string>("");
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (voiceUrl) URL.revokeObjectURL(voiceUrl);
      recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setRecording(false);
    recorderRef.current?.stop();
  };

  const startRecording = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        setVoiceBlob(blob);
        setVoiceUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(blob);
        });
      };
      recorderRef.current = recorder;
      setSeconds(0);
      recorder.start();
      setRecording(true);
      timerRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s + 1 >= MAX_VOICE_SECONDS) stopRecording();
          return s + 1;
        });
      }, 1000);
    } catch {
      setError("Microphone permission was not granted — you can write a message instead.");
    }
  };

  const canSend = Boolean(emoji || message.trim() || voiceBlob) && !sending && !sent;

  const send = async () => {
    if (!canSend) return;
    setError("");
    // Preview/demo: nothing leaves the device.
    if (mode !== "public" || !slug) {
      setSent(true);
      markDone();
      return;
    }
    setSending(true);
    try {
      let res: Response;
      if (voiceBlob) {
        const form = new FormData();
        if (emoji) form.set("emoji", emoji);
        if (message.trim()) form.set("message", message.trim());
        form.set("voiceDurationSeconds", String(Math.max(1, seconds)));
        form.set("voice", voiceBlob, "reply.webm");
        res = await fetch(`/api/gifts/${encodeURIComponent(slug)}/reply`, {
          method: "POST",
          body: form,
        });
      } else {
        res = await fetch(`/api/gifts/${encodeURIComponent(slug)}/reply`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ emoji, message: message.trim() }),
        });
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || "Your reply could not be sent. Please try again.");
      }
      setSent(true);
      markDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Your reply could not be sent. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <SceneFrame kicker="Reply sent" title="Your reply is on its way">
        <div style={{ textAlign: "center", padding: "0 28px" }}>
          <p style={{ fontFamily: "var(--font-ui, sans-serif)", color: "var(--color-muted, #8F6672)", lineHeight: 1.6 }}>
            {mode !== "public"
              ? "This is a preview — in the real film, the sender will receive your reply."
              : "The person who sent you this film will receive your reply. Happy birthday once again!"}
          </p>
          <button type="button" onClick={next} style={{ ...btnStyle(true), marginTop: 18, padding: "12px 28px" }}>
            Continue
          </button>
        </div>
      </SceneFrame>
    );
  }

  return (
    <SceneFrame kicker="Send a reply" title="How did it feel? Tell them">
      <div style={{ padding: "0 20px", maxWidth: 360, margin: "0 auto", width: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", gap: 8, justifyContent: "center" }} role="group" aria-label="Choose an emoji">
          {EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              aria-pressed={emoji === e}
              aria-label={`Reply with ${e}`}
              onClick={() => setEmoji(emoji === e ? "" : e)}
              style={{
                fontSize: 26,
                width: 48,
                height: 48,
                borderRadius: "50%",
                border: emoji === e ? "2px solid var(--color-accent, #A85A64)" : "1.5px solid rgba(140,90,100,.3)",
                background: emoji === e ? "rgba(255,255,255,.9)" : "rgba(255,255,255,.55)",
                cursor: "pointer",
                transform: emoji === e ? "scale(1.12)" : "scale(1)",
                transition: "transform 160ms ease",
              }}
            >
              {e}
            </button>
          ))}
        </div>

        <textarea
          value={message}
          maxLength={280}
          rows={3}
          placeholder="Write a short message… (optional)"
          aria-label="Reply message"
          onChange={(e) => setMessage(e.target.value)}
          style={{
            width: "100%",
            boxSizing: "border-box",
            borderRadius: 14,
            border: "1.5px solid rgba(140,90,100,.3)",
            background: "rgba(255,255,255,.8)",
            padding: 12,
            fontFamily: "var(--font-ui, sans-serif)",
            fontSize: "0.95rem",
            resize: "none",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          {recording ? (
            <button type="button" onClick={stopRecording} style={btnStyle(true)}>
              ■ Stop ({seconds}s / {MAX_VOICE_SECONDS}s)
            </button>
          ) : (
            <button type="button" onClick={startRecording} style={btnStyle(false)}>
              🎙 Record a voice reply
            </button>
          )}
          {voiceUrl && !recording ? (
            // eslint-disable-next-line jsx-a11y/media-has-caption
            <audio src={voiceUrl} controls style={{ height: 36, maxWidth: 190 }} />
          ) : null}
        </div>

        {error ? (
          <p role="alert" style={{ margin: 0, color: "#B03A48", fontFamily: "var(--font-ui, sans-serif)", fontSize: "0.88rem" }}>
            {error}
          </p>
        ) : null}

        <button
          type="button"
          onClick={send}
          disabled={!canSend}
          style={{
            border: "none",
            borderRadius: 999,
            padding: "14px 26px",
            background: "var(--color-accent, #A85A64)",
            color: "#fff",
            fontFamily: "var(--font-ui, sans-serif)",
            fontWeight: 700,
            fontSize: "1rem",
            cursor: canSend ? "pointer" : "not-allowed",
            opacity: canSend ? 1 : 0.5,
          }}
        >
          {sending ? "Sending…" : "Send reply"}
        </button>
        <button
          type="button"
          onClick={next}
          style={{
            border: "none",
            background: "transparent",
            color: "var(--color-muted, #8F6672)",
            fontFamily: "var(--font-ui, sans-serif)",
            fontSize: "0.9rem",
            fontWeight: 600,
            cursor: "pointer",
            padding: "6px 12px",
          }}
        >
          Skip for now
        </button>
        {mode !== "public" ? (
          <p style={{ margin: 0, textAlign: "center", fontSize: "0.8rem", color: "var(--color-muted, #8F6672)", fontFamily: "var(--font-ui, sans-serif)" }}>
            Preview mode — your reply will not actually be sent.
          </p>
        ) : null}
      </div>
    </SceneFrame>
  );
}

function btnStyle(active: boolean): React.CSSProperties {
  return {
    border: "1.5px solid var(--color-accent, #A85A64)",
    background: active ? "var(--color-accent, #A85A64)" : "rgba(255,255,255,.7)",
    color: active ? "#fff" : "var(--color-accent, #A85A64)",
    borderRadius: 999,
    padding: "10px 18px",
    fontFamily: "var(--font-ui, sans-serif)",
    fontWeight: 600,
    cursor: "pointer",
  };
}
