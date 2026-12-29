"use client";

import { useMemo, useState } from "react";

const RELATIONS = [
  "Girlfriend",
  "Boyfriend",
  "Wife",
  "Husband",
  "Best Friend",
  "Mother",
  "Father",
  "Sister",
  "Brother",
  "Friend",
  "Family",
] as const;

export default function NewYearCreator() {
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<string>("Best Friend");
  const [created, setCreated] = useState(false);
  const [copied, setCopied] = useState(false);

  const link = useMemo(() => {
    const params = new URLSearchParams({
      name: name.trim() || "Someone who loves you",
      relation,
    });
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://wishmint.in";
    return `${origin}/new-year/wish?${params.toString()}`;
  }, [name, relation]);

  const whatsappShare = `https://wa.me/?text=${encodeURIComponent(
    `I made a little New Year surprise for you. Open it when you have a quiet minute: ${link}`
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

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.96)",
        borderRadius: 24,
        padding: "28px 24px",
        boxShadow: "0 24px 60px rgba(10, 18, 60, 0.35)",
        color: "#1d2440",
      }}
    >
      <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>
        Your name
      </label>
      <input
        value={name}
        onChange={(event) => {
          setName(event.target.value.slice(0, 40));
          setCreated(false);
        }}
        placeholder="e.g. Aarav"
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "14px 16px",
          borderRadius: 14,
          border: "1.5px solid #d7dcf2",
          fontSize: 16,
          marginBottom: 18,
          background: "#fbfcff",
          color: "#1d2440",
        }}
      />

      <label style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>
        Who is it for?
      </label>
      <select
        value={relation}
        onChange={(event) => {
          setRelation(event.target.value);
          setCreated(false);
        }}
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "14px 16px",
          borderRadius: 14,
          border: "1.5px solid #d7dcf2",
          fontSize: 16,
          marginBottom: 22,
          background: "#fbfcff",
          color: "#1d2440",
        }}
      >
        {RELATIONS.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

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
        Create my New Year surprise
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
              background: "#eef1ff",
              fontSize: 13,
              wordBreak: "break-all",
              color: "#2c3560",
            }}
          >
            {link}
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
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
            <a
              href={whatsappShare}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                flex: "1 1 140px",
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
          </div>
          <p style={{ margin: "14px 0 0", fontSize: 14, color: "#5a6285" }}>
            Send it on 31 December for the full countdown feeling, or right
            now — it works either way.
          </p>
        </div>
      ) : null}
    </div>
  );
}
