import React from 'react';
import { Award, Check, Coins, Eye, Lock, Sparkles } from 'lucide-react';
import type {
  CalendarSystem,
  CompletedWorldRecord,
  Language,
} from '../../game/types';
import { COSMETIC_DECORATIONS, SYMBOLIC_ACHIEVEMENTS } from '../../game/rewardsConfig';
import { NOOR_STRINGS, formatLocalizedDate, formatNum } from '../../i18n/noorStrings';
import { WorldMiniatureEmblem } from './WorldMiniatureEmblem';

interface CollectionViewProps {
  lang: Language;
  calendar: CalendarSystem;
  coins: number;
  completedWorlds: CompletedWorldRecord[];
  unlockedAchievements: Record<string, number>;
  unlockedCosmetics: string[];
  equippedCosmetics: string[];
  onRevisitCompleted: (record: CompletedWorldRecord) => void;
  onUnlockCosmetic: (cosmeticId: string) => void;
  onToggleCosmetic: (cosmeticId: string) => void;
}

export const CollectionView: React.FC<CollectionViewProps> = ({
  lang,
  calendar,
  coins,
  completedWorlds,
  unlockedAchievements,
  unlockedCosmetics,
  equippedCosmetics,
  onRevisitCompleted,
  onUnlockCosmetic,
  onToggleCosmetic,
}) => {
  const t = NOOR_STRINGS[lang];
  const fmt = (n: number) => formatNum(n, lang);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-7">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#14231D] text-balance">
            {t.collectionTitle}
          </h2>
          <p className="mt-1 text-sm text-[#55645D]">{t.collectionSubtitle}</p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E4DCC8] px-4 py-2.5 flex items-center gap-2 text-sm font-bold text-[#8A5B0E] tabular-nums">
          <Coins className="w-4 h-4 text-[#D19626]" />
          <span>{fmt(coins)}</span>
          <span className="text-xs font-medium text-[#6C7771]">{t.coinsLabel}</span>
        </div>
      </div>

      {/* 1. Completed Miniature Worlds Archive */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#14231D]">{t.completedWorldsHeading}</h3>
          <span className="text-xs text-[#607068] tabular-nums">
            {fmt(completedWorlds.length)}
          </span>
        </div>

        {completedWorlds.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D7CEB7] bg-[#FAF8F2] p-6 text-center text-sm text-[#5C6B63]">
            {t.noCompletedWorlds}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {completedWorlds.map((rec) => (
              <div
                key={rec.id}
                className="rounded-2xl bg-white border border-[#E4DCC8] p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <WorldMiniatureEmblem
                    archetype={rec.archetype}
                    palette={rec.palette}
                    progress={1}
                    size={58}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-[#14231D] truncate">
                      {rec.worldName[lang]}
                    </div>
                    <div className="mt-0.5 text-xs text-[#607068] flex items-center gap-1.5 flex-wrap">
                      <span>{t.chapterLabel(fmt(rec.chapter))}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{fmt(rec.totalCount)}</span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#14533C] font-medium truncate">
                      {rec.badgeTitle[lang]}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#7D8A83]">
                      {formatLocalizedDate(new Date(rec.completedAt), lang, calendar)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRevisitCompleted(rec)}
                  className="w-full min-h-[42px] rounded-xl bg-[#F4EFE2] hover:bg-[#EAE2CE] text-[#14533C] text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{t.revisitWorld}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Cosmetic Garden Decorations (Symbolic Coins) */}
      <section className="pt-2 border-t border-[#E4DCC8]">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-[#14231D]">{t.cosmeticsHeading}</h3>
          <p className="mt-0.5 text-xs text-[#63736B]">{t.cosmeticsDisclaimer}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COSMETIC_DECORATIONS.map((item) => {
            const unlocked = unlockedCosmetics.includes(item.id);
            const equipped = equippedCosmetics.includes(item.id);
            const canAfford = coins >= item.cost;

            return (
              <div
                key={item.id}
                className={`rounded-2xl p-4 border flex flex-col justify-between gap-3 ${
                  equipped
                    ? 'bg-white border-[#14533C]'
                    : 'bg-[#FAF8F2] border-[#E4DCC8]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#14231D]">{item.name[lang]}</span>
                    <Sparkles
                      className={`w-4 h-4 shrink-0 ${
                        unlocked ? 'text-[#D19626]' : 'text-[#A0A9A3]'
                      }`}
                    />
                  </div>
                  <p className="mt-1 text-xs text-[#5B6B63] leading-relaxed">
                    {item.description[lang]}
                  </p>
                </div>

                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => onToggleCosmetic(item.id)}
                    className={`w-full min-h-[42px] rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                      equipped
                        ? 'bg-[#14533C] text-white hover:bg-[#0F422F]'
                        : 'bg-white border border-[#D8CEB6] text-[#14533C] hover:bg-[#F3EDE0]'
                    }`}
                  >
                    {equipped && <Check className="w-3.5 h-3.5" />}
                    <span>{equipped ? t.equippedLabel : t.equipLabel}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onUnlockCosmetic(item.id)}
                    className="w-full min-h-[42px] rounded-xl bg-[#EFE8D6] hover:bg-[#E5DBBF] disabled:opacity-45 disabled:cursor-not-allowed text-[#784F0B] text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>{t.unlockCost(fmt(item.cost))}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Symbolic Achievements */}
      <section className="pt-2 border-t border-[#E4DCC8]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#14231D]">{t.achievementsHeading}</h3>
          <span className="text-xs text-[#607068] tabular-nums">
            {fmt(Object.keys(unlockedAchievements).length)} / {fmt(SYMBOLIC_ACHIEVEMENTS.length)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SYMBOLIC_ACHIEVEMENTS.map((ach) => {
            const unlockedAt = unlockedAchievements[ach.id];
            const isUnlocked = Boolean(unlockedAt);

            return (
              <div
                key={ach.id}
                className={`rounded-2xl p-4 border transition-colors ${
                  isUnlocked
                    ? 'bg-white border-[#D6B87A]'
                    : 'bg-[#FAF8F2]/80 border-[#E4DCC8] opacity-70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      isUnlocked
                        ? 'bg-[#14533C] text-[#F8D477]'
                        : 'bg-[#E9E2D0] text-[#8B948F]'
                    }`}
                  >
                    {isUnlocked ? <Award className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                  </div>
                  {isUnlocked && (
                    <span className="text-[11px] text-[#7A8780]">
                      {formatLocalizedDate(new Date(unlockedAt), lang, calendar)}
                    </span>
                  )}
                </div>

                <div className="font-bold text-sm text-[#14231D]">{ach.title[lang]}</div>
                <p className="mt-1 text-xs text-[#5B6B63] leading-relaxed">
                  {ach.description[lang]}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
