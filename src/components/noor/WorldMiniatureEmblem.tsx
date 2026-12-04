import React, { useId } from 'react';
import type { WorldArchetype, WorldPalette } from '../../game/types';

interface WorldMiniatureEmblemProps {
  archetype: WorldArchetype;
  palette: WorldPalette;
  progress?: number; // 0..1
  size?: number;
  className?: string;
}

/**
 * Bespoke isometric miniature island SVG emblem tinted dynamically by each world's palette.
 * Used in Worlds, Seasons, Collection, and AI Preview cards without emojis or raster placeholders.
 */
export const WorldMiniatureEmblem: React.FC<WorldMiniatureEmblemProps> = ({
  archetype,
  palette,
  progress = 1,
  size = 56,
  className = '',
}) => {
  const uid = useId();
  const skyGradId = `sky-${uid}`;
  const clamped = Math.max(0, Math.min(1, progress));
  const groundFill = clamped >= 0.3 ? palette.soilLush : palette.soilDry;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 rounded-2xl ${className}`}
    >
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="100%" stopColor={palette.skyBottom} />
        </linearGradient>
      </defs>

      <rect width="64" height="64" rx="16" fill={`url(#${skyGradId})`} />

      {/* Soft sun / celestial glow */}
      <circle
        cx="32"
        cy="18"
        r="11"
        fill={palette.accentGold}
        fillOpacity={archetype === 'cosmos' ? 0.25 : 0.22}
      />

      {archetype === 'cosmos' ? (
        <>
          <ellipse cx="32" cy="40" rx="22" ry="11" fill={palette.cliffDark} />
          <ellipse cx="32" cy="38" rx="21" ry="10" fill={palette.soilLush} />
          <ellipse
            cx="32"
            cy="38"
            rx="18"
            ry="8.5"
            stroke={palette.accentGold}
            strokeOpacity="0.6"
            strokeWidth="1"
          />
          <circle cx="24" cy="24" r="3" fill={palette.water} />
          <ellipse
            cx="24"
            cy="24.5"
            rx="6.5"
            ry="2"
            stroke={palette.accentGold}
            strokeWidth="0.9"
          />
          <circle cx="42" cy="20" r="2.2" fill={palette.particle} />
          <circle cx="34" cy="35" r="2.6" fill={palette.blossom} />
        </>
      ) : (
        <>
          {/* Cutaway isometric diamond island */}
          <polygon points="10,38 32,49 32,56 10,45" fill={palette.cliffLight} />
          <polygon points="54,38 32,49 32,56 54,45" fill={palette.cliffDark} />
          <polygon points="32,27 54,38 32,49 10,38" fill={groundFill} />

          {/* Flowing water accent */}
          {(archetype === 'garden' ||
            archetype === 'oasis' ||
            archetype === 'restoration' ||
            archetype === 'blossoms') && (
            <ellipse
              cx="34"
              cy="39.5"
              rx={archetype === 'oasis' ? 9 : 7}
              ry={archetype === 'oasis' ? 4.2 : 3.2}
              fill={palette.water}
            />
          )}

          {/* Archetype hero silhouette */}
          {archetype === 'mountain' && (
            <>
              <polygon points="32,14 19,37 32,40" fill={palette.foliageLight} />
              <polygon points="32,14 45,37 32,40" fill={palette.foliageDark} />
              <polygon points="32,14 27,23 32,24.5 37,23" fill="#FFF7DF" />
            </>
          )}

          {archetype === 'garden' && (
            <>
              <rect x="21" y="29" width="2.4" height="7" rx="1" fill="#734A2B" />
              <circle cx="22.2" cy="26" r="6" fill={palette.foliageDark} />
              <circle cx="21.5" cy="24.5" r="4.8" fill={palette.foliageLight} />
              <circle cx="23.5" cy="24" r="1.3" fill={palette.blossom} />
              <rect x="38.5" y="27" width="2.2" height="6" rx="1" fill="#734A2B" />
              <circle cx="39.6" cy="24.5" r="4.8" fill={palette.foliageLight} />
            </>
          )}

          {archetype === 'farm' && (
            <>
              <line x1="22" y1="38" x2="20" y2="27" stroke={palette.accentGold} strokeWidth="2" strokeLinecap="round" />
              <line x1="27" y1="39" x2="27" y2="25" stroke={palette.accentGold} strokeWidth="2" strokeLinecap="round" />
              <line x1="33" y1="38" x2="34" y2="26" stroke={palette.accentGold} strokeWidth="2" strokeLinecap="round" />
              <line x1="39" y1="36" x2="41" y2="27" stroke={palette.foliageLight} strokeWidth="2" strokeLinecap="round" />
              <circle cx="27" cy="23.5" r="2.2" fill={palette.accentGold} />
              <circle cx="34" cy="24.5" r="2" fill={palette.blossom} />
            </>
          )}

          {archetype === 'oasis' && (
            <>
              <path d="M23 37 Q25 29 22 23" stroke="#8A5F37" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M22 23 Q15 21 14 25" stroke={palette.foliageLight} strokeWidth="2" strokeLinecap="round" />
              <path d="M22 23 Q28 19 31 24" stroke={palette.foliageDark} strokeWidth="2" strokeLinecap="round" />
              <path d="M22 23 Q21 17 26 18" stroke={palette.foliageLight} strokeWidth="2" strokeLinecap="round" />
            </>
          )}

          {archetype === 'blossoms' && (
            <>
              <circle cx="24" cy="33" r="4.2" fill={palette.foliageDark} />
              <circle cx="24" cy="31.5" r="2.5" fill={palette.blossom} />
              <circle cx="40" cy="32" r="4.2" fill={palette.foliageLight} />
              <circle cx="40" cy="30.5" r="2.5" fill={palette.blossom} />
              <circle cx="32" cy="27" r="2.2" fill={palette.accentGold} />
            </>
          )}

          {archetype === 'restoration' && (
            <>
              <rect x="26" y="25" width="12" height="10" rx="1.5" fill="#F2EAD7" />
              <path d="M26 25 Q32 16 38 25 Z" fill={palette.foliageDark} />
              <circle cx="32" cy="18.5" r="1.4" fill={palette.accentGold} />
              <rect x="30" y="29" width="4" height="6" rx="2" fill="#184C39" />
            </>
          )}
        </>
      )}
    </svg>
  );
};
