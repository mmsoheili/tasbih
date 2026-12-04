import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import {
  AudioLines,
  Calendar,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Target,
  User as UserIcon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DAILY_TARGET_PRESETS,
  DHIKR_PRESETS,
  getTreasureKindForCount,
  isDhikrId,
  type DailyLogRecord,
  type DhikrId,
  type FlyingDrop,
  type Language,
  type PersistedStats,
  type TreasureKind,
} from './types';
import {
  LANGUAGES,
  SUPPORT_URL,
  UI_STRINGS,
  formatNumber,
  getLanguageMeta,
  getMotivationalPrompt,
  getTreasureLabel,
} from './i18n';
import { playBeadAndGoldSound, playCompletionChord } from './utils/sound';
import {
  prefetchDhikrVoice,
  reciteDhikr,
  stopRecitation,
} from './utils/reciter';
import { auth, googleProvider } from './firebase/config';
import {
  loadOrCreateUserProfile,
  subscribeDailyLogs,
  syncDailyTargetToCloud,
  syncProgressToCloud,
} from './firebase/dhikrStore';
import { TasbihRing } from './components/TasbihRing';
import { TreasureChestScene } from './components/TreasureChestScene';
import { CelebrationModal } from './components/CelebrationModal';
import { ProfileModal } from './components/ProfileModal';

const STORAGE_KEY = 'ganj_istighfar_tasbih_v1';
const LANG_PREF_KEY = 'ganj_istighfar_lang_v2';
const VALID_LANGS: Language[] = ['en', 'fa', 'ar', 'ur', 'tr'];

function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function loadInitialStats(): PersistedStats {
  const todayKey = getTodayKey();
  const fallback: PersistedStats = {
    count: 0,
    round: 1,
    today: 0,
    todayDate: todayKey,
    dailyTarget: 100,
    tasbihCompleted: 0,
    total: 0,
    dhikrId: DHIKR_PRESETS[0].id,
    soundEnabled: true,
    reciteEnabled: true,
    language: 'en',
    localDailyLogs: {},
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const explicitLang = localStorage.getItem(LANG_PREF_KEY);
    const preferredLang: Language =
      explicitLang && VALID_LANGS.includes(explicitLang as Language)
        ? (explicitLang as Language)
        : 'en';

    if (!raw) {
      return {
        ...fallback,
        language: preferredLang,
      };
    }

    const parsed = JSON.parse(raw) as Partial<PersistedStats>;
    const sameDay = parsed.todayDate === todayKey;
    const savedDhikr: DhikrId =
      typeof parsed.dhikrId === 'string' && isDhikrId(parsed.dhikrId)
        ? parsed.dhikrId
        : DHIKR_PRESETS[0].id;
    const savedDailyTarget =
      typeof parsed.dailyTarget === 'number' && parsed.dailyTarget >= 1
        ? Math.min(100000, Math.floor(parsed.dailyTarget))
        : 100;
    const savedToday =
      sameDay && typeof parsed.today === 'number' ? Math.max(0, parsed.today) : 0;

    const savedLogs: Record<string, DailyLogRecord> =
      parsed.localDailyLogs && typeof parsed.localDailyLogs === 'object'
        ? { ...parsed.localDailyLogs }
        : {};

    if (savedToday > 0 && !savedLogs[todayKey]) {
      savedLogs[todayKey] = {
        date: todayKey,
        total: savedToday,
        dailyTarget: savedDailyTarget,
        byDhikr: { [savedDhikr]: savedToday },
      };
    }

    return {
      count: typeof parsed.count === 'number' ? Math.max(0, parsed.count) : 0,
      round: typeof parsed.round === 'number' ? Math.max(1, parsed.round) : 1,
      today: savedToday,
      todayDate: todayKey,
      dailyTarget: savedDailyTarget,
      tasbihCompleted:
        typeof parsed.tasbihCompleted === 'number'
          ? Math.max(0, parsed.tasbihCompleted)
          : 0,
      total: typeof parsed.total === 'number' ? Math.max(0, parsed.total) : 0,
      dhikrId: savedDhikr,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      reciteEnabled:
        typeof parsed.reciteEnabled === 'boolean' ? parsed.reciteEnabled : true,
      language: preferredLang,
      localDailyLogs: savedLogs,
    };
  } catch {
    return fallback;
  }
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const [stats, setStats] = useState<PersistedStats>(loadInitialStats);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [autoPace, setAutoPace] = useState(false);
  const [peekChest, setPeekChest] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [flyingDrops, setFlyingDrops] = useState<FlyingDrop[]>([]);
  const [tapTick, setTapTick] = useState(0);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [goalMenuOpen, setGoalMenuOpen] = useState(false);
  const [goalDraftInput, setGoalDraftInput] = useState('');
  const [isReciting, setIsReciting] = useState(false);
  const [lastReward, setLastReward] = useState<{
    kind: TreasureKind;
    id: number;
  } | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [cloudDailyLogs, setCloudDailyLogs] = useState<
    Record<string, DailyLogRecord>
  >({});

  const dropCounterRef = useRef(0);
  const statsRef = useRef(stats);
  statsRef.current = stats;
  const userRef = useRef(user);
  userRef.current = user;
  const cloudLogsRef = useRef(cloudDailyLogs);
  cloudLogsRef.current = cloudDailyLogs;
  const syncTimerRef = useRef<number | null>(null);
  const pendingCloudSyncRef = useRef(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const goalMenuRef = useRef<HTMLDivElement | null>(null);

  const dhikr = useMemo(
    () => DHIKR_PRESETS.find((d) => d.id === stats.dhikrId) ?? DHIKR_PRESETS[0],
    [stats.dhikrId]
  );

  const lang = stats.language;
  const langMeta = getLanguageMeta(lang);
  const t = UI_STRINGS[lang];
  const todayKey = getTodayKey();

  const effectiveDailyLogs = useMemo(() => {
    const base = user ? { ...cloudDailyLogs } : { ...stats.localDailyLogs };
    const localToday = stats.localDailyLogs[todayKey];
    if (localToday && (!base[todayKey] || localToday.total > base[todayKey].total)) {
      base[todayKey] = localToday;
    }
    return base;
  }, [user, cloudDailyLogs, stats.localDailyLogs, todayKey]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = langMeta.dir;
  }, [lang, langMeta.dir]);

  useEffect(() => {
    if (!langMenuOpen && !goalMenuOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      const targetNode = event.target as Node | null;
      if (
        langMenuOpen &&
        langMenuRef.current &&
        targetNode &&
        !langMenuRef.current.contains(targetNode)
      ) {
        setLangMenuOpen(false);
      }
      if (
        goalMenuOpen &&
        goalMenuRef.current &&
        targetNode &&
        !goalMenuRef.current.contains(targetNode)
      ) {
        setGoalMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutsideClick);
    return () => window.removeEventListener('mousedown', handleOutsideClick);
  }, [langMenuOpen, goalMenuOpen]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Ignore storage write errors
    }
  }, [stats]);

  const flushCloudSync = useCallback(async () => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    const activeUser = userRef.current;
    if (!activeUser || !pendingCloudSyncRef.current) return;
    pendingCloudSyncRef.current = false;

    const currentStats = statsRef.current;
    const dateKey = getTodayKey();
    const todayLog: DailyLogRecord = currentStats.localDailyLogs[dateKey] ?? {
      date: dateKey,
      total: currentStats.today,
      dailyTarget: currentStats.dailyTarget,
      byDhikr: { [currentStats.dhikrId]: currentStats.today },
    };
    const existsInCloud = Boolean(cloudLogsRef.current[dateKey]);

    try {
      await syncProgressToCloud(activeUser, currentStats, todayLog, existsInCloud);
    } catch (err) {
      console.error('Cloud sync failed:', err);
    }
  }, []);

  const scheduleCloudSync = useCallback(
    (immediate = false) => {
      if (!userRef.current) return;
      pendingCloudSyncRef.current = true;
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      if (immediate) {
        void flushCloudSync();
      } else {
        syncTimerRef.current = window.setTimeout(() => {
          void flushCloudSync();
        }, 450);
      }
    },
    [flushCloudSync]
  );

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void flushCloudSync();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      void flushCloudSync();
    };
  }, [flushCloudSync]);

  useEffect(() => {
    let unsubscribeLogs: (() => void) | null = null;
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubscribeLogs) {
        unsubscribeLogs();
        unsubscribeLogs = null;
      }

      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setCloudDailyLogs({});
        return;
      }

      try {
        const profile = await loadOrCreateUserProfile(
          firebaseUser,
          statsRef.current
        );
        setStats((prev) => ({
          ...prev,
          total: Math.max(prev.total, profile.totalCount),
          tasbihCompleted: Math.max(
            prev.tasbihCompleted,
            profile.tasbihCompleted
          ),
          count: profile.currentCount,
          round: profile.currentRound,
          dailyTarget: profile.dailyTarget,
          dhikrId: profile.dhikrId,
        }));

        unsubscribeLogs = subscribeDailyLogs(
          firebaseUser.uid,
          (logsMap) => {
            setCloudDailyLogs(logsMap);
            const currentDateKey = getTodayKey();
            const cloudToday = logsMap[currentDateKey];
            if (cloudToday) {
              setStats((prev) => {
                if (cloudToday.total > prev.today) {
                  return {
                    ...prev,
                    today: cloudToday.total,
                    todayDate: currentDateKey,
                    localDailyLogs: {
                      ...prev.localDailyLogs,
                      [currentDateKey]: cloudToday,
                    },
                  };
                }
                return prev;
              });
            }
          },
          (err) => {
            console.error('Daily logs listener error:', err);
          }
        );
      } catch (err) {
        console.error('Failed to load user profile:', err);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeLogs) unsubscribeLogs();
    };
  }, []);

  useEffect(() => {
    if (!stats.reciteEnabled) return;
    void prefetchDhikrVoice(dhikr.id);
  }, [dhikr.id, stats.reciteEnabled]);

  useEffect(() => {
    return () => stopRecitation();
  }, []);

  useEffect(() => {
    if (!timerActive) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerActive]);

  const playVoiceForActiveDhikr = useCallback(
    async (dhikrId: DhikrId, arabicText: string) => {
      setIsReciting(true);
      try {
        await reciteDhikr(dhikrId, arabicText);
      } finally {
        setIsReciting(false);
      }
    },
    []
  );

  const handleCount = useCallback((): Promise<void> => {
    const prev = statsRef.current;
    const activePreset =
      DHIKR_PRESETS.find((d) => d.id === prev.dhikrId) ?? DHIKR_PRESETS[0];
    const isStartingFreshAfterComplete = prev.count >= activePreset.target;
    const nextCount = isStartingFreshAfterComplete ? 1 : prev.count + 1;
    const nextRound = isStartingFreshAfterComplete ? prev.round + 1 : prev.round;
    const justFinishedRound = nextCount === activePreset.target;
    const rewardKind = getTreasureKindForCount(nextCount);
    const dropId = ++dropCounterRef.current;

    const dateKey = getTodayKey();
    const baseToday = prev.todayDate === dateKey ? prev.today : 0;
    const nextToday = baseToday + 1;
    const existingLog: DailyLogRecord = prev.localDailyLogs[dateKey] ??
      cloudLogsRef.current[dateKey] ?? {
        date: dateKey,
        total: baseToday,
        dailyTarget: prev.dailyTarget,
        byDhikr: {},
      };

    const updatedTodayLog: DailyLogRecord = {
      date: dateKey,
      total: Math.max(existingLog.total + 1, nextToday),
      dailyTarget: prev.dailyTarget,
      byDhikr: {
        ...existingLog.byDhikr,
        [activePreset.id]: (existingLog.byDhikr[activePreset.id] ?? 0) + 1,
      },
    };

    const nextStats: PersistedStats = {
      ...prev,
      count: nextCount,
      round: nextRound,
      today: updatedTodayLog.total,
      todayDate: dateKey,
      tasbihCompleted: justFinishedRound
        ? prev.tasbihCompleted + 1
        : prev.tasbihCompleted,
      total: prev.total + 1,
      localDailyLogs: {
        ...prev.localDailyLogs,
        [dateKey]: updatedTodayLog,
      },
    };

    statsRef.current = nextStats;
    setStats(nextStats);
    scheduleCloudSync(justFinishedRound);

    const newDrop: FlyingDrop = {
      id: dropId,
      kind: rewardKind,
      createdAt: Date.now(),
      startXOffset: (Math.random() - 0.5) * 44,
      targetXOffset: (Math.random() - 0.5) * 28,
    };

    setFlyingDrops((drops) => [...drops.slice(-7), newDrop]);
    window.setTimeout(() => {
      setFlyingDrops((drops) => drops.filter((d) => d.id !== dropId));
    }, 720);

    setLastReward({ kind: rewardKind, id: dropId });
    setTapTick((k) => k + 1);

    if (isStartingFreshAfterComplete) {
      setElapsedSeconds(0);
    }

    if (justFinishedRound) {
      setAutoPace(false);
      setTimerActive(false);
      window.setTimeout(() => setShowCelebration(true), 260);
    } else {
      setTimerActive(true);
    }

    if (prev.soundEnabled) {
      if (justFinishedRound) {
        playCompletionChord();
      } else {
        playBeadAndGoldSound(rewardKind);
      }
    }

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(justFinishedRound ? [24, 50, 32] : 12);
      } catch {
        // Ignore vibration restrictions
      }
    }

    if (prev.reciteEnabled) {
      return playVoiceForActiveDhikr(activePreset.id, activePreset.arabic);
    }
    return Promise.resolve();
  }, [playVoiceForActiveDhikr, scheduleCloudSync]);

  useEffect(() => {
    if (!autoPace) return;
    let cancelled = false;
    let timerId: number | null = null;

    const scheduleNext = async () => {
      if (cancelled) return;
      const current = statsRef.current;
      const preset =
        DHIKR_PRESETS.find((d) => d.id === current.dhikrId) ?? DHIKR_PRESETS[0];
      if (current.count >= preset.target) {
        setAutoPace(false);
        return;
      }

      const startedAt = Date.now();
      await handleCount();
      if (cancelled) return;

      const updated = statsRef.current;
      if (updated.count >= preset.target) {
        setAutoPace(false);
        return;
      }

      const elapsed = Date.now() - startedAt;
      const minCycleMs = updated.reciteEnabled ? 1350 : 1000;
      const pauseAfterSpeechMs = updated.reciteEnabled ? 320 : 0;
      const waitMs = Math.max(pauseAfterSpeechMs, minCycleMs - elapsed);

      timerId = window.setTimeout(() => {
        void scheduleNext();
      }, waitMs);
    };

    timerId = window.setTimeout(() => {
      void scheduleNext();
    }, 280);

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [autoPace, handleCount]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showCelebration || showProfile || goalMenuOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'SELECT') return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        void handleCount();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCount, showCelebration, showProfile, goalMenuOpen]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? (err as { code?: string }).code
          : undefined;
      if (code !== 'auth/popup-closed-by-user') {
        setAuthError(t.authError);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await flushCloudSync();
    try {
      await signOut(auth);
      setCloudDailyLogs({});
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  };

  const handleUpdateDailyTarget = useCallback((nextTarget: number) => {
    const safeTarget = Math.max(1, Math.min(100000, Math.floor(nextTarget)));
    const dateKey = getTodayKey();
    setStats((prev) => {
      const existingToday = prev.localDailyLogs[dateKey];
      const nextLogs = existingToday
        ? {
            ...prev.localDailyLogs,
            [dateKey]: {
              ...existingToday,
              dailyTarget: safeTarget,
            },
          }
        : prev.localDailyLogs;
      const updated: PersistedStats = {
        ...prev,
        dailyTarget: safeTarget,
        localDailyLogs: nextLogs,
      };
      statsRef.current = updated;
      return updated;
    });

    const activeUser = userRef.current;
    if (activeUser) {
      syncDailyTargetToCloud(
        activeUser,
        safeTarget,
        dateKey,
        Boolean(cloudLogsRef.current[dateKey])
      ).catch((err) => console.error('Failed to sync dailyTarget:', err));
    }
  }, []);

  const handleHeaderGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(goalDraftInput.replace(/[^\d]/g, ''), 10);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 100000) {
      handleUpdateDailyTarget(parsed);
      setGoalDraftInput('');
      setGoalMenuOpen(false);
    }
  };

  const handleResetRound = () => {
    setAutoPace(false);
    setTimerActive(false);
    setElapsedSeconds(0);
    setShowCelebration(false);
    setLastReward(null);
    stopRecitation();
    setStats((prev) => {
      const next = { ...prev, count: 0 };
      statsRef.current = next;
      return next;
    });
    scheduleCloudSync(true);
  };

  const handleStartNextRound = () => {
    setShowCelebration(false);
    setElapsedSeconds(0);
    setTimerActive(false);
    setStats((prev) => {
      const next = { ...prev, count: 0, round: prev.round + 1 };
      statsRef.current = next;
      return next;
    });
    scheduleCloudSync(true);
  };

  const handleSelectDhikr = (id: DhikrId) => {
    if (id === stats.dhikrId) return;
    setAutoPace(false);
    setTimerActive(false);
    setElapsedSeconds(0);
    stopRecitation();
    setStats((prev) => {
      const next = { ...prev, dhikrId: id, count: 0 };
      statsRef.current = next;
      return next;
    });
    scheduleCloudSync(true);
  };

  const handleSelectLanguage = (nextLang: Language) => {
    try {
      localStorage.setItem(LANG_PREF_KEY, nextLang);
    } catch {
      // Ignore storage write errors
    }
    setStats((prev) => {
      const next = { ...prev, language: nextLang };
      statsRef.current = next;
      return next;
    });
    setLangMenuOpen(false);
    scheduleCloudSync(true);
  };

  const toggleSound = () => {
    setStats((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const toggleRecite = () => {
    setStats((prev) => {
      const next = !prev.reciteEnabled;
      if (!next) stopRecitation();
      return { ...prev, reciteEnabled: next };
    });
  };

  const handlePreviewRecitation = () => {
    void playVoiceForActiveDhikr(dhikr.id, dhikr.arabic);
  };

  const handleOpenProfile = () => {
    void flushCloudSync();
    setShowProfile(true);
  };

  const chestBreakdown = useMemo(() => {
    const capped = Math.min(stats.count, dhikr.target);
    let coins = 0;
    let gems = 0;
    let ingots = 0;
    for (let i = 1; i <= capped; i++) {
      const k = getTreasureKindForCount(i);
      if (k === 'coin') coins++;
      else if (k === 'ingot' || k === 'crown') ingots++;
      else gems++;
    }
    return {
      coins,
      gems,
      ingots,
      fillPercent: Math.round((capped / dhikr.target) * 100),
    };
  }, [stats.count, dhikr.target]);

  const dailyGoalPct = Math.min(
    100,
    Math.round((stats.today / Math.max(1, stats.dailyTarget)) * 100)
  );
  const dailyGoalMet = stats.today >= stats.dailyTarget;

  const promptText = getMotivationalPrompt(
    stats.count,
    dhikr.target,
    lang,
    dhikr.shortName[lang]
  );
  const formattedTime = formatDuration(elapsedSeconds);
  const fmt = (n: number) => formatNumber(n, lang);
  const userInitial = (user?.displayName || user?.email || 'U')
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-gradient-to-b from-[#FAF9F4] via-[#F6F3EA] to-[#EFEAD9] text-[#1A2420] flex flex-col">
      {/* Subtle Golden Ambient Glow behind the scene */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle at 50% 62%, rgba(234, 179, 8, ${
            0.05 + (chestBreakdown.fillPercent / 100) * 0.14
          }) 0%, rgba(20, 83, 60, 0.03) 48%, transparent 78%)`,
        }}
      />

      {/* Mobile Backdrop Treasure Chest */}
      <div
        aria-hidden="true"
        className={`lg:hidden fixed inset-x-0 bottom-[108px] z-0 flex items-end justify-center px-3 transition-all duration-500 ${
          peekChest
            ? 'opacity-100 scale-105 bottom-[155px]'
            : 'opacity-45 sm:opacity-55 scale-100'
        }`}
      >
        <div className="w-full max-w-[420px]">
          <TreasureChestScene
            count={stats.count}
            target={dhikr.target}
            tasbihCompleted={stats.tasbihCompleted}
            flyingDrops={flyingDrops}
            variant="backdrop"
            pulseKey={tapTick}
          />
        </div>
      </div>

      {/* Top Navigation & Daily Goal Header */}
      <header className="relative z-30 w-full bg-[#FAF9F4]/88 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
          <div className="text-base sm:text-lg font-bold tracking-tight text-[#14533C] whitespace-nowrap shrink-0">
            {t.appTitle}
          </div>

          {/* Interactive Daily Goal Progress Bar */}
          <div
            ref={goalMenuRef}
            className="relative flex-1 max-w-[230px] sm:max-w-[260px] mx-1 sm:mx-2"
          >
            <button
              type="button"
              onClick={() => setGoalMenuOpen((open) => !open)}
              aria-expanded={goalMenuOpen}
              aria-label={t.setDailyGoal}
              title={t.setDailyGoal}
              className="w-full min-h-[44px] px-2.5 py-1.5 rounded-lg hover:bg-[#14533C]/6 transition-colors cursor-pointer flex flex-col justify-center gap-1"
            >
              <div className="w-full flex items-center justify-between gap-2 text-[11px] leading-none">
                <span className="font-medium text-[#526058] flex items-center gap-1 truncate">
                  {dailyGoalMet ? (
                    <Check
                      className="w-3 h-3 text-[#14533C] shrink-0"
                      strokeWidth={2.5}
                    />
                  ) : (
                    <Target className="w-3 h-3 text-[#B87D19] shrink-0" />
                  )}
                  <span className="truncate">
                    {dailyGoalMet ? t.dailyGoalReached : t.dailyGoal}
                  </span>
                </span>
                <span className="font-semibold text-[#14533C] tabular-nums whitespace-nowrap shrink-0">
                  {fmt(stats.today)} / {fmt(stats.dailyTarget)}
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={Math.min(stats.today, stats.dailyTarget)}
                aria-valuemin={0}
                aria-valuemax={stats.dailyTarget}
                aria-label={t.dailyGoal}
                className="w-full h-1.5 rounded-full bg-[#E5DEC9] overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#14533C] via-[#1E7A56] to-[#D49A2A] transition-all duration-300"
                  style={{ width: `${dailyGoalPct}%` }}
                />
              </div>
            </button>

            <AnimatePresence>
              {goalMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 z-50 w-[264px] rounded-2xl bg-[#FAF8F2] border border-[#DFD7C2] shadow-xl p-3.5"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[#1A2420] mb-2.5">
                    <span>{t.setDailyGoal}</span>
                    <span className="text-[#14533C] tabular-nums">
                      {fmt(dailyGoalPct)}%
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {DAILY_TARGET_PRESETS.map((preset) => {
                      const active = stats.dailyTarget === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            handleUpdateDailyTarget(preset);
                            setGoalMenuOpen(false);
                          }}
                          className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#14533C] text-white'
                              : 'bg-[#EFEAD9] text-[#2F3E37] hover:bg-[#E4DCC6]'
                          }`}
                        >
                          {fmt(preset)}
                        </button>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={handleHeaderGoalSubmit}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="number"
                      min={1}
                      max={100000}
                      value={goalDraftInput}
                      onChange={(e) => setGoalDraftInput(e.target.value)}
                      placeholder={t.customGoalPlaceholder}
                      className="flex-1 min-w-0 min-h-[38px] px-2.5 py-1 rounded-lg border border-[#DDD5BE] bg-white text-xs text-[#1A2420] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#14533C]/40"
                    />
                    <button
                      type="submit"
                      className="min-h-[38px] px-3 py-1 rounded-lg bg-[#14533C] hover:bg-[#10422F] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t.save}
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right/End Toolbar Controls */}
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <button
              type="button"
              onClick={toggleRecite}
              aria-pressed={stats.reciteEnabled}
              title={t.reciteTooltip}
              className={`min-h-[44px] min-w-[44px] sm:px-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                stats.reciteEnabled
                  ? 'bg-amber-600/12 text-[#825408] hover:bg-amber-600/18'
                  : 'text-[#6B7670] hover:bg-[#14533C]/8'
              }`}
            >
              <AudioLines
                className={`w-4 h-4 shrink-0 ${
                  isReciting ? 'text-[#14533C] scale-110 transition-transform' : ''
                }`}
              />
              <span className="hidden xl:inline">
                {stats.reciteEnabled ? t.reciteOn : t.reciteOff}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAutoPace((p) => !p)}
              aria-pressed={autoPace}
              title={t.autoPaceTooltip}
              className={`min-h-[44px] min-w-[44px] sm:px-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                autoPace
                  ? 'bg-[#14533C] text-white'
                  : 'text-[#394A42] hover:bg-[#14533C]/8'
              }`}
            >
              {autoPace ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              <span className="hidden lg:inline">
                {autoPace ? t.pausePace : t.autoPace}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPeekChest((p) => !p)}
              aria-pressed={peekChest}
              aria-label={t.peekChestAria}
              className={`lg:hidden min-h-[44px] min-w-[44px] rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                peekChest
                  ? 'bg-amber-600/15 text-amber-900'
                  : 'text-[#394A42] hover:bg-[#14533C]/8'
              }`}
            >
              {peekChest ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={stats.soundEnabled ? t.muteAria : t.unmuteAria}
              className="hidden sm:flex min-h-[44px] min-w-[44px] rounded-lg items-center justify-center text-[#394A42] hover:bg-[#14533C]/8 transition-colors cursor-pointer shrink-0"
            >
              {stats.soundEnabled ? (
                <Volume2 className="w-[18px] h-[18px]" />
              ) : (
                <VolumeX className="w-[18px] h-[18px] text-[#8A948E]" />
              )}
            </button>

            <button
              type="button"
              onClick={handleResetRound}
              aria-label={t.resetAria}
              className="hidden md:flex min-h-[44px] min-w-[44px] rounded-lg items-center justify-center text-[#394A42] hover:bg-[#14533C]/8 transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-[17px] h-[17px]" />
            </button>

            {/* Language Selector */}
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((open) => !open)}
                aria-expanded={langMenuOpen}
                aria-haspopup="listbox"
                aria-label={t.languageAria}
                className="min-h-[44px] px-2 rounded-lg text-xs font-semibold text-[#14533C] hover:bg-[#14533C]/8 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
              >
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{langMeta.nativeName}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    langMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {langMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.14 }}
                    role="listbox"
                    aria-label={t.languageAria}
                    className={`absolute top-full mt-1.5 z-50 min-w-[144px] rounded-xl bg-[#FAF8F2] border border-[#DFD7C2] shadow-lg p-1.5 ${
                      langMeta.dir === 'rtl' ? 'left-0' : 'right-0'
                    }`}
                  >
                    {LANGUAGES.map((item) => {
                      const active = item.code === lang;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => handleSelectLanguage(item.code)}
                          className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#14533C] text-white'
                              : 'text-[#25332C] hover:bg-[#EAE4D3]/75'
                          }`}
                        >
                          <span>{item.nativeName}</span>
                          <span
                            className={`text-[11px] ${
                              active ? 'text-white/75' : 'text-[#738079]'
                            }`}
                          >
                            {item.shortCode}
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile / Google Sign-In Button */}
            {authReady && user ? (
              <button
                type="button"
                onClick={handleOpenProfile}
                aria-label={t.profileTitle}
                title={t.profileTitle}
                className="min-h-[44px] px-2 sm:px-2.5 rounded-lg hover:bg-[#14533C]/8 transition-colors cursor-pointer flex items-center gap-2 shrink-0"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Profile'}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-[#D8CFAF]"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[#14533C] text-white text-xs font-bold flex items-center justify-center">
                    {userInitial}
                  </span>
                )}
                <Calendar className="w-3.5 h-3.5 text-[#14533C] hidden sm:block shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenProfile}
                aria-label={t.profileTitle}
                className="min-h-[44px] px-2.5 sm:px-3 rounded-lg bg-[#14533C] hover:bg-[#0F422F] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <UserIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t.signInGoogle}</span>
                <span className="sm:hidden">{t.signInShort}</span>
              </button>
            )}
          </div>
        </div>

        {/* Hairline Daily Goal Progress Track */}
        <div
          className="w-full h-[3px] bg-[#E5DEC9]/80 overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="h-full bg-gradient-to-r from-[#14533C] via-[#1F7C58] to-[#D49A2A] transition-all duration-300"
            style={{ width: `${dailyGoalPct}%` }}
          />
        </div>
      </header>

      {/* Main Centered Split Layout */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 lg:py-8 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Primary Tasbih Counter Column */}
          <section
            aria-label={t.counterSectionAria}
            className={`lg:col-span-6 flex flex-col items-center text-center transition-opacity duration-300 ${
              peekChest
                ? 'opacity-15 pointer-events-none lg:opacity-100 lg:pointer-events-auto'
                : 'opacity-100'
            }`}
          >
            {/* Dynamic Motivational Prompt */}
            <div className="h-7 flex items-center justify-center mb-2">
              <AnimatePresence mode="wait">
                <motion.p
                  key={promptText}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.2 }}
                  className={`text-sm font-medium ${
                    stats.count >= dhikr.target
                      ? 'text-[#14533C] font-semibold'
                      : 'text-[#1C6449]'
                  }`}
                >
                  {promptText}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Active Arabic Dhikr Title + Audio Preview Button */}
            <div className="flex items-center justify-center gap-2.5">
              <h1 className="font-arabic text-[34px] sm:text-[44px] leading-[1.25] font-bold text-[#14201B] text-balance">
                {dhikr.arabic}
              </h1>
              <button
                type="button"
                onClick={handlePreviewRecitation}
                aria-label={t.listenDhikr}
                title={t.listenDhikr}
                className={`min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center border transition-all cursor-pointer shrink-0 ${
                  isReciting
                    ? 'bg-[#14533C] text-white border-[#14533C] scale-105'
                    : 'bg-white/75 text-[#14533C] border-[#DFD7C2] hover:bg-white'
                }`}
              >
                <AudioLines className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-1 text-sm text-[#4D5B54] flex items-center justify-center gap-2 flex-wrap">
              <span>{dhikr.meanings[lang]}</span>
              {lang !== 'ar' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#6E7A74]">
                    {lang === 'tr' ? dhikr.transliterationTr : dhikr.transliteration}
                  </span>
                </>
              )}
            </p>

            {/* Functional Dhikr Preset Switcher */}
            <div
              role="tablist"
              aria-label={t.chooseDhikrAria}
              className="mt-4 inline-flex items-center gap-1 p-1 rounded-xl bg-[#EAE4D3]/75 border border-[#DFD7C2]/80 max-w-full overflow-x-auto"
            >
              {DHIKR_PRESETS.map((preset) => {
                const active = preset.id === dhikr.id;
                return (
                  <button
                    key={preset.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => handleSelectDhikr(preset.id)}
                    className={`min-h-[38px] px-3 py-1 rounded-lg font-arabic text-[15px] transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#14533C] font-bold shadow-xs'
                        : 'text-[#5A6760] hover:text-[#1A2420]'
                    }`}
                  >
                    {preset.id === 'astaghfirullah-rabi'
                      ? 'أَسْتَغْفِرُ اللَّهَ رَبِّي'
                      : preset.arabic}
                  </button>
                );
              })}
            </div>

            {/* Centerpiece Circular 50-Bead Tasbih Ring */}
            <div className="mt-3 sm:mt-4 w-full">
              <TasbihRing
                count={stats.count}
                target={dhikr.target}
                round={stats.round}
                dhikr={dhikr}
                lang={lang}
                onTap={() => void handleCount()}
                tapTick={tapTick}
              />
            </div>

            {/* Primary Emerald Tap-to-Count CTA */}
            <div className="mt-2 w-full max-w-[260px] flex flex-col items-center">
              <button
                type="button"
                onClick={() => void handleCount()}
                className="w-full min-h-[50px] px-6 py-3 rounded-full bg-[#14533C] hover:bg-[#0F422F] active:scale-[0.97] text-white font-semibold text-[15px] shadow-[0_10px_24px_-8px_rgba(20,83,60,0.45)] transition-all duration-150 cursor-pointer whitespace-nowrap flex items-center justify-center gap-2.5"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full bg-amber-300/90"
                  aria-hidden="true"
                />
                <span>
                  {stats.count >= dhikr.target ? t.startNextRound : t.tapToCount}
                </span>
              </button>

              {/* Quiet live feedback showing the exact gold piece just added */}
              <div className="h-6 mt-2 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {lastReward ? (
                    <motion.p
                      key={lastReward.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="text-xs font-medium text-[#8C5E0B] tabular-nums"
                    >
                      {getTreasureLabel(lastReward.kind, lang)}
                    </motion.p>
                  ) : (
                    <p className="text-xs text-[#6B7770]">{t.idleChestHint}</p>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Session Stats Strip */}
            <div className="mt-4 w-full max-w-md pt-4 border-t border-[#E2DAC6] grid grid-cols-4 gap-2 text-center">
              <div>
                <div className="text-[11px] font-medium text-[#6C7871]">
                  {t.today}
                </div>
                <div className="mt-0.5 text-lg sm:text-xl font-bold text-[#14533C] tabular-nums">
                  {fmt(stats.today)}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#6C7871]">
                  {t.tasbih}
                </div>
                <div className="mt-0.5 text-lg sm:text-xl font-bold text-[#1A2420] tabular-nums">
                  {fmt(stats.tasbihCompleted)}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#6C7871]">
                  {t.total}
                </div>
                <div className="mt-0.5 text-lg sm:text-xl font-bold text-[#1A2420] tabular-nums">
                  {fmt(stats.total)}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#6C7871]">
                  {t.time}
                </div>
                <div className="mt-0.5 text-lg sm:text-xl font-bold text-[#1A2420] tabular-nums">
                  {formattedTime}
                </div>
              </div>
            </div>

            {/* Secondary Actions: Calendar & Development Support */}
            <div className="mt-3 flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={handleOpenProfile}
                className="min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium text-[#394A42] hover:text-[#14533C] hover:bg-[#14533C]/6 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-3.5 h-3.5 text-[#14533C] shrink-0" />
                <span>{t.calendarTitle}</span>
              </button>
              <span aria-hidden="true" className="text-[#C8BFA6]">
                ·
              </span>
              <a
                href={SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium text-[#6B5A32] hover:text-[#14533C] hover:bg-[#14533C]/6 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Heart className="w-3.5 h-3.5 text-[#B87D19] shrink-0" />
                <span>{t.supportDev}</span>
              </a>
            </div>
          </section>

          {/* Desktop Treasure Chest Showcase Column */}
          <aside
            aria-label={t.chestTitle}
            className="hidden lg:flex lg:col-span-6 flex-col items-center justify-center relative py-4"
          >
            <div className="w-full max-w-[490px] flex flex-col items-center">
              <div className="text-center mb-2">
                <h2 className="text-xl font-bold text-[#1A2420] tracking-tight">
                  {t.chestTitle}
                </h2>
                <p className="mt-1 text-xs text-[#647069] tabular-nums">
                  {t.chestFillMeta(
                    fmt(chestBreakdown.fillPercent),
                    fmt(stats.count),
                    fmt(dhikr.target)
                  )}
                </p>
              </div>

              <TreasureChestScene
                count={stats.count}
                target={dhikr.target}
                tasbihCompleted={stats.tasbihCompleted}
                flyingDrops={flyingDrops}
                variant="showcase"
                pulseKey={tapTick}
              />

              <div className="w-full max-w-[340px] mt-1">
                <div className="h-1.5 w-full rounded-full bg-[#E5DEC9] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#B87D19] via-[#EAB308] to-[#F59E0B] transition-all duration-300"
                    style={{ width: `${chestBreakdown.fillPercent}%` }}
                  />
                </div>
                <div className="mt-3.5 flex items-center justify-center gap-3 text-xs text-[#59655E] tabular-nums flex-wrap">
                  <span>
                    {fmt(chestBreakdown.coins)} {t.goldCoins}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {fmt(chestBreakdown.gems)} {t.gemsAndPearls}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {fmt(chestBreakdown.ingots)} {t.goldBars}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Mobile Peek Chest Footer */}
        <AnimatePresence>
          {peekChest && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="lg:hidden fixed bottom-6 inset-x-0 z-40 flex flex-col items-center gap-2 px-4"
            >
              <p className="text-xs font-medium text-[#5A441A] bg-[#FAF8F2]/90 backdrop-blur-sm px-3.5 py-1.5 rounded-lg border border-[#E5DEC9] tabular-nums">
                {t.mobilePeekSummary(
                  fmt(chestBreakdown.coins),
                  fmt(chestBreakdown.gems),
                  fmt(chestBreakdown.ingots),
                  fmt(chestBreakdown.fillPercent)
                )}
              </p>
              <button
                type="button"
                onClick={() => setPeekChest(false)}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#14533C] text-white text-sm font-semibold shadow-lg cursor-pointer whitespace-nowrap"
              >
                {t.backToTasbih}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <CelebrationModal
        isOpen={showCelebration}
        dhikr={dhikr}
        round={stats.round}
        tasbihCompleted={stats.tasbihCompleted}
        total={stats.total}
        elapsedFormatted={formattedTime}
        lang={lang}
        onStartNextRound={handleStartNextRound}
        onClose={() => setShowCelebration(false)}
      />

      <ProfileModal
        isOpen={showProfile}
        user={user}
        authLoading={authLoading}
        authError={authError}
        lang={lang}
        todayCount={stats.today}
        dailyTarget={stats.dailyTarget}
        tasbihCompleted={stats.tasbihCompleted}
        totalCount={stats.total}
        dailyLogs={effectiveDailyLogs}
        todayDateKey={todayKey}
        onSignIn={() => void handleGoogleSignIn()}
        onSignOut={() => void handleSignOut()}
        onUpdateDailyTarget={handleUpdateDailyTarget}
        onClose={() => setShowProfile(false)}
      />
    </div>
  );
}
