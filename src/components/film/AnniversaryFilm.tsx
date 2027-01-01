"use client";

// ============================================================
// AnniversaryFilm — rich storybook film in the same reference
// type as the sorry/valentine films, with its own anniversary
// feeling: panda couple plea "aaj kuch khaas hai" (playful
// ERROR if refused) -> sealed envelope "ek saal, aur har din
// tum" -> dil ki baat note (+ voice) -> "hamara ek saal"
// memories scrapbook -> gift box tap secret/promise -> long
// letter -> Happy Anniversary hug finale + reply. Full-bleed
// generated watercolor artwork, script typography, light CSS
// animations only. Lazy-loaded only for occasion ===
// "anniversary" so other films never download this code/art.
// ============================================================

import { useEffect, useRef, useState } from "react";
import type { FilmGift } from "@/lib/gifts";
import type { MockGift } from "@/lib/mock/gift-aarav";
import { nyHand, nyScript } from "@/app/new-year/fonts";

type Gift = FilmGift | MockGift;

const ART = {
  panda: "/anniversary-film/panda-couple.webp",
  envelope: "/anniversary-film/envelope.webp",
  giftbox: "/anniversary-film/giftbox.webp",
  hug: "/anniversary-film/hug.webp",
};

const CSS = `
.af-root{position:relative;height:100%;overflow:hidden;background:#fdeef2;color:#5b2a35;font-family:Georgia,'Times New Roman',serif}
.af-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center bottom;animation:af-zoom 14s ease-in-out infinite alternate}
@keyframes af-zoom{from{transform:scale(1)}to{transform:scale(1.06)}}
.af-veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,243,246,.88),rgba(255,243,246,.25) 38%,transparent 55%,rgba(255,227,236,.55))}
.af-scene{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:34px 22px 54px;text-align:center;overflow-y:auto;animation:af-in .7s ease both}
@keyframes af-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.af-script{font-family:var(--ny-script),cursive;font-weight:400}
.af-hand{font-family:var(--ny-hand),cursive}
.af-title{font-size:clamp(38px,11vw,54px);line-height:1.12;margin:0;color:#7c2440;text-shadow:0 2px 0 #fff,0 6px 24px rgba(255,255,255,.9)}
.af-sub{font-size:clamp(20px,5.6vw,26px);line-height:1.35;margin:10px 0 0;color:#8a3a52;text-shadow:0 1px 0 #fff}
.af-spacer{flex:1}
.af-btn{display:inline-block;border:0;cursor:pointer;border-radius:999px;padding:15px 30px;font-size:19px;background:linear-gradient(180deg,#e75d81,#cf3c63);color:#fff;box-shadow:0 10px 26px rgba(207,60,99,.45),inset 0 1px 0 rgba(255,255,255,.5);transition:transform .15s}
.af-btn:hover{transform:translateY(-2px) scale(1.02)}
.af-btn:active{transform:scale(.96)}
.af-btn-ghost{background:rgba(255,255,255,.92);color:#b03a57;border:2px solid #efb3c4;box-shadow:0 8px 20px rgba(176,58,87,.18)}
.af-row{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:16px;position:relative;z-index:2}
.af-petals i{position:absolute;top:-4%;width:15px;height:19px;background:radial-gradient(circle at 35% 35%,#ffd3df,#ff9fb8);border-radius:80% 0 80% 0;opacity:.75;animation:af-fall linear infinite;z-index:1;pointer-events:none}
@keyframes af-fall{to{transform:translateY(115vh) rotate(320deg)}}
.af-sparkles i{position:absolute;color:#e9b44c;font-style:normal;animation:af-twinkle 2.4s ease-in-out infinite;z-index:1;pointer-events:none;text-shadow:0 0 8px #ffe9b0}
@keyframes af-twinkle{0%,100%{opacity:.25;transform:scale(.8) rotate(0)}50%{opacity:1;transform:scale(1.25) rotate(25deg)}}
.af-hearts i{position:absolute;color:#ef7d9b;font-style:normal;animation:af-beat 1.8s ease-in-out infinite;z-index:1;pointer-events:none}
@keyframes af-beat{0%,100%{transform:scale(1)}30%{transform:scale(1.28)}45%{transform:scale(1.05)}}
.af-dots{position:absolute;bottom:16px;left:0;right:0;display:flex;gap:7px;justify-content:center;z-index:5}
.af-dots i{width:8px;height:8px;border-radius:50%;background:rgba(232,167,186,.8);box-shadow:0 1px 4px rgba(255,255,255,.8)}
.af-dots i.on{background:#cf3c63;transform:scale(1.3)}
.af-paper{background:linear-gradient(180deg,#fffaf2,#fff3e4);border:1px solid #ecd9bd;border-radius:6px;box-shadow:0 22px 48px rgba(122,69,83,.28);padding:30px 26px;max-width:370px;width:100%;position:relative}
.af-paper::before{content:"";position:absolute;inset:10px;border:1.5px dashed #e5b8c6;border-radius:4px;pointer-events:none}
.af-note{font-size:clamp(21px,5.8vw,26px);line-height:1.5;color:#6d3145;margin:0}
.af-error-word{font-family:Arial Black,Arial,sans-serif;font-weight:900;font-size:clamp(52px,16vw,76px);letter-spacing:2px;color:#3d1522;margin:6vh 0 4vh;text-shadow:3px 3px 0 #f3b8c9}
.af-scrap{background:radial-gradient(circle at 18% 8%,rgba(255,255,255,.16) 0 2px,transparent 3px),linear-gradient(180deg,#274b73,#1d3a5f 60%,#274b73);color:#fff}
.af-scrap .af-title{color:#ffe9f0;text-shadow:0 3px 14px rgba(0,0,0,.45)}
.af-ribbon{background:#fff8ec;color:#5b2a35;border-radius:4px;padding:10px 18px;box-shadow:0 10px 24px rgba(0,0,0,.35);transform:rotate(-1.2deg);max-width:350px}
.af-collage{width:100%;max-width:390px;margin:22px 0 6px;display:flex;flex-direction:column;gap:26px}
.af-polaroid{background:#fffdf7;padding:10px 10px 14px;border-radius:3px;box-shadow:0 16px 34px rgba(0,0,0,.42);position:relative;opacity:0;transform:translateY(34px) rotate(var(--tilt));transition:opacity .7s ease,transform .7s ease}
.af-polaroid.seen{opacity:1;transform:translateY(0) rotate(var(--tilt))}
.af-polaroid::before{content:"";position:absolute;top:-13px;left:50%;transform:translateX(-50%) rotate(-3deg);width:96px;height:26px;background:rgba(255,231,170,.82);box-shadow:0 2px 6px rgba(0,0,0,.18);border-left:2px dashed rgba(160,120,60,.35);border-right:2px dashed rgba(160,120,60,.35);z-index:2}
.af-polaroid img{width:100%;height:auto;max-height:300px;object-fit:cover;display:block;border-radius:2px}
.af-polaroid figcaption{font-size:19px;margin-top:9px;color:#7a4553}
.af-sticker{position:absolute;font-size:30px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35));z-index:3}
.af-giftwrap{position:relative;width:min(88vw,380px);cursor:pointer;background:none;border:0;padding:0;animation:af-wiggle 1.7s ease-in-out infinite}
.af-giftwrap img{width:100%;display:block;border-radius:18px;box-shadow:0 24px 50px rgba(122,69,83,.35)}
@keyframes af-wiggle{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg) scale(1.02)}}
.af-giftwrap.open{animation:af-pop .55s ease both}
@keyframes af-pop{0%{transform:scale(1)}40%{transform:scale(1.09) rotate(2deg)}100%{transform:scale(1.03)}}
.af-burst i{position:absolute;left:50%;top:42%;font-style:normal;font-size:26px;animation:af-burst 1.15s ease-out both;pointer-events:none;z-index:4}
@keyframes af-burst{from{transform:translate(-50%,-50%) scale(.4);opacity:1}to{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1.25) rotate(var(--rot));opacity:0}}
.af-letter{text-align:left;white-space:pre-wrap;font-size:clamp(20px,5.4vw,24px);line-height:1.62;color:#63303f;max-height:52dvh;overflow-y:auto;padding-right:4px}
.af-emoji{display:flex;gap:10px;justify-content:center;margin:14px 0}
.af-emoji button{font-size:28px;background:rgba(255,255,255,.95);border:2px solid #efb3c4;border-radius:50%;width:56px;height:56px;cursor:pointer;transition:transform .15s}
.af-emoji button.on{border-color:#cf3c63;transform:scale(1.16);box-shadow:0 8px 18px rgba(207,60,99,.35)}
.af-input{width:100%;box-sizing:border-box;border:2px solid #efb3c4;border-radius:16px;padding:13px 16px;font-family:inherit;font-size:17px;margin-bottom:12px;background:rgba(255,255,255,.95)}
.af-card{background:rgba(255,250,246,.94);border:1px solid #f3c3d0;border-radius:24px;padding:24px 22px;max-width:370px;width:100%;box-shadow:0 20px 44px rgba(160,70,95,.24);position:relative;z-index:2}
.af-env-open{animation:af-envopen 1s ease both}
@keyframes af-envopen{0%{transform:scale(1)}45%{transform:scale(1.05) translateY(-8px)}100%{transform:scale(1.02) translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.af-petals i,.af-giftwrap,.af-bg,.af-sparkles i,.af-hearts i{animation:none}.af-polaroid{opacity:1;transform:rotate(var(--tilt))}}
`;

const PETALS = [5, 16, 28, 41, 54, 66, 77, 88, 96];
const SPARKS = [
  { l: 8, t: 12, s: 18 }, { l: 86, t: 9, s: 22 }, { l: 14, t: 34, s: 14 },
  { l: 90, t: 38, s: 16 }, { l: 6, t: 58, s: 15 }, { l: 93, t: 64, s: 19 },
];
const HEARTS = [
  { l: 12, t: 22, s: 20 }, { l: 84, t: 26, s: 24 }, { l: 90, t: 52, s: 17 },
];
const BURST = [
  { dx: "-130px", dy: "-120px", rot: "-30deg", c: "💗" },
  { dx: "120px", dy: "-140px", rot: "25deg", c: "✨" },
  { dx: "-160px", dy: "-30px", rot: "-15deg", c: "🌸" },
  { dx: "160px", dy: "-20px", rot: "35deg", c: "💖" },
  { dx: "-70px", dy: "-170px", rot: "10deg", c: "⭐" },
  { dx: "70px", dy: "-180px", rot: "-20deg", c: "💗" },
  { dx: "0px", dy: "-200px", rot: "0deg", c: "🎀" },
];
const TILTS = ["-2.6deg", "2.2deg", "-1.8deg", "2.8deg", "-2.2deg", "1.7deg", "-2.9deg", "2.4deg"];
const STICKERS = ["🌸", "⭐", "💗", "🎀", "🌷", "✨", "💖", "🦋"];

function Decor() {
  return (
    <>
      <div className="af-petals" aria-hidden>
        {PETALS.map((left, i) => (
          <i key={left} style={{ left: `${left}%`, animationDuration: `${9 + i * 1.6}s`, animationDelay: `${i * 1.25}s` }} />
        ))}
      </div>
      <div className="af-sparkles" aria-hidden>
        {SPARKS.map((p, i) => (
          <i key={i} style={{ left: `${p.l}%`, top: `${p.t}%`, fontSize: p.s, animationDelay: `${i * 0.4}s` }}>✦</i>
        ))}
      </div>
      <div className="af-hearts" aria-hidden>
        {HEARTS.map((p, i) => (
          <i key={i} style={{ left: `${p.l}%`, top: `${p.t}%`, fontSize: p.s, animationDelay: `${i * 0.55}s` }}>♥</i>
        ))}
      </div>
    </>
  );
}

export function AnniversaryFilm({ gift }: { gift: Gift }) {
  const [scene, setScene] = useState(0);
  const [refused, setRefused] = useState(false);
  const [envOpen, setEnvOpen] = useState(false);
  const [boxOpen, setBoxOpen] = useState(false);
  const [emoji, setEmoji] = useState("");
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState(false);
  const collageRef = useRef<HTMLDivElement>(null);
  const name = gift.recipientName?.trim() || "Bestie";
  const first = name.split(/\s+/)[0];
  const note =
    gift.memories?.[0] ||
    "Ek saal ho gaya, aur har din tumne is zindagi ko pehle se zyada pyaara bana diya. Aaj bas wahi kehna hai jo roz dil mein rehta hai.";
  const letter =
    gift.letter?.trim() ||
    `${first},

Pehli mulaqat se lekar aaj tak, har yaad tumhaare saath hi khoobsurat lagi. Ek saal, aur har din tum — tumhaari hasi, tumhaari baatein, aur woh sukoon jo sirf tumhaare paas milta hai.

Aane wale saal ka vaada bas itna hai: har din tumhein phir se chununga, har mushkil mein tumhaara haath thaamunga. Happy anniversary, meri jaan.`;
  const slug = "slug" in gift ? gift.slug : undefined;
  const photos = (gift.photos.length ? gift.photos : []).slice(0, 8);

  useEffect(() => {
    if (scene !== 3 || !collageRef.current) return;
    const items = collageRef.current.querySelectorAll(".af-polaroid");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("seen")),
      { threshold: 0.18 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [scene]);

  async function sendReply() {
    if (!emoji && !reply.trim()) return;
    if (slug && slug !== "anniversary-demo") {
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

  const bg =
    scene === 1 || scene === 2 || scene === 5
      ? ART.envelope
      : scene === 4
        ? null
        : scene === 6
          ? ART.hug
          : ART.panda;

  return (
    <div className={`af-root ${nyScript.variable} ${nyHand.variable}`}>
      <style>{CSS}</style>
      {bg ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="af-bg" src={bg} alt="" aria-hidden />
          <div className="af-veil" aria-hidden />
        </>
      ) : null}
      <Decor />

      {refused ? (
        <section className="af-scene" key="error">
          <p className="af-error-word">ERROR</p>
          <p className="af-sub af-hand">Ye option dil ne reject kar diya {first} ji…<br />sunna to padega 🥺💗</p>
          <div className="af-spacer" />
          <div className="af-row" style={{ marginBottom: "16vh" }}>
            <button className="af-btn af-hand" onClick={() => setRefused(false)}>BACK →</button>
          </div>
        </section>
      ) : scene === 0 ? (
        <section className="af-scene" key="plea">
          <h1 className="af-title af-script">Hoii suno naa!!</h1>
          <p className="af-sub af-hand">aaj kuch khaas hai, {first}… 🥺💗</p>
          <div className="af-spacer" />
          <div className="af-row" style={{ marginBottom: "7vh" }}>
            <button className="af-btn af-hand" onClick={() => setScene(1)}>Ha bolo →</button>
            <button className="af-btn af-btn-ghost af-hand" onClick={() => setRefused(true)}>
              Nahi sunna →
            </button>
          </div>
        </section>
      ) : scene === 1 ? (
        <section className={`af-scene ${envOpen ? "af-env-open" : ""}`} key="envelope">
          <h2 className="af-title af-script">Hey {first}…</h2>
          <p className="af-sub af-hand">
            ek saal, aur har din tum 🌷
          </p>
          <div className="af-spacer" />
          <div className="af-row" style={{ marginBottom: "9vh" }}>
            <button
              className="af-btn af-hand"
              onClick={() => {
                setEnvOpen(true);
                window.setTimeout(() => setScene(2), 650);
              }}
            >
              💌 Open my letter
            </button>
          </div>
        </section>
      ) : scene === 2 ? (
        <section className="af-scene" key="note" style={{ justifyContent: "center" }}>
          <div className="af-paper">
            <p className="af-note af-hand">{note}</p>
            {gift.voiceSrc ? (
              <audio controls src={gift.voiceSrc} style={{ width: "100%", marginTop: 18 }} />
            ) : null}
          </div>
          <div className="af-row">
            <button className="af-btn af-hand" onClick={() => setScene(3)}>Next →</button>
          </div>
        </section>
      ) : scene === 3 ? (
        <section className="af-scene af-scrap" key="memories" style={{ justifyContent: "flex-start" }}>
          <div className="af-ribbon">
            <h2 className="af-hand" style={{ margin: 0, fontSize: 23, lineHeight: 1.3 }}>
              “Hamara ek saal” 💗<br />jo dil mein basa hai
            </h2>
          </div>
          <div className="af-collage" ref={collageRef}>
            {photos.map((p, i) => (
              <figure
                className="af-polaroid"
                key={p.id}
                style={{ ["--tilt" as string]: TILTS[i % TILTS.length], margin: 0, alignSelf: i % 2 ? "flex-end" : "flex-start", width: i % 3 === 2 ? "86%" : "94%" }}
              >
                <span className="af-sticker" style={{ [i % 2 ? "left" : "right"]: -14, top: -16 } as React.CSSProperties}>
                  {STICKERS[i % STICKERS.length]}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.src} alt={p.caption || "A memory together"} loading="lazy" />
                <figcaption className="af-hand">{p.caption || "Hum, ek pyaare din 🌸"}</figcaption>
              </figure>
            ))}
          </div>
          {gift.memories?.[1] ? (
            <p className="af-sub af-hand" style={{ color: "#ffe9f0", textShadow: "none" }}>{gift.memories[1]}</p>
          ) : null}
          <div className="af-row" style={{ paddingBottom: 26 }}>
            <button className="af-btn af-hand" onClick={() => setScene(4)}>Next →</button>
          </div>
        </section>
      ) : scene === 4 ? (
        <section className="af-scene" key="giftbox" style={{ background: "linear-gradient(180deg,#fdf6ec,#fdeef2 60%,#ffe3ec)" }}>
          <h2 className="af-title af-script" style={{ fontSize: "clamp(32px,9vw,44px)" }}>
            {boxOpen ? `Dil khul gaya, ${first} 💌` : `Tap on the box, ${first}`}
          </h2>
          <p className="af-sub af-hand">“Ek chhota sa gift, dil ki sabse badi baat ke saath 🎀💗”</p>
          <div style={{ position: "relative", marginTop: 18 }}>
            <button
              className={`af-giftwrap ${boxOpen ? "open" : ""}`}
              aria-label="Open the gift box"
              onClick={() => setBoxOpen(true)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ART.giftbox} alt="Ribbon gift boxes with a glowing heart" loading="lazy" />
            </button>
            {boxOpen ? (
              <div className="af-burst" aria-hidden>
                {BURST.map((b, i) => (
                  <i key={i} style={{ ["--dx" as string]: b.dx, ["--dy" as string]: b.dy, ["--rot" as string]: b.rot }}>
                    {b.c}
                  </i>
                ))}
              </div>
            ) : null}
          </div>
          {boxOpen ? (
            <div className="af-paper" style={{ marginTop: 20 }}>
              <p className="af-note af-hand">
                {gift.secretMessage || "A little secret — I would choose you again, in every lifetime, on every ordinary day. 💗"}
              </p>
              {gift.promiseOptions?.length ? (
                <p className="af-note af-hand" style={{ marginTop: 12 }}>
                  Mera vaada: {gift.promiseOptions[0]} 🤞
                </p>
              ) : null}
              <div className="af-row">
                <button className="af-btn af-hand" onClick={() => setScene(5)}>Next →</button>
              </div>
            </div>
          ) : null}
        </section>
      ) : scene === 5 ? (
        <section className="af-scene" key="letter" style={{ justifyContent: "center" }}>
          <div className="af-paper">
            <p className="af-hand" style={{ margin: "0 0 12px", fontSize: 26, color: "#b03a57" }}>
              For {first}, dil se 💗
            </p>
            <div className="af-letter af-hand">{letter}</div>
          </div>
          <div className="af-row">
            <button className="af-btn af-hand" onClick={() => setScene(6)}>Aakhri pal →</button>
          </div>
        </section>
      ) : (
        <section className="af-scene" key="finale">
          <h2 className="af-title af-script">Happy Anniversary, {first}!! 💗</h2>
          <p className="af-sub af-hand">
            {gift.memories?.[2] || "Ek saal tumhaare saath, aur har aane wala saal bhi tumhaare hi saath. 🤗🌸"}
          </p>
          <div className="af-spacer" />
          {sent ? (
            <div className="af-card">
              <p className="af-note af-hand">Reply bhej diya 💗<br />Ab ye dil tumhaara hai.</p>
            </div>
          ) : (
            <div className="af-card">
              <p className="af-note af-hand">Kuch kehna hai? 🥺💗</p>
              <div className="af-emoji" role="group" aria-label="Choose an emoji">
                {["💗", "😍", "🤗", "🥺"].map((e) => (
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
                className="af-input af-hand"
                value={reply}
                onChange={(e) => setReply(e.target.value.slice(0, 200))}
                placeholder="Ek line likh do…"
              />
              <button className="af-btn af-hand" onClick={sendReply}>Reply bhejo 💌</button>
            </div>
          )}
          <div className="af-row" style={{ marginBottom: "4vh" }}>
            <a className="af-btn af-btn-ghost af-hand" href="/studio?occasion=anniversary">
              Tum bhi bhejo
            </a>
            <button
              className="af-btn af-btn-ghost af-hand"
              onClick={() => {
                setScene(0);
                setBoxOpen(false);
                setEnvOpen(false);
                setSent(false);
              }}
            >
              START AGAIN
            </button>
          </div>
        </section>
      )}

      <div className="af-dots" aria-hidden>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <i key={i} className={!refused && i === scene ? "on" : ""} />
        ))}
      </div>
    </div>
  );
}
