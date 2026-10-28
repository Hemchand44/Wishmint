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
        marginBottom: "var(--space-8)",
        padding: "var(--space-6)",
        borderRadius: "var(--radius-lg, 16px)",
        background: "rgba(255, 255, 255, 0.025)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.2)",
      }}
    >
      {/* Section Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "12px",
          marginBottom: "var(--space-4)",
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
                color: "var(--color-text-dark, #fff)",
                margin: 0,
              }}
            />
            <span
              style={{
                fontSize: "10px",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                padding: "2px 8px",
                borderRadius: "999px",
                background: "rgba(184, 137, 79, 0.18)",
                color: "var(--theme-accent, var(--color-accent))",
                fontWeight: 600,
              }}
            >
              Hero Scene
            </span>
          </div>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-xs)",
              color: "var(--color-text-dark)",
              opacity: 0.55,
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
              gap: "var(--space-2)",
              padding: "var(--space-8) var(--space-4)",
              border: error
                ? "2px dashed var(--color-error, #E55353)"
                : isDragging
                ? "2px dashed var(--theme-accent, var(--color-accent))"
                : "2px dashed rgba(255, 255, 255, 0.16)",
              borderRadius: "var(--radius-md, 12px)",
              background: isDragging
                ? "rgba(184, 137, 79, 0.08)"
                : "rgba(255, 255, 255, 0.015)",
              cursor: "pointer",
              transition: "all 200ms var(--ease-default)",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.06)",
                display: "grid",
                placeItems: "center",
                color: error
                  ? "var(--color-error, #E55353)"
                  : "var(--theme-accent, var(--color-accent))",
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
                fontSize: "var(--type-ui-sm)",
                fontWeight: 500,
                color: "var(--color-text-dark)",
              }}
            >
              Choose image for cover photo
            </span>
            <small
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs)",
                color: "var(--color-text-dark)",
                opacity: 0.5,
              }}
            >
              Click or drag & drop • Supports desktop (16:9 / 9:16) & mobile crops
            </small>
          </div>
          {error && (
            <p
              id="cover-photo-error"
              role={isFirstError ? "alert" : undefined}
              style={{
                color: "var(--color-error, #E55353)",
                fontSize: "var(--type-ui-xs)",
                marginTop: "var(--space-2)",
                marginBottom: 0,
              }}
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
            <div style={{ display: "flex", gap: "6px" }}>
              <button
                type="button"
                onClick={() => setPreviewTab("desktop")}
                style={{
                  padding: "5px 12px",
                  borderRadius: "6px",
                  border: "1px solid",
                  borderColor:
                    previewTab === "desktop"
                      ? "var(--theme-accent, var(--color-accent))"
                      : "rgba(255,255,255,0.1)",
                  background:
                    previewTab === "desktop"
                      ? "rgba(184, 137, 79, 0.15)"
                      : "transparent",
                  color:
                    previewTab === "desktop"
                      ? "var(--theme-accent, var(--color-accent))"
                      : "var(--color-text-dark)",
                  fontSize: "var(--type-ui-xs)",
                  cursor: "pointer",
                  fontWeight: previewTab === "desktop" ? 600 : 400,
                }}
              >
                💻 Desktop View
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab("mobile")}
                style={{
                  padding: "5px 12px",
                  borderRadius: "6px",
                  border: "1px solid",
                  borderColor:
                    previewTab === "mobile"
                      ? "var(--theme-accent, var(--color-accent))"
                      : "rgba(255,255,255,0.1)",
                  background:
                    previewTab === "mobile"
                      ? "rgba(184, 137, 79, 0.15)"
                      : "transparent",
                  color:
                    previewTab === "mobile"
                      ? "var(--theme-accent, var(--color-accent))"
                      : "var(--color-text-dark)",
                  fontSize: "var(--type-ui-xs)",
                  cursor: "pointer",
                  fontWeight: previewTab === "mobile" ? 600 : 400,
                }}
              >
                📱 Mobile View
              </button>
            </div>

            <span
              style={{
                fontSize: "11px",
                color: "var(--color-text-dark)",
                opacity: 0.6,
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
              borderRadius: "12px",
              overflow: "hidden",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              boxShadow: "0 6px 20px rgba(0,0,0,0.4)",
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
                  fontFamily: "var(--font-display), serif",
                  fontSize: "0.85rem",
                  color: "var(--theme-accent, var(--color-accent))",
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
                  borderRadius: "4px",
                  background: "#f4ede2",
                  border: "1px solid rgba(184, 137, 79, 0.4)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <div
                  style={{
                    width: "14px",
                    height: "14px",
                    borderRadius: "50%",
                    background: "#b8894f",
                  }}
                />
              </div>

              <span
                style={{
                  fontSize: "8px",
                  letterSpacing: "0.1em",
                  color: "rgba(255, 255, 255, 0.65)",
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
                padding: "0 16px",
                borderRadius: "8px",
                border: "1.5px solid var(--theme-accent, var(--color-accent))",
                background: "rgba(184, 137, 79, 0.15)",
                color: "var(--theme-accent, var(--color-accent))",
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-sm)",
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
                padding: "0 12px",
                fontSize: "var(--type-ui-xs)",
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
                padding: "0 12px",
                fontSize: "var(--type-ui-xs)",
                color: "rgba(240, 100, 100, 0.85)",
                borderColor: "rgba(240, 100, 100, 0.25)",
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
