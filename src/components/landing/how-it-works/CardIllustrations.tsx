import React from "react";

/* ── Card 01 Illustration: Memo Pad, Letter & Pen ─────────────────── */
export function Card01Illustration({ className = "" }: { className?: string }) {
  return (
    <svg
      width="130"
      height="105"
      viewBox="0 0 130 105"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* Memo Pad Clip Shadow */}
        <filter id="c1Shadow" x="0" y="4" width="130" height="100" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#A85A64" floodOpacity="0.16" />
        </filter>
        <linearGradient id="c1PadBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDECEF" />
          <stop offset="100%" stopColor="#F5CBD1" />
        </linearGradient>
        <linearGradient id="c1ClipGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF2BF" />
          <stop offset="50%" stopColor="#ECC254" />
          <stop offset="100%" stopColor="#B88A1E" />
        </linearGradient>
        <linearGradient id="c1Pen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D97A85" />
          <stop offset="70%" stopColor="#A8505C" />
          <stop offset="100%" stopColor="#873843" />
        </linearGradient>
        <radialGradient id="c1HeartGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFA6AF" />
          <stop offset="70%" stopColor="#E26A78" />
          <stop offset="100%" stopColor="#AD3D4B" />
        </radialGradient>
      </defs>

      <g filter="url(#c1Shadow)">
        {/* Baby's breath flowers top-right */}
        <g opacity="0.9">
          <path d="M84 24 Q92 16 102 18 M92 16 Q98 10 106 14" stroke="#9BB095" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="102" cy="18" r="3.2" fill="#FFFFFF" />
          <circle cx="102" cy="18" r="1.2" fill="#FADCE0" />
          <circle cx="106" cy="14" r="2.8" fill="#FFFFFF" />
          <circle cx="94" cy="12" r="2.5" fill="#FFFFFF" />
          <circle cx="88" cy="18" r="2" fill="#FFFFFF" />
        </g>

        {/* Pink Notepad / Clipboard */}
        <g transform="rotate(-3 55 52)">
          <rect x="20" y="14" width="68" height="82" rx="6" fill="url(#c1PadBg)" stroke="rgba(168,90,100,0.2)" strokeWidth="1" />
          {/* Paper Sheet */}
          <rect x="24" y="21" width="60" height="71" rx="3" fill="#FFFDFB" />
          {/* Subtle paper lines */}
          <line x1="30" y1="52" x2="78" y2="52" stroke="#F4DADB" strokeWidth="1" />
          <line x1="30" y1="62" x2="78" y2="62" stroke="#F4DADB" strokeWidth="1" />
          <line x1="30" y1="72" x2="78" y2="72" stroke="#F4DADB" strokeWidth="1" />
          <line x1="30" y1="82" x2="68" y2="82" stroke="#F4DADB" strokeWidth="1" />

          {/* Lettering: Happy Birthday */}
          <text
            x="54"
            y="38"
            textAnchor="middle"
            fill="#B76E79"
            fontFamily="var(--font-heading), Georgia, serif"
            fontStyle="italic"
            fontSize="10"
            letterSpacing="0.5"
          >
            Happy
          </text>
          <text
            x="54"
            y="47"
            textAnchor="middle"
            fill="#8F4650"
            fontFamily="var(--font-heading), Georgia, serif"
            fontStyle="italic"
            fontWeight="500"
            fontSize="11.5"
            letterSpacing="0.5"
          >
            Birthday
          </text>

          {/* Mini heart on paper */}
          <path
            d="M54 50 C53 48.5, 51 49, 51.5 50.5 C52 51.5, 54 53, 54 53 C54 53, 56 51.5, 56.5 50.5 C57 49, 55 48.5, 54 50 Z"
            fill="#E26A78"
          />

          {/* Gold Clip at top */}
          <rect x="42" y="10" width="24" height="8" rx="2" fill="url(#c1ClipGold)" />
          <circle cx="54" cy="14" r="2" fill="#6E4F0E" opacity="0.4" />
        </g>

        {/* Rose-Gold & Ruby Pen */}
        <g transform="rotate(32 94 48)">
          <rect x="76" y="22" width="5.5" height="42" rx="2.5" fill="url(#c1Pen)" stroke="#E5C158" strokeWidth="0.8" />
          {/* Gold Grip & Nib */}
          <polygon points="76,64 81.5,64 78.75,71" fill="url(#c1ClipGold)" />
          <circle cx="78.75" cy="71" r="0.6" fill="#3D2012" />
          {/* Gold Pen Clip */}
          <rect x="74" y="26" width="1.8" height="12" rx="0.8" fill="url(#c1ClipGold)" />
          <circle cx="78.75" cy="24" r="1.5" fill="url(#c1ClipGold)" />
        </g>

        {/* Glossy 3D Heart near bottom-left of card */}
        <g transform="translate(14, 62) scale(0.9)">
          <path
            d="M12 4 C9 0.5, 2 2, 2.5 8 C3.2 13, 12 19, 12 19 C12 19, 20.8 13, 21.5 8 C22 2, 15 0.5, 12 4 Z"
            fill="url(#c1HeartGrad)"
          />
          <ellipse cx="7.5" cy="6.5" rx="2.2" ry="1.2" transform="rotate(-30 7.5 6.5)" fill="#FFFFFF" opacity="0.55" />
        </g>
      </g>
    </svg>
  );
}

/* ── Card 02 Illustration: Stacked Polaroids & Voice Note Badge ────── */
export function Card02Illustration({ className = "" }: { className?: string }) {
  return (
    <svg
      width="135"
      height="105"
      viewBox="0 0 135 105"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <filter id="c2Shadow" x="0" y="4" width="135" height="100" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#A85A64" floodOpacity="0.16" />
        </filter>
        <linearGradient id="c2Sunset" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDB592" />
          <stop offset="45%" stopColor="#F37E88" />
          <stop offset="100%" stopColor="#9C4459" />
        </linearGradient>
        <radialGradient id="c2SunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF9E0" />
          <stop offset="60%" stopColor="#FFDC73" />
          <stop offset="100%" stopColor="#FFDC73" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="c2BadgeBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF4F5" />
          <stop offset="100%" stopColor="#F8D4DA" />
        </linearGradient>
      </defs>

      <g filter="url(#c2Shadow)">
        {/* Baby's breath sprig top right */}
        <g opacity="0.9">
          <path d="M78 20 Q88 12 96 15 M86 14 Q92 8 98 10" stroke="#9BB095" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="96" cy="15" r="3" fill="#FFFFFF" />
          <circle cx="98" cy="10" r="2.5" fill="#FFFFFF" />
          <circle cx="88" cy="10" r="2.4" fill="#FFFFFF" />
        </g>

        {/* Back Polaroid (tilted -8deg) */}
        <g transform="rotate(-8 45 48)">
          <rect x="18" y="16" width="52" height="64" rx="3" fill="#FFFDFB" stroke="rgba(168,90,100,0.18)" strokeWidth="0.8" />
          <rect x="22" y="20" width="44" height="42" rx="1.5" fill="#F8E5E7" />
          <line x1="26" y1="71" x2="48" y2="71" stroke="#E8BCC2" strokeWidth="1" strokeLinecap="round" />
        </g>

        {/* Front Polaroid (tilted +4deg) */}
        <g transform="rotate(4 58 50)">
          <rect x="32" y="14" width="54" height="66" rx="3.5" fill="#FFFFFF" stroke="rgba(168,90,100,0.2)" strokeWidth="1" />
          {/* Photo: Sunset by the sea with two friends */}
          <g>
            <rect x="36" y="18" width="46" height="44" rx="2" fill="url(#c2Sunset)" />
            {/* Glowing Sun */}
            <circle cx="59" cy="30" r="8" fill="url(#c2SunGlow)" />
            <circle cx="59" cy="30" r="3.5" fill="#FFFFFF" />
            {/* Sea horizon line */}
            <line x1="36" y1="46" x2="82" y2="46" stroke="#C45668" strokeWidth="1" />
            <path d="M48 48 Q59 47 70 48" stroke="#FFE7A3" strokeWidth="0.8" opacity="0.7" />
            {/* Two Friends Silhouette */}
            {/* Person 1 */}
            <circle cx="55" cy="40" r="2.4" fill="#3D1E28" />
            <path d="M52 46 C52 43, 58 43, 58 46 Z" fill="#3D1E28" />
            {/* Person 2 */}
            <circle cx="63" cy="40" r="2.4" fill="#3D1E28" />
            <path d="M60 46 C60 43, 66 43, 66 46 Z" fill="#3D1E28" />
          </g>
          {/* Polaroid bottom caption line */}
          <line x1="42" y1="71" x2="66" y2="71" stroke="#E2A6AF" strokeWidth="1.2" strokeLinecap="round" />
        </g>

        {/* Voice Note / Audio Badge */}
        <g transform="translate(86, 42)">
          {/* Badge base */}
          <circle cx="20" cy="20" r="19" fill="url(#c2BadgeBg)" stroke="#E5A6B0" strokeWidth="1.2" />
          <circle cx="20" cy="20" r="15" fill="none" stroke="#F5CCD2" strokeWidth="0.8" />
          {/* Microphone Icon in center */}
          <rect x="18" y="12" width="4" height="7.5" rx="2" fill="#A85A64" />
          <path d="M15.5 16.5 C15.5 19.5, 24.5 19.5, 24.5 16.5" stroke="#A85A64" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <line x1="20" y1="19.5" x2="20" y2="23" stroke="#A85A64" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="17.5" y1="23" x2="22.5" y2="23" stroke="#A85A64" strokeWidth="1.2" strokeLinecap="round" />

          {/* Soundwave Bars on sides */}
          <line x1="11" y1="18" x2="11" y2="22" stroke="#B76E79" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="8" y1="19" x2="8" y2="21" stroke="#B76E79" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="29" y1="18" x2="29" y2="22" stroke="#B76E79" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="32" y1="19" x2="32" y2="21" stroke="#B76E79" strokeWidth="1.2" strokeLinecap="round" />
        </g>

        {/* Small 3D Heart */}
        <g transform="translate(20, 56) scale(0.75)">
          <path
            d="M12 4 C9 0.5, 2 2, 2.5 8 C3.2 13, 12 19, 12 19 C12 19, 20.8 13, 21.5 8 C22 2, 15 0.5, 12 4 Z"
            fill="#E26A78"
          />
          <ellipse cx="7.5" cy="6.5" rx="2.2" ry="1.2" transform="rotate(-30 7.5 6.5)" fill="#FFFFFF" opacity="0.6" />
        </g>
      </g>
    </svg>
  );
}

/* ── Card 03 Illustration: Pastel Envelope & "Just for you" Note ───── */
export function Card03Illustration({ className = "" }: { className?: string }) {
  return (
    <svg
      width="135"
      height="105"
      viewBox="0 0 135 105"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <filter id="c3Shadow" x="0" y="4" width="135" height="100" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#A85A64" floodOpacity="0.16" />
        </filter>
        <linearGradient id="c3EnvBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDEEEF" />
          <stop offset="100%" stopColor="#F5CBD2" />
        </linearGradient>
        <linearGradient id="c3FlapBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF4F5" />
          <stop offset="100%" stopColor="#FAD3D9" />
        </linearGradient>
        <radialGradient id="c3SealGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#C95B6A" />
          <stop offset="70%" stopColor="#A84452" />
          <stop offset="100%" stopColor="#822835" />
        </radialGradient>
      </defs>

      <g filter="url(#c3Shadow)">
        {/* Baby's breath floral sprig at top */}
        <g opacity="0.9">
          <path d="M68 18 Q76 10 86 14 M78 12 Q84 6 90 9" stroke="#9BB095" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="86" cy="14" r="3.2" fill="#FFFFFF" />
          <circle cx="86" cy="14" r="1.2" fill="#FADCE0" />
          <circle cx="90" cy="9" r="2.8" fill="#FFFFFF" />
          <circle cx="80" cy="8" r="2.4" fill="#FFFFFF" />
        </g>

        {/* Pastel Pink Envelope */}
        <g transform="rotate(-6 52 42)">
          {/* Envelope Body */}
          <rect x="20" y="16" width="66" height="46" rx="4" fill="url(#c3EnvBg)" stroke="rgba(168,90,100,0.22)" strokeWidth="1" />
          {/* Inner lower folds */}
          <path d="M20 62 L44 42 M86 62 L62 42" stroke="rgba(168,90,100,0.18)" strokeWidth="1" />
          {/* Folded Flap */}
          <path d="M20 17 L53 39 L86 17" fill="url(#c3FlapBg)" stroke="rgba(168,90,100,0.22)" strokeWidth="1" />

          {/* Heart Wax Seal */}
          <circle cx="53" cy="38" r="7.5" fill="url(#c3SealGrad)" />
          {/* Heart Emblem on Seal */}
          <path
            d="M53 36 C51.8 34.5, 49.5 35, 50 36.5 C50.5 37.8, 53 40, 53 40 C53 40, 55.5 37.8, 56 36.5 C56.5 35, 54.2 34.5, 53 36 Z"
            fill="#FFF1F3"
          />
        </g>

        {/* "Just for you" Mini Card peeking out */}
        <g transform="rotate(10 90 56)">
          <rect x="66" y="36" width="54" height="38" rx="3.5" fill="#FFFDFB" stroke="rgba(168,90,100,0.2)" strokeWidth="0.9" />
          <text
            x="93"
            y="52"
            textAnchor="middle"
            fill="#B76E79"
            fontFamily="var(--font-heading), Georgia, serif"
            fontStyle="italic"
            fontSize="10"
            letterSpacing="0.4"
          >
            Just
          </text>
          <text
            x="93"
            y="62"
            textAnchor="middle"
            fill="#8F4650"
            fontFamily="var(--font-heading), Georgia, serif"
            fontStyle="italic"
            fontWeight="500"
            fontSize="10"
            letterSpacing="0.4"
          >
            for you
          </text>
          {/* Tiny heart below */}
          <path
            d="M93 65 C92.2 64, 90.8 64.3, 91.2 65.2 C91.5 66, 93 67, 93 67 C93 67, 94.5 66, 94.8 65.2 C95.2 64.3, 93.8 64, 93 65 Z"
            fill="#E26A78"
          />
        </g>

        {/* Curled Ribbon loop beside card */}
        <path
          d="M112 60 C118 64, 118 72, 114 76 C110 80, 116 86, 120 84"
          stroke="#E599A4"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
}

/* ── Card 04 Illustration: Glowing Open Gift Box Reveal ───────────── */
export function Card04Illustration({ className = "" }: { className?: string }) {
  return (
    <svg
      width="140"
      height="110"
      viewBox="0 0 140 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <filter id="c4Shadow" x="0" y="4" width="140" height="106" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#A85A64" floodOpacity="0.18" />
        </filter>
        {/* Magical Glow inside the open box */}
        <radialGradient id="c4MagicGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor="#FFECA8" />
          <stop offset="70%" stopColor="#F5B854" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#F5B854" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="c4BoxBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDECEE" />
          <stop offset="100%" stopColor="#F5CBD2" />
        </linearGradient>
        <linearGradient id="c4BoxLid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF4F5" />
          <stop offset="100%" stopColor="#F8D3D9" />
        </linearGradient>
        <linearGradient id="c4GoldRibbon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF2BF" />
          <stop offset="60%" stopColor="#ECC254" />
          <stop offset="100%" stopColor="#B88A1E" />
        </linearGradient>
        <linearGradient id="c4RevealPhoto" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE08A" />
          <stop offset="50%" stopColor="#F37E88" />
          <stop offset="100%" stopColor="#87293E" />
        </linearGradient>
      </defs>

      <g filter="url(#c4Shadow)">
        {/* Baby's breath florals framing box */}
        <g opacity="0.9">
          <path d="M96 26 Q106 18 116 22 M104 18 Q112 12 118 16" stroke="#9BB095" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="116" cy="22" r="3.2" fill="#FFFFFF" />
          <circle cx="118" cy="16" r="2.8" fill="#FFFFFF" />
          <circle cx="108" cy="14" r="2.5" fill="#FFFFFF" />
        </g>

        {/* Open Gift Box Base */}
        <g transform="translate(34, 46)">
          <rect x="0" y="0" width="62" height="46" rx="4" fill="url(#c4BoxBg)" stroke="rgba(168,90,100,0.22)" strokeWidth="1" />
          {/* Vertical Ribbon */}
          <rect x="26" y="0" width="10" height="46" fill="url(#c4GoldRibbon)" />
          <line x1="31" y1="0" x2="31" y2="46" stroke="#FFFFFF" strokeWidth="1" opacity="0.7" />
        </g>

        {/* Magical Glowing Ethereal Aura spilling from box */}
        <ellipse cx="65" cy="46" rx="42" ry="32" fill="url(#c4MagicGlow)" />

        {/* Emerging Glowing Polaroid floating upward */}
        <g transform="rotate(7 66 38)">
          <rect
            x="40"
            y="12"
            width="50"
            height="58"
            rx="3"
            fill="#FFFFFF"
            stroke="#ECC254"
            strokeWidth="1"
            style={{ filter: "drop-shadow(0 0 10px rgba(236,194,84,0.55))" }}
          />
          {/* Photo inner reveal: warm golden celebration */}
          <rect x="44" y="16" width="42" height="40" rx="1.5" fill="url(#c4RevealPhoto)" />
          {/* Silhouette figure with arms open / confetti */}
          <circle cx="65" cy="28" r="3.5" fill="#3D1E28" />
          <path d="M57 44 C57 37, 73 37, 73 44 Z" fill="#3D1E28" />
          <path d="M55 35 Q65 31 75 35" stroke="#3D1E28" strokeWidth="1.6" strokeLinecap="round" />
          {/* Golden Sparkles inside photo */}
          <circle cx="54" cy="22" r="1.2" fill="#FFF9DF" />
          <circle cx="76" cy="24" r="1.5" fill="#FFF9DF" />
          <circle cx="65" cy="19" r="1" fill="#FFF9DF" />
        </g>

        {/* Tilted Open Box Lid (ajar at upper left) */}
        <g transform="rotate(-28 36 28)">
          <rect x="18" y="22" width="66" height="12" rx="3" fill="url(#c4BoxLid)" stroke="rgba(168,90,100,0.22)" strokeWidth="1" />
          <rect x="46" y="22" width="10" height="12" fill="url(#c4GoldRibbon)" />
          {/* Lid Ribbon Bow */}
          <circle cx="51" cy="22" r="3.5" fill="#D4AF37" />
        </g>

        {/* Fairy light sparkles floating out */}
        <circle cx="28" cy="40" r="2" fill="#ECC254" style={{ filter: "drop-shadow(0 0 4px #ECC254)" }} />
        <circle cx="98" cy="38" r="2.2" fill="#ECC254" style={{ filter: "drop-shadow(0 0 5px #ECC254)" }} />
        <circle cx="106" cy="52" r="1.6" fill="#ECC254" />
        <circle cx="88" cy="22" r="2" fill="#FFF5D6" />

        {/* Cascading pink satin ribbon strand */}
        <path
          d="M96 66 C104 70, 112 76, 108 84 C104 92, 114 98, 122 96"
          stroke="#D97A85"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Floating Heart */}
        <g transform="translate(18, 54) scale(0.75)">
          <path
            d="M12 4 C9 0.5, 2 2, 2.5 8 C3.2 13, 12 19, 12 19 C12 19, 20.8 13, 21.5 8 C22 2, 15 0.5, 12 4 Z"
            fill="#E26A78"
          />
        </g>
      </g>
    </svg>
  );
}
