import React, { useId, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { motion } from 'motion/react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Target,
  X,
} from 'lucide-react';
import {
  DAILY_TARGET_PRESETS,
  DHIKR_PRESETS,
  type DailyLogRecord,
  type DhikrId,
  type Language,
} from '../types';
import { UI_STRINGS, formatNumber, getLanguageMeta } from '../i18n';
import { AchievementsSection } from './AchievementsSection';

interface ProfileModalProps {
  isOpen: boolean;
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  lang: Language;
  todayCount: number;
  dailyTarget: number;
  tasbihCompleted: number;
  totalCount: number;
  dailyLogs: Record<string, DailyLogRecord>;
  todayDateKey: string;
  onSignIn: () => void;
  onSignOut: () => void;
  onUpdateDailyTarget: (target: number) => void;
  onClose: () => void;
}

function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(
    2,
    '0'
  )}`;
}

function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

interface StreakDayNode {
  dateKey: string;
  dayNumber: number;
  weekdayLabel: string;
  total: number;
  target: number;
  pct: number;
  metGoal: boolean;
  isToday: boolean;
  linkedPrev: boolean;
}

interface GoalStreakStats {
  currentStreak: number;
  bestStreak: number;
  todayGoalMet: boolean;
  remainingToday: number;
  last7Days: StreakDayNode[];
}

function dateKeyToEpochDay(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Math.floor(Date.UTC(y || 1970, (m || 1) - 1, d || 1) / 86400000);
}

function computeGoalStreakData(
  logs: Record<string, DailyLogRecord>,
  todayDateKey: string,
  todayCount: number,
  dailyTarget: number,
  locale: string
): GoalStreakStats {
  const safeTarget = Math.max(1, dailyTarget);
  const effectiveTodayTotal = Math.max(logs[todayDateKey]?.total ?? 0, todayCount);

  const getDayTotalAndTarget = (dateKey: string): { total: number; target: number } => {
    if (dateKey === todayDateKey) {
      return { total: effectiveTodayTotal, target: safeTarget };
    }
    const entry = logs[dateKey];
    if (!entry) {
      return { total: 0, target: safeTarget };
    }
    return {
      total: Math.max(0, entry.total),
      target: Math.max(1, entry.dailyTarget || safeTarget),
    };
  };

  const didMeetGoal = (dateKey: string): boolean => {
    const { total, target } = getDayTotalAndTarget(dateKey);
    return total > 0 && total >= target;
  };

  const today = parseDateKey(todayDateKey);
  const todayGoalMet = didMeetGoal(todayDateKey);
  const remainingToday = Math.max(0, safeTarget - effectiveTodayTotal);

  // Current consecutive daily-goal streak (allow today to still be in progress without losing yesterday's streak)
  let currentStreak = 0;
  const cursor = new Date(today);
  if (!todayGoalMet) {
    cursor.setDate(cursor.getDate() - 1);
  }
  for (let i = 0; i < 365; i++) {
    const key = toDateKey(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
    if (didMeetGoal(key)) {
      currentStreak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  // Best all-time consecutive daily-goal streak using UTC day indices (DST-safe)
  const metEpochDays = new Set<number>();
  for (const key of Object.keys(logs)) {
    if (didMeetGoal(key)) {
      metEpochDays.add(dateKeyToEpochDay(key));
    }
  }
  if (todayGoalMet) {
    metEpochDays.add(dateKeyToEpochDay(todayDateKey));
  }

  const sortedDays = Array.from(metEpochDays).sort((a, b) => a - b);
  let bestStreak = currentStreak;
  let run = 0;
  let prevDay: number | null = null;
  for (const dayIdx of sortedDays) {
    if (prevDay !== null && dayIdx === prevDay + 1) {
      run++;
    } else {
      run = 1;
    }
    if (run > bestStreak) bestStreak = run;
    prevDay = dayIdx;
  }

  // Last 7 days chain (6 days ago -> today)
  const weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: 'narrow' });
  const last7Days: StreakDayNode[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(d.getDate() - offset);
    const dateKey = toDateKey(d.getFullYear(), d.getMonth(), d.getDate());
    const { total, target } = getDayTotalAndTarget(dateKey);
    const metGoal = total > 0 && total >= target;
    const pct = Math.min(100, Math.round((total / Math.max(1, target)) * 100));
    const prevNode = last7Days[last7Days.length - 1];
    last7Days.push({
      dateKey,
      dayNumber: d.getDate(),
      weekdayLabel: weekdayFmt.format(d),
      total,
      target,
      pct,
      metGoal,
      isToday: dateKey === todayDateKey,
      linkedPrev: Boolean(prevNode && prevNode.metGoal && metGoal),
    });
  }

  return {
    currentStreak,
    bestStreak,
    todayGoalMet,
    remainingToday,
    last7Days,
  };
}

const StreakFlameEmblem: React.FC<{ active: boolean; metToday: boolean }> = ({
  active,
  metToday,
}) => {
  const uid = useId();
  const medalGrad = `streak-medal-${uid}`;
  const flameOuter = `streak-flame-outer-${uid}`;
  const flameInner = `streak-flame-inner-${uid}`;

  return (
    <svg
      viewBox="0 0 56 56"
      className="w-12 h-12 sm:w-14 sm:h-14 shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={medalGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={metToday ? '#14533C' : active ? '#1D6249' : '#EFEAD9'} />
          <stop offset="100%" stopColor={metToday ? '#0B3525' : active ? '#134633' : '#E3DCC7'} />
        </linearGradient>
        <linearGradient id={flameOuter} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={active ? '#FCE28B' : '#B5BDB7'} />
          <stop offset="55%" stopColor={active ? '#E2A329' : '#96A19A'} />
          <stop offset="100%" stopColor={active ? '#B87214' : '#7C8780'} />
        </linearGradient>
        <linearGradient id={flameInner} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={active ? '#FFF9DC' : '#DCE0DC'} />
          <stop offset="100%" stopColor={active ? '#F5C451' : '#B5BDB7'} />
        </linearGradient>
      </defs>

      {/* Subtle 8-point octagonal geometric medallion */}
      <rect
        x="8"
        y="8"
        width="40"
        height="40"
        rx="11"
        fill={`url(#${medalGrad})`}
        stroke={active ? '#D49A2A' : '#D5CCB6'}
        strokeWidth="1.5"
      />
      <rect
        x="8"
        y="8"
        width="40"
        height="40"
        rx="11"
        transform="rotate(45 28 28)"
        fill={`url(#${medalGrad})`}
        stroke={active ? '#D49A2A' : '#D5CCB6'}
        strokeWidth="1.5"
      />

      {/* Inner hairline ring */}
      <circle
        cx="28"
        cy="28"
        r="18"
        fill="none"
        stroke={active ? 'rgba(247, 211, 114, 0.4)' : 'rgba(124, 135, 128, 0.25)'}
        strokeWidth="1"
      />

      {/* Layered flame mark */}
      <path
        d="M28.6 15.2C28.6 15.2 35.8 21.1 35.8 29.2C35.8 34.4 32.3 38.4 28 38.4C23.5 38.4 20.2 34.5 20.2 29.5C20.2 26.2 21.7 23.4 23.6 21.4C23.4 23.5 24.4 25.1 25.6 25.4C25.3 21.4 26.7 17.7 28.6 15.2Z"
        fill={`url(#${flameOuter})`}
      />
      <path
        d="M28.2 24.3C28.2 24.3 31.8 27.6 31.8 31.3C31.8 33.9 30.1 35.8 28 35.8C25.9 35.8 24.4 33.9 24.4 31.4C24.4 29.7 25.3 28.1 26.5 27C26.5 28.2 27.1 29.1 27.8 29.3C27.5 27.4 27.7 25.6 28.2 24.3Z"
        fill={`url(#${flameInner})`}
      />
    </svg>
  );
};

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  user,
  authLoading,
  authError,
  lang,
  todayCount,
  dailyTarget,
  tasbihCompleted,
  totalCount,
  dailyLogs,
  todayDateKey,
  onSignIn,
  onSignOut,
  onUpdateDailyTarget,
  onClose,
}) => {
  const t = UI_STRINGS[lang];
  const langMeta = getLanguageMeta(lang);

  const initialDate = useMemo(() => parseDateKey(todayDateKey), [todayDateKey]);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayDateKey);
  const [customGoalInput, setCustomGoalInput] = useState('');

  // Week starts on Saturday for fa/ar/ur, Monday for tr, Sunday for en
  const weekStartDay =
    lang === 'fa' || lang === 'ar' || lang === 'ur' ? 6 : lang === 'tr' ? 1 : 0;

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const firstWeekday = firstOfMonth.getDay();
    const leadingBlanks = (firstWeekday - weekStartDay + 7) % 7;

    const cells: Array<{ day: number; dateKey: string } | null> = [];
    for (let i = 0; i < leadingBlanks; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ day, dateKey: toDateKey(viewYear, viewMonth, day) });
    }
    return cells;
  }, [viewYear, viewMonth, weekStartDay]);

  const monthHeading = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 15);
    return new Intl.DateTimeFormat(langMeta.locale, {
      month: 'long',
      year: 'numeric',
    }).format(d);
  }, [viewYear, viewMonth, langMeta.locale]);

  const selectedDateFormatted = useMemo(() => {
    const d = parseDateKey(selectedDateKey);
    return new Intl.DateTimeFormat(langMeta.locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  }, [selectedDateKey, langMeta.locale]);

  const activeDaysCount = useMemo(() => {
    const keys = new Set(
      Object.values(dailyLogs)
        .filter((log) => log.total > 0)
        .map((log) => log.date)
    );
    if (todayCount > 0) keys.add(todayDateKey);
    return keys.size;
  }, [dailyLogs, todayCount, todayDateKey]);

  const goalStreak = useMemo(
    () =>
      computeGoalStreakData(
        dailyLogs,
        todayDateKey,
        todayCount,
        dailyTarget,
        langMeta.locale
      ),
    [dailyLogs, todayDateKey, todayCount, dailyTarget, langMeta.locale]
  );

  if (!isOpen) return null;

  const selectedLog = dailyLogs[selectedDateKey];
  const dailyPct = Math.min(100, Math.round((todayCount / Math.max(1, dailyTarget)) * 100));
  const fmt = (n: number) => formatNumber(n, lang);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDate = (dateKey: string) => {
    setSelectedDateKey(dateKey);
    const parsed = parseDateKey(dateKey);
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
  };

  const handleCustomGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(customGoalInput.replace(/[^\d]/g, ''), 10);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 100000) {
      onUpdateDailyTarget(parsed);
      setCustomGoalInput('');
    }
  };

  const userInitial = (user?.displayName || user?.email || 'U')
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#14201B]/45 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-3xl bg-[#FAF8F2] border border-[#E5DEC9] shadow-2xl"
      >
        {/* Top Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-[#FAF8F2]/95 backdrop-blur-md border-b border-[#E5DEC9]/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <Calendar className="w-5 h-5 text-[#14533C] shrink-0" />
            <h2
              id="profile-modal-title"
              className="text-base sm:text-lg font-bold text-[#1A2420] truncate"
            >
              {t.profileTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#55635C] hover:bg-[#14533C]/8 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-5 space-y-6">
          {/* Account Section: Google Sign-In or Authenticated User Info */}
          {user ? (
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E5DEC9]/80">
              <div className="flex items-center gap-3 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover border border-[#DFD7C2] shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#14533C] text-white font-bold text-lg flex items-center justify-center shrink-0">
                    {userInitial}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-bold text-[#1A2420] truncate">
                    {user.displayName || user.email}
                  </div>
                  {user.email && (
                    <div className="text-xs text-[#647069] truncate">{user.email}</div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#DDD5BE] bg-white/75 hover:bg-white text-xs font-medium text-[#394A42] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.signOut}</span>
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-white/80 border border-[#E5DEC9] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[#3F4E47] leading-relaxed">
                {t.signInSyncBanner}
              </p>
              <button
                type="button"
                disabled={authLoading}
                onClick={onSignIn}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#14533C] hover:bg-[#0F422F] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#FFFFFF"
                    d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.24-.92 2.29-1.97 2.99v2.48h3.18c1.86-1.71 2.94-4.24 2.94-7.24 0-.39-.04-.78-.24-1.15z"
                  />
                  <path
                    fill="#FDE68A"
                    d="M12.17 22c2.65 0 4.88-.88 6.51-2.38l-3.18-2.48c-.88.59-2.01.94-3.33.94-2.56 0-4.73-1.73-5.5-4.06H3.38v2.56A9.83 9.83 0 0 0 12.17 22z"
                  />
                  <path
                    fill="#A7F3D0"
                    d="M6.67 14.02a5.88 5.88 0 0 1 0-3.79V7.67H3.38a9.83 9.83 0 0 0 0 8.91l3.29-2.56z"
                  />
                  <path
                    fill="#FFFFFF"
                    d="M12.17 6.17c1.44 0 2.74.5 3.76 1.47l2.82-2.82C17.04 3.22 14.81 2.25 12.17 2.25a9.83 9.83 0 0 0-8.79 5.42l3.29 2.56c.77-2.33 2.94-4.06 5.5-4.06z"
                  />
                </svg>
                <span>{authLoading ? t.signingIn : t.signInGoogle}</span>
              </button>
            </div>
          )}

          {authError && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              {authError}
            </p>
          )}

          {/* Profile Summary Metrics */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-white/75 border border-[#E5DEC9] px-3 py-3">
              <div className="text-[11px] font-medium text-[#647069]">{t.total}</div>
              <div className="mt-1 text-xl font-bold text-[#14533C] tabular-nums">
                {fmt(totalCount)}
              </div>
            </div>

            <div className="rounded-2xl bg-white/75 border border-[#E5DEC9] px-3 py-3">
              <div className="text-[11px] font-medium text-[#647069]">{t.tasbih}</div>
              <div className="mt-1 text-xl font-bold text-[#1A2420] tabular-nums">
                {fmt(tasbihCompleted)}
              </div>
            </div>

            <div className="rounded-2xl bg-white/75 border border-[#E5DEC9] px-3 py-3">
              <div className="text-[11px] font-medium text-[#647069]">{t.activeDays}</div>
              <div className="mt-1 text-xl font-bold text-[#1A2420] tabular-nums">
                {fmt(activeDaysCount)}
              </div>
            </div>
          </div>

          {/* Daily Goal Streak Indicator */}
          <section
            aria-label={t.goalStreakTitle}
            className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
              goalStreak.currentStreak > 0
                ? 'bg-gradient-to-br from-[#FFFDF7] via-[#FAF6E9] to-[#F3ECDA] border-[#DFC994]'
                : 'bg-white/80 border-[#E5DEC9]'
            }`}
          >
            <div className="flex items-center gap-3.5 sm:gap-4">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <StreakFlameEmblem
                  active={goalStreak.currentStreak > 0}
                  metToday={goalStreak.todayGoalMet}
                />
              </motion.div>

              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-[#5A6760]">
                  {t.goalStreakTitle}
                </div>

                <div className="mt-0.5 flex items-baseline gap-2 flex-wrap">
                  <span
                    className={`text-2xl sm:text-3xl font-bold tracking-tight tabular-nums leading-none ${
                      goalStreak.currentStreak > 0 ? 'text-[#14533C]' : 'text-[#394A42]'
                    }`}
                  >
                    {t.formatStreakDays(
                      goalStreak.currentStreak,
                      fmt(goalStreak.currentStreak)
                    )}
                  </span>
                  {goalStreak.bestStreak > 0 && (
                    <span className="text-xs font-medium text-[#7A6A47] tabular-nums">
                      <span aria-hidden="true">· </span>
                      {t.bestStreak}:{' '}
                      <strong className="font-semibold text-[#8A5D10]">
                        {t.formatStreakDays(
                          goalStreak.bestStreak,
                          fmt(goalStreak.bestStreak)
                        )}
                      </strong>
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                  {goalStreak.todayGoalMet ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#14533C] shrink-0" />
                      <span className="font-semibold text-[#14533C]">
                        {t.streakMetToday}
                      </span>
                    </>
                  ) : goalStreak.currentStreak > 0 ? (
                    <span className="font-medium text-[#8A5D10] tabular-nums">
                      {t.streakKeepAlive(fmt(goalStreak.remainingToday))}
                    </span>
                  ) : (
                    <span className="text-[#5F6C65] tabular-nums">
                      {t.streakStartToday(fmt(goalStreak.remainingToday))}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 7-Day Goal Streak Chain */}
            <div className="mt-4 pt-3.5 border-t border-[#E6DEC9]/90">
              <div className="flex items-center justify-between mb-2.5 text-[11px] font-medium text-[#6B7670]">
                <span>{t.last7DaysLabel}</span>
                <span className="tabular-nums">
                  {fmt(goalStreak.last7Days.filter((d) => d.metGoal).length)} / {fmt(7)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                {goalStreak.last7Days.map((node, index) => {
                  const isNodeSelected = node.dateKey === selectedDateKey;
                  const ringRadius = 15;
                  const ringCircumference = 2 * Math.PI * ringRadius;
                  const dashOffset =
                    ringCircumference - (ringCircumference * node.pct) / 100;

                  return (
                    <React.Fragment key={node.dateKey}>
                      {index > 0 && (
                        <div
                          aria-hidden="true"
                          className={`h-[2px] flex-1 -mx-0.5 mb-4 rounded-full transition-colors ${
                            node.linkedPrev ? 'bg-[#D49A2A]' : 'bg-[#E5DEC9]'
                          }`}
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => handleSelectDate(node.dateKey)}
                        aria-label={`${node.dateKey}: ${fmt(node.total)} / ${fmt(node.target)}`}
                        aria-pressed={isNodeSelected}
                        className="group min-w-[40px] sm:min-w-[44px] min-h-[54px] flex flex-col items-center justify-center gap-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14533C] cursor-pointer transition-transform active:scale-95"
                      >
                        <div
                          className={`relative w-9 h-9 flex items-center justify-center rounded-full transition-shadow ${
                            isNodeSelected
                              ? 'ring-2 ring-[#C8922A] ring-offset-2 ring-offset-[#FAF6E9]'
                              : node.isToday && !node.metGoal
                                ? 'ring-1 ring-[#14533C]/45 ring-offset-1 ring-offset-[#FAF6E9]'
                                : ''
                          }`}
                        >
                          {node.metGoal ? (
                            <div className="w-9 h-9 rounded-full bg-[#14533C] border-2 border-[#D49A2A] flex items-center justify-center text-[#FCE28B] shadow-xs">
                              <Check className="w-4 h-4 stroke-[2.75]" />
                            </div>
                          ) : (
                            <svg
                              viewBox="0 0 36 36"
                              className="w-9 h-9"
                              aria-hidden="true"
                            >
                              <circle
                                cx="18"
                                cy="18"
                                r={ringRadius}
                                fill="rgba(255,255,255,0.85)"
                                stroke="#DDD5BE"
                                strokeWidth="2"
                              />
                              {node.pct > 0 && (
                                <circle
                                  cx="18"
                                  cy="18"
                                  r={ringRadius}
                                  fill="none"
                                  stroke="#14533C"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                  strokeDasharray={ringCircumference}
                                  strokeDashoffset={dashOffset}
                                  transform="rotate(-90 18 18)"
                                />
                              )}
                              <text
                                x="18"
                                y="18"
                                textAnchor="middle"
                                dominantBaseline="central"
                                className={`text-[11px] font-semibold tabular-nums ${
                                  node.pct > 0 ? 'fill-[#14533C]' : 'fill-[#707D76]'
                                }`}
                              >
                                {fmt(node.dayNumber)}
                              </text>
                            </svg>
                          )}
                        </div>

                        <span
                          className={`text-[11px] leading-none font-medium ${
                            node.isToday
                              ? 'text-[#14533C] font-bold'
                              : node.metGoal
                                ? 'text-[#8A5D10]'
                                : 'text-[#6B7670]'
                          }`}
                        >
                          {node.weekdayLabel}
                        </span>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Personal Daily Goal Section */}
          <div className="rounded-2xl bg-white/75 border border-[#E5DEC9] p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1A2420]">
                <Target className="w-4 h-4 text-[#14533C]" />
                <span>{t.dailyGoal}</span>
              </div>
              <div className="text-xs font-semibold text-[#14533C] tabular-nums flex items-center gap-1.5">
                {todayCount >= dailyTarget && <Check className="w-3.5 h-3.5 text-[#14533C]" />}
                <span>
                  {fmt(todayCount)} / {fmt(dailyTarget)} ({fmt(dailyPct)}%)
                </span>
              </div>
            </div>

            <div className="h-2 w-full rounded-full bg-[#EAE4D3] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#14533C] via-[#1E7A56] to-[#D49A2A] transition-all duration-300"
                style={{ width: `${dailyPct}%` }}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {DAILY_TARGET_PRESETS.map((preset) => {
                const active = dailyTarget === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onUpdateDailyTarget(preset)}
                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#14533C] text-white'
                        : 'bg-[#F2EFE5] text-[#3B4B43] hover:bg-[#E7E0CD]'
                    }`}
                  >
                    {fmt(preset)}
                  </button>
                );
              })}

              <form onSubmit={handleCustomGoalSubmit} className="flex items-center gap-1.5 ms-auto">
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={customGoalInput}
                  onChange={(e) => setCustomGoalInput(e.target.value)}
                  placeholder={t.customGoalPlaceholder}
                  className="w-24 min-h-[36px] px-2.5 py-1 rounded-lg border border-[#DDD5BE] bg-white text-xs text-[#1A2420] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#14533C]/40"
                />
                <button
                  type="submit"
                  className="min-h-[36px] px-3 py-1 rounded-lg bg-[#EAE4D3] hover:bg-[#DFD7C2] text-xs font-semibold text-[#1A2420] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.save}
                </button>
              </form>
            </div>
          </div>

          {/* Achievements Badges Section */}
          <AchievementsSection totalCount={totalCount} lang={lang} />

          {/* Interactive Monthly Dhikr Calendar */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-sm font-bold text-[#1A2420]">{t.calendarTitle}</h3>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label={t.prevMonth}
                  className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-[#394A42] hover:bg-[#14533C]/8 transition-colors cursor-pointer"
                >
                  {langMeta.dir === 'rtl' ? (
                    <ChevronRight className="w-4 h-4" />
                  ) : (
                    <ChevronLeft className="w-4 h-4" />
                  )}
                </button>

                <span className="text-xs sm:text-sm font-semibold text-[#1A2420] min-w-[116px] text-center">
                  {monthHeading}
                </span>

                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label={t.nextMonth}
                  className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-[#394A42] hover:bg-[#14533C]/8 transition-colors cursor-pointer"
                >
                  {langMeta.dir === 'rtl' ? (
                    <ChevronLeft className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Weekday Header Row */}
            <div className="grid grid-cols-7 gap-1.5 text-center mb-1.5">
              {t.weekdaysShort.map((wd, idx) => (
                <div
                  key={`${wd}-${idx}`}
                  className="text-[11px] font-medium text-[#707D76] py-1"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Calendar Day Grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {calendarCells.map((cell, idx) => {
                if (!cell) {
                  return <div key={`blank-${idx}`} className="aspect-square" />;
                }

                const isToday = cell.dateKey === todayDateKey;
                const log = dailyLogs[cell.dateKey];
                const dayTotal = isToday
                  ? Math.max(log?.total ?? 0, todayCount)
                  : (log?.total ?? 0);
                const dayGoal = isToday ? dailyTarget : (log?.dailyTarget ?? dailyTarget);
                const metGoal = dayTotal > 0 && dayTotal >= dayGoal;
                const isSelected = cell.dateKey === selectedDateKey;

                let cellTone = 'bg-white/75 text-[#3B4B43] border-[#E7E1CF] hover:bg-white';
                if (metGoal) {
                  cellTone =
                    'bg-[#14533C] text-white border-[#14533C] shadow-[inset_0_0_0_1px_rgba(245,198,84,0.45)]';
                } else if (dayTotal >= Math.ceil(dayGoal * 0.5)) {
                  cellTone = 'bg-[#14533C]/22 text-[#113D2C] border-[#14533C]/30';
                } else if (dayTotal > 0) {
                  cellTone = 'bg-[#14533C]/10 text-[#14533C] border-[#14533C]/20';
                }

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => setSelectedDateKey(cell.dateKey)}
                    className={`aspect-square rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer relative ${cellTone} ${
                      isSelected
                        ? 'ring-2 ring-[#C8922A] ring-offset-1 ring-offset-[#FAF8F2]'
                        : isToday
                          ? 'ring-1.5 ring-[#14533C]'
                          : ''
                    }`}
                  >
                    <span className="text-xs font-semibold leading-none tabular-nums">
                      {fmt(cell.day)}
                    </span>
                    {dayTotal > 0 && (
                      <span
                        className={`mt-1 text-[10px] leading-none font-medium tabular-nums ${
                          metGoal ? 'text-amber-200' : 'text-[#14533C]'
                        }`}
                      >
                        {fmt(dayTotal)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected Day Breakdown Panel */}
            <div className="mt-4 rounded-2xl bg-white/80 border border-[#E5DEC9] p-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-xs sm:text-sm font-bold text-[#1A2420]">
                  {selectedDateFormatted}
                </div>
                {selectedLog && selectedLog.total > 0 && (
                  <div className="text-xs font-semibold text-[#14533C] tabular-nums flex items-center gap-1.5">
                    {selectedLog.total >= selectedLog.dailyTarget && (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#B87D19]" />
                        <span className="text-[#8C5E0B]">{t.goalCompleted}</span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span>
                      {fmt(selectedLog.total)} / {fmt(selectedLog.dailyTarget)}
                    </span>
                  </div>
                )}
              </div>

              {selectedLog && selectedLog.total > 0 ? (
                <div className="mt-3 space-y-2">
                  {DHIKR_PRESETS.filter(
                    (preset) => (selectedLog.byDhikr[preset.id as DhikrId] ?? 0) > 0
                  ).map((preset) => {
                    const countForPreset = selectedLog.byDhikr[preset.id as DhikrId] ?? 0;
                    return (
                      <div
                        key={preset.id}
                        className="flex items-center justify-between gap-3 py-1.5 border-t border-[#EFEAD9] first:border-t-0 first:pt-0"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-arabic text-lg font-bold text-[#14533C] truncate">
                            {preset.arabic}
                          </span>
                          <span className="text-xs text-[#6B7670] truncate hidden sm:inline">
                            {preset.shortName[lang]}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-[#1A2420] tabular-nums shrink-0">
                          {fmt(countForPreset)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-2 text-xs text-[#6B7670]">{t.noDhikrOnDay}</p>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
