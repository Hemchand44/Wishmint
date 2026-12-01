"use client";

import { useRef, useState, useCallback } from "react";

export type CropRatio = "16:9" | "9:16";
export type TargetDevice = "desktop" | "mobile";

interface CoverPhotoCropperModalProps {
  isOpen: boolean;
  imageSrc: string;
  initialDevice?: TargetDevice;
  initialRatio?: CropRatio;
  recipientName?: string;
  onClose: () => void;
  onApplyCrop: (result: {
    device: TargetDevice;
    ratio: CropRatio;
    dataUrl: string;
  }) => void;
}

export function CoverPhotoCropperModal({
  isOpen,
  imageSrc,
  initialDevice = "desktop",
  initialRatio = "16:9",
  recipientName = "Recipient",
  onClose,
  onApplyCrop,
}: CoverPhotoCropperModalProps) {
  const [device, setDevice] = useState<TargetDevice>(initialDevice);
  const [ratio, setRatio] = useState<CropRatio>(initialRatio);

  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const initialOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // Reset transforms whenever device or ratio changes
  const handleReset = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  // When device toggles, update ratio suggestions
  const handleDeviceChange = (newDevice: TargetDevice) => {
    setDevice(newDevice);
    if (newDevice === "desktop") {
      setRatio("16:9");
    } else {
      setRatio("9:16");
    }
    handleReset();
  };

  // Drag handling
  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    initialOffsetRef.current = { ...offset };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset({
      x: initialOffsetRef.current.x + dx,
      y: initialOffsetRef.current.y + dy,
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
  };

  // Wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((prev) => Math.min(3.5, Math.max(0.8, +(prev + delta).toFixed(2))));
  };

  const handleFitFull = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleFillFrame = () => {
    if (!imgRef.current || !containerRef.current) return;
    const naturalW = imgRef.current.naturalWidth || 1;
    const naturalH = imgRef.current.naturalHeight || 1;
    const containerRect = containerRef.current.getBoundingClientRect();
    const frameW = containerRect.width;
    const frameH = containerRect.height;
    const fitScale = Math.min(frameW / naturalW, frameH / naturalH);
    const coverScale = Math.max(frameW / naturalW, frameH / naturalH);
    if (fitScale > 0) {
      const targetZoom = Math.min(3.5, +(coverScale / fitScale).toFixed(2));
      setZoom(targetZoom);
      setOffset({ x: 0, y: 0 });
    }
  };

  // Export cropped canvas
  const handleApply = () => {
    if (!imgRef.current || !containerRef.current) return;

    const [rw, rh] = ratio === "16:9" ? [16, 9] : [9, 16];
    const targetW = ratio === "16:9" ? 1920 : 1080;
    const targetH = Math.round((targetW * rh) / rw);

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const containerRect = containerRef.current.getBoundingClientRect();
    const frameW = containerRect.width;
    const frameH = containerRect.height;

    const img = imgRef.current;
    const naturalW = img.naturalWidth || targetW;
    const naturalH = img.naturalHeight || targetH;

    // Calculate scale factor from preview frame to export canvas
    const exportScale = targetW / frameW;

    // Base fit scaling in container (full image visible on load, no cropping on top)
    const fitScale = Math.min(frameW / naturalW, frameH / naturalH);
    const displayedW = naturalW * fitScale * zoom;
    const displayedH = naturalH * fitScale * zoom;

    const displayedX = (frameW - displayedW) / 2 + offset.x;
    const displayedY = (frameH - displayedH) / 2 + offset.y;

    // Ambient background to fill letterbox bars seamlessly
    ctx.save();
    ctx.filter = "blur(32px) brightness(0.4)";
    const bgCoverScale = Math.max(targetW / naturalW, targetH / naturalH);
    const bgW = naturalW * bgCoverScale * 1.15;
    const bgH = naturalH * bgCoverScale * 1.15;
    ctx.drawImage(img, (targetW - bgW) / 2, (targetH - bgH) / 2, bgW, bgH);
    ctx.restore();

    // Render user's positioned photo
    ctx.drawImage(
      img,
      displayedX * exportScale,
      displayedY * exportScale,
      displayedW * exportScale,
      displayedH * exportScale
    );

    const croppedDataUrl = canvas.toDataURL("image/jpeg", 0.92);
    onApplyCrop({
      device,
      ratio,
      dataUrl: croppedDataUrl,
    });
    onClose();
  };

  if (!isOpen) return null;

  const isLandscape = ratio === "16:9";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "rgba(0, 0, 0, 0.85)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cropper-title"
    >
      <div
        style={{
          width: "100%",
          maxWidth: "680px",
          background: "#16161a",
          borderRadius: "20px",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          boxShadow: "0 24px 64px rgba(0,0,0,0.85)",
          display: "flex",
          flexDirection: "column",
          maxHeight: "90vh",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "16px 20px",
            background: "#16161a",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h3
              id="cropper-title"
              style={{
                margin: 0,
                fontSize: "1.1rem",
                fontWeight: 600,
                fontFamily: "var(--font-ui)",
                color: "#ffffff",
              }}
            >
              Crop Cover Photo
            </h3>
            <p
              style={{
                margin: "2px 0 0",
                fontSize: "var(--type-ui-xs)",
                color: "rgba(255, 255, 255, 0.65)",
              }}
            >
              Background for the sealed letter box opening scene
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cropper"
            style={{
              background: "transparent",
              border: "none",
              color: "rgba(255, 255, 255, 0.75)",
              cursor: "pointer",
              padding: "8px",
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Controls bar */}
        <div
          style={{
            padding: "12px 20px",
            background: "#1a1a20",
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Device Tabs */}
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <span
              style={{
                fontSize: "var(--type-ui-xs)",
                color: "rgba(255, 255, 255, 0.75)",
                marginRight: "4px",
              }}
            >
              Apply to:
            </span>
            <button
              type="button"
              onClick={() => handleDeviceChange("desktop")}
              style={{
                padding: "6px 14px",
                borderRadius: "8px",
                border: "1px solid",
                borderColor:
                  device === "desktop"
                    ? "var(--theme-accent, #c5975c)"
                    : "rgba(255,255,255,0.18)",
                background:
                  device === "desktop"
                    ? "rgba(184, 137, 79, 0.25)"
                    : "rgba(255, 255, 255, 0.06)",
                color:
                  device === "desktop"
                    ? "#f7d9aa"
                    : "rgba(255, 255, 255, 0.85)",
                fontSize: "var(--type-ui-xs)",
                fontWeight: device === "desktop" ? 600 : 400,
                cursor: "pointer",
              }}
            >
              💻 Desktop
            </button>
            <button
              type="button"
              onClick={() => handleDeviceChange("mobile")}
              style={{
                padding: "6px 14px",
                borderRadius: "8px",
                border: "1px solid",
                borderColor:
                  device === "mobile"
                    ? "var(--theme-accent, #c5975c)"
                    : "rgba(255,255,255,0.18)",
                background:
                  device === "mobile"
                    ? "rgba(184, 137, 79, 0.25)"
                    : "rgba(255, 255, 255, 0.06)",
                color:
                  device === "mobile"
                    ? "#f7d9aa"
                    : "rgba(255, 255, 255, 0.85)",
                fontSize: "var(--type-ui-xs)",
                fontWeight: device === "mobile" ? 600 : 400,
                cursor: "pointer",
              }}
            >
              📱 Mobile
            </button>
          </div>

          {/* Ratio Selector */}
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <span
              style={{
                fontSize: "var(--type-ui-xs)",
                color: "rgba(255, 255, 255, 0.75)",
                marginRight: "4px",
              }}
            >
              Aspect Ratio:
            </span>
            <button
              type="button"
              onClick={() => {
                setRatio("16:9");
                handleReset();
              }}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid",
                borderColor:
                  ratio === "16:9"
                    ? "var(--theme-accent, #c5975c)"
                    : "rgba(255,255,255,0.18)",
                background:
                  ratio === "16:9"
                    ? "rgba(184, 137, 79, 0.25)"
                    : "rgba(255, 255, 255, 0.06)",
                color:
                  ratio === "16:9"
                    ? "#f7d9aa"
                    : "rgba(255, 255, 255, 0.85)",
                fontSize: "var(--type-ui-xs)",
                fontWeight: ratio === "16:9" ? 600 : 400,
                cursor: "pointer",
              }}
            >
              16:9 Landscape
            </button>
            <button
              type="button"
              onClick={() => {
                setRatio("9:16");
                handleReset();
              }}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid",
                borderColor:
                  ratio === "9:16"
                    ? "var(--theme-accent, #c5975c)"
                    : "rgba(255,255,255,0.18)",
                background:
                  ratio === "9:16"
                    ? "rgba(184, 137, 79, 0.25)"
                    : "rgba(255, 255, 255, 0.06)",
                color:
                  ratio === "9:16"
                    ? "#f7d9aa"
                    : "rgba(255, 255, 255, 0.85)",
                fontSize: "var(--type-ui-xs)",
                fontWeight: ratio === "9:16" ? 600 : 400,
                cursor: "pointer",
              }}
            >
              9:16 Portrait
            </button>
          </div>
        </div>

        {/* Viewport Frame */}
        <div
          style={{
            flex: 1,
            minHeight: "360px",
            background: "#0a0a0c",
            display: "grid",
            placeItems: "center",
            padding: "20px",
            overflow: "hidden",
            userSelect: "none",
          }}
          onWheel={handleWheel}
        >
          <div
            ref={containerRef}
            style={{
              position: "relative",
              width: isLandscape ? "min(100%, 520px)" : "min(100%, 250px)",
              aspectRatio: isLandscape ? "16 / 9" : "9 / 16",
              borderRadius: "14px",
              overflow: "hidden",
              border: "2px solid var(--theme-accent, var(--color-accent))",
              boxShadow: "0 12px 40px rgba(0,0,0,0.8), 0 0 20px rgba(184,137,79,0.2)",
              cursor: isDragging ? "grabbing" : "grab",
              touchAction: "none",
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          >
            {/* Ambient background for cinema-grade presentation */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc}
              alt=""
              draggable={false}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "blur(24px) brightness(0.35)",
                transform: "scale(1.2)",
                pointerEvents: "none",
              }}
            />

            {/* The Main Image — objectFit contain ensures full image loads without top cropping */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop preview"
              draggable={false}
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: "100%",
                height: "100%",
                objectFit: "contain",
                transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                transformOrigin: "center center",
                pointerEvents: "none",
              }}
            />

            {/* Subtle Letterbox & Envelope Guide */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background:
                  "radial-gradient(circle at center, rgba(14,14,14,0.2) 0%, rgba(10,10,10,0.55) 100%)",
              }}
            >
              <div
                style={{
                  padding: "4px 10px",
                  borderRadius: "999px",
                  background: "rgba(0,0,0,0.5)",
                  backdropFilter: "blur(4px)",
                  fontSize: "10px",
                  fontFamily: "var(--font-display), serif",
                  color: "var(--theme-accent, #c5975c)",
                  marginBottom: "8px",
                  letterSpacing: "0.04em",
                }}
              >
                For {recipientName}
              </div>
              <div
                style={{
                  width: isLandscape ? "120px" : "110px",
                  height: isLandscape ? "75px" : "70px",
                  borderRadius: "6px",
                  border: "1.5px dashed rgba(255, 255, 255, 0.5)",
                  background: "rgba(255, 255, 255, 0.08)",
                  display: "grid",
                  placeItems: "center",
                  fontSize: "9px",
                  color: "rgba(255, 255, 255, 0.8)",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Letter Box
              </div>
            </div>
          </div>
        </div>

        {/* Zoom & Quick Framing footer */}
        <div
          style={{
            padding: "14px 20px",
            background: "#1a1a20",
            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "14px",
            flexWrap: "wrap",
          }}
        >
          {/* Zoom slider & presets */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1, minWidth: "240px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "var(--type-ui-xs)", color: "rgba(255, 255, 255, 0.75)", fontWeight: 500 }}>
              Zoom:
            </span>
            <input
              type="range"
              min="0.8"
              max="3.5"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              style={{
                width: "120px",
                accentColor: "var(--theme-accent, #c5975c)",
                cursor: "pointer",
              }}
            />
            <span
              style={{
                fontSize: "var(--type-ui-xs)",
                color: "#ffffff",
                fontWeight: 600,
                minWidth: "36px",
                textAlign: "right",
              }}
            >
              {Math.round(zoom * 100)}%
            </span>

            <button
              type="button"
              onClick={handleFitFull}
              title="Show full photo without any crop"
              style={{
                padding: "4px 8px",
                fontSize: "var(--type-ui-xs)",
                minHeight: "28px",
                borderRadius: "6px",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                background: zoom === 1 ? "rgba(184, 137, 79, 0.25)" : "rgba(255, 255, 255, 0.08)",
                color: zoom === 1 ? "#f7d9aa" : "#ffffff",
                cursor: "pointer",
              }}
            >
              Fit Full
            </button>

            <button
              type="button"
              onClick={handleFillFrame}
              title="Zoom to fill the entire crop frame"
              style={{
                padding: "4px 8px",
                fontSize: "var(--type-ui-xs)",
                minHeight: "28px",
                borderRadius: "6px",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                background: "rgba(255, 255, 255, 0.08)",
                color: "#ffffff",
                cursor: "pointer",
              }}
            >
              Fill Frame
            </button>

            <button
              type="button"
              onClick={handleReset}
              style={{
                padding: "4px 8px",
                fontSize: "var(--type-ui-xs)",
                minHeight: "28px",
                borderRadius: "6px",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                background: "rgba(255, 255, 255, 0.08)",
                color: "#ffffff",
                cursor: "pointer",
              }}
            >
              Reset
            </button>
          </div>

          {/* Action buttons */}
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                minHeight: "38px",
                padding: "0 18px",
                borderRadius: "8px",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                background: "rgba(255, 255, 255, 0.08)",
                color: "#ffffff",
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-sm)",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              style={{
                minHeight: "38px",
                padding: "0 20px",
                borderRadius: "999px",
                border: "none",
                background: "var(--theme-accent, #c5975c)",
                color: "#0e0e10",
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-sm)",
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 4px 14px rgba(184, 137, 79, 0.35)",
              }}
            >
              Save {device === "desktop" ? "Desktop" : "Mobile"} Crop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
