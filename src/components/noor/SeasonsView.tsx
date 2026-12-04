import React from 'react';
import { Calendar, Check, Sparkles } from 'lucide-react';
import type {
  CalendarSystem,
  Language,
  SeasonConfig,
  SpecialEventId,
  WorldProgressRecord,
} from '../../game/types';
import { SPECIAL_EVENTS, getMonthLabel } from '../../game/seasonsConfig';
import { NOOR_STRINGS, formatNum } from '../../i18n/noorStrings';
import { WorldMiniatureEmblem } from './WorldMiniatureEmblem';

interface SeasonsViewProps {
  lang: Language;
  calendar: CalendarSystem;
  activeSeason: SeasonConfig;
  allSeasons: SeasonConfig[];
  progressMap: Record<string, WorldProgressRecord>;
  activeWorldId: string;
  specialEvent: SpecialEventId;
  onEnterSeason: (season: SeasonConfig) => void;
  onSelectSpecialEvent: (eventId: SpecialEventId) => void;
}

export const SeasonsView: React.FC<SeasonsViewProps> = ({
  lang,
  calendar,
  activeSeason,
  allSeasons,
  progressMap,
  activeWorldId,
  specialEvent,
  onEnterSeason,
  onSelectSpecialEvent,
}) => {
  const t = NOOR_STRINGS[lang];
  const fmt = (n: number) => formatNum(n, lang);

  const activeSeasonWorldId = `seasonal-${activeSeason.id}`;
  const activeSeasonProgress = progressMap[activeSeasonWorldId];
  const activeCount = activeSeasonProgress?.currentCount ?? 0;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#14231D] text-balance">
          {t.seasonsTitle}
        </h2>
        <p className="mt-1 text-sm text-[#55645D]">{t.seasonsSubtitle}</p>
      </div>

      {/* Active Monthly Season Hero Spotlight */}
      <section className="rounded-3xl bg-white border border-[#E4DCC8] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <WorldMiniatureEmblem
          archetype={activeSeason.archetype}
          palette={activeSeason.palette}
          progress={0.85}
          size={88}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#64736B] flex-wrap">
            <Calendar className="w-3.5 h-3.5 text-[#14533C]" />
            <span>{t.currentMonthSeason}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#14533C]">
              {getMonthLabel(activeSeason.monthIndex, calendar, lang)}
            </span>
          </div>

          <h3 className="mt-1 text-xl font-bold text-[#14231D]">{activeSeason.name[lang]}</h3>
          <p className="mt-1 text-sm text-[#4D5D56] leading-relaxed">
            {activeSeason.description[lang]}
          </p>

          <div className="mt-2.5 flex items-center gap-2 text-xs text-[#607068] flex-wrap">
            <span>{activeSeason.ambientMood[lang]}</span>
            <span aria-hidden="true">·</span>
            <span>{activeSeason.specialFeature[lang]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#14533C] tabular-nums">
              {fmt(activeCount)} / {fmt(100)}
            </span>
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={() => onEnterSeason(activeSeason)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14533C] hover:bg-[#0F422F] text-white text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#F5CB64]" />
              <span>{t.playSeasonWorld}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Optional Special Occasions (Ramadan / Eid Atmosphere) */}
      <section>
        <h3 className="text-sm font-bold text-[#1A2922] mb-2.5">{t.specialOccasion}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(Object.keys(SPECIAL_EVENTS) as SpecialEventId[]).map((id) => {
            const ev = SPECIAL_EVENTS[id];
            const active = specialEvent === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSpecialEvent(id)}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  active
                    ? 'bg-[#14533C] text-white border-[#14533C]'
                    : 'bg-[#FAF8F2] text-[#35453E] border-[#E4DCC8] hover:bg-white'
                }`}
              >
                {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">{ev.label[lang]}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 12-Month Seasonal Archive + Published Custom Seasons */}
      <section>
        <h3 className="text-sm font-bold text-[#1A2922] mb-3">{t.allSeasonsArchive}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {allSeasons.map((season) => {
            const worldId = `seasonal-${season.id}`;
            const wp = progressMap[worldId];
            const count = wp?.currentCount ?? 0;
            const isSelected = activeWorldId === worldId;
            const isCurrent = season.id === activeSeason.id;

            return (
              <button
                key={season.id}
                type="button"
                onClick={() => onEnterSeason(season)}
                className={`text-start rounded-2xl p-3.5 border transition-all cursor-pointer flex items-start gap-3 ${
                  isSelected
                    ? 'bg-white border-[#14533C] shadow-xs'
                    : 'bg-[#FAF8F2] border-[#E4DCC8] hover:bg-white'
                }`}
              >
                <WorldMiniatureEmblem
                  archetype={season.archetype}
                  palette={season.palette}
                  progress={0.75}
                  size={52}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 text-[11px] text-[#64736B]">
                    <span>{getMonthLabel(season.monthIndex, calendar, lang)}</span>
                    {isCurrent && (
                      <span className="font-semibold text-[#14533C]">{t.currentMonthSeason}</span>
                    )}
                  </div>
                  <div className="mt-0.5 font-bold text-sm text-[#14231D] truncate">
                    {season.name[lang]}
                  </div>
                  <p className="mt-0.5 text-xs text-[#5A6961] line-clamp-2">
                    {season.description[lang]}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#54645C] tabular-nums">
                    <span>{season.ambientMood[lang]}</span>
                    <span className="font-semibold text-[#14533C]">
                      {fmt(count)} / {fmt(100)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
