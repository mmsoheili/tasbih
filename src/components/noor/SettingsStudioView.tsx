import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Cloud,
  Download,
  ExternalLink,
  Heart,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import type {
  CalendarSystem,
  Language,
  SeasonConfig,
  UserSettings,
  WorldArchetype,
  WorldConfig,
} from '../../game/types';
import { CORE_WORLDS } from '../../game/worldsConfig';
import { NOOR_STRINGS, formatNum } from '../../i18n/noorStrings';
import { PWAInstallButton } from '../PWAInstallButton';
import { WorldMiniatureEmblem } from './WorldMiniatureEmblem';

const SUPPORT_URL = 'https://sendclap.com/tasbih';
const GOAL_PRESETS = [33, 100, 300, 500, 1000];

interface SettingsStudioViewProps {
  settings: UserSettings;
  user: User | null;
  authLoading: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onSyncNow: () => void;
  onExportBackup: () => void;
  onPublishSeason: (season: SeasonConfig) => void;
  onCreateCustomWorld: (world: WorldConfig) => void;
}

export const SettingsStudioView: React.FC<SettingsStudioViewProps> = ({
  settings,
  user,
  authLoading,
  syncStatus,
  onUpdateSettings,
  onSignInGoogle,
  onSignOut,
  onSyncNow,
  onExportBackup,
  onPublishSeason,
  onCreateCustomWorld,
}) => {
  const lang = settings.language;
  const t = NOOR_STRINGS[lang];
  const fmt = (n: number) => formatNum(n, lang);

  const [goalDraft, setGoalDraft] = useState(String(settings.dailyGoal));

  // Optional Gemini Seasonal Generator state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [previewSeason, setPreviewSeason] = useState<SeasonConfig | null>(null);

  // Add Custom Dhikr World form state
  const [newWorldName, setNewWorldName] = useState('');
  const [newArabicDhikr, setNewArabicDhikr] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [newArchetype, setNewArchetype] = useState<WorldArchetype>('garden');
  const [worldAddedNotice, setWorldAddedNotice] = useState(false);

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(goalDraft.replace(/[^\d]/g, ''), 10);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 100000) {
      onUpdateSettings({ dailyGoal: parsed });
    }
  };

  const handleGenerateSeason = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    setPreviewSeason(null);

    try {
      const res = await fetch('/api/ai/generate-season', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt.trim(),
          monthIndex: new Date().getMonth(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.season) {
        throw new Error(data.message || data.error || 'Season generation unavailable.');
      }
      setPreviewSeason(data.season as SeasonConfig);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate season preview.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleApproveSeason = () => {
    if (!previewSeason) return;
    onPublishSeason({ ...previewSeason, published: true });
    setPreviewSeason(null);
    setAiPrompt('');
  };

  const handleCreateWorld = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newWorldName.trim();
    const arabic = newArabicDhikr.trim();
    const meaning = newMeaning.trim();
    if (!name || !arabic) return;

    const template =
      CORE_WORLDS.find((w) => w.archetype === newArchetype) ?? CORE_WORLDS[0];
    const id = `custom-${Date.now()}`;
    const customWorld: WorldConfig = {
      ...template,
      id,
      dhikrId: id,
      archetype: newArchetype,
      name: { fa: name, ar: name, en: name },
      subtitle: {
        fa: meaning || template.subtitle.fa,
        ar: meaning || template.subtitle.ar,
        en: meaning || template.subtitle.en,
      },
      arabicDhikr: arabic,
      transliteration: name,
      dhikrMeaning: {
        fa: meaning || name,
        ar: meaning || name,
        en: meaning || name,
      },
      defaultSeed: `noor-${id}`,
      isCustom: true,
    };

    onCreateCustomWorld(customWorld);
    setNewWorldName('');
    setNewArabicDhikr('');
    setNewMeaning('');
    setWorldAddedNotice(true);
    window.setTimeout(() => setWorldAddedNotice(false), 3000);
  };

  const toggleRows: Array<{
    key: keyof Pick<
      UserSettings,
      | 'soundEnabled'
      | 'ambientEnabled'
      | 'voiceReciteEnabled'
      | 'hapticEnabled'
      | 'reducedMotion'
      | 'lowPowerMode'
    >;
    label: string;
  }> = [
    { key: 'soundEnabled', label: settings.soundEnabled ? t.soundOn : t.soundOff },
    { key: 'ambientEnabled', label: t.ambientAudio },
    { key: 'voiceReciteEnabled', label: t.voiceRecite },
    { key: 'hapticEnabled', label: t.hapticLabel },
    { key: 'reducedMotion', label: t.reducedMotionLabel },
    { key: 'lowPowerMode', label: t.lowPowerLabel },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6">
      <h2 className="text-xl sm:text-2xl font-bold text-[#14231D]">{t.settingsTitle}</h2>

      {/* Language, Calendar & TimeZone */}
      <section className="rounded-3xl bg-white border border-[#E4DCC8] p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#44544D] mb-2">
              {t.languageLabel}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { code: 'fa', label: 'فارسی' },
                  { code: 'ar', label: 'العربية' },
                  { code: 'en', label: 'English' },
                ] as Array<{ code: Language; label: string }>
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onUpdateSettings({ language: item.code })}
                  className={`min-h-[42px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    settings.language === item.code
                      ? 'bg-[#14533C] text-white'
                      : 'bg-[#F4EFE2] text-[#2F3E37] hover:bg-[#EAE2CE]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#44544D] mb-2">
              {t.calendarLabel}
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'persian', label: t.persianCal },
                  { id: 'gregorian', label: t.gregorianCal },
                ] as Array<{ id: CalendarSystem; label: string }>
              ).map((cal) => (
                <button
                  key={cal.id}
                  type="button"
                  onClick={() => onUpdateSettings({ calendar: cal.id })}
                  className={`min-h-[42px] px-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    settings.calendar === cal.id
                      ? 'bg-[#14533C] text-white'
                      : 'bg-[#F4EFE2] text-[#2F3E37] hover:bg-[#EAE2CE]'
                  }`}
                >
                  {cal.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#607068] pt-2 border-t border-[#EFE8D7]">
          <span>{t.timeZoneLabel}</span>
          <span className="font-mono text-[#14231D]">{settings.timeZone}</span>
        </div>
      </section>

      {/* Independent Daily Goal */}
      <section className="rounded-3xl bg-white border border-[#E4DCC8] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#14231D]">{t.dailyGoalSetting}</h3>
          <span className="text-sm font-bold text-[#14533C] tabular-nums">
            {fmt(settings.dailyGoal)}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {GOAL_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                onUpdateSettings({ dailyGoal: preset });
                setGoalDraft(String(preset));
              }}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                settings.dailyGoal === preset
                  ? 'bg-[#14533C] text-white'
                  : 'bg-[#F4EFE2] text-[#2F3E37] hover:bg-[#EAE2CE]'
              }`}
            >
              {fmt(preset)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSaveGoal} className="flex items-center gap-2 pt-1">
          <input
            type="number"
            min={1}
            max={100000}
            value={goalDraft}
            onChange={(e) => setGoalDraft(e.target.value)}
            placeholder={t.customGoalPlaceholder}
            className="flex-1 min-h-[42px] px-3 rounded-xl border border-[#DDD5BE] bg-[#FAF8F2] text-sm text-[#14231D] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#14533C]/35"
          />
          <button
            type="submit"
            className="min-h-[42px] px-4 rounded-xl bg-[#14533C] hover:bg-[#0F422F] text-white text-xs font-semibold cursor-pointer"
          >
            {t.saveLabel}
          </button>
        </form>
      </section>

      {/* Audio, Haptics & Performance */}
      <section className="rounded-3xl bg-white border border-[#E4DCC8] p-5">
        <div className="divide-y divide-[#EFE8D7]">
          {toggleRows.map((row) => {
            const on = settings[row.key];
            return (
              <div
                key={row.key}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <span className="text-sm font-medium text-[#1F2E27]">{row.label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => onUpdateSettings({ [row.key]: !on })}
                  className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 flex items-center ${
                    on ? 'bg-[#14533C] justify-end' : 'bg-[#D7CEB7] justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-xs block" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Account, Cloud Sync, PWA Install & Backup */}
      <section className="rounded-3xl bg-white border border-[#E4DCC8] p-5 space-y-4">
        <h3 className="text-sm font-bold text-[#14231D]">{t.accountSection}</h3>

        {user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF8F2] border border-[#E8E0CC]">
            <div className="flex items-center gap-3 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-[#D8CEB4]"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#14533C] text-white flex items-center justify-center font-bold">
                  {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#14231D] truncate">
                  {user.displayName || user.email}
                </div>
                <div className="text-xs text-[#607068] truncate">
                  {syncStatus === 'syncing'
                    ? t.syncingLabel
                    : syncStatus === 'synced'
                      ? t.syncedLabel
                      : user.email}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onSyncNow}
                disabled={syncStatus === 'syncing'}
                className="min-h-[42px] px-3.5 rounded-xl bg-[#14533C] hover:bg-[#0F422F] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                />
                <span>{t.syncNow}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[42px] px-3 rounded-xl border border-[#DDD5BE] text-[#4E5E56] hover:bg-[#F3EDE0] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.signOut}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[#596860] leading-relaxed">{t.guestModeActive}</p>
            <button
              type="button"
              onClick={onSignInGoogle}
              disabled={authLoading}
              className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-[#14533C] hover:bg-[#0F422F] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <UserIcon className="w-4 h-4" />
              <span>{t.signInGoogle}</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#EFE8D7]">
          <PWAInstallButton lang={lang} />
          <button
            type="button"
            onClick={onExportBackup}
            className="min-h-[44px] px-4 rounded-xl border border-[#DDD5BE] bg-[#FAF8F2] hover:bg-[#F2ECE0] text-[#14231D] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#14533C]" />
            <span>{t.exportData}</span>
          </button>
          <a
            href={SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 rounded-xl border border-[#E4CFA0] bg-[#FDF8EC] hover:bg-[#F8EED6] text-[#7D520D] text-xs font-semibold flex items-center justify-center gap-2"
          >
            <Heart className="w-4 h-4 text-[#C98C1D]" />
            <span>{t.supportDev}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </section>

      {/* Optional AI Seasonal Generator & Admin Studio */}
      <section className="rounded-3xl bg-white border border-[#E4DCC8] p-5 space-y-5">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C98C1D]" />
            <h3 className="text-sm font-bold text-[#14231D]">{t.adminStudioTitle}</h3>
          </div>
          <p className="mt-1 text-xs text-[#5B6B63]">{t.adminStudioSubtitle}</p>
        </div>

        <form onSubmit={handleGenerateSeason} className="space-y-2.5">
          <textarea
            rows={2}
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder={t.adminThemePromptPlaceholder}
            className="w-full rounded-2xl border border-[#DDD5BE] bg-[#FAF8F2] p-3 text-sm text-[#14231D] focus:outline-none focus:ring-2 focus:ring-[#14533C]/35"
          />
          <button
            type="submit"
            disabled={aiLoading || aiPrompt.trim().length < 3}
            className="min-h-[44px] px-5 rounded-xl bg-[#14533C] hover:bg-[#0F422F] disabled:opacity-45 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Cloud className="w-4 h-4" />
            <span>{aiLoading ? t.generatingSeasonBtn : t.generateSeasonBtn}</span>
          </button>
        </form>

        {aiError && (
          <div className="rounded-xl bg-[#FDF2F2] border border-[#F2CCCC] px-3.5 py-2.5 text-xs text-[#8A2E2E]">
            {aiError}
          </div>
        )}

        {previewSeason && (
          <div className="rounded-2xl bg-[#FAF8F2] border border-[#D8CEB6] p-4 space-y-3">
            <div className="flex items-start gap-3.5">
              <WorldMiniatureEmblem
                archetype={previewSeason.archetype}
                palette={previewSeason.palette}
                progress={0.9}
                size={64}
              />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm text-[#14231D]">
                  {previewSeason.name[lang]}
                </div>
                <p className="mt-0.5 text-xs text-[#54645C] leading-relaxed">
                  {previewSeason.description[lang]}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  {[
                    previewSeason.palette.skyTop,
                    previewSeason.palette.soilLush,
                    previewSeason.palette.water,
                    previewSeason.palette.accentGold,
                    previewSeason.palette.blossom,
                  ].map((hex, i) => (
                    <span
                      key={i}
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleApproveSeason}
                className="min-h-[42px] px-4 rounded-xl bg-[#14533C] hover:bg-[#0F422F] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t.approvePublishBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewSeason(null)}
                className="min-h-[42px] px-4 rounded-xl border border-[#DDD5BE] text-[#55645D] hover:bg-white text-xs font-semibold cursor-pointer"
              >
                {t.discardPreviewBtn}
              </button>
            </div>
          </div>
        )}

        {/* Add Custom Dhikr World */}
        <form onSubmit={handleCreateWorld} className="pt-4 border-t border-[#EFE8D7] space-y-3">
          <h4 className="text-xs font-bold text-[#14231D]">{t.addCustomWorldTitle}</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={newWorldName}
              onChange={(e) => setNewWorldName(e.target.value)}
              placeholder={t.worldNameLabel}
              maxLength={60}
              className="min-h-[42px] px-3 rounded-xl border border-[#DDD5BE] bg-[#FAF8F2] text-sm text-[#14231D]"
            />
            <input
              type="text"
              value={newArabicDhikr}
              onChange={(e) => setNewArabicDhikr(e.target.value)}
              placeholder={t.arabicDhikrLabel}
              maxLength={120}
              className="min-h-[42px] px-3 rounded-xl border border-[#DDD5BE] bg-[#FAF8F2] font-arabic text-base text-[#14231D]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={newMeaning}
              onChange={(e) => setNewMeaning(e.target.value)}
              placeholder={t.meaningLabel}
              maxLength={140}
              className="min-h-[42px] px-3 rounded-xl border border-[#DDD5BE] bg-[#FAF8F2] text-sm text-[#14231D]"
            />
            <select
              value={newArchetype}
              onChange={(e) => setNewArchetype(e.target.value as WorldArchetype)}
              className="min-h-[42px] px-3 rounded-xl border border-[#DDD5BE] bg-[#FAF8F2] text-sm text-[#14231D]"
            >
              <option value="garden">Garden / باغ</option>
              <option value="cosmos">Cosmos / کهکشان</option>
              <option value="farm">Farm / مزرعه</option>
              <option value="mountain">Mountain / کوهستان</option>
              <option value="oasis">Oasis / واحه</option>
              <option value="blossoms">Blossoms / شکوفه‌ها</option>
              <option value="restoration">Restoration / بازسازی</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={!newWorldName.trim() || !newArabicDhikr.trim()}
              className="min-h-[42px] px-4 rounded-xl bg-[#14533C] hover:bg-[#0F422F] disabled:opacity-45 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.createWorldBtn}</span>
            </button>
            {worldAddedNotice && (
              <span className="text-xs font-semibold text-[#14533C] flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>{t.saveLabel}</span>
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Spiritual & Ethical Note */}
      <section className="rounded-2xl bg-[#F4EFE2] border border-[#E4DCC8] p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#14533C] shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-[#14231D]">{t.ethicalNoteTitle}</h3>
          <p className="mt-1 text-xs text-[#4F5F57] leading-relaxed">{t.ethicalNoteBody}</p>
        </div>
      </section>
    </div>
  );
};
