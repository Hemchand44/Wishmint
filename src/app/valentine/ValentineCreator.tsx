"use client";

import { useMemo, useState } from "react";

export default function ValentineCreator() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");
  const [secret, setSecret] = useState("");
  const [created, setCreated] = useState(false);
  const [copied, setCopied] = useState(false);

  const link = useMemo(() => {
    const params = new URLSearchParams({
      from: from.trim() || "Someone who loves you",
      to: to.trim() || "you",
    });
    if (message.trim()) params.set("msg", message.trim().slice(0, 280));
    if (secret.trim()) params.set("secret", secret.trim().slice(0, 140));
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://wishmint.in";
    return `${origin}/valentine/for-you?${params.toString()}`;
  }, [from, to, message, secret]);

  const whatsappShare = `https://wa.me/?text=${encodeURIComponent(
    `I made a little Valentine surprise for you ❤️ Open it when you have a quiet minute: ${link}`
  )}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px 16px",
    borderRadius: 14,
    border: "1.5px solid #f3c6d8",
    fontSize: 16,
    marginBottom: 18,
    background: "#fffafc",
    color: "#43182b",
  };
  const labelStyle: React.CSSProperties = {
    display: "block",
    fontWeight: 600,
    marginBottom: 8,
  };

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.97)",
        borderRadius: 24,
        padding: "28px 24px",
        boxShadow: "0 24px 60px rgba(120, 20, 60, 0.28)",
        color: "#43182b",
      }}
    >
      <label style={labelStyle}>Your name</label>
      <input
        value={from}
        onChange={(event) => {
          setFrom(event.target.value.slice(0, 40));
          setCreated(false);
        }}
        placeholder="e.g. Aarav"
        style={inputStyle}
      />

      <label style={labelStyle}>Their name</label>
      <input
        value={to}
        onChange={(event) => {
          setTo(event.target.value.slice(0, 40));
          setCreated(false);
        }}
        placeholder="e.g. Priya"
        style={inputStyle}
      />

      <label style={labelStyle}>A small message (optional)</label>
      <textarea
        value={message}
        onChange={(event) => {
          setMessage(event.target.value.slice(0, 280));
          setCreated(false);
        }}
        placeholder="One line only you could write…"
        rows={3}
        style={{ ...inputStyle, resize: "vertical" }}
      />

      <label style={labelStyle}>A secret line to scratch open (optional)</label>
      <input
        value={secret}
        onChange={(event) => {
          setSecret(event.target.value.slice(0, 140));
          setCreated(false);
        }}
        placeholder="Hidden under a scratch card…"
        style={{ ...inputStyle, marginBottom: 22 }}
      />

      <button
        type="button"
        onClick={() => setCreated(true)}
        style={{
          width: "100%",
          padding: "16px 20px",
          borderRadius: 999,
          border: "none",
          background: "linear-gradient(135deg, #e75480, #b83a6e)",
          color: "#fff",
          fontSize: 17,
          fontWeight: 700,
          cursor: "pointer",
          boxShadow: "0 12px 28px rgba(184, 58, 110, 0.35)",
        }}
      >
        Create my free Valentine surprise
      </button>

      {created ? (
        <div style={{ marginTop: 22 }}>
          <p style={{ margin: "0 0 10px", fontWeight: 600 }}>
            Your surprise link is ready
          </p>
          <p
            style={{
              margin: "0 0 14px",
              padding: "12px 14px",
              borderRadius: 12,
              background: "#fdf0f5",
              fontSize: 13,
              wordBreak: "break-all",
              color: "#6d2444",
            }}
          >
            {link}
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a
              href={whatsappShare}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                flex: "1 1 160px",
                padding: "13px 16px",
                borderRadius: 999,
                background: "#128c7e",
                color: "#fff",
                fontWeight: 700,
                fontSize: 15,
                textAlign: "center",
                textDecoration: "none",
              }}
            >
              Share on WhatsApp
            </a>
            <button
              type="button"
              onClick={copyLink}
              style={{
                flex: "1 1 140px",
                padding: "13px 16px",
                borderRadius: 999,
                border: "1.5px solid #b83a6e",
                background: "#fff",
                color: "#b83a6e",
                fontWeight: 700,
                fontSize: 15,
                cursor: "pointer",
              }}
            >
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
          <p style={{ margin: "14px 0 0", fontSize: 14, color: "#8a5a70" }}>
            They open an envelope, tap to fill a heart, pop five reasons,
            scratch your secret line, pick a promise, then read your letter —
            and can reply back. No app, no account, it opens in their browser.
          </p>
        </div>
      ) : null}
    </div>
  );
}
