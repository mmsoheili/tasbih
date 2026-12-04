import React, { useId, useMemo, useState } from 'react';
import { Check, Lock } from 'lucide-react';
import {
  DHIKR_ACHIEVEMENTS,
  type AchievementIconKey,
} from '../data/achievements';
import { UI_STRINGS, formatNumber } from '../i18n';
import type { Language } from '../types';

interface AchievementsSectionProps {
  totalCount: number;
  lang: Language;
}

const AchievementMedallion: React.FC<{
  icon: AchievementIconKey;
  unlocked: boolean;
}> = ({ icon, unlocked }) => {
  const uid = useId();
  const fieldGrad = `ach-field-${uid}`;
  const goldGrad = `ach-gold-${uid}`;

  const strokeAccent = unlocked ? '#D49A2A' : '#CFC7B2';
  const symbolFill = unlocked ? `url(#${goldGrad})` : '#9BA49E';

  return (
    <svg
      viewBox="0 0 56 56"
      className="w-11 h-11 shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={fieldGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#165D43' : '#EFEAD9'} />
          <stop offset="100%" stopColor={unlocked ? '#0B3525' : '#E4DEC9'} />
        </linearGradient>
        <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF2B8" />
          <stop offset="55%" stopColor="#E6AC32" />
          <stop offset="100%" stopColor="#B87A14" />
        </linearGradient>
      </defs>

      {/* Outer seal geometry */}
      <circle
        cx="28"
        cy="28"
        r="24"
        fill={`url(#${fieldGrad})`}
        stroke={strokeAccent}
        strokeWidth="1.6"
      />
      <circle
        cx="28"
        cy="28"
        r="20"
        fill="none"
        stroke={unlocked ? 'rgba(247, 211, 114, 0.35)' : 'rgba(130, 140, 134, 0.22)'}
        strokeWidth="1"
        strokeDasharray={unlocked ? undefined : '2.5 2.5'}
      />

      {/* Milestone-specific crisp geometric emblem */}
      {icon === 'bead' && (
        <g>
          <circle
            cx="28"
            cy="26"
            r="9.5"
            fill="none"
            stroke={symbolFill}
            strokeWidth="2.2"
          />
          <circle cx="28" cy="16.5" r="2.2" fill={symbolFill} />
          <circle cx="36.2" cy="21.2" r="2" fill={symbolFill} />
          <circle cx="36.2" cy="30.8" r="2" fill={symbolFill} />
          <circle cx="19.8" cy="21.2" r="2" fill={symbolFill} />
          <circle cx="19.8" cy="30.8" r="2" fill={symbolFill} />
          <path
            d="M28 35.5V41.5M26 39.5L28 42.5L30 39.5"
            stroke={symbolFill}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      )}

      {icon === 'crescent' && (
        <g>
          <path
            d="M31.8 18.2C26.5 18.7 22.4 23 22.4 28.4C22.4 33.9 26.8 38.4 32.3 38.4C34.2 38.4 35.9 37.9 37.4 37C35.2 39.3 32.1 40.7 28.6 40.7C21.8 40.7 16.3 35.2 16.3 28.4C16.3 21.6 21.8 16.1 28.6 16.1C30 16.1 31.3 16.3 32.5 16.8C32.2 17.2 32 17.7 31.8 18.2Z"
            fill={symbolFill}
          />
          <path
            d="M34.5 22L35.6 24.8L38.5 25L36.2 26.9L37 29.7L34.5 28.1L32 29.7L32.8 26.9L30.5 25L33.4 24.8Z"
            fill={symbolFill}
          />
        </g>
      )}

      {icon === 'beacon' && (
        <g>
          <path
            d="M28 15L31.4 22.8L39.8 23.6L33.4 29.2L35.3 37.5L28 33.1L20.7 37.5L22.6 29.2L16.2 23.6L24.6 22.8Z"
            fill={symbolFill}
          />
          <circle
            cx="28"
            cy="27.2"
            r="3"
            fill={unlocked ? '#0F412E' : '#E7E1CF'}
          />
        </g>
      )}

      {icon === 'chest' && (
        <g>
          <path
            d="M17.5 26H38.5V36.5C38.5 37.6 37.6 38.5 36.5 38.5H19.5C18.4 38.5 17.5 37.6 17.5 36.5V26Z"
            fill={symbolFill}
          />
          <path
            d="M17.5 24.2C17.5 20.6 20.6 18 24.5 18H31.5C35.4 18 38.5 20.6 38.5 24.2V24.6H17.5V24.2Z"
            fill={symbolFill}
          />
          <rect
            x="26"
            y="24"
            width="4"
            height="6"
            rx="1.2"
            fill={unlocked ? '#0F412E' : '#E7E1CF'}
          />
        </g>
      )}

      {icon === 'octagram' && (
        <g>
          <rect
            x="19.5"
            y="19.5"
            width="17"
            height="17"
            rx="2"
            fill={symbolFill}
          />
          <rect
            x="19.5"
            y="19.5"
            width="17"
            height="17"
            rx="2"
            transform="rotate(45 28 28)"
            fill={symbolFill}
          />
          <circle
            cx="28"
            cy="28"
            r="4.5"
            fill={unlocked ? '#0F412E' : '#E7E1CF'}
          />
        </g>
      )}

      {icon === 'crown' && (
        <g>
          <path
            d="M16.5 35.5L18.5 22L23.8 27L28 19L32.2 27L37.5 22L39.5 35.5H16.5Z"
            fill={symbolFill}
          />
          <rect x="17.5" y="37.2" width="21" height="2.4" rx="1.2" fill={symbolFill} />
          <circle cx="28" cy="17.2" r="1.8" fill={symbolFill} />
          <circle cx="18.2" cy="20.4" r="1.5" fill={symbolFill} />
          <circle cx="37.8" cy="20.4" r="1.5" fill={symbolFill} />
        </g>
      )}
    </svg>
  );
};

export const AchievementsSection: React.FC<AchievementsSectionProps> = ({
  totalCount,
  lang,
}) => {
  const t = UI_STRINGS[lang];
  const fmt = (n: number) => formatNumber(n, lang);

  const { unlockedCount, nextBadge } = useMemo(() => {
    let unlocked = 0;
    let next = DHIKR_ACHIEVEMENTS[0] as (typeof DHIKR_ACHIEVEMENTS)[number] | null;
    next = null;
    for (const badge of DHIKR_ACHIEVEMENTS) {
      if (totalCount >= badge.target) {
        unlocked++;
      } else if (!next) {
        next = badge;
      }
    }
    return { unlockedCount: unlocked, nextBadge: next };
  }, [totalCount]);

  // Default selected badge is the most recently unlocked one, or the first upcoming one
  const defaultSelectedId = useMemo(() => {
    const unlockedList = DHIKR_ACHIEVEMENTS.filter((b) => totalCount >= b.target);
    if (unlockedList.length > 0) {
      return unlockedList[unlockedList.length - 1].id;
    }
    return DHIKR_ACHIEVEMENTS[0].id;
  }, [totalCount]);

  const [selectedId, setSelectedId] = useState<string>(defaultSelectedId);

  const selectedBadge =
    DHIKR_ACHIEVEMENTS.find((b) => b.id === selectedId) ?? DHIKR_ACHIEVEMENTS[0];
  const selectedUnlocked = totalCount >= selectedBadge.target;
  const selectedPct = Math.min(
    100,
    Math.round((totalCount / Math.max(1, selectedBadge.target)) * 100)
  );

  const nextPct = nextBadge
    ? Math.min(100, Math.round((totalCount / Math.max(1, nextBadge.target)) * 100))
    : 100;

  return (
    <section
      aria-label={t.achievementsTitle}
      className="rounded-2xl bg-white/80 border border-[#E5DEC9] p-4"
    >
      {/* Header row with unboxed metadata */}
      <div className="flex items-baseline justify-between gap-2 mb-2.5">
        <h3 className="text-sm font-bold text-[#1A2420]">{t.achievementsTitle}</h3>
        <span className="text-xs font-medium text-[#647069] tabular-nums">
          {t.achievementsUnlockedSummary(
            fmt(unlockedCount),
            fmt(DHIKR_ACHIEVEMENTS.length)
          )}
        </span>
      </div>

      {/* Next milestone progress line */}
      <div className="mb-3.5">
        <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
          {nextBadge ? (
            <>
              <span className="text-[#4D5C54] truncate">
                {t.achievementRemaining(
                  fmt(Math.max(0, nextBadge.target - totalCount)),
                  nextBadge.title[lang]
                )}
              </span>
              <span className="font-semibold text-[#14533C] tabular-nums shrink-0">
                {fmt(nextPct)}%
              </span>
            </>
          ) : (
            <span className="font-semibold text-[#8A5D10] flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#14533C] shrink-0" />
              <span>{t.allAchievementsUnlocked}</span>
            </span>
          )}
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#EAE4D3] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#14533C] to-[#D49A2A] transition-all duration-300"
            style={{ width: `${nextPct}%` }}
          />
        </div>
      </div>

      {/* Interactive Badge Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {DHIKR_ACHIEVEMENTS.map((badge) => {
          const unlocked = totalCount >= badge.target;
          const isSelected = badge.id === selectedBadge.id;

          return (
            <button
              key={badge.id}
              type="button"
              onClick={() => setSelectedId(badge.id)}
              aria-pressed={isSelected}
              className={`min-h-[44px] rounded-xl border px-2.5 py-3 flex flex-col items-center text-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14533C] active:scale-[0.98] ${
                unlocked
                  ? 'bg-gradient-to-b from-[#FFFDF7] to-[#F7F1E1] border-[#DFC994] text-[#1A2420]'
                  : 'bg-[#F8F5EC]/75 border-[#EAE4D3] text-[#6B7670] hover:bg-white/90'
              } ${
                isSelected
                  ? 'ring-2 ring-[#C8922A] ring-offset-1 ring-offset-[#FAF8F2]'
                  : ''
              }`}
            >
              <div className="relative">
                <AchievementMedallion icon={badge.icon} unlocked={unlocked} />
                {!unlocked && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -end-0.5 w-4 h-4 rounded-full bg-[#FAF8F2] border border-[#D8D0BC] flex items-center justify-center text-[#7E8983]"
                  >
                    <Lock className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>

              <span
                className={`mt-2 text-xs font-semibold leading-snug line-clamp-2 ${
                  unlocked ? 'text-[#14533C]' : 'text-[#55635C]'
                }`}
              >
                {badge.title[lang]}
              </span>

              <span className="mt-0.5 text-[11px] font-medium tabular-nums text-[#7B8680]">
                {fmt(badge.target)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Badge Details Footer */}
      <div className="mt-3 pt-3 border-t border-[#EFEAD9] flex items-center justify-between gap-3 flex-wrap text-xs">
        <div className="min-w-0">
          <span className="font-semibold text-[#1A2420]">
            {selectedBadge.title[lang]}
          </span>
          <span className="text-[#707D76]" aria-hidden="true">
            {' '}
            ·{' '}
          </span>
          <span className="text-[#5B6861]">{selectedBadge.subtitle[lang]}</span>
        </div>

        <div className="shrink-0 tabular-nums font-semibold flex items-center gap-1.5">
          {selectedUnlocked ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#14533C]" />
              <span className="text-[#14533C]">{t.achievementUnlocked}</span>
            </>
          ) : (
            <span className="text-[#8A5D10]">
              {fmt(totalCount)} / {fmt(selectedBadge.target)} ({fmt(selectedPct)}%)
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
