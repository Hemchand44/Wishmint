"use client";

// Birthday Film — Gift Studio Step 3: Add your moments

import { useEffect, useRef, useState } from "react";
import en from "@/lib/messages/en.json";
import { useDraft } from "@/lib/studio/DraftContext";
import {
  TIERS,
  TierId,
  CAPTION_MAX_CHARS,
  PHOTO_MAX_BYTES,
  VOICE_MAX_DURATION_SECONDS,
} from "@/lib/config/pricing";
import { THEMES } from "@/lib/config/themes";
import { CoverPhotoSection } from "./CoverPhotoSection";
import { validateStep3 } from "@/lib/studio/giftValidation";

interface Step3Props {
  onNext: () => void;
  onBack: () => void;
}

const NEXT_TIER: Record<TierId, TierId | null> = {
  standard: null,
  basic: "premium",
  premium: "deluxe",
  deluxe: null,
};

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Same id always gives the same tilt, within the theme's max angle. */
function seededTilt(id: string, max: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  const n = (Math.abs(h) % 1000) / 1000;
  return Math.round((n * 2 - 1) * max * 10) / 10;
}

function formatTime(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const CSS = `
.s3-drop {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: 32px;
  border: 2px dashed rgba(183, 110, 121, 0.35);
  border-radius: 24px;
  background: #FFFDFB;
  color: var(--color-text-dark);
  cursor: pointer;
  min-height: 160px;
  font-family: var(--font-ui);
  box-shadow: 0 2px 10px rgba(168, 90, 100, 0.04);
  transition: border-color 200ms var(--ease-default), background 200ms var(--ease-default), box-shadow 200ms var(--ease-default);
}
.s3-drop svg {
  color: var(--color-accent-strong);
}
.s3-drop:hover, .s3-drop-on {
  background: linear-gradient(135deg, #FFF9F6 0%, #FDF1EB 100%);
  border-style: solid;
  border-color: var(--color-accent);
  box-shadow: 0 4px 14px rgba(168, 90, 100, 0.08);
}
.s3-drop small {
  color: var(--color-muted);
  font-size: var(--type-ui-xs);
}
.s3-note {
  margin-top: var(--space-3);
  font-family: var(--font-ui);
  font-size: var(--type-ui-sm);
  color: var(--color-text-dark);
  opacity: 0.82;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  align-items: center;
}
.s3-desk {
  list-style: none;
  margin: var(--space-6) 0 0;
  padding: 24px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 24px;
  background: #FAF3EE;
  border: 1.5px dashed rgba(183, 110, 121, 0.25);
  border-radius: 24px;
}
.s3-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  cursor: grab;
}
.s3-pol {
  padding: 8px 8px 10px;
  border-radius: 6px;
  background: #FFFFFF;
  border: 1px solid rgba(183, 110, 121, 0.16);
  box-shadow: 0 6px 18px rgba(168, 90, 100, 0.1);
}
.s3-img {
  display: block;
  width: 100%;
  aspect-ratio: 4/5;
  object-fit: cover;
  border-radius: 3px;
}
.s3-develop {
  animation: s3dev 2000ms var(--ease-default) both;
}
@keyframes s3dev {
  from { filter: sepia(0.85) brightness(0.5); }
  to { filter: none; }
}
.s3-cap {
  margin: 8px 0 0;
  min-height: 1.2em;
  text-align: center;
  font-style: italic;
  font-size: var(--type-ui-sm);
  color: var(--color-ink-strong);
  font-family: var(--font-display), var(--font-display-deva), serif;
}
.s3-input {
  width: 100%;
  min-height: 44px;
  padding: 0 var(--space-3);
  border-radius: 14px;
  border: 1.5px solid rgba(183, 110, 121, 0.24);
  background: #FFFDFB;
  color: var(--color-ink-strong);
  font-family: var(--font-ui);
  font-size: var(--type-ui-sm);
  outline: none;
  transition: border-color 200ms var(--ease-default), box-shadow 200ms var(--ease-default);
}
.s3-input:focus {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px rgba(183, 110, 121, 0.15);
}
.s3-row {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}
.s3-mini {
  flex: 1;
  min-height: 44px;
  padding: 0 var(--space-3);
  border-radius: 999px;
  border: 1px solid rgba(183, 110, 121, 0.22);
  background: #FFFDFB;
  color: var(--color-ink-strong);
  font-family: var(--font-ui);
  font-size: var(--type-ui-xs);
  cursor: pointer;
  transition:
    background-color 150ms var(--ease-default),
    border-color 150ms var(--ease-default),
    color 150ms var(--ease-default);
}
@media (hover: hover) {
  .s3-mini:not(:disabled):hover {
    background: #FFF3EC;
    border-color: rgba(183, 110, 121, 0.4);
    color: var(--color-accent-strong);
  }
}
.s3-mini:disabled {
  opacity: 0.35;
  cursor: default;
}
.s3-voice {
  margin-top: var(--space-12);
  padding: 24px;
  border-radius: 24px;
  border: 1.5px solid rgba(183, 110, 121, 0.22);
  background: #FFFDFB;
  box-shadow: 0 2px 10px rgba(168, 90, 100, 0.04);
}
.s3-voice-title {
  font-family: var(--font-heading);
  font-weight: 500;
  font-size: 1.375rem;
  color: var(--color-ink-strong);
  margin: 0;
}
.s3-ring {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  border: 2.5px solid var(--color-accent);
  background: #FFFDFB;
  color: var(--color-accent-strong);
  box-shadow: 0 4px 14px rgba(168, 90, 100, 0.15);
  cursor: pointer;
  display: grid;
  place-items: center;
  transition: transform 150ms var(--ease-default), box-shadow 150ms var(--ease-default);
}
.s3-ring-on {
  animation: s3pulse 1600ms var(--ease-default) infinite;
}
@keyframes s3pulse {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--color-accent) 40%, transparent); }
  100% { box-shadow: 0 0 0 20px transparent; }
}
@media (prefers-reduced-motion: reduce) {
  .s3-develop, .s3-ring-on { animation: none; }
  .s3-mini { transition: none; }
}
`;

export function Step3Moments({ onNext, onBack }: Step3Props) {
  const s = (en.studio.steps as Record<string, Record<string, string>>)["3"];
  const m = en.studio.moments;
  const { draft, dispatch } = useDraft();
  const tier = TIERS[draft.tierId];
  const theme = THEMES[draft.themeId];
  const nextTierId = NEXT_TIER[draft.tierId];

  const fileRef = useRef<HTMLInputElement>(null);
  const dragFrom = useRef<number | null>(null);
  const coverPhotoRef = useRef<HTMLDivElement>(null);
  const photoDropRef = useRef<HTMLButtonElement>(null);

  const [notice, setNotice] = useState<"limit" | "skipped" | null>(null);
  const [dropActive, setDropActive] = useState(false);
  const [touched, setTouched] = useState(false);

  const errors = validateStep3({
    coverPhoto: draft.coverPhoto,
    photos: draft.photos,
  });

  const handleContinue = () => {
    setTouched(true);
    if (errors.coverPhoto) {
      coverPhotoRef.current?.focus();
      return;
    }
    if (errors.photos) {
      photoDropRef.current?.focus();
      return;
    }
    onNext();
  };

  // voice recorder
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [micError, setMicError] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const elapsedRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      const r = recorderRef.current;
      if (r) {
        r.onstop = null;
        if (r.state === "recording") r.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // ── photos ────────────────────────────────────────────────
  function addFiles(files: FileList | File[]) {
    const room = tier.photos - draft.photos.length;
    let added = 0;
    let skipped = false;
    let limitHit = false;
    for (const f of Array.from(files)) {
      if (!f.type.startsWith("image/") || f.size > PHOTO_MAX_BYTES) {
        skipped = true;
        continue;
      }
      if (added >= room) {
        limitHit = true;
        break;
      }
      const id = newId();
      dispatch({
        type: "ADD_PHOTO",
        photo: {
          id,
          objectUrl: URL.createObjectURL(f),
          caption: "",
          tilt: seededTilt(id, theme.tiltMax),
          developed: false,
        },
      });
      added++;
    }
    setNotice(limitHit ? "limit" : skipped ? "skipped" : null);
  }

  function removePhoto(id: string, url: string) {
    URL.revokeObjectURL(url);
    dispatch({ type: "REMOVE_PHOTO", id });
    setNotice(null);
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= draft.photos.length) return;
    dispatch({ type: "MOVE_PHOTO", fromIndex: from, toIndex: to });
  }

  // ── voice note ────────────────────────────────────────────
  function stopRecording() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const r = recorderRef.current;
    if (r && r.state === "recording") r.stop();
  }

  async function startRecording() {
    setMicError(false);
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMicError(true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = ["audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
      const r = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunksRef.current = [];
      elapsedRef.current = 0;
      setElapsed(0);
      r.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: r.mimeType || "audio/webm" });
        dispatch({
          type: "SET_VOICE_NOTE",
          voiceNote: {
            objectUrl: URL.createObjectURL(blob),
            durationSeconds: Math.max(1, elapsedRef.current),
          },
        });
        setRecording(false);
      };
      recorderRef.current = r;
      r.start();
      setRecording(true);
      timerRef.current = setInterval(() => {
        elapsedRef.current += 1;
        setElapsed(elapsedRef.current);
        if (elapsedRef.current >= VOICE_MAX_DURATION_SECONDS) stopRecording();
      }, 1000);
    } catch {
      setMicError(true);
    }
  }

  function retake() {
    if (draft.voiceNote) URL.revokeObjectURL(draft.voiceNote.objectUrl);
    dispatch({ type: "SET_VOICE_NOTE", voiceNote: null });
    setElapsed(0);
  }

  const introStyle = {
    fontFamily: "var(--font-ui)",
    fontSize: "var(--type-ui-sm)",
    color: "var(--color-text-dark)",
    opacity: 0.82,
    marginBottom: "var(--space-8)",
  } as const;

  return (
    <section aria-labelledby="step3-heading" className="step-section">
      <style>{CSS}</style>
      <div className="step-body">
        <h2 id="step3-heading" className="step-heading">
          {s.title}
        </h2>
      <p className="step-sub" style={{ marginBottom: "16px" }}>
        {((en.studio as Record<string, unknown>).requiredNotice as string) ||
          "Fields marked * are required."}
      </p>
      <p className="step-sub">{m.intro}</p>

      {/* Dedicated Cover Photo / Letter Box Background column */}
      <CoverPhotoSection
        error={touched ? errors.coverPhoto : undefined}
        isFirstError={true}
        dropRef={coverPhotoRef}
      />

      {/* Photos */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        aria-required="true"
        aria-invalid={touched && !!errors.photos ? "true" : undefined}
        aria-describedby={touched && errors.photos ? "photos-error" : undefined}
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <button
        ref={photoDropRef}
        type="button"
        className={`s3-drop${dropActive ? " s3-drop-on" : ""}`}
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDropActive(true);
        }}
        onDragLeave={() => setDropActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDropActive(false);
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
        }}
        aria-describedby={touched && errors.photos ? "photos-error" : undefined}
        style={
          touched && errors.photos
            ? { borderColor: "var(--color-accent-strong)" }
            : undefined
        }
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
            fontSize: "inherit",
            color: "inherit",
            fontWeight: 500,
          }}
        >
          {m.dropLabel} <span className="required-mark" aria-hidden="true">*</span>
          <span className="sr-only"> (required)</span>
        </span>
        <small>{m.dropHint.replace("{count}", String(tier.photos))}</small>
      </button>

      {touched && errors.photos && (
        <p
          id="photos-error"
          role={!errors.coverPhoto ? "alert" : undefined}
          className="step-error"
        >
          {errors.photos}
        </p>
      )}

      {notice && (
        <p className="s3-note" role="status">
          <span>
            {notice === "limit"
              ? m.limitNote.replace("{count}", String(tier.photos))
              : m.skippedNote}
          </span>
          {notice === "limit" && nextTierId && (
            <button
              type="button"
              className="studio-ghost-btn"
              onClick={() => dispatch({ type: "SET_TIER", tierId: nextTierId })}
            >
              {m.switchTo.replace("{tier}", TIERS[nextTierId].label)}
            </button>
          )}
        </p>
      )}

      {draft.photos.length === 0 ? (
        <p style={{ ...introStyle, marginTop: "var(--space-6)", marginBottom: 0 }}>{m.emptyDesk}</p>
      ) : (
        <ul className="s3-desk" aria-label={m.deskLabel}>
          {draft.photos.map((p, i) => (
            <li
              key={p.id}
              className="s3-item"
              draggable
              onDragStart={() => {
                dragFrom.current = i;
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const from = dragFrom.current;
                dragFrom.current = null;
                if (from !== null && from !== i) {
                  dispatch({ type: "MOVE_PHOTO", fromIndex: from, toIndex: i });
                }
              }}
            >
              <div
                className="s3-pol"
                style={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-line)",
                  boxShadow: "var(--shadow-card)",
                  transform: `rotate(${p.tilt}deg)`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.objectUrl}
                  alt={p.caption || `Photo ${i + 1}`}
                  className={p.developed ? "s3-img" : "s3-img s3-develop"}
                  draggable={false}
                  onAnimationEnd={() => dispatch({ type: "SET_PHOTO_DEVELOPED", id: p.id })}
                />
                <p className="s3-cap">{p.caption}</p>
              </div>
              <input
                type="text"
                className="s3-input"
                value={p.caption}
                maxLength={CAPTION_MAX_CHARS}
                placeholder={m.captionPlaceholder}
                aria-label={`${m.captionLabel} (${i + 1})`}
                onChange={(e) =>
                  dispatch({ type: "SET_PHOTO_CAPTION", id: p.id, caption: e.target.value })
                }
              />
              <div className="s3-row">
                <button type="button" className="s3-mini" disabled={i === 0}
                  aria-label={`${m.earlier}: ${i + 1}`} onClick={() => move(i, i - 1)}>
                  {m.earlier}
                </button>
                <button type="button" className="s3-mini" disabled={i === draft.photos.length - 1}
                  aria-label={`${m.later}: ${i + 1}`} onClick={() => move(i, i + 1)}>
                  {m.later}
                </button>
                <button type="button" className="s3-mini"
                  aria-label={`${m.remove}: ${i + 1}`} onClick={() => removePhoto(p.id, p.objectUrl)}>
                  {m.remove}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Voice note */}
      <div className="s3-voice">
        <h3 className="s3-voice-title">{m.voiceTitle}</h3>

        {!tier.voice ? (
          <div style={{ marginTop: "var(--space-4)" }}>
            <p style={{ ...introStyle, marginBottom: "var(--space-3)" }}>
              <strong>{m.voiceLocked}.</strong> {m.voiceLockedHint}
            </p>
            <button type="button" className="studio-ghost-btn"
              onClick={() => dispatch({ type: "SET_TIER", tierId: "premium" })}>
              {m.switchTo.replace("{tier}", TIERS.premium.label)}
            </button>
          </div>
        ) : (
          <div style={{
            marginTop: "var(--space-4)", display: "flex", flexDirection: "column",
            alignItems: "center", gap: "var(--space-3)"
          }}>
            <p style={{ ...introStyle, marginBottom: 0, alignSelf: "flex-start" }}>{(en.studio as unknown as { occasionPrompts: Record<string, Record<string, string>> })
              .occasionPrompts[draft.occasion]?.voiceIntro || m.voiceIntro}</p>

            {draft.voiceNote ? (
              <>
                <audio
                  controls
                  src={draft.voiceNote.objectUrl}
                  style={{ width: "100%", accentColor: "var(--color-accent)" }}
                />
                <button type="button" className="studio-ghost-btn" onClick={retake}>
                  {m.voiceRetake} ({formatTime(draft.voiceNote.durationSeconds)})
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={`s3-ring${recording ? " s3-ring-on" : ""}`}
                  onClick={recording ? stopRecording : startRecording}
                  aria-label={recording ? m.voiceStop : m.voiceStart}
                >
                  {recording ? (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="6" y="6" width="12" height="12" rx="2" />
                    </svg>
                  ) : (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="9" y="3" width="6" height="12" rx="3" />
                      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                    </svg>
                  )}
                </button>
                <p role="status" style={{ ...introStyle, marginBottom: 0 }}>
                  {recording
                    ? `${m.voiceRecording} ${formatTime(elapsed)} / ${formatTime(VOICE_MAX_DURATION_SECONDS)}`
                    : m.voiceStart}
                </p>
              </>
            )}
            {micError && (
              <p role="alert" style={{ ...introStyle, marginBottom: 0 }}>{m.voiceMicError}</p>
            )}
          </div>
        )}
      </div>

      </div>

      <div className="step-actions">
        <button id="step3-back" onClick={onBack} className="studio-ghost-btn" aria-label="Back to step 2">
          Back
        </button>
        <button id="step3-next" onClick={handleContinue} className="studio-primary-btn">
          Continue
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"
            style={{ marginLeft: "var(--space-2)" }}>
            <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </section>
  );
}