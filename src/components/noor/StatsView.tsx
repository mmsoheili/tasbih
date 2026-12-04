import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type {
  CalendarSystem,
  DailyStatRecord,
  Language,
  WorldConfig,
} from '../../game/types';
import { ProgressManager, getLocalDateKey } from '../../game/managers';
import { NOOR_STRINGS, formatLocalizedDate, formatNum, getDirection } from '../../i18n/noorStrings';

interface StatsViewProps {
  lang: Language;
  calendar: CalendarSystem;
  totalDhikr: number;
  completedCount: number;
  dailyGoal: number;
  dailyStats: Record<string, DailyStatRecord>;
  allWorlds: WorldConfig[];
}

export const StatsView: React.FC<StatsViewProps> = ({
  lang,
  calendar,
  totalDhikr,
  completedCount,
  dailyGoal,
  dailyStats,
  allWorlds,
}) => {
  const t = NOOR_STRINGS[lang];
  const dir = getDirection(lang);
  const fmt = (n: number) => formatNum(n, lang);

  const today = useMemo(() => new Date(), []);
  const todayKey = getLocalDateKey(today);
  const todayCount = dailyStats[todayKey]?.count ?? 0;

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const { currentStreak, activeDays } = useMemo(
    () => ProgressManager.computeGentleActiveStreak(dailyStats),
    [dailyStats]
  );

  // Last 7 days bar chart data
  const last7Days = useMemo(() => {
    const items: Array<{ key: string; label: string; count: number; met: boolean }> = [];
    const locale = lang === 'fa' ? 'fa-IR' : lang === 'ar' ? 'ar-SA' : 'en-US';
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      const key = getLocalDateKey(d);
      const rec = dailyStats[key];
      const count = rec?.count ?? 0;
      const goal = rec?.dailyGoal ?? dailyGoal;
      const label = new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(d);
      items.push({ key, label, count, met: count >= goal && count > 0 });
    }
    return items;
  }, [dailyStats, dailyGoal, lang, today]);

  const maxWeekCount = Math.max(dailyGoal, ...last7Days.map((d) => d.count), 10);

  // Monthly calendar cells (Gregorian grid with localized labels)
  const monthGrid = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startPad = first.getDay(); // 0=Sun..6=Sat
    const cells: Array<{ key: string; dayNum: number; date: Date } | null> = [];
    for (let i = 0; i < startPad; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({ key: getLocalDateKey(d), dayNum: day, date: d });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthHeading = useMemo(() => {
    const base = lang === 'fa' ? 'fa-IR' : lang === 'ar' ? 'ar-SA' : 'en-US';
    const locale = calendar === 'persian' ? `${base}-u-ca-persian` : base;
    try {
      return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long' }).format(
        new Date(viewYear, viewMonth, 15)
      );
    } catch {
      return `${viewYear}-${viewMonth + 1}`;
    }
  }, [viewYear, viewMonth, lang, calendar]);

  const selectedRecord = dailyStats[selectedKey];
  const worldLookup = useMemo(() => {
    const map = new Map<string, WorldConfig>();
    for (const w of allWorlds) map.set(w.id, w);
    return map;
  }, [allWorlds]);

  const PrevIcon = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#14231D] text-balance">
          {t.statsTitle}
        </h2>
        <p className="mt-1 text-sm text-[#55645D]">{t.statsSubtitle}</p>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white border border-[#E4DCC8] p-4">
          <div className="text-xs text-[#607068]">{t.todayDhikr}</div>
          <div className="mt-1 text-2xl font-bold text-[#14533C] tabular-nums">
            {fmt(todayCount)}
          </div>
          <div className="mt-0.5 text-[11px] text-[#7A8780] tabular-nums">
            {t.dailyGoalLabel} · {fmt(dailyGoal)}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E4DCC8] p-4">
          <div className="text-xs text-[#607068]">{t.totalDhikr}</div>
          <div className="mt-1 text-2xl font-bold text-[#14231D] tabular-nums">
            {fmt(totalDhikr)}
          </div>
          <div className="mt-0.5 text-[11px] text-[#7A8780] tabular-nums">
            {fmt(activeDays)} {t.daysUnit}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E4DCC8] p-4">
          <div className="text-xs text-[#607068]">{t.completedCount}</div>
          <div className="mt-1 text-2xl font-bold text-[#9E6B13] tabular-nums">
            {fmt(completedCount)}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E4DCC8] p-4">
          <div className="text-xs text-[#607068]">{t.gentleStreakTitle}</div>
          <div className="mt-1 text-2xl font-bold text-[#14533C] tabular-nums">
            {fmt(currentStreak)} <span className="text-sm font-medium">{t.daysUnit}</span>
          </div>
          <div className="mt-0.5 text-[11px] text-[#7A8780] leading-snug">
            {t.gentleStreakNote}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 7-Day Activity Bar Chart */}
        <section className="lg:col-span-5 rounded-3xl bg-white border border-[#E4DCC8] p-5">
          <h3 className="text-sm font-bold text-[#14231D] mb-4">{t.weeklyActivity}</h3>
          <div className="h-44 flex items-end justify-between gap-2 pt-2">
            {last7Days.map((day) => {
              const barPct = Math.max(4, Math.round((day.count / maxWeekCount) * 100));
              const isSelected = day.key === selectedKey;
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setSelectedKey(day.key)}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 cursor-pointer group"
                >
                  <span className="text-[11px] text-[#5B6A62] tabular-nums">
                    {day.count > 0 ? fmt(day.count) : ''}
                  </span>
                  <div className="w-full max-w-[30px] h-28 rounded-xl bg-[#F2ECE0] flex items-end overflow-hidden p-0.5">
                    <div
                      className={`w-full rounded-lg transition-all duration-300 ${
                        day.met
                          ? 'bg-gradient-to-t from-[#14533C] to-[#D49B2A]'
                          : day.count > 0
                            ? 'bg-[#2C8866]'
                            : 'bg-transparent'
                      }`}
                      style={{ height: day.count > 0 ? `${barPct}%` : '0%' }}
                    />
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      isSelected ? 'text-[#14533C] font-bold' : 'text-[#6A7870]'
                    }`}
                  >
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Interactive Monthly Calendar + Day Breakdown */}
        <section className="lg:col-span-7 rounded-3xl bg-white border border-[#E4DCC8] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#14231D]">{t.monthlyCalendar}</h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-[#F3EDE0] flex items-center justify-center text-[#3D4E46] cursor-pointer"
              >
                <PrevIcon className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold text-[#14231D] min-w-[110px] text-center">
                {monthHeading}
              </span>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-[#F3EDE0] flex items-center justify-center text-[#3D4E46] cursor-pointer"
              >
                <NextIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthGrid.map((cell, idx) => {
              if (!cell) return <div key={`pad-${idx}`} />;
              const rec = dailyStats[cell.key];
              const cnt = rec?.count ?? 0;
              const goal = rec?.dailyGoal ?? dailyGoal;
              const met = cnt >= goal && cnt > 0;
              const selected = cell.key === selectedKey;
              const isToday = cell.key === todayKey;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelectedKey(cell.key)}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold tabular-nums flex flex-col items-center justify-center transition-all cursor-pointer border ${
                    selected
                      ? 'border-[#14533C] ring-1 ring-[#14533C]'
                      : isToday
                        ? 'border-[#D49B2A]'
                        : 'border-transparent'
                  } ${
                    met
                      ? 'bg-[#14533C] text-white'
                      : cnt > 0
                        ? 'bg-[#DDF0E6] text-[#14533C]'
                        : 'bg-[#F8F4EA] text-[#5B6B63] hover:bg-[#EFE9DA]'
                  }`}
                >
                  <span>{fmt(cell.dayNum)}</span>
                  {cnt > 0 && (
                    <span className={`text-[9px] leading-none mt-0.5 ${met ? 'text-[#F8DA85]' : 'text-[#2D6E52]'}`}>
                      {fmt(cnt)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Day Breakdown */}
          <div className="mt-4 pt-3 border-t border-[#ECE4D2]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#14231D]">
                {formatLocalizedDate(new Date(`${selectedKey}T12:00:00`), lang, calendar)}
              </span>
              <span className="font-bold text-[#14533C] tabular-nums">
                {fmt(selectedRecord?.count ?? 0)} / {fmt(selectedRecord?.dailyGoal ?? dailyGoal)}
              </span>
            </div>

            {selectedRecord && Object.keys(selectedRecord.byWorld).length > 0 && (
              <div className="mt-2 space-y-1">
                {Object.entries(selectedRecord.byWorld)
                  .filter(([, v]) => v > 0)
                  .map(([wId, count]) => {
                    const w = worldLookup.get(wId);
                    return (
                      <div
                        key={wId}
                        className="flex items-center justify-between text-xs text-[#4D5D56]"
                      >
                        <span>{w ? w.name[lang] : wId}</span>
                        <span className="font-semibold tabular-nums">{fmt(count)}</span>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
