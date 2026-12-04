import React from 'react';
import { motion } from 'motion/react';
import type { DhikrPreset, Language } from '../types';
import { UI_STRINGS, formatNumber } from '../i18n';

interface TasbihRingProps {
  count: number;
  target: number;
  round: number;
  dhikr: DhikrPreset;
  lang: Language;
  onTap: () => void;
  tapTick: number;
}

const BEAD_COUNT = 50;
const RING_RADIUS = 136;
const CENTER = 175;
// Starts just clockwise above the bottom-left tassel (matching the reference video)
const START_ANGLE_DEG = 138;
const TASSEL_ANGLE_DEG = 130.5;

export const TasbihRing: React.FC<TasbihRingProps> = ({
  count,
  target,
  round,
  dhikr,
  lang,
  onTap,
  tapTick,
}) => {
  const t = UI_STRINGS[lang];
  const exactBeadProgress = (Math.min(count, target) / Math.max(1, target)) * BEAD_COUNT;
  const fullLitBeads = Math.floor(exactBeadProgress);
  const hasHalfBead = exactBeadProgress - fullLitBeads >= 0.45;
  const activeTipIndex = count > 0 ? Math.min(BEAD_COUNT - 1, Math.ceil(exactBeadProgress) - 1) : -1;

  // Tassel anchor point on the circle
  const tasselRad = (TASSEL_ANGLE_DEG * Math.PI) / 180;
  const tasselX = CENTER + RING_RADIUS * Math.cos(tasselRad);
  const tasselY = CENTER + RING_RADIUS * Math.sin(tasselRad);

  const ofLabel = t.ofTarget(formatNumber(target, lang));
  const roundLabel = t.roundNum(formatNumber(round, lang));
  const countFormatted = formatNumber(count, lang);

  return (
    <div className="relative w-full max-w-[330px] sm:max-w-[360px] mx-auto select-none">
      {/* Subtle circular luminous sanctuary disc behind the ring so digits always stay crystal-clear */}
      <button
        type="button"
        onClick={onTap}
        aria-label={t.tapAria}
        className="group relative block w-full aspect-square rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14533C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F8F6F0] cursor-pointer active:scale-[0.985] transition-transform duration-150"
      >
        <svg
          viewBox="0 0 350 370"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Warm translucent alabaster inner center disc */}
            <radialGradient id="ringInnerDisc" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="76%" stopColor="#FAF8F2" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#F0ECE1" stopOpacity="0.62" />
            </radialGradient>

            {/* Uncounted natural sandalwood / ivory bead */}
            <radialGradient id="beadWood" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FBF4E4" />
              <stop offset="48%" stopColor="#E6D2AE" />
              <stop offset="85%" stopColor="#C8AC7E" />
              <stop offset="100%" stopColor="#9B7E52" />
            </radialGradient>

            {/* Transitioning half-bead (emerald tinted with gold) */}
            <radialGradient id="beadHalf" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#86EFAC" />
              <stop offset="45%" stopColor="#267355" />
              <stop offset="88%" stopColor="#134532" />
              <stop offset="100%" stopColor="#0A291D" />
            </radialGradient>

            {/* Counted deep polished emerald bead */}
            <radialGradient id="beadEmerald" cx="35%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#4F9A7B" />
              <stop offset="40%" stopColor="#1B5E44" />
              <stop offset="80%" stopColor="#0D3B29" />
              <stop offset="100%" stopColor="#062116" />
            </radialGradient>

            {/* Gold cap & spacer ferrule */}
            <linearGradient id="tasselGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8A5A0A" />
              <stop offset="35%" stopColor="#FCE49C" />
              <stop offset="68%" stopColor="#C88D22" />
              <stop offset="100%" stopColor="#6D4405" />
            </linearGradient>

            {/* Deep silk emerald tassel */}
            <linearGradient id="tasselSilk" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#256B4E" />
              <stop offset="45%" stopColor="#11402D" />
              <stop offset="100%" stopColor="#072116" />
            </linearGradient>

            <filter id="beadDropShadow" x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.4" floodColor="#1A2420" floodOpacity="0.18" />
            </filter>
          </defs>

          {/* Soft translucent center dial */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RING_RADIUS - 15}
            fill="url(#ringInnerDisc)"
            stroke="#E5DEC9"
            strokeWidth="1"
          />

          {/* Subtle inner decorative hairline ring */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RING_RADIUS - 24}
            fill="none"
            stroke="#D6CEB8"
            strokeWidth="0.75"
            strokeDasharray="2 5"
            opacity="0.7"
          />

          {/* Underlying woven tasbih string */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RING_RADIUS}
            stroke="#CBB997"
            strokeWidth="2.2"
            opacity="0.65"
          />

          {/* 50 Sculpted 3D Tasbih Beads */}
          <g filter="url(#beadDropShadow)">
            {Array.from({ length: BEAD_COUNT }).map((_, i) => {
              const angleDeg = START_ANGLE_DEG + (i * 360) / BEAD_COUNT;
              const rad = (angleDeg * Math.PI) / 180;
              const bx = CENTER + RING_RADIUS * Math.cos(rad);
              const by = CENTER + RING_RADIUS * Math.sin(rad);

              const isFull = i < fullLitBeads;
              const isHalf = !isFull && i === fullLitBeads && hasHalfBead;
              const isTip = i === activeTipIndex;

              const fill = isFull
                ? 'url(#beadEmerald)'
                : isHalf
                  ? 'url(#beadHalf)'
                  : 'url(#beadWood)';

              return (
                <g key={`bead-${i}`}>
                  {isTip && (
                    <circle
                      cx={bx}
                      cy={by}
                      r={10.5}
                      fill="none"
                      stroke="#E5B44B"
                      strokeWidth="1.8"
                      opacity="0.85"
                    />
                  )}
                  <circle
                    cx={bx}
                    cy={by}
                    r={isTip ? 8.1 : 7.4}
                    fill={fill}
                    style={{
                      transition: 'r 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                  {/* Specular ceramic/wood sheen dot */}
                  <circle
                    cx={bx - 2.2}
                    cy={by - 2.3}
                    r={1.7}
                    fill="#FFFFFF"
                    opacity={isFull || isHalf ? 0.42 : 0.72}
                  />
                </g>
              );
            })}
          </g>

          {/* Hanging Emerald & 24K Gold Silk Tassel (Imam Bead + Cord + Swaying Fringes) */}
          <motion.g
            key={`tassel-sway-${tapTick}`}
            initial={{ rotate: tapTick > 0 ? 4.5 : 0 }}
            animate={{ rotate: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 11 }}
            style={{
              transformOrigin: `${tasselX}px ${tasselY}px`,
            }}
          >
            {/* Connector cord */}
            <line
              x1={tasselX}
              y1={tasselY}
              x2={tasselX - 10}
              y2={tasselY + 24}
              stroke="#124532"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Imam Elongated Spacer Bead */}
            <ellipse
              cx={tasselX - 8}
              cy={tasselY + 20}
              rx="6.2"
              ry="11"
              transform={`rotate(22 ${tasselX - 8} ${tasselY + 20})`}
              fill="url(#beadEmerald)"
            />
            {/* Engraved Gold Spacer Ring */}
            <ellipse
              cx={tasselX - 14}
              cy={tasselY + 34}
              rx="6.8"
              ry="4.2"
              transform={`rotate(22 ${tasselX - 14} ${tasselY + 34})`}
              fill="url(#tasselGold)"
              stroke="#7A4C07"
              strokeWidth="0.6"
            />
            {/* Ornate Gold Bell Cap */}
            <path
              d={`M ${tasselX - 21} ${tasselY + 37} L ${tasselX - 8} ${tasselY + 42} L ${tasselX - 8} ${tasselY + 51} L ${tasselX - 24} ${tasselY + 45} Z`}
              fill="url(#tasselGold)"
              stroke="#7A4C07"
              strokeWidth="0.6"
            />
            {/* Multi-layered Silk Tassel Skirt */}
            <path
              d={`M ${tasselX - 23} ${tasselY + 45}
                 L ${tasselX - 9} ${tasselY + 50}
                 C ${tasselX - 4} ${tasselY + 72} ${tasselX - 10} ${tasselY + 95} ${tasselX - 20} ${tasselY + 104}
                 C ${tasselX - 30} ${tasselY + 107} ${tasselX - 42} ${tasselY + 101} ${tasselX - 47} ${tasselY + 93}
                 C ${tasselX - 41} ${tasselY + 76} ${tasselX - 31} ${tasselY + 60} ${tasselX - 23} ${tasselY + 45} Z`}
              fill="url(#tasselSilk)"
            />
            {/* Silk strand texture highlights */}
            <path
              d={`M ${tasselX - 19} ${tasselY + 49} Q ${tasselX - 26} ${tasselY + 75} ${tasselX - 34} ${tasselY + 98}`}
              stroke="#3B8869"
              strokeWidth="1.2"
              opacity="0.55"
              strokeLinecap="round"
            />
            <path
              d={`M ${tasselX - 14} ${tasselY + 51} Q ${tasselX - 18} ${tasselY + 76} ${tasselX - 24} ${tasselY + 101}`}
              stroke="#3B8869"
              strokeWidth="1"
              opacity="0.45"
              strokeLinecap="round"
            />
          </motion.g>
        </svg>

        {/* Crisp HTML Centered Counter Overlay inside the Ring */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pb-5 px-10 pointer-events-none">
          <motion.span
            key={count}
            initial={{ scale: 0.9, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="font-display-num text-[76px] sm:text-[86px] leading-none font-bold text-[#14201B] tracking-tight"
          >
            {countFormatted}
          </motion.span>

          <div className="mt-1.5 flex items-center gap-1.5 text-[13px] text-[#55635C] font-medium">
            <span className="tabular-nums">{ofLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[#7C8982]">{roundLabel}</span>
          </div>

          <div className="mt-3.5 text-center">
            <p className="font-arabic text-[22px] sm:text-[24px] leading-snug text-[#14533C] font-bold">
              {dhikr.arabic}
            </p>
            <p className="text-[12px] text-[#6A7770] mt-0.5 font-medium line-clamp-1">
              {lang === 'en'
                ? dhikr.transliteration
                : lang === 'tr'
                  ? dhikr.transliterationTr
                  : dhikr.shortName[lang]}
            </p>
          </div>
        </div>
      </button>
    </div>
  );
};
