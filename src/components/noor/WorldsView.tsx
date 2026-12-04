import React from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Language, WorldConfig, WorldProgressRecord } from '../../game/types';
import { MilestoneManager } from '../../game/managers';
import { NOOR_STRINGS, formatNum, getDirection } from '../../i18n/noorStrings';
import { WorldMiniatureEmblem } from './WorldMiniatureEmblem';

interface WorldsViewProps {
  lang: Language;
  worlds: WorldConfig[];
  progressMap: Record<string, WorldProgressRecord>;
  activeWorldId: string;
  onSelectWorld: (worldId: string) => void;
}

export const WorldsView: React.FC<WorldsViewProps> = ({
  lang,
  worlds,
  progressMap,
  activeWorldId,
  onSelectWorld,
}) => {
  const t = NOOR_STRINGS[lang];
  const dir = getDirection(lang);
  const fmt = (n: number) => formatNum(n, lang);
  const ArrowIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
      <div className="mb-5">
        <h2 className="text-xl sm:text-2xl font-bold text-[#14231D] text-balance">
          {t.worldsTitle}
        </h2>
        <p className="mt-1 text-sm text-[#55645D]">{t.worldsSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {worlds.map((world) => {
          const wp = progressMap[world.id];
          const count = wp?.currentCount ?? 0;
          const chapter = wp?.chapter ?? 1;
          const completed = wp?.completedChapters ?? 0;
          const pct = Math.min(100, Math.round((count / Math.max(1, world.targetCount)) * 100));
          const milestone = MilestoneManager.getMilestoneForCount(world, count);
          const isActive = world.id === activeWorldId;

          return (
            <button
              key={world.id}
              type="button"
              onClick={() => onSelectWorld(world.id)}
              className={`w-full text-start rounded-2xl p-4 border transition-all cursor-pointer flex items-start gap-3.5 ${
                isActive
                  ? 'bg-white border-[#14533C] shadow-sm'
                  : 'bg-[#FAF8F2] border-[#E4DCC8] hover:bg-white hover:border-[#C9BEA3]'
              }`}
            >
              <WorldMiniatureEmblem
                archetype={world.archetype}
                palette={world.palette}
                progress={Math.max(0.35, count / Math.max(1, world.targetCount))}
                size={60}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#14231D] text-base truncate">
                    {world.name[lang]}
                  </span>
                  {isActive ? (
                    <span className="text-xs font-semibold text-[#14533C] flex items-center gap-1 shrink-0">
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      <span>{t.activeWorldTag}</span>
                    </span>
                  ) : (
                    <ArrowIcon className="w-4 h-4 text-[#7D8A83] shrink-0" />
                  )}
                </div>

                <p className="mt-0.5 font-arabic text-base text-[#14533C] leading-snug truncate">
                  {world.arabicDhikr}
                </p>

                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#607068] flex-wrap">
                  <span>{t.chapterLabel(fmt(chapter))}</span>
                  <span aria-hidden="true">·</span>
                  <span>{milestone.name[lang]}</span>
                  {completed > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#9E6B13] tabular-nums">
                        {fmt(completed)}×
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-2.5 flex items-center gap-2.5">
                  <div className="flex-1 h-1.5 rounded-full bg-[#E8E0CC] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: world.palette.soilLush,
                      }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#1F352C] tabular-nums whitespace-nowrap">
                    {fmt(count)} / {fmt(world.targetCount)}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
