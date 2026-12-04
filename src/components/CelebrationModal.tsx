import React from 'react';
import { motion } from 'motion/react';
import { Check, Heart, Sparkles } from 'lucide-react';
import type { DhikrPreset, Language } from '../types';
import { SUPPORT_URL, UI_STRINGS, formatNumber } from '../i18n';
import { TreasureChestScene } from './TreasureChestScene';

interface CelebrationModalProps {
  isOpen: boolean;
  dhikr: DhikrPreset;
  round: number;
  tasbihCompleted: number;
  total: number;
  elapsedFormatted: string;
  lang: Language;
  onStartNextRound: () => void;
  onClose: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  isOpen,
  dhikr,
  round,
  tasbihCompleted,
  total,
  elapsedFormatted,
  lang,
  onStartNextRound,
  onClose,
}) => {
  if (!isOpen) return null;

  const t = UI_STRINGS[lang];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14201B]/45 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md rounded-3xl bg-[#FAF8F2] border border-[#E6DFC8] shadow-2xl px-6 py-7 text-center overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-52 rounded-full bg-amber-300/25 blur-3xl"
        />

        <div className="relative">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#14533C]/10 text-[#14533C] mb-3">
            <Check className="w-5 h-5" strokeWidth={2.5} />
          </div>

          <h2
            id="celebration-title"
            className="text-3xl font-bold tracking-tight text-[#14533C]"
          >
            {t.mashaAllah}
          </h2>

          <p className="font-arabic text-3xl text-[#1A2420] font-bold mt-1.5">
            {dhikr.arabic}
          </p>

          <p className="text-sm text-[#5C6860] mt-1 tabular-nums">
            {t.roundCompleteLine(
              formatNumber(dhikr.target, lang),
              dhikr.shortName[lang],
              formatNumber(round, lang)
            )}
          </p>

          <div className="my-2 max-w-[260px] mx-auto">
            <TreasureChestScene
              count={dhikr.target}
              target={dhikr.target}
              tasbihCompleted={tasbihCompleted}
              flyingDrops={[]}
              variant="showcase"
              pulseKey={1}
            />
          </div>

          <p className="text-xs text-[#6B766F] tabular-nums mb-5">
            {t.chestFilledSummary(formatNumber(total, lang), elapsedFormatted)}
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onStartNextRound}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#14533C] hover:bg-[#10422F] active:scale-[0.98] text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t.startRoundButton(formatNumber(round + 1, lang))}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] px-5 py-3 rounded-xl border border-[#DDD5BE] bg-white/70 hover:bg-white text-[#2A3731] font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.viewChest}
            </button>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E6DFC8]/80 flex justify-center">
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#6B5A32] hover:text-[#14533C] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Heart className="w-3.5 h-3.5 text-[#B87D19] shrink-0" />
              <span>{t.supportDev}</span>
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
