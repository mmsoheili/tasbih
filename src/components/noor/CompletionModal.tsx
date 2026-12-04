import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, RotateCcw, Sparkles, X } from 'lucide-react';
import type { CompletedWorldRecord, Language } from '../../game/types';
import { NOOR_STRINGS, formatNum } from '../../i18n/noorStrings';
import { WorldMiniatureEmblem } from './WorldMiniatureEmblem';

interface CompletionModalProps {
  record: CompletedWorldRecord | null;
  lang: Language;
  onClose: () => void;
  onStartNewChapter: () => void;
  onViewCollection: () => void;
}

export const CompletionModal: React.FC<CompletionModalProps> = ({
  record,
  lang,
  onClose,
  onStartNewChapter,
  onViewCollection,
}) => {
  const t = NOOR_STRINGS[lang];
  const fmt = (n: number) => formatNum(n, lang);

  return (
    <AnimatePresence>
      {record && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10201A]/55 backdrop-blur-sm p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md rounded-3xl bg-[#FAF8F2] border border-[#DFD5BC] shadow-2xl p-6 text-center relative"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeLabel}
              className="absolute top-4 end-4 min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#5A6A62] hover:bg-[#14533C]/8 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex justify-center mb-4">
              <WorldMiniatureEmblem
                archetype={record.archetype}
                palette={record.palette}
                progress={1}
                size={84}
              />
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E6B13] mb-1.5">
              <Award className="w-4 h-4" />
              <span>{record.badgeTitle[lang]}</span>
            </div>

            <h3 className="text-xl font-bold text-[#14231D] text-balance">
              {t.completionModalTitle}
            </h3>

            <p className="mt-2 text-sm text-[#4D5D56] leading-relaxed">
              {t.completionModalBody(record.worldName[lang], fmt(record.chapter))}
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onStartNewChapter}
                className="w-full min-h-[48px] rounded-2xl bg-[#14533C] hover:bg-[#0F422F] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.startNewChapter}</span>
              </button>

              <button
                type="button"
                onClick={onViewCollection}
                className="w-full min-h-[46px] rounded-2xl border border-[#D8CEB6] bg-white hover:bg-[#F3EDE0] text-[#14533C] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#C98C1D]" />
                <span>{t.viewCollectionBtn}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
