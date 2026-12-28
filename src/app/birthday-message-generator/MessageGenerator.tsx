"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Recipient = {
  id: string;
  label: string;
  relation: string;
  line: string;
};

type Tone = {
  id: string;
  label: string;
};

const RECIPIENTS: Recipient[] = [
  { id: "girlfriend", label: "Girlfriend", relation: "my love", line: "Every day with you feels like a small celebration, and today the whole world gets to join in." },
  { id: "boyfriend", label: "Boyfriend", relation: "my love", line: "You make ordinary days feel special, so today I want to make you feel as special as you make me feel." },
  { id: "wife", label: "Wife", relation: "my dearest wife", line: "Thank you for turning our house into a home and my life into something I am proud of." },
  { id: "husband", label: "Husband", relation: "my dearest husband", line: "Thank you for standing beside me in every season of life, quietly making everything better." },
  { id: "best-friend", label: "Best Friend", relation: "my favourite person", line: "Life gave me many people, but it gave me only one you — and I would not trade that for anything." },
  { id: "mother", label: "Mother", relation: "Maa", line: "Everything good in me started with you. Today is only a small chance to say thank you." },
  { id: "father", label: "Father", relation: "Papa", line: "Your silent sacrifices built my whole world. I hope today you feel even a part of the pride I feel for you." },
  { id: "sister", label: "Sister", relation: "my dear sister", line: "You are my first friend, my secret keeper, and the person who understands me without a single word." },
  { id: "brother", label: "Brother", relation: "my dear brother", line: "You have been my protector, my partner in crime, and my strength without ever asking for credit." },
];

const TONES: Tone[] = [
  { id: "romantic", label: "Romantic" },
  { id: "emotional", label: "Emotional" },
  { id: "funny", label: "Funny" },
  { id: "short", label: "Short & Sweet" },
];

const OPENERS: Record<string, string[]> = {
  romantic: [
    "Happy birthday, {name}.",
    "To the most beautiful part of my life — happy birthday, {name}.",
    "Happy birthday to the person my heart chose, {name}.",
    "Another year of you, {name}, and I still fall for you a little more every day. Happy birthday.",
  ],
  emotional: [
    "Happy birthday, {name}.",
    "Today is not just your birthday, {name} — it is the day my favourite person came into this world.",
    "Happy birthday, {name}. I do not say this often, but today I will.",
    "On your birthday, {name}, I just want you to know one thing clearly.",
  ],
  funny: [
    "Happy birthday, {name}! Officially one year older and still not acting your age.",
    "Happy birthday, {name}. Age is just a number — a very big, very visible number in your case.",
    "Congratulations, {name}, you have survived another year of my nonsense. Happy birthday!",
    "Happy birthday, {name}! You are not old, you are just a classic — slightly vintage, fully priceless.",
  ],
  short: [
    "Happy birthday, {name}! 🎂",
    "Happiest of birthdays, {name}. ❤️",
    "Happy birthday, {name} — today is all yours.",
    "Many many happy returns, {name}! 🎉",
  ],
};

const MIDDLES: Record<string, string[]> = {
  romantic: [
    "Your smile is still my favourite view, and your happiness is still my favourite wish.",
    "If I could gift you anything, I would gift you my eyes — so you could see how loved you are.",
    "Distance, time, mood — nothing changes one thing: you are my person.",
    "May this year return to you even a fraction of the love you give everyone around you.",
  ],
  emotional: [
    "Thank you for every laugh, every late-night talk, and every moment you stood by me without being asked.",
    "I may not say it every day, but my life is genuinely better because you are in it.",
    "You have seen my worst days and still chosen to stay. That is not something I will ever forget.",
    "Whatever this year brings, I want you to remember: you are loved, you are valued, and you are never alone.",
  ],
  funny: [
    "May your cake be sweet, your gifts be expensive, and your age remain a closely guarded secret.",
    "I was going to buy you something amazing, but then I remembered my presence is already a gift.",
    "Eat cake, ignore calories, and blame me for everything. That is my birthday gift to you.",
    "May your year be filled with money, food, and people who laugh at your jokes out of politeness.",
  ],
  short: [
    "Wishing you health, happiness, and everything you quietly wished for.",
    "May your year be as lovely as you make everyone else's.",
    "Stay happy, stay shining — always.",
    "Here is to you and a beautiful year ahead.",
  ],
};

const CLOSERS: Record<string, string[]> = {
  romantic: [
    "I love you today, tomorrow, and in every year that follows. ❤️",
    "Forever yours — happy birthday once again, {relation}.",
    "Now make a wish. Mine already came true the day you came into my life.",
    "Sending you the tightest hug and all my love, {relation}.",
  ],
  emotional: [
    "Happy birthday once again, {relation}. You mean more than words can hold.",
    "I am so grateful you were born. Never doubt that.",
    "Here is to your health, your dreams, and many more years of us.",
    "With all my heart — happy birthday, {relation}.",
  ],
  funny: [
    "Now cut the cake before I eat your share too. 🎂",
    "Party is on you, blessings are on me. Deal?",
    "Happy birthday, {relation} — do not forget my treat!",
    "Stay young at heart; the knees will manage somehow. 😄",
  ],
  short: [
    "Love you, {relation}. ❤️",
    "Have the best day, {relation}!",
    "Cheers to you, {relation}. 🥂",
    "Always rooting for you, {relation}.",
  ],
};

function buildMessages(
  recipient: Recipient,
  toneId: string,
  name: string,
  seed: number
): string[] {
  const displayName = name.trim() || recipient.label;
  const fill = (text: string) =>
    text
      .replaceAll("{name}", displayName)
      .replaceAll("{relation}", recipient.relation);
  const openers = OPENERS[toneId];
  const middles = MIDDLES[toneId];
  const closers = CLOSERS[toneId];
  const messages: string[] = [];
  for (let i = 0; i < 6; i++) {
    const opener = openers[(seed + i) % openers.length];
    const middle = middles[(seed + i * 2 + 1) % middles.length];
    const closer = closers[(seed + i * 3 + 2) % closers.length];
    const parts =
      toneId === "short"
        ? [fill(opener), fill(middle), fill(closer)]
        : [fill(opener), recipient.line, fill(middle), fill(closer)];
    messages.push(parts.join(" "));
  }
  return messages;
}

export default function MessageGenerator() {
  const [recipientId, setRecipientId] = useState("girlfriend");
  const [toneId, setToneId] = useState("romantic");
  const [name, setName] = useState("");
  const [seed, setSeed] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const recipient =
    RECIPIENTS.find((item) => item.id === recipientId) ?? RECIPIENTS[0];

  const messages = useMemo(
    () => buildMessages(recipient, toneId, name, seed),
    [recipient, toneId, name, seed]
  );

  async function copyMessage(message: string, index: number) {
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = message;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedIndex(index);
    window.setTimeout(() => setCopiedIndex(null), 2000);
  }

  return (
    <div className="bmg-tool">
      <div className="bmg-controls">
        <div className="bmg-field">
          <span className="bmg-label" id="bmg-recipient-label">
            Who is it for?
          </span>
          <div
            className="bmg-chips"
            role="group"
            aria-labelledby="bmg-recipient-label"
          >
            {RECIPIENTS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={
                  item.id === recipientId ? "bmg-chip bmg-chip-active" : "bmg-chip"
                }
                aria-pressed={item.id === recipientId}
                onClick={() => setRecipientId(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bmg-field">
          <span className="bmg-label" id="bmg-tone-label">
            Pick a tone
          </span>
          <div className="bmg-chips" role="group" aria-labelledby="bmg-tone-label">
            {TONES.map((tone) => (
              <button
                key={tone.id}
                type="button"
                className={
                  tone.id === toneId ? "bmg-chip bmg-chip-active" : "bmg-chip"
                }
                aria-pressed={tone.id === toneId}
                onClick={() => setToneId(tone.id)}
              >
                {tone.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bmg-field">
          <label className="bmg-label" htmlFor="bmg-name">
            Their name (optional)
          </label>
          <input
            id="bmg-name"
            className="bmg-input"
            type="text"
            value={name}
            maxLength={30}
            placeholder="e.g. Priya"
            onChange={(event) => setName(event.target.value)}
          />
        </div>
      </div>

      <div className="bmg-results" aria-live="polite">
        {messages.map((message, index) => (
          <article key={`${seed}-${index}`} className="bmg-message">
            <p className="bmg-message-text">{message}</p>
            <button
              type="button"
              className="bmg-copy"
              onClick={() => copyMessage(message, index)}
            >
              {copiedIndex === index ? "Copied ✓" : "Copy message"}
            </button>
          </article>
        ))}
      </div>

      <div className="bmg-actions">
        <button
          type="button"
          className="bmg-more"
          onClick={() => setSeed((value) => value + 1)}
        >
          Generate more messages
        </button>
      </div>

      <div className="bmg-cta">
        <h2 className="bmg-cta-title">
          Turn this message into a surprise film
        </h2>
        <p className="bmg-cta-text">
          A message is sweet. A film with your photos, your voice and this
          letter inside it is unforgettable. Create a private WishMint film
          in minutes — up to 25 photos, a two-minute voice note and your
          letter, delivered by a link that stays active for 365 days.
        </p>
        <Link href="/studio" className="bmg-cta-button">
          Create the surprise film
        </Link>
      </div>
    </div>
  );
}
