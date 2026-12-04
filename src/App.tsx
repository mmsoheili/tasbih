import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Award,
  BarChart3,
  Calendar,
  Flower2,
  Settings,
  Trees,
  User as UserIcon,
} from 'lucide-react';
import type {
  CompletedWorldRecord,
  GameSaveState,
  MilestoneDef,
  NavTab,
  SeasonConfig,
  SpecialEventId,
  UserSettings,
  WorldConfig,
} from './game/types';
import { CORE_WORLDS } from './game/worldsConfig';
import {
  MilestoneManager,
  ProgressManager,
  RewardManager,
  SaveManager,
  SeasonManager,
  getLocalDateKey,
} from './game/managers';
import {
  playSoftDhikrTone,
  playUndoTone,
  setAmbientNatureAudio,
  triggerHaptic,
} from './game/soundEngine';
import { loadUserSettings, saveUserSettings } from './storage/indexedDb';
import { NOOR_STRINGS, getDirection } from './i18n/noorStrings';
import { reciteDhikr, stopRecitation } from './utils/reciter';
import { auth, googleProvider } from './firebase/config';
import {
  pushNoorSnapshotToCloud,
  syncAndMergeNoorState,
} from './firebase/noorCloudStore';
import { OfflineIndicator } from './components/OfflineIndicator';
import { HomeGardenView } from './components/noor/HomeGardenView';
import { WorldsView } from './components/noor/WorldsView';
import { SeasonsView } from './components/noor/SeasonsView';
import { CollectionView } from './components/noor/CollectionView';
import { StatsView } from './components/noor/StatsView';
import { SettingsStudioView } from './components/noor/SettingsStudioView';
import { CompletionModal } from './components/noor/CompletionModal';

export default function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadUserSettings());
  const [gameState, setGameState] = useState<GameSaveState>(() =>
    ProgressManager.createInitialState()
  );
  const [stateLoaded, setStateLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  // Visual & feedback state
  const [lastDelta, setLastDelta] = useState<{ seq: number; delta: 1 | -1 | 0 }>({
    seq: 0,
    delta: 0,
  });
  const [celebrationSeq, setCelebrationSeq] = useState(0);
  const [milestoneToast, setMilestoneToast] = useState<MilestoneDef | null>(null);
  const [completionModalRecord, setCompletionModalRecord] =
    useState<CompletedWorldRecord | null>(null);
  const [showcaseRecord, setShowcaseRecord] = useState<CompletedWorldRecord | null>(null);
  const [isReciting, setIsReciting] = useState(false);

  // Firebase Auth & Cloud Sync state
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');

  const stateRef = useRef(gameState);
  stateRef.current = gameState;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const userRef = useRef<User | null>(user);
  userRef.current = user;

  const toastTimerRef = useRef<number | null>(null);
  const cloudSyncTimerRef = useRef<number | null>(null);
  const pendingCloudSyncRef = useRef(false);

  const lang = settings.language;
  const dir = getDirection(lang);
  const t = NOOR_STRINGS[lang];

  // Hydrate persistent state from IndexedDB on boot
  useEffect(() => {
    let mounted = true;
    SaveManager.load()
      .then((loaded) => {
        if (!mounted) return;
        stateRef.current = loaded;
        setGameState(loaded);
        setStateLoaded(true);
      })
      .catch(() => {
        if (mounted) setStateLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Sync HTML lang & dir attributes
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  // Persist user settings to LocalStorage
  useEffect(() => {
    saveUserSettings(settings);
  }, [settings]);

  // Control peaceful ambient nature audio
  useEffect(() => {
    setAmbientNatureAudio(settings.ambientEnabled);
    return () => {
      setAmbientNatureAudio(false);
    };
  }, [settings.ambientEnabled]);

  // Stop speech recitation on unmount
  useEffect(() => {
    return () => stopRecitation();
  }, []);

  // Cloud sync helpers (never block local gameplay)
  const flushCloudSync = useCallback(async () => {
    if (cloudSyncTimerRef.current !== null) {
      window.clearTimeout(cloudSyncTimerRef.current);
      cloudSyncTimerRef.current = null;
    }
    const activeUser = userRef.current;
    if (!activeUser || !pendingCloudSyncRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    pendingCloudSyncRef.current = false;
    setSyncStatus('syncing');
    try {
      await pushNoorSnapshotToCloud(
        activeUser,
        stateRef.current,
        settingsRef.current.language,
        settingsRef.current.dailyGoal
      );
      setSyncStatus('synced');
    } catch (err) {
      console.error('Cloud sync error:', err);
      setSyncStatus('error');
    }
  }, []);

  const scheduleCloudSync = useCallback(
    (immediate = false) => {
      if (!userRef.current) return;
      pendingCloudSyncRef.current = true;
      if (cloudSyncTimerRef.current !== null) {
        window.clearTimeout(cloudSyncTimerRef.current);
        cloudSyncTimerRef.current = null;
      }
      if (immediate) {
        void flushCloudSync();
      } else {
        cloudSyncTimerRef.current = window.setTimeout(() => {
          void flushCloudSync();
        }, 700);
      }
    },
    [flushCloudSync]
  );

  // Flush cloud sync when tab becomes hidden or network comes back online
  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === 'hidden') {
        void flushCloudSync();
      }
    };
    const onOnline = () => {
      if (userRef.current) {
        pendingCloudSyncRef.current = true;
        void flushCloudSync();
      }
    };
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('online', onOnline);
    return () => {
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('online', onOnline);
    };
  }, [flushCloudSync]);

  // Firebase Auth listener & cloud merge
  useEffect(() => {
    if (!stateLoaded) return;
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setSyncStatus('idle');
        return;
      }
      setSyncStatus('syncing');
      try {
        const merged = await syncAndMergeNoorState(
          firebaseUser,
          stateRef.current,
          settingsRef.current.language,
          settingsRef.current.dailyGoal
        );
        stateRef.current = merged;
        setGameState(merged);
        await SaveManager.save(merged);
        setSyncStatus('synced');
      } catch (err) {
        console.error('Initial cloud merge error:', err);
        setSyncStatus('error');
      }
    });
    return () => unsub();
  }, [stateLoaded]);

  // Derived active worlds & seasons
  const allWorlds = useMemo(
    () => [...CORE_WORLDS, ...gameState.customWorlds],
    [gameState.customWorlds]
  );

  const allSeasons = useMemo(
    () => SeasonManager.getAllSeasons(gameState.customSeasons),
    [gameState.customSeasons]
  );

  const activeMonthlySeason = useMemo(
    () => SeasonManager.getCurrentMonthlySeason(settings.calendar, gameState.customSeasons),
    [settings.calendar, gameState.customSeasons]
  );

  const activeWorld = useMemo(() => {
    if (showcaseRecord) {
      const resolved = SaveManager.resolveWorldConfig(gameState, showcaseRecord.worldId);
      return {
        ...resolved,
        name: showcaseRecord.worldName,
        archetype: showcaseRecord.archetype,
        palette: showcaseRecord.palette,
      };
    }
    return SaveManager.resolveWorldConfig(gameState, gameState.activeWorldId);
  }, [gameState, showcaseRecord]);

  const activeProgress = useMemo(
    () => ProgressManager.ensureWorldProgress(gameState, activeWorld),
    [gameState, activeWorld]
  );

  const activeMilestone = useMemo(
    () =>
      MilestoneManager.getMilestoneForCount(
        activeWorld,
        showcaseRecord ? showcaseRecord.totalCount : activeProgress.currentCount
      ),
    [activeWorld, activeProgress.currentCount, showcaseRecord]
  );

  const todayKey = getLocalDateKey();
  const todayCount = gameState.dailyStats[todayKey]?.count ?? 0;

  const triggerVoice = useCallback(async (dhikrId: string, arabicText: string) => {
    setIsReciting(true);
    try {
      await reciteDhikr(dhikrId, arabicText);
    } finally {
      setIsReciting(false);
    }
  }, []);

  // Core Gameplay Loop: Record a single Dhikr
  const handleRecordDhikr = useCallback(() => {
    if (showcaseRecord) return;
    const current = stateRef.current;
    const world = SaveManager.resolveWorldConfig(current, current.activeWorldId);
    const { nextState, event, crossedMilestone, completedRecord, alreadyAtCap } =
      ProgressManager.recordDhikr(current, world, settingsRef.current.dailyGoal);

    if (alreadyAtCap) return;

    stateRef.current = nextState;
    setGameState(nextState);
    setLastDelta((prev) => ({ seq: prev.seq + 1, delta: 1 }));

    // Save immediately to IndexedDB & schedule Firestore cloud sync
    void SaveManager.save(nextState, event);
    scheduleCloudSync(Boolean(completedRecord));

    const newCount = nextState.worlds[world.id]?.currentCount ?? 0;

    if (settingsRef.current.soundEnabled) {
      playSoftDhikrTone(newCount, Boolean(crossedMilestone || completedRecord));
    }
    triggerHaptic(settingsRef.current.hapticEnabled, Boolean(completedRecord));

    if (settingsRef.current.voiceReciteEnabled) {
      void triggerVoice(world.dhikrId, world.arabicDhikr);
    }

    if (crossedMilestone && !completedRecord) {
      setMilestoneToast(crossedMilestone);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setMilestoneToast(null);
      }, 3200);
    }

    if (completedRecord) {
      setCelebrationSeq((s) => s + 1);
      window.setTimeout(() => {
        setCompletionModalRecord(completedRecord);
      }, 360);
    }
  }, [scheduleCloudSync, showcaseRecord, triggerVoice]);

  const handleUndoDhikr = useCallback(() => {
    if (showcaseRecord) return;
    const current = stateRef.current;
    const world = SaveManager.resolveWorldConfig(current, current.activeWorldId);
    const { nextState, event } = ProgressManager.undoLastDhikr(
      current,
      world,
      settingsRef.current.dailyGoal
    );
    if (!event) return;

    stateRef.current = nextState;
    setGameState(nextState);
    setLastDelta((prev) => ({ seq: prev.seq + 1, delta: -1 }));
    void SaveManager.save(nextState, event);
    scheduleCloudSync(false);

    if (settingsRef.current.soundEnabled) {
      playUndoTone();
    }
  }, [scheduleCloudSync, showcaseRecord]);

  const handleStartNewChapter = useCallback(() => {
    const current = stateRef.current;
    const world = SaveManager.resolveWorldConfig(current, current.activeWorldId);
    const nextState = ProgressManager.startNextChapter(current, world);
    stateRef.current = nextState;
    setGameState(nextState);
    setCompletionModalRecord(null);
    setShowcaseRecord(null);
    setLastDelta((prev) => ({ seq: prev.seq + 1, delta: 0 }));
    void SaveManager.save(nextState);
    scheduleCloudSync(true);
  }, [scheduleCloudSync]);

  // Keyboard support on Home view (Space / Enter records a dhikr)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== 'home' || completionModalRecord || showcaseRecord) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleRecordDhikr();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, completionModalRecord, showcaseRecord, handleRecordDhikr]);

  const handleSelectWorld = (worldId: string) => {
    setShowcaseRecord(null);
    const nextState: GameSaveState = {
      ...stateRef.current,
      activeWorldId: worldId,
      activeSeasonId: worldId.startsWith('seasonal-')
        ? worldId.replace(/^seasonal-/, '')
        : null,
      updatedAt: Date.now(),
    };
    stateRef.current = nextState;
    setGameState(nextState);
    void SaveManager.save(nextState);
    scheduleCloudSync(true);
    setActiveTab('home');
  };

  const handleEnterSeason = (season: SeasonConfig) => {
    const seasonWorld = SeasonManager.getSeasonalWorld(season);
    const existingWp = ProgressManager.ensureWorldProgress(stateRef.current, seasonWorld);
    const nextState: GameSaveState = {
      ...stateRef.current,
      activeWorldId: seasonWorld.id,
      activeSeasonId: season.id,
      worlds: {
        ...stateRef.current.worlds,
        [seasonWorld.id]: existingWp,
      },
      updatedAt: Date.now(),
    };
    stateRef.current = nextState;
    setGameState(nextState);
    setShowcaseRecord(null);
    void SaveManager.save(nextState);
    scheduleCloudSync(true);
    setActiveTab('home');
  };

  const handleRevisitCompleted = (record: CompletedWorldRecord) => {
    setShowcaseRecord(record);
    setActiveTab('home');
  };

  const handleUnlockCosmetic = (cosmeticId: string) => {
    const nextState = RewardManager.unlockCosmetic(stateRef.current, cosmeticId);
    if (nextState === stateRef.current) return;
    stateRef.current = nextState;
    setGameState(nextState);
    void SaveManager.save(nextState);
    scheduleCloudSync(true);
  };

  const handleToggleCosmetic = (cosmeticId: string) => {
    const nextState = RewardManager.toggleCosmetic(stateRef.current, cosmeticId);
    if (nextState === stateRef.current) return;
    stateRef.current = nextState;
    setGameState(nextState);
    void SaveManager.save(nextState);
    scheduleCloudSync(true);
  };

  const handleUpdateSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    if (patch.dailyGoal !== undefined || patch.language !== undefined) {
      scheduleCloudSync(true);
    }
  };

  const handleSelectSpecialEvent = (eventId: SpecialEventId) => {
    handleUpdateSettings({ specialEvent: eventId });
  };

  const handlePublishSeason = (season: SeasonConfig) => {
    const nextState: GameSaveState = {
      ...stateRef.current,
      customSeasons: [season, ...stateRef.current.customSeasons],
      updatedAt: Date.now(),
    };
    stateRef.current = nextState;
    setGameState(nextState);
    void SaveManager.save(nextState);
    setActiveTab('seasons');
  };

  const handleCreateCustomWorld = (world: WorldConfig) => {
    const nextState: GameSaveState = {
      ...stateRef.current,
      customWorlds: [...stateRef.current.customWorlds, world],
      worlds: {
        ...stateRef.current.worlds,
        [world.id]: ProgressManager.ensureWorldProgress(stateRef.current, world),
      },
      updatedAt: Date.now(),
    };
    stateRef.current = nextState;
    setGameState(nextState);
    void SaveManager.save(nextState);
  };

  const handleSignInGoogle = async () => {
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code !== 'auth/popup-closed-by-user') {
        console.error('Google sign-in failed:', err);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await flushCloudSync();
    try {
      await signOut(auth);
      setSyncStatus('idle');
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  };

  const handleManualSync = async () => {
    if (!user) return;
    setSyncStatus('syncing');
    try {
      const merged = await syncAndMergeNoorState(
        user,
        stateRef.current,
        settings.language,
        settings.dailyGoal
      );
      stateRef.current = merged;
      setGameState(merged);
      await SaveManager.save(merged);
      setSyncStatus('synced');
    } catch (err) {
      console.error('Manual sync failed:', err);
      setSyncStatus('error');
    }
  };

  const handleExportBackup = () => {
    const json = SaveManager.exportBackupJson(stateRef.current);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `garden-of-noor-backup-${getLocalDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: t.navHome, icon: Flower2 },
    { id: 'worlds', label: t.navWorlds, icon: Trees },
    { id: 'seasons', label: t.navSeasons, icon: Calendar },
    { id: 'collection', label: t.navCollection, icon: Award },
    { id: 'stats', label: t.navStats, icon: BarChart3 },
    { id: 'settings', label: t.navSettings, icon: Settings },
  ];

  const canUndo =
    !showcaseRecord &&
    activeProgress.currentCount > 0 &&
    activeProgress.currentCount < activeWorld.targetCount;

  return (
    <div className="min-h-dvh w-full bg-[#F6F2E8] text-[#14231D] flex flex-col">
      {/* Desktop Top Bar (3-zone contract) + Compact Mobile Header */}
      <header className="sticky top-0 z-30 w-full bg-[#FAF8F2]/92 backdrop-blur-md border-b border-[#E4DCC8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-13 lg:h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setShowcaseRecord(null);
              setActiveTab('home');
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-[#14533C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.appName}
          </button>

          {/* Zone 2: Clean Desktop Single-Line Text Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#52625A]"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#14533C] font-semibold border-[#14533C]'
                      : 'border-transparent hover:text-[#14231D]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Account Action */}
          <div className="shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                aria-label={t.accountSection}
                className="min-h-[40px] px-2.5 rounded-xl hover:bg-[#14533C]/8 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Account'}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-[#D8CEB4]"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[#14533C] text-white text-xs font-bold flex items-center justify-center">
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="hidden sm:inline text-xs font-semibold text-[#14231D] max-w-[110px] truncate">
                  {user.displayName || t.navSettings}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="min-h-[38px] px-3.5 rounded-xl bg-[#14533C] hover:bg-[#0F422F] text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <UserIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{lang === 'fa' ? 'حساب' : lang === 'ar' ? 'الحساب' : 'Account'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Non-intrusive Offline Status Banner */}
      <OfflineIndicator lang={lang} />

      {/* Main Active Screen */}
      <main className="flex-1 flex flex-col pb-16 lg:pb-4">
        {activeTab === 'home' && (
          <HomeGardenView
            lang={lang}
            world={activeWorld}
            progress={activeProgress}
            milestone={activeMilestone}
            coins={gameState.coins}
            todayCount={todayCount}
            dailyGoal={settings.dailyGoal}
            equippedCosmetics={gameState.equippedCosmetics}
            specialEvent={settings.specialEvent}
            soundEnabled={settings.soundEnabled}
            ambientEnabled={settings.ambientEnabled}
            voiceReciteEnabled={settings.voiceReciteEnabled}
            isReciting={isReciting}
            reducedMotion={settings.reducedMotion}
            lowPowerMode={settings.lowPowerMode}
            lastDelta={lastDelta}
            celebrationSeq={celebrationSeq}
            milestoneToast={milestoneToast}
            showcaseRecord={showcaseRecord}
            canUndo={canUndo}
            onRecordDhikr={handleRecordDhikr}
            onUndoDhikr={handleUndoDhikr}
            onStartNewChapter={handleStartNewChapter}
            onExitShowcase={() => setShowcaseRecord(null)}
            onPreviewVoice={() => void triggerVoice(activeWorld.dhikrId, activeWorld.arabicDhikr)}
            onToggleSound={() =>
              handleUpdateSettings({ soundEnabled: !settings.soundEnabled })
            }
            onToggleAmbient={() =>
              handleUpdateSettings({ ambientEnabled: !settings.ambientEnabled })
            }
            onOpenWorlds={() => setActiveTab('worlds')}
          />
        )}

        {activeTab === 'worlds' && (
          <WorldsView
            lang={lang}
            worlds={allWorlds}
            progressMap={gameState.worlds}
            activeWorldId={gameState.activeWorldId}
            onSelectWorld={handleSelectWorld}
          />
        )}

        {activeTab === 'seasons' && (
          <SeasonsView
            lang={lang}
            calendar={settings.calendar}
            activeSeason={activeMonthlySeason}
            allSeasons={allSeasons}
            progressMap={gameState.worlds}
            activeWorldId={gameState.activeWorldId}
            specialEvent={settings.specialEvent}
            onEnterSeason={handleEnterSeason}
            onSelectSpecialEvent={handleSelectSpecialEvent}
          />
        )}

        {activeTab === 'collection' && (
          <CollectionView
            lang={lang}
            calendar={settings.calendar}
            coins={gameState.coins}
            completedWorlds={gameState.completedWorlds}
            unlockedAchievements={gameState.unlockedAchievements}
            unlockedCosmetics={gameState.unlockedCosmetics}
            equippedCosmetics={gameState.equippedCosmetics}
            onRevisitCompleted={handleRevisitCompleted}
            onUnlockCosmetic={handleUnlockCosmetic}
            onToggleCosmetic={handleToggleCosmetic}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            lang={lang}
            calendar={settings.calendar}
            totalDhikr={gameState.totalDhikr}
            completedCount={gameState.completedWorlds.length}
            dailyGoal={settings.dailyGoal}
            dailyStats={gameState.dailyStats}
            allWorlds={allWorlds}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsStudioView
            settings={settings}
            user={user}
            authLoading={authLoading}
            syncStatus={syncStatus}
            onUpdateSettings={handleUpdateSettings}
            onSignInGoogle={() => void handleSignInGoogle()}
            onSignOut={() => void handleSignOut()}
            onSyncNow={() => void handleManualSync()}
            onExportBackup={handleExportBackup}
            onPublishSeason={handlePublishSeason}
            onCreateCustomWorld={handleCreateCustomWorld}
          />
        )}
      </main>

      {/* Mobile Compact Bottom Navigation Bar (fits comfortably under 15% sticky cap) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF8F2]/94 backdrop-blur-md border-t border-[#E4DCC8]"
      >
        <div className="grid grid-cols-6 h-14 max-w-lg mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-[#14533C] font-bold' : 'text-[#6D7B74]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="text-[10px] leading-none truncate max-w-full px-0.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 100-Dhikr Completion Celebration Modal */}
      <CompletionModal
        record={completionModalRecord}
        lang={lang}
        onClose={() => setCompletionModalRecord(null)}
        onStartNewChapter={handleStartNewChapter}
        onViewCollection={() => {
          setCompletionModalRecord(null);
          setActiveTab('collection');
        }}
      />
    </div>
  );
}
