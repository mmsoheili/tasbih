import React, { useId, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getTreasureKindForCount, type FlyingDrop, type TreasureKind } from '../types';

interface TreasureChestSceneProps {
  count: number;
  target: number;
  tasbihCompleted: number;
  flyingDrops: FlyingDrop[];
  /** 'backdrop' renders softly behind the mobile Tasbih; 'showcase' renders full crisp stage on desktop or peek mode */
  variant?: 'backdrop' | 'showcase';
  pulseKey: number;
}

interface PlacedTreasure {
  index: number;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  kind: TreasureKind;
  layer: 'inside' | 'overflow';
}

/**
 * Deterministic pseudo-random generator so each Astaghfirullah count (1..100)
 * always places its gold coin / gem in a harmonious, natural mound position.
 */
function seeded(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function buildTreasureLayout(maxCount: number): PlacedTreasure[] {
  const items: PlacedTreasure[] = [];

  for (let i = 1; i <= maxCount; i++) {
    const kind = getTreasureKindForCount(i);
    const r1 = seeded(i * 3 + 1);
    const r2 = seeded(i * 5 + 7);
    const r3 = seeded(i * 11 + 13);

    // First 70 items build a rich, rising convex dome inside the chest mouth
    if (i <= 70) {
      const progress = (i - 1) / 69; // 0 -> 1
      // Mound narrows gracefully toward the peak
      const halfSpread = 76 - progress * 24;
      const normalizedX = (r1 * 2 - 1) * halfSpread;
      // Parabolic dome shape rising higher as count increases
      const archLift = (1 - (normalizedX / 84) ** 2) * (18 + progress * 26);
      const baseY = 205 - progress * 44;
      const y = baseY - archLift + (r2 - 0.5) * 9;

      items.push({
        index: i,
        x: 210 + normalizedX,
        y: Math.max(122, Math.min(206, y)),
        scale: kind === 'ingot' ? 1.05 : kind === 'coin' ? 0.85 + r3 * 0.3 : 1.0 + r3 * 0.2,
        rotation: (r2 - 0.5) * 34,
        kind,
        layer: 'inside',
      });
    } else if (i < 100) {
      // Items 71..99 overflow onto the front rim and spill glittering onto the floor beside the chest
      const spillIndex = i - 70;
      const side = spillIndex % 2 === 0 ? 1 : -1;
      const onRim = spillIndex % 4 === 0;

      if (onRim) {
        items.push({
          index: i,
          x: 210 + (r1 * 2 - 1) * 68,
          y: 142 + r2 * 26,
          scale: 0.92 + r3 * 0.25,
          rotation: (r2 - 0.5) * 28,
          kind,
          layer: 'inside',
        });
      } else {
        // Spilled coins & gems resting on the warm floor left & right of the chest
        const distFromChest = 78 + r1 * 88;
        const x = 210 + side * distFromChest;
        const y = 266 + r2 * 30;
        items.push({
          index: i,
          x,
          y,
          scale: 0.82 + r3 * 0.28,
          rotation: (r2 - 0.5) * 40,
          kind,
          layer: 'overflow',
        });
      }
    } else {
      // Count 100: The crowning Royal Crescent Jewel sits proudly atop the golden peak
      items.push({
        index: 100,
        x: 210,
        y: 120,
        scale: 1.25,
        rotation: 0,
        kind: 'crown',
        layer: 'inside',
      });
    }
  }

  return items;
}

function renderTreasurePiece(item: PlacedTreasure, isNewest: boolean, uid: string) {
  const { x, y, scale, rotation, kind, index } = item;

  return (
    <g
      key={`treasure-${index}`}
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotation.toFixed(1)}) scale(${scale.toFixed(2)})`}
    >
      {kind === 'coin' && (
        <g>
          <ellipse cx="0" cy="2" rx="10" ry="6.2" fill="#7A4C07" opacity="0.55" />
          <ellipse cx="0" cy="0" rx="10" ry="6.2" fill={`url(#${uid}-goldCoinGrad)`} stroke="#FFF2B8" strokeWidth="0.9" />
          <ellipse cx="0" cy="0" rx="6.6" ry="3.8" fill="none" stroke="#B7791F" strokeWidth="0.8" opacity="0.8" />
          <ellipse cx="-3" cy="-2" rx="2.6" ry="1.1" fill="#FFFBE6" opacity="0.85" />
        </g>
      )}

      {kind === 'pearl' && (
        <g>
          <circle cx="0" cy="1.8" r="6.5" fill="#5D3A08" opacity="0.35" />
          <circle cx="0" cy="0" r="6.5" fill={`url(#${uid}-pearlGrad)`} stroke="#F5EFE2" strokeWidth="0.6" />
          <circle cx="-2.2" cy="-2.2" r="2.1" fill="#FFFFFF" opacity="0.92" />
        </g>
      )}

      {kind === 'emerald' && (
        <g>
          <polygon points="0,-9 8,-3 5,8 -5,8 -8,-3" fill={`url(#${uid}-emeraldGemGrad)`} stroke="#A7F3D0" strokeWidth="0.8" />
          <polygon points="0,-5.5 4.5,-1.8 2.8,4.8 -2.8,4.8 -4.5,-1.8" fill="#34D399" opacity="0.5" />
          <line x1="-2" y1="-5" x2="1" y2="-2" stroke="#ECFDF5" strokeWidth="1" opacity="0.9" />
        </g>
      )}

      {kind === 'ruby' && (
        <g>
          <polygon points="0,-8.5 7.5,0 0,8.5 -7.5,0" fill={`url(#${uid}-rubyGemGrad)`} stroke="#FECDD3" strokeWidth="0.8" />
          <polygon points="0,-4.5 3.8,0 0,4.5 -3.8,0" fill="#FB7185" opacity="0.55" />
          <circle cx="-1.8" cy="-2.5" r="1.3" fill="#FFF1F2" opacity="0.9" />
        </g>
      )}

      {kind === 'ingot' && (
        <g>
          <polygon points="-15,6 15,6 11,-5 -11,-5" fill={`url(#${uid}-goldIngotFront)`} stroke="#925E0E" strokeWidth="0.8" />
          <polygon points="-11,-5 11,-5 8,-9 -8,-9" fill={`url(#${uid}-goldIngotTop)`} stroke="#FFF5C8" strokeWidth="0.7" />
          <line x1="-7" y1="-7" x2="6" y2="-7" stroke="#FFFBEB" strokeWidth="1.1" opacity="0.85" />
        </g>
      )}

      {kind === 'crown' && (
        <g>
          <circle cx="0" cy="0" r="18" fill={`url(#${uid}-crownHalo)`} opacity="0.85" />
          <path
            d="M-12,7 L-14,-6 L-5,0 L0,-11 L5,0 L14,-6 L12,7 Z"
            fill={`url(#${uid}-goldCoinGrad)`}
            stroke="#FFF7D6"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <rect x="-12" y="6" width="24" height="4.5" rx="2" fill="#B87A14" stroke="#FDE68A" strokeWidth="0.8" />
          <circle cx="0" cy="-1.5" r="2.6" fill="#10B981" stroke="#ECFDF5" strokeWidth="0.7" />
          <circle cx="-7.5" cy="2" r="1.6" fill="#F43F5E" />
          <circle cx="7.5" cy="2" r="1.6" fill="#F43F5E" />
        </g>
      )}

      {isNewest && (
        <g className="animate-coin-sparkle">
          <path
            d="M0,-14 L2,-2 L14,0 L2,2 L0,14 L-2,2 L-14,0 L-2,-2 Z"
            fill="#FFFBEB"
            opacity="0.95"
          />
        </g>
      )}
    </g>
  );
}

export const TreasureChestScene: React.FC<TreasureChestSceneProps> = ({
  count,
  target,
  tasbihCompleted,
  flyingDrops,
  variant = 'showcase',
  pulseKey,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const layout = useMemo(() => buildTreasureLayout(100), []);

  // Effective visible items inside the current chest (cycles cleanly per round up to 100)
  const effectiveFill = Math.min(100, Math.round((count / Math.max(1, target)) * 100));
  const visibleItems = useMemo(
    () => layout.slice(0, effectiveFill),
    [layout, effectiveFill]
  );

  const insideItems = useMemo(
    () => visibleItems.filter((item) => item.layer === 'inside'),
    [visibleItems]
  );
  const overflowItems = useMemo(
    () => visibleItems.filter((item) => item.layer === 'overflow'),
    [visibleItems]
  );

  // Lid smoothly opens wider as the user starts reciting Astaghfirullah
  const lidOpenProgress =
    effectiveFill === 0 ? 0.14 : Math.min(1, 0.36 + (effectiveFill / 20) * 0.64);
  const lidShiftY = -lidOpenProgress * 46;
  const lidScaleY = 0.42 + lidOpenProgress * 0.58;

  // Radiant golden light intensifies with every dhikr
  const glowIntensity = Math.min(1, 0.12 + (effectiveFill / 100) * 0.88);
  const moteCount = Math.min(14, Math.floor(effectiveFill / 6) + (tasbihCompleted > 0 ? 3 : 0));

  // Completed-round bonus gold stacks resting beside the chest
  const completedStacks = Math.min(6, tasbihCompleted);

  return (
    <div
      className={`relative select-none pointer-events-none flex items-center justify-center ${
        variant === 'backdrop' ? 'w-full h-full' : 'w-full max-w-[460px] mx-auto'
      }`}
      aria-hidden="true"
    >
      <div className="relative w-full aspect-[420/340]">
        {/* Animated flying gold coins / gems arcing into the open chest on each tap */}
        <AnimatePresence>
          {flyingDrops.map((drop) => (
            <motion.div
              key={drop.id}
              initial={{
                opacity: 0,
                x: `${drop.startXOffset}%`,
                y: '-28%',
                scale: 0.65,
                rotate: -25,
              }}
              animate={{
                opacity: [0, 1, 1, 0],
                x: `${drop.targetXOffset}%`,
                y: ['-28%', '10%', '46%', '54%'],
                scale: [0.7, 1.18, 0.95, 0.5],
                rotate: [0, 140, 260, 320],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-1/2 top-[12%] z-20 -translate-x-1/2"
            >
              {drop.kind === 'emerald' ? (
                <div className="w-5 h-5 rounded-sm rotate-45 bg-gradient-to-br from-emerald-300 via-emerald-500 to-emerald-800 border border-emerald-100 shadow-[0_0_14px_rgba(16,185,129,0.75)]" />
              ) : drop.kind === 'ruby' ? (
                <div className="w-5 h-5 rounded-sm rotate-45 bg-gradient-to-br from-rose-300 via-rose-500 to-rose-800 border border-rose-100 shadow-[0_0_14px_rgba(244,63,94,0.75)]" />
              ) : drop.kind === 'pearl' ? (
                <div className="w-4.5 h-4.5 rounded-full bg-gradient-to-br from-white via-amber-50 to-stone-300 border border-white shadow-[0_0_12px_rgba(255,251,235,0.9)]" />
              ) : drop.kind === 'ingot' ? (
                <div className="w-7 h-4 rounded-sm bg-gradient-to-br from-amber-100 via-amber-400 to-amber-700 border border-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.85)]" />
              ) : (
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#FFF5C0] via-[#EAB308] to-[#9A6208] border border-[#FFFBE6] shadow-[0_0_14px_rgba(234,179,8,0.85)]" />
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Main Ornate Handcrafted Golden Treasure Chest SVG */}
        <svg
          viewBox="0 0 420 340"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Warm golden sanctuary halo & sun rays */}
            <radialGradient id={`${uid}-chestAura`} cx="50%" cy="56%" r="50%">
              <stop offset="0%" stopColor="#FDE047" stopOpacity={0.55 * glowIntensity} />
              <stop offset="45%" stopColor="#EAB308" stopOpacity={0.24 * glowIntensity} />
              <stop offset="100%" stopColor="#F8F6F0" stopOpacity="0" />
            </radialGradient>

            <linearGradient id={`${uid}-sunRayGrad`} x1="50%" y1="100%" x2="50%" y2="0%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.34 * glowIntensity} />
              <stop offset="60%" stopColor="#FDE68A" stopOpacity={0.14 * glowIntensity} />
              <stop offset="100%" stopColor="#FFFBEB" stopOpacity="0" />
            </linearGradient>

            {/* Wood & Gold materials */}
            <linearGradient id={`${uid}-walnutFront`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6D3D1E" />
              <stop offset="50%" stopColor="#4F2A13" />
              <stop offset="100%" stopColor="#351A0A" />
            </linearGradient>

            <linearGradient id={`${uid}-walnutLid`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7C4724" />
              <stop offset="55%" stopColor="#562E14" />
              <stop offset="100%" stopColor="#2F1708" />
            </linearGradient>

            <linearGradient id={`${uid}-emeraldVelvet`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#124734" />
              <stop offset="100%" stopColor="#08241A" />
            </linearGradient>

            <linearGradient id={`${uid}-goldTrim`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF3B8" />
              <stop offset="32%" stopColor="#E8B949" />
              <stop offset="68%" stopColor="#B87D19" />
              <stop offset="100%" stopColor="#7C4F08" />
            </linearGradient>

            <linearGradient id={`${uid}-goldBandVert`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9A6411" />
              <stop offset="30%" stopColor="#FBE28D" />
              <stop offset="60%" stopColor="#D49A2A" />
              <stop offset="100%" stopColor="#7E4F08" />
            </linearGradient>

            <radialGradient id={`${uid}-goldCoinGrad`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFBE0" />
              <stop offset="35%" stopColor="#FACC15" />
              <stop offset="78%" stopColor="#CA8A04" />
              <stop offset="100%" stopColor="#854D0E" />
            </radialGradient>

            <linearGradient id={`${uid}-goldIngotFront`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="55%" stopColor="#CA8A04" />
              <stop offset="100%" stopColor="#854D0E" />
            </linearGradient>

            <linearGradient id={`${uid}-goldIngotTop`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="50%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#EAB308" />
            </linearGradient>

            <radialGradient id={`${uid}-pearlGrad`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#F8F3E6" />
              <stop offset="100%" stopColor="#D6CFC0" />
            </radialGradient>

            <linearGradient id={`${uid}-emeraldGemGrad`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="50%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>

            <linearGradient id={`${uid}-rubyGemGrad`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDA4AF" />
              <stop offset="50%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>

            <radialGradient id={`${uid}-crownHalo`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>

            <radialGradient id={`${uid}-floorShadow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3B2912" stopOpacity="0.24" />
              <stop offset="65%" stopColor="#3B2912" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#3B2912" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* 1. Ambient Sanctuary Golden Glow & Ascending Light Rays */}
          <ellipse
            cx="210"
            cy="195"
            rx={145 + effectiveFill * 0.5}
            ry={115 + effectiveFill * 0.35}
            fill={`url(#${uid}-chestAura)`}
            className="animate-gold-shimmer"
          />

          {effectiveFill > 0 && (
            <g opacity={Math.min(1, 0.25 + (effectiveFill / 100) * 0.75)}>
              <polygon points="168,185 88,18 158,18 196,185" fill={`url(#${uid}-sunRayGrad)`} />
              <polygon points="196,185 178,6 242,6 224,185" fill={`url(#${uid}-sunRayGrad)`} />
              <polygon points="224,185 262,18 332,18 252,185" fill={`url(#${uid}-sunRayGrad)`} />
            </g>
          )}

          {/* Soft grounded shadow under the chest */}
          <ellipse cx="210" cy="282" rx="148" ry="26" fill={`url(#${uid}-floorShadow)`} />

          {/* 2. Completed-Round Bonus Gold Stacks flanking the chest */}
          {Array.from({ length: completedStacks }).map((_, idx) => {
            const isLeft = idx % 2 === 0;
            const rank = Math.floor(idx / 2);
            const sx = isLeft ? 74 - rank * 19 : 346 + rank * 19;
            const sy = 274 - rank * 5;
            return (
              <g key={`round-stack-${idx}`} transform={`translate(${sx}, ${sy})`}>
                {[0, -4, -8, -12].map((dy) => (
                  <g key={dy} transform={`translate(0, ${dy})`}>
                    <ellipse cx="0" cy="2" rx="11" ry="5.5" fill="#7A4C07" opacity="0.45" />
                    <ellipse
                      cx="0"
                      cy="0"
                      rx="11"
                      ry="5.5"
                      fill={`url(#${uid}-goldCoinGrad)`}
                      stroke="#FFF3B8"
                      strokeWidth="0.7"
                    />
                  </g>
                ))}
              </g>
            );
          })}

          {/* 3. Open Curved Chest Lid (Back & Inner Emerald Velvet) */}
          <g
            style={{
              transform: `translateY(${lidShiftY.toFixed(1)}px)`,
              transition: 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Outer arched wooden lid dome */}
            <path
              d="M96,198 C96,128 134,108 210,108 C286,108 324,128 324,198 Z"
              fill={`url(#${uid}-walnutLid)`}
              stroke={`url(#${uid}-goldTrim)`}
              strokeWidth="4.5"
              transform={`translate(0, ${(198 * (1 - lidScaleY)).toFixed(1)}) scale(1, ${lidScaleY.toFixed(3)})`}
            />
            {/* Inner emerald velvet lining inside open lid */}
            <path
              d="M108,196 C108,142 142,124 210,124 C278,124 312,142 312,196 Z"
              fill={`url(#${uid}-emeraldVelvet)`}
              stroke="#D49A2A"
              strokeWidth="2"
              transform={`translate(0, ${(196 * (1 - lidScaleY)).toFixed(1)}) scale(1, ${lidScaleY.toFixed(3)})`}
            />
            {/* Decorative gold arches on the lid */}
            <path
              d="M156,195 C156,144 168,125 174,113"
              stroke={`url(#${uid}-goldBandVert)`}
              strokeWidth="9"
              strokeLinecap="round"
              opacity="0.75"
              transform={`translate(0, ${(195 * (1 - lidScaleY)).toFixed(1)}) scale(1, ${lidScaleY.toFixed(3)})`}
            />
            <path
              d="M264,195 C264,144 252,125 246,113"
              stroke={`url(#${uid}-goldBandVert)`}
              strokeWidth="9"
              strokeLinecap="round"
              opacity="0.75"
              transform={`translate(0, ${(195 * (1 - lidScaleY)).toFixed(1)}) scale(1, ${lidScaleY.toFixed(3)})`}
            />
          </g>

          {/* 4. Dark Interior Cavity of Chest Box */}
          <path
            d="M102,188 L318,188 L310,224 L110,224 Z"
            fill="#1D1107"
            stroke="#9A6411"
            strokeWidth="2"
          />

          {/* Subtle golden base glow inside chest cavity */}
          {effectiveFill > 0 && (
            <ellipse
              cx="210"
              cy="196"
              rx="98"
              ry="24"
              fill="#F59E0B"
              opacity={0.18 + glowIntensity * 0.35}
            />
          )}

          {/* 5. Persistent Treasure Mound Inside the Chest (grows with EVERY Astaghfirullah!) */}
          <g>
            {insideItems.map((item) =>
              renderTreasurePiece(item, item.index === effectiveFill && pulseKey > 0, uid)
            )}
          </g>

          {/* 6. Chest Front Wooden Body & Chased 24K Gold Straps */}
          <g
            style={{
              transformOrigin: '210px 240px',
            }}
          >
            {/* Main wooden chest front */}
            <path
              d="M98,192 L322,192 L314,276 C313,281 308,284 302,284 L118,284 C112,284 107,281 106,276 Z"
              fill={`url(#${uid}-walnutFront)`}
              stroke={`url(#${uid}-goldTrim)`}
              strokeWidth="4"
            />

            {/* Subtle horizontal wood plank seams */}
            <line x1="101" y1="222" x2="319" y2="222" stroke="#241005" strokeWidth="1.5" opacity="0.65" />
            <line x1="104" y1="252" x2="316" y2="252" stroke="#241005" strokeWidth="1.5" opacity="0.65" />

            {/* Top gilded rim lip */}
            <rect
              x="94"
              y="186"
              width="232"
              height="12"
              rx="4"
              fill={`url(#${uid}-goldTrim)`}
              stroke="#7A4C07"
              strokeWidth="1"
            />

            {/* Left & Right Vertical Gold Structural Bands */}
            <path d="M138,196 L154,196 L150,283 L134,283 Z" fill={`url(#${uid}-goldBandVert)`} />
            <path d="M266,196 L282,196 L286,283 L270,283 Z" fill={`url(#${uid}-goldBandVert)`} />

            {/* Decorative Gold Rivets along bands */}
            {[208, 236, 266].map((ry) => (
              <g key={`rivets-${ry}`}>
                <circle cx="144" cy={ry} r="2.6" fill="#FFF7D6" stroke="#7A4C07" strokeWidth="0.7" />
                <circle cx="276" cy={ry} r="2.6" fill="#FFF7D6" stroke="#7A4C07" strokeWidth="0.7" />
              </g>
            ))}

            {/* Ornate Gold Corner Brackets */}
            <path d="M98,196 L120,196 L100,218 Z" fill={`url(#${uid}-goldTrim)`} opacity="0.9" />
            <path d="M322,196 L300,196 L320,218 Z" fill={`url(#${uid}-goldTrim)`} opacity="0.9" />
            <path d="M106,282 L128,282 L107,262 Z" fill={`url(#${uid}-goldTrim)`} opacity="0.85" />
            <path d="M314,282 L292,282 L313,262 Z" fill={`url(#${uid}-goldTrim)`} opacity="0.85" />

            {/* Side Brass Carrying Rings */}
            <circle cx="94" cy="236" r="10" stroke={`url(#${uid}-goldTrim)`} strokeWidth="4" fill="none" />
            <circle cx="326" cy="236" r="10" stroke={`url(#${uid}-goldTrim)`} strokeWidth="4" fill="none" />

            {/* Center Escutcheon Lockplate with Emerald Cabochon */}
            <path
              d="M192,190 L228,190 L232,216 C232,229 221,238 210,242 C199,238 188,229 188,216 Z"
              fill={`url(#${uid}-goldTrim)`}
              stroke="#7A4C07"
              strokeWidth="1.5"
            />
            <path
              d="M197,196 L223,196 L226,214 C226,223 218,230 210,234 C202,230 194,223 194,214 Z"
              fill="#3B200B"
              opacity="0.75"
            />
            {/* Keyhole & Emerald Accent */}
            <circle cx="210" cy="209" r="5" fill="#10B981" stroke="#FDE68A" strokeWidth="1.2" />
            <path d="M207.8,214 L212.2,214 L213.5,225 L206.5,225 Z" fill="#FDE68A" />
          </g>

          {/* 7. Overflowing Coins & Jewels resting in front/beside the chest */}
          <g>
            {overflowItems.map((item) =>
              renderTreasurePiece(item, item.index === effectiveFill && pulseKey > 0, uid)
            )}
          </g>

          {/* 8. Ascending Golden Light Motes floating gently upward */}
          {Array.from({ length: moteCount }).map((_, i) => {
            const mx = 108 + seeded(i * 19 + 4) * 204;
            const my = 48 + seeded(i * 23 + 9) * 124;
            const radius = 1.6 + seeded(i * 7 + 2) * 2.4;
            const delay = (i * 0.45) % 4.5;
            return (
              <circle
                key={`mote-${i}`}
                cx={mx}
                cy={my}
                r={radius}
                fill="#FDE047"
                className="animate-gentle-float"
                style={{ animationDelay: `${delay.toFixed(2)}s` }}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
};
