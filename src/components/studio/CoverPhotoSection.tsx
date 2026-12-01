"use client";

import { useRef, useState } from "react";
import { useDraft } from "@/lib/studio/DraftContext";
import {
  CoverPhotoCropperModal,
  TargetDevice,
  CropRatio,
} from "./CoverPhotoCropperModal";
import { FieldLabel } from "./FieldLabel";

export interface CoverPhotoSectionProps {
  error?: string;
  isFirstError?: boolean;
  dropRef?: React.Ref<HTMLDivElement>;
}

export function CoverPhotoSection({
  error,
  isFirstError = true,
  dropRef,
}: CoverPhotoSectionProps = {}) {
  const { draft, dispatch } = useDraft();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [cropperOpen, setCropperOpen] = useState(false);
  const [cropperDevice, setCropperDevice] = useState<TargetDevice>("desktop");
  const [previewTab, setPreviewTab] = useState<"desktop" | "mobile">("desktop");

  const currentCover =
    previewTab === "desktop"
      ? draft.coverPhotoDesktop || draft.coverPhoto
      : draft.coverPhotoMobile || draft.coverPhoto;

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    dispatch({
      type: "SET_COVER_PHOTO",
      coverPhoto: url,
      coverPhotoDesktop: url,
      coverPhotoMobile: url,
    });
  };

  const handleOpenCropper = (device: TargetDevice) => {
    setCropperDevice(device);
    setCropperOpen(true);
  };

  const handleApplyCrop = ({
    device,
    dataUrl,
  }: {
    device: TargetDevice;
    ratio: CropRatio;
    dataUrl: string;
  }) => {
    if (device === "desktop") {
      dispatch({
        type: "SET_COVER_PHOTO_CROPS",
        coverPhotoDesktop: dataUrl,
      });
    } else {
      dispatch({
        type: "SET_COVER_PHOTO_CROPS",
        coverPhotoMobile: dataUrl,
      });
    }
  };

  return (
    <div
      style={{
        marginBottom: "32px",
        padding: "24px",
        borderRadius: "24px",
        background: "#FFFDFB",
        border: "1.5px solid rgba(183, 110, 121, 0.22)",
        boxShadow: "0 2px 10px rgba(168, 90, 100, 0.04)",
      }}
    >
      {/* Section Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "12px",
          marginBottom: "16px",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <FieldLabel
              label="Cover Photo (Letter Box Background)"
              required={true}
              as="h3"
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "1rem",
                fontWeight: 600,
                color: "var(--color-ink-strong)",
                margin: 0,
              }}
            />
            <span
              style={{
                fontSize: "0.6875rem",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                padding: "3px 10px",
                borderRadius: "999px",
                background: "linear-gradient(135deg, rgba(168, 90, 100, 0.12) 0%, rgba(143, 70, 80, 0.08) 100%)",
                border: "1px solid rgba(183, 110, 121, 0.22)",
                color: "var(--color-accent-strong)",
                fontWeight: 600,
              }}
            >
              Hero Scene
            </span>
          </div>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "0.8125rem",
              color: "var(--color-text-dark)",
              opacity: 0.72,
              margin: "4px 0 0 0",
            }}
          >
            Full-width background image behind the sealed letter box. Crop separately for desktop & mobile.
          </p>
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        aria-required="true"
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? "cover-photo-error" : undefined}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />

      {!draft.coverPhoto ? (
        /* Empty Upload Dropzone */
        <>
          <div
            ref={dropRef}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            role="button"
            tabIndex={0}
            aria-label="Choose image for cover photo"
            aria-describedby={error ? "cover-photo-error" : undefined}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "32px 16px",
              border: error
                ? "2px dashed var(--color-accent-strong)"
                : isDragging
                ? "2px solid var(--color-accent)"
                : "2px dashed rgba(183, 110, 121, 0.35)",
              borderRadius: "18px",
              background: isDragging
                ? "linear-gradient(135deg, #FFF9F6 0%, #FDF1EB 100%)"
                : "#FAF3EE",
              cursor: "pointer",
              transition: "all 200ms ease",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: "#FFFFFF",
                border: "1px solid rgba(183, 110, 121, 0.2)",
                boxShadow: "0 2px 8px rgba(168, 90, 100, 0.08)",
                display: "grid",
                placeItems: "center",
                color: error
                  ? "var(--color-accent-strong)"
                  : "var(--color-accent-strong)",
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>
            <span
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "0.875rem",
                fontWeight: 500,
                color: "var(--color-ink-strong)",
              }}
            >
              Choose image for cover photo
            </span>
            <small
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "0.75rem",
                color: "var(--color-muted)",
              }}
            >
              Click or drag & drop • Supports desktop (16:9 / 9:16) & mobile crops
            </small>
          </div>
          {error && (
            <p
              id="cover-photo-error"
              role={isFirstError ? "alert" : undefined}
              className="step-error"
            >
              {error}
            </p>
          )}
        </>
      ) : (
        /* Selected Photo Card & Cropper Actions */
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-4)",
          }}
        >
          {/* View Toggle Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                onClick={() => setPreviewTab("desktop")}
                aria-pressed={previewTab === "desktop"}
                style={{
                  padding: "6px 14px",
                  borderRadius: "999px",
                  border: `1.5px solid ${
                    previewTab === "desktop"
                      ? "var(--color-accent)"
                      : "color-mix(in srgb, var(--color-accent) 28%, transparent)"
                  }`,
                  background:
                    previewTab === "desktop"
                      ? "var(--color-fill)"
                      : "var(--color-surface)",
                  boxShadow:
                    previewTab === "desktop"
                      ? "0 0 0 3px var(--color-fill-strong)"
                      : "none",
                  color:
                    previewTab === "desktop"
                      ? "var(--color-ink-strong)"
                      : "var(--color-text-dark)",
                  fontFamily: "var(--font-ui)",
                  fontSize: "0.8125rem",
                  cursor: "pointer",
                  fontWeight: previewTab === "desktop" ? 600 : 400,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  transition: "all 150ms ease",
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-accent-strong)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                  <line x1="1" y1="20" x2="23" y2="20" />
                </svg>
                <span>Desktop View</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab("mobile")}
                aria-pressed={previewTab === "mobile"}
                style={{
                  padding: "6px 14px",
                  borderRadius: "999px",
                  border: `1.5px solid ${
                    previewTab === "mobile"
                      ? "var(--color-accent)"
                      : "color-mix(in srgb, var(--color-accent) 28%, transparent)"
                  }`,
                  background:
                    previewTab === "mobile"
                      ? "var(--color-fill)"
                      : "var(--color-surface)",
                  boxShadow:
                    previewTab === "mobile"
                      ? "0 0 0 3px var(--color-fill-strong)"
                      : "none",
                  color:
                    previewTab === "mobile"
                      ? "var(--color-ink-strong)"
                      : "var(--color-text-dark)",
                  fontFamily: "var(--font-ui)",
                  fontSize: "0.8125rem",
                  cursor: "pointer",
                  fontWeight: previewTab === "mobile" ? 600 : 400,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  transition: "all 150ms ease",
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-accent-strong)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                  <line x1="12" y1="18" x2="12.01" y2="18" />
                </svg>
                <span>Mobile View</span>
              </button>
            </div>

            <span
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "0.8125rem",
                color: "var(--color-text-dark)",
                opacity: 0.82,
              }}
            >
              {previewTab === "desktop"
                ? draft.coverPhotoDesktop
                  ? "✓ Desktop Crop Applied"
                  : "Using Master Photo"
                : draft.coverPhotoMobile
                ? "✓ Mobile Crop Applied"
                : "Using Master Photo"}
            </span>
          </div>

          {/* Realistic Framed Simulation Preview */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "180px",
              borderRadius: "16px",
              overflow: "hidden",
              border: "1px solid var(--color-line)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            {/* Background Cover Image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentCover || draft.coverPhoto}
              alt="Cover photo preview"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "brightness(0.65) saturate(1.1)",
              }}
            />

            {/* Cinematic Gradient Scrim */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "radial-gradient(circle at center, rgba(14,14,14,0.3) 0%, rgba(10,10,10,0.7) 100%)",
              }}
            />

            {/* Envelope Scene Overlay in center */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                pointerEvents: "none",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-heading)",
                  fontStyle: "italic",
                  fontSize: "0.9375rem",
                  color: "#FFF8F2",
                  textShadow: "0 1px 8px rgba(0,0,0,0.6)",
                  letterSpacing: "0.04em",
                }}
              >
                For {draft.recipientName || "Recipient"}
              </span>

              {/* Mini Envelope */}
              <div
                style={{
                  width: "72px",
                  height: "48px",
                  borderRadius: "6px",
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-accent)",
                  boxShadow: "var(--shadow-card)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <div
                  style={{
                    width: "14px",
                    height: "14px",
                    borderRadius: "50%",
                    background: "var(--color-accent)",
                  }}
                />
              </div>

              <span
                style={{
                  fontSize: "9px",
                  letterSpacing: "0.1em",
                  color: "#FFF8F2",
                  textShadow: "0 1px 6px rgba(0,0,0,0.6)",
                  textTransform: "uppercase",
                  marginTop: "2px",
                }}
              >
                Tap to open
              </span>
            </div>
          </div>

          {/* Action Buttons Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => handleOpenCropper(previewTab)}
              style={{
                flex: "1 1 auto",
                minHeight: "44px",
                padding: "0 18px",
                borderRadius: "999px",
                border: "1.5px solid var(--color-accent)",
                background: "var(--color-fill)",
                color: "var(--color-ink-strong)",
                fontFamily: "var(--font-ui)",
                fontSize: "0.875rem",
                fontWeight: 500,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 2v14a2 2 0 0 0 2 2h14" />
                <path d="M18 22V8a2 2 0 0 0-2-2H2" />
              </svg>
              Crop for {previewTab === "desktop" ? "Desktop (9:16 / 16:9)" : "Mobile (16:9 / 9:16)"}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="studio-ghost-btn"
              style={{
                minHeight: "44px",
                padding: "0 16px",
                fontSize: "0.8125rem",
              }}
            >
              Change
            </button>

            <button
              type="button"
              onClick={() =>
                dispatch({
                  type: "SET_COVER_PHOTO",
                  coverPhoto: null,
                  coverPhotoDesktop: null,
                  coverPhotoMobile: null,
                })
              }
              className="studio-ghost-btn"
              style={{
                minHeight: "44px",
                padding: "0 16px",
                fontSize: "0.8125rem",
              }}
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {/* Cropper Modal */}
      {draft.coverPhoto && (
        <CoverPhotoCropperModal
          isOpen={cropperOpen}
          imageSrc={draft.coverPhoto}
          initialDevice={cropperDevice}
          initialRatio={cropperDevice === "desktop" ? "16:9" : "9:16"}
          recipientName={draft.recipientName || "Recipient"}
          onClose={() => setCropperOpen(false)}
          onApplyCrop={handleApplyCrop}
        />
      )}
    </div>
  );
}
