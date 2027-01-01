"use client";

// ============================================================
// SorryFilm — a genuinely different film experience, built
// from the owner's reference video flow:
//   cute plea (with a playful "ERROR" if refused) → sealed
//   envelope → sorry note (+ voice) → memories scrapbook →
//   gift box tap → long letter → hug finale + reply.
// Lazy-loaded only for occasion === "sorry" (see PublicFilm /
// LiveFilmPreview) so birthday films never download this code.
// Light CSS effects only — no canvas, no fireworks.
// ============================================================

import { useState } from "react";
import type { FilmGift } from "@/lib/gifts";
import type { MockGift } from "@/lib/mock/gift-aarav";

type Gift = FilmGift | MockGift;

const CSS = `
.sf-root{position:relative;height:100%;overflow:hidden;background:linear-gradient(180deg,#fff3f6,#ffe3ec 55%,#ffd9e4);font-family:Georgia,'Times New Roman',serif;color:#5b2a35}
.sf-petals i{position:absolute;top:-4%;width:14px;height:18px;background:#ffb7c9;border-radius:80% 0 80% 0;opacity:.55;animation:sf-fall linear infinite}
@keyframes sf-fall{to{transform:translateY(115vh) rotate(300deg)}}
.sf-scene{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px 24px;text-align:center;overflow-y:auto}
.sf-card{background:rgba(255,255,255,.82);border:1px solid #f3c3d0;border-radius:24px;padding:26px 22px;max-width:360px;width:100%;box-shadow:0 18px 40px rgba(160,70,95,.16)}
.sf-btn{display:inline-block;border:0;cursor:pointer;border-radius:999px;padding:13px 26px;font-size:16px;font-family:inherit;background:#d94f70;color:#fff;box-shadow:0 8px 20px rgba(217,79,112,.35)}
.sf-btn:active{transform:scale(.97)}
.sf-btn-ghost{background:#fff;color:#b03a57;border:1.5px solid #efb3c4;box-shadow:none}
.sf-row{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:18px}
.sf-title{font-size:30px;line-height:1.2;margin:0 0 10px}
.sf-text{font-size:17px;line-height:1.55;margin:0}
.sf-dots{position:absolute;bottom:14px;left:0;right:0;display:flex;gap:7px;justify-content:center;z-index:3}
.sf-dots i{width:8px;height:8px;border-radius:50%;background:#e8a7ba}
.sf-dots i.on{background:#d94f70;transform:scale(1.25)}
.sf-panda{position:relative;width:132px;height:118px;margin:0 auto 14px}
.sf-panda .ear{position:absolute;top:2px;width:38px;height:38px;border-radius:50%;background:#4a3340}
.sf-panda .ear.l{left:8px}.sf-panda .ear.r{right:8px}
.sf-panda .face{position:absolute;inset:14px 6px 0;background:#fff;border:2px solid #f0c9d4;border-radius:50%}
.sf-panda .eye{position:absolute;top:44px;width:26px;height:32px;border-radius:50%;background:#4a3340;transform:rotate(18deg)}
.sf-panda .eye.l{left:28px}.sf-panda .eye.r{right:28px;transform:rotate(-18deg)}
.sf-panda .eye::after{content:"";position:absolute;top:8px;left:8px;width:9px;height:9px;border-radius:50%;background:#fff}
.sf-panda .nose{position:absolute;top:66px;left:50%;transform:translateX(-50%);width:14px;height:9px;border-radius:50%;background:#4a3340}
.sf-panda .mouth{position:absolute;top:82px;left:50%;transform:translateX(-50%);width:26px;height:13px;border:3px solid #b03a57;border-top:0;border-left-color:transparent;border-right-color:transparent;border-radius:0 0 26px 26px}
.sf-panda.sad .mouth{transform:translateX(-50%) rotate(180deg);top:86px}
.sf-panda .cheek{position:absolute;top:66px;width:20px;height:12px;border-radius:50%;background:#ffc2d1;opacity:.9}
.sf-panda .cheek.l{left:16px}.sf-panda .cheek.r{right:16px}
.sf-envelope{position:relative;width:250px;height:165px;margin:10px auto 18px;background:#fff;border:2px solid #efb3c4;border-radius:14px;overflow:hidden}
.sf-envelope::before{content:"";position:absolute;inset:0;background:linear-gradient(160deg,transparent 49%,#f7cdd9 50%,transparent 51%),linear-gradient(-160deg,transparent 49%,#f7cdd9 50%,transparent 51%)}
.sf-seal{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);width:52px;height:52px;border-radius:50%;background:#c22f4e;color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 6px 16px rgba(194,47,78,.4)}
.sf-collage{display:grid;grid-template-columns:1fr 1fr;gap:14px;width:100%;max-width:370px;margin:14px 0}
.sf-polaroid{background:#fff;padding:8px 8px 22px;border-radius:6px;box-shadow:0 10px 24px rgba(160,70,95,.18)}
.sf-polaroid img{width:100%;height:118px;object-fit:cover;border-radius:4px;display:block}
.sf-polaroid figcaption{font-size:13px;margin-top:7px;color:#7a4553}
.sf-gift{font-size:96px;line-height:1;cursor:pointer;background:none;border:0;animation:sf-wiggle 1.6s ease-in-out infinite}
@keyframes sf-wiggle{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) scale(1.04)}}
.sf-letter{text-align:left;white-space:pre-wrap;font-size:16.5px;line-height:1.65;max-height:46dvh;overflow-y:auto}
.sf-error{font-family:ui-monospace,monospace;background:#2b1220;color:#ff8fab;border-radius:18px;padding:30px 22px;max-width:340px;width:100%}
.sf-emoji{display:flex;gap:10px;justify-content:center;margin:14px 0}
.sf-emoji button{font-size:28px;background:#fff;border:1.5px solid #efb3c4;border-radius:50%;width:54px;height:54px;cursor:pointer}
.sf-emoji button.on{border-color:#d94f70;transform:scale(1.12)}
.sf-input{width:100%;box-sizing:border-box;border:1.5px solid #efb3c4;border-radius:14px;padding:12px;font-family:inherit;font-size:15px;margin-bottom:12px}
@media (prefers-reduced-motion:reduce){.sf-petals i,.sf-gift{animation:none}}
`;

const PETALS = [6, 18, 30, 44, 57, 69, 80, 90, 97];

export function SorryFilm({ gift }: { gift: Gift }) {
  const [scene, setScene] = useState(0);
  const [refused, setRefused] = useState(false);
  const [boxOpen, setBoxOpen] = useState(false);
  const [emoji, setEmoji] = useState("");
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState(false);
  const name = gift.recipientName?.trim() || "Bestie";
  const first = name.split(/\s+/)[0];
  const note =
    gift.memories?.[0] ||
    "I know I may have hurt you, and I'm truly sorry. I never wanted to make you feel bad.";
  const letter =
    gift.letter?.trim() ||
    `${first},\n\nI'm not asking you to forget everything instantly. I just hope we can talk and understand each other.\n\nI'm sorry. I'll try to understand your feelings better. Whenever you're ready, I'm here to talk.`;
  const slug = "slug" in gift ? gift.slug : undefined;

  async function sendReply() {
    if (!emoji && !reply.trim()) return;
    if (slug && slug !== "sorry-demo") {
      try {
        await fetch(`/api/gifts/${encodeURIComponent(slug)}/reply`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ emoji, message: reply.trim() }),
        });
      } catch {
        /* reply is best-effort; never block the finale */
      }
    }
    setSent(true);
  }

  return (
    <div className="sf-root">
      <style>{CSS}</style>
      <div className="sf-petals" aria-hidden>
        {PETALS.map((left, i) => (
          <i
            key={left}
            style={{
              left: `${left}%`,
              animationDuration: `${9 + i * 1.7}s`,
              animationDelay: `${i * 1.3}s`,
            }}
          />
        ))}
      </div>

      {refused ? (
        <section className="sf-scene">
          <div className="sf-error">
            <p style={{ fontSize: 42, margin: "0 0 8px", letterSpacing: 4 }}>ERROR</p>
            <p style={{ margin: "0 0 18px", lineHeight: 1.5 }}>
              Ye option available nahi hai {first} ji. Sunna to padega.
            </p>
            <button className="sf-btn" onClick={() => setRefused(false)}>
              BACK →
            </button>
          </div>
        </section>
      ) : scene === 0 ? (
        <section className="sf-scene">
          <div className="sf-panda sad" aria-hidden>
            <span className="ear l" /><span className="ear r" />
            <span className="face">
              <span className="eye l" /><span className="eye r" />
              <span className="cheek l" /><span className="cheek r" />
              <span className="nose" /><span className="mouth" />
            </span>
          </div>
          <h1 className="sf-title">Hoii suno naa!!</h1>
          <p className="sf-text">Mujhe kuch bolna hai, {first}…</p>
          <div className="sf-row">
            <button className="sf-btn" onClick={() => setScene(1)}>Ha bolo →</button>
            <button className="sf-btn sf-btn-ghost" onClick={() => setRefused(true)}>
              Mujhe nhi sunna →
            </button>
          </div>
        </section>
      ) : scene === 1 ? (
        <section className="sf-scene">
          <div className="sf-envelope" aria-hidden>
            <span className="sf-seal">♥</span>
          </div>
          <h2 className="sf-title">Hey {first}…</h2>
          <p className="sf-text">
            Can you give me one little chance to make things right?
          </p>
          <div className="sf-row">
            <button className="sf-btn" onClick={() => setScene(2)}>Open my letter</button>
          </div>
        </section>
      ) : scene === 2 ? (
        <section className="sf-scene">
          <div className="sf-card">
            <div className="sf-panda sad" aria-hidden>
              <span className="ear l" /><span className="ear r" />
              <span className="face">
                <span className="eye l" /><span className="eye r" />
                <span className="cheek l" /><span className="cheek r" />
                <span className="nose" /><span className="mouth" />
              </span>
            </div>
            <p className="sf-text">{note}</p>
            {gift.voiceSrc ? (
              <audio controls src={gift.voiceSrc} style={{ width: "100%", marginTop: 16 }} />
            ) : null}
            <div className="sf-row">
              <button className="sf-btn" onClick={() => setScene(3)}>Next →</button>
            </div>
          </div>
        </section>
      ) : scene === 3 ? (
        <section className="sf-scene" style={{ justifyContent: "flex-start" }}>
          <h2 className="sf-title" style={{ marginTop: 18 }}>Our silly moments</h2>
          <p className="sf-text">Our smiles and memories I treasure.</p>
          <div className="sf-collage">
            {(gift.photos.length ? gift.photos : []).slice(0, 8).map((p, i) => (
              <figure
                className="sf-polaroid"
                key={p.id}
                style={{ transform: `rotate(${i % 2 ? 2.4 : -2.4}deg)`, margin: 0 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt={p.caption || "A memory together"} loading="lazy" />
                <figcaption>{p.caption || "Us, on a better day"}</figcaption>
              </figure>
            ))}
          </div>
          {gift.memories?.[1] ? <p className="sf-text">{gift.memories[1]}</p> : null}
          <div className="sf-row">
            <button className="sf-btn" onClick={() => setScene(4)}>Next →</button>
          </div>
        </section>
      ) : scene === 4 ? (
        <section className="sf-scene">
          <h2 className="sf-title">{boxOpen ? "For you" : `Tap on the box, ${first}`}</h2>
          <p className="sf-text">A little gift filled with a big SORRY!</p>
          <button
            className="sf-gift"
            aria-label="Open the gift box"
            onClick={() => setBoxOpen(true)}
          >
            {boxOpen ? "💌" : "🎁"}
          </button>
          {boxOpen ? (
            <div className="sf-card">
              <p className="sf-text">
                {gift.secretMessage ||
                  "You matter more to me than my pride ever will. I'm sorry."}
              </p>
              {gift.promiseOptions?.length ? (
                <p className="sf-text" style={{ marginTop: 12 }}>
                  My promise: {gift.promiseOptions[0]}
                </p>
              ) : null}
              <div className="sf-row">
                <button className="sf-btn" onClick={() => setScene(5)}>Next →</button>
              </div>
            </div>
          ) : null}
        </section>
      ) : scene === 5 ? (
        <section className="sf-scene">
          <div className="sf-card">
            <div className="sf-letter">{letter}</div>
            <div className="sf-row">
              <button className="sf-btn" onClick={() => setScene(6)}>Next →</button>
            </div>
          </div>
        </section>
      ) : (
        <section className="sf-scene" style={{ justifyContent: "flex-start" }}>
          <div style={{ display: "flex", marginTop: 14 }} aria-hidden>
            <div className="sf-panda" style={{ transform: "rotate(-7deg)", marginRight: -34 }}>
              <span className="ear l" /><span className="ear r" />
              <span className="face">
                <span className="eye l" /><span className="eye r" />
                <span className="cheek l" /><span className="cheek r" />
                <span className="nose" /><span className="mouth" />
              </span>
            </div>
            <div className="sf-panda" style={{ transform: "rotate(7deg)" }}>
              <span className="ear l" /><span className="ear r" />
              <span className="face">
                <span className="eye l" /><span className="eye r" />
                <span className="cheek l" /><span className="cheek r" />
                <span className="nose" /><span className="mouth" />
              </span>
            </div>
          </div>
          <h2 className="sf-title">I&apos;m sorry, {first}</h2>
          <p className="sf-text">
            {gift.memories?.[2] ||
              "Whenever you're ready, I'm here to talk. No pressure, no hurry."}
          </p>
          {sent ? (
            <p className="sf-text" style={{ marginTop: 16 }}>Reply bhej diya. Thank you for listening.</p>
          ) : (
            <div className="sf-card" style={{ marginTop: 18 }}>
              <p className="sf-text">Kuch kehna hai?</p>
              <div className="sf-emoji" role="group" aria-label="Choose an emoji">
                {["🥺", "❤️", "🤗", "😊"].map((e) => (
                  <button
                    key={e}
                    className={emoji === e ? "on" : ""}
                    aria-pressed={emoji === e}
                    onClick={() => setEmoji(emoji === e ? "" : e)}
                  >
                    {e}
                  </button>
                ))}
              </div>
              <input
                className="sf-input"
                value={reply}
                onChange={(e) => setReply(e.target.value.slice(0, 200))}
                placeholder="Ek line likh do…"
              />
              <button className="sf-btn" onClick={sendReply}>Reply bhejo</button>
            </div>
          )}
          <div className="sf-row">
            <a className="sf-btn sf-btn-ghost" href="/studio?occasion=sorry">
              Tum bhi bhejo
            </a>
            <button
              className="sf-btn sf-btn-ghost"
              onClick={() => {
                setScene(0);
                setBoxOpen(false);
                setSent(false);
              }}
            >
              START AGAIN
            </button>
          </div>
        </section>
      )}

      <div className="sf-dots" aria-hidden>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <i key={i} className={!refused && i === scene ? "on" : ""} />
        ))}
      </div>
    </div>
  );
}
