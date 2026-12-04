import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  AudioLines,
  Check,
  Coins,
  RotateCcw,
  Sparkles,
  Trees,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  CompletedWorldRecord,
  Language,
  MilestoneDef,
  SpecialEventId,
  WorldConfig,
  WorldProgressRecord,
} from '../../game/types';
import { NOOR_STRINGS, formatNum } from '../../i18n/noorStrings';
import { PhaserWorldCanvas } from '../PhaserWorldCanvas';
import type { WorldRenderSnapshot } from '../../game/WorldEngine';

interface HomeGardenViewProps {
  lang: Language;
  world: WorldConfig;
  progress: WorldProgressRecord;
  milestone: MilestoneDef;
  coins: number;
  todayCount: number;
  dailyGoal: number;
  equippedCosmetics: string[];
  specialEvent: SpecialEventId;
  soundEnabled: boolean;
  ambientEnabled: boolean;
  voiceReciteEnabled: boolean;
  isReciting: boolean;
  reducedMotion: boolean;
  lowPowerMode: boolean;
  lastDelta: { seq: number; delta: 1 | -1 | 0 };
  celebrationSeq: number;
  milestoneToast: MilestoneDef | null;
  showcaseRecord: CompletedWorldRecord | null;
  canUndo: boolean;
  onRecordDhikr: () => void;
  onUndoDhikr: () => void;
  onStartNewChapter: () => void;
  onExitShowcase: () => void;
  onPreviewVoice: () => void;
  onToggleSound: () => void;
  onToggleAmbient: () => void;
  onOpenWorlds: () => void;
}

export const HomeGardenView: React.FC<HomeGardenViewProps> = ({
  lang,
  world,
  progress,
  milestone,
  coins,
  todayCount,
  dailyGoal,
  equippedCosmetics,
  specialEvent,
  soundEnabled,
  ambientEnabled,
  isReciting,
  reducedMotion,
  lowPowerMode,
  lastDelta,
  celebrationSeq,
  milestoneToast,
  showcaseRecord,
  canUndo,
  onRecordDhikr,
  onUndoDhikr,
  onStartNewChapter,
  onExitShowcase,
  onPreviewVoice,
  onToggleSound,
  onToggleAmbient,
  onOpenWorlds,
}) => {
  const t = NOOR_STRINGS[lang];
  const fmt = (n: number) => formatNum(n, lang);

  const displayCount = showcaseRecord ? showcaseRecord.totalCount : progress.currentCount;
  const displayChapter = showcaseRecord ? showcaseRecord.chapter : progress.chapter;
  const displaySeed = showcaseRecord ? showcaseRecord.seed : progress.seed;
  const isChapterComplete = !showcaseRecord && progress.currentCount >= world.targetCount;

  const worldPct = Math.min(100, Math.round((displayCount / Math.max(1, world.targetCount)) * 100));
  const dailyPct = Math.min(100, Math.round((todayCount / Math.max(1, dailyGoal)) * 100));
  const dailyMet = todayCount >= dailyGoal;

  const renderSnapshot: WorldRenderSnapshot = {
    world,
    seed: displaySeed,
    count: displayCount,
    equippedCosmetics,
    specialEvent,
    reducedMotion,
    lowPowerMode,
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 pt-2 pb-4 lg:py-6 flex-1 flex flex-col">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-7 flex-1 items-stretch">
        {/* Central Living Phaser Isometric Diorama (~60-66% of mobile viewport, 7/12 cols on desktop) */}
        <section
          aria-label={world.name[lang]}
          className="lg:col-span-7 relative rounded-3xl overflow-hidden border border-[#E4DCC8] bg-[#EFE9DA] shadow-sm min-h-[54dvh] sm:min-h-[58dvh] lg:min-h-[580px] flex flex-col"
        >
          {/* Live 2.5D Phaser Isometric Canvas */}
          <div className="absolute inset-0">
            <PhaserWorldCanvas
              snapshot={renderSnapshot}
              lastDelta={lastDelta}
              celebrationSeq={celebrationSeq}
            />
          </div>

          {/* Minimal Translucent Top HUD inside the Diorama */}
          <div className="relative z-10 p-3 sm:p-4 flex items-start justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto rounded-2xl bg-[#FAF8F2]/85 backdrop-blur-md border border-[#E4DCC8]/80 px-3.5 py-2 max-w-[72%]">
              <div className="flex items-center gap-2 text-xs text-[#54645C] flex-wrap">
                <span className="font-bold text-[#14533C] text-sm">{world.name[lang]}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{t.chapterLabel(fmt(displayChapter))}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#4C5C54]">
                <span>{t.stageLabel(fmt(milestone.level))}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{milestone.name[lang]}</span>
              </div>
            </div>

            {/* Quiet Symbolic Coin & World Switcher Controls */}
            <div className="pointer-events-auto flex items-center gap-1.5">
              <div className="rounded-2xl bg-[#FAF8F2]/85 backdrop-blur-md border border-[#E4DCC8]/80 px-3 py-2 flex items-center gap-1.5 text-xs font-semibold text-[#8A5B0E] tabular-nums">
                <Coins className="w-3.5 h-3.5 text-[#D19626] shrink-0" />
                <span>{fmt(coins)}</span>
              </div>
              <button
                type="button"
                onClick={onOpenWorlds}
                aria-label={t.navWorlds}
                title={t.navWorlds}
                className="min-h-[40px] min-w-[40px] rounded-2xl bg-[#FAF8F2]/85 backdrop-blur-md border border-[#E4DCC8]/80 text-[#14533C] hover:bg-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Trees className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Milestone Unlock Gentle Floating Notification */}
          <div className="relative z-10 px-4 flex justify-center pointer-events-none">
            <AnimatePresence>
              {milestoneToast && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl bg-[#14533C]/94 text-white px-4 py-2 shadow-lg flex items-center gap-2 text-xs font-medium backdrop-blur-md"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F6CA62] shrink-0" />
                  <span>
                    {t.milestoneUnlockedPrefix} {milestoneToast.name[lang]}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Showcase Banner when Revisiting a Completed World from Collection */}
          {showcaseRecord && (
            <div className="relative z-10 mt-auto px-3 pb-3 flex items-center justify-between gap-2 bg-gradient-to-t from-[#14201B]/60 via-[#14201B]/25 to-transparent pt-8">
              <div className="text-xs font-medium text-white px-2">
                {t.showcaseViewing} · {t.chapterLabel(fmt(showcaseRecord.chapter))}
              </div>
              <button
                type="button"
                onClick={onExitShowcase}
                className="min-h-[40px] px-3.5 rounded-xl bg-white text-[#14533C] text-xs font-semibold hover:bg-[#FAF8F2] transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>{t.returnToActive}</span>
              </button>
            </div>
          )}

          {/* Subtle Bottom Progress Strip Inside Diorama */}
          {!showcaseRecord && (
            <div className="relative z-10 mt-auto px-3.5 pb-3 pt-6 bg-gradient-to-t from-[#14201B]/28 via-transparent to-transparent pointer-events-none">
              <div className="rounded-2xl bg-[#FAF8F2]/88 backdrop-blur-md border border-[#E4DCC8]/85 px-3.5 py-2.5 flex items-center gap-3 pointer-events-auto">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-[11px] text-[#45564E] mb-1">
                    <span className="truncate">{milestone.unlocksSummary[lang]}</span>
                    <span className="font-bold text-[#14533C] tabular-nums whitespace-nowrap">
                      {fmt(displayCount)} / {fmt(world.targetCount)}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={displayCount}
                    aria-valuemin={0}
                    aria-valuemax={world.targetCount}
                    className="w-full h-1.5 rounded-full bg-[#E4DCC8] overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#14533C] via-[#278F6B] to-[#D99D2B] transition-all duration-300"
                      style={{ width: `${worldPct}%` }}
                    />
                  </div>
                </div>

                {/* Quick Quiet Audio Controls */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={onToggleSound}
                    aria-pressed={soundEnabled}
                    aria-label={soundEnabled ? t.soundOn : t.soundOff}
                    title={soundEnabled ? t.soundOn : t.soundOff}
                    className={`min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      soundEnabled
                        ? 'bg-[#14533C]/12 text-[#14533C]'
                        : 'text-[#6D7B74] hover:bg-[#14533C]/6'
                    }`}
                  >
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={onToggleAmbient}
                    aria-pressed={ambientEnabled}
                    aria-label={t.ambientAudio}
                    title={t.ambientAudio}
                    className={`min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                      ambientEnabled
                        ? 'bg-[#29A9A3]/18 text-[#136966]'
                        : 'text-[#6D7B74] hover:bg-[#14533C]/6'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right / Bottom Focused Dhikr Interaction Panel (5/12 cols on desktop, compact ergonomic thumb zone on mobile) */}
        <section className="lg:col-span-5 flex flex-col justify-between gap-3 rounded-3xl bg-[#FAF8F2]/92 border border-[#E4DCC8] p-4 sm:p-5 lg:p-6">
          {/* Sacred Arabic Dhikr Phrase + Localized Translation */}
          <div className="text-center lg:pt-3">
            <div className="flex items-center justify-center gap-2">
              <h1 className="font-arabic text-[26px] sm:text-[32px] lg:text-[36px] leading-[1.35] font-bold text-[#14231D] text-balance">
                {world.arabicDhikr}
              </h1>
              <button
                type="button"
                onClick={onPreviewVoice}
                aria-label={t.voiceRecite}
                title={t.voiceRecite}
                className={`min-h-[42px] min-w-[42px] rounded-full border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  isReciting
                    ? 'bg-[#14533C] text-white border-[#14533C] scale-105'
                    : 'bg-white text-[#14533C] border-[#DFD6C0] hover:border-[#14533C]/40'
                }`}
              >
                <AudioLines className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-[#4F5F57] leading-relaxed">
              {world.dhikrMeaning[lang]}
            </p>
            {lang !== 'ar' && (
              <p className="mt-0.5 text-[11px] text-[#7A8780]">{world.transliteration}</p>
            )}
          </div>

          {/* Primary Ergonomic Thumb-Zone Tap Button */}
          <div className="flex flex-col items-center gap-2.5 my-1">
            {showcaseRecord ? (
              <button
                type="button"
                onClick={onExitShowcase}
                className="w-full min-h-[56px] rounded-2xl bg-[#14533C] hover:bg-[#0F422F] text-white font-semibold text-base transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <ArrowRight className="w-4 h-4" />
                <span>{t.returnToActive}</span>
              </button>
            ) : isChapterComplete ? (
              <button
                type="button"
                onClick={onStartNewChapter}
                className="w-full min-h-[58px] rounded-2xl bg-gradient-to-r from-[#14533C] via-[#1C6E50] to-[#B7801E] hover:brightness-105 active:scale-[0.99] text-white font-bold text-base shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.startNewChapter}</span>
              </button>
            ) : (
              <div className="w-full flex items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                  onClick={onRecordDhikr}
                  className="flex-1 min-h-[60px] rounded-2xl bg-gradient-to-b from-[#1A6B4D] to-[#124B36] hover:from-[#1E7756] hover:to-[#14533C] text-white shadow-md shadow-[#14533C]/18 px-5 py-3 flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D49B2A] focus-visible:ring-offset-2"
                >
                  <span className="text-base sm:text-lg font-bold tracking-tight">
                    {t.tapDhikr}
                  </span>
                  <span className="flex items-center gap-2 text-sm font-semibold text-[#FBE5A4] tabular-nums">
                    <span>
                      {fmt(displayCount)} / {fmt(world.targetCount)}
                    </span>
                  </span>
                </motion.button>

                <button
                  type="button"
                  onClick={onUndoDhikr}
                  disabled={!canUndo}
                  aria-label={t.undoTap}
                  title={t.undoTap}
                  className="min-h-[60px] min-w-[52px] rounded-2xl border border-[#DFD6C0] bg-white text-[#485950] hover:bg-[#F3EDE0] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Independent Daily Goal Quiet Hairline Progress */}
          <div className="pt-2 border-t border-[#EAE2CF]">
            <div className="flex items-center justify-between text-xs text-[#54635C] mb-1.5">
              <span className="flex items-center gap-1.5 font-medium">
                {dailyMet && <Check className="w-3.5 h-3.5 text-[#14533C]" strokeWidth={2.5} />}
                <span>{dailyMet ? t.dailyGoalMet : t.dailyGoalLabel}</span>
              </span>
              <span className="font-semibold text-[#14533C] tabular-nums">
                {fmt(todayCount)} / {fmt(dailyGoal)}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#E8E0CC] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#14533C] to-[#D49B2A] transition-all duration-300"
                style={{ width: `${dailyPct}%` }}
              />
            </div>

            {/* Stage Description on Desktop */}
            <p className="hidden lg:block mt-3 text-xs text-[#64736C] leading-relaxed">
              {milestone.description[lang]}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
