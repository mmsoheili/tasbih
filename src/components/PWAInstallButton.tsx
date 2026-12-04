import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Language } from '../game/types';
import { NOOR_STRINGS } from '../i18n/noorStrings';

interface PWAInstallButtonProps {
  lang: Language;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const t = NOOR_STRINGS[lang];

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#14533C] hover:bg-[#0F422F] text-white font-semibold transition-colors cursor-pointer whitespace-nowrap ${
          compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm w-full'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{t.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFD5BC] bg-white/85 hover:bg-white text-[#14533C] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm w-full'
          }`}
        >
          <Share className="w-4 h-4 shrink-0" />
          <span>{t.installIOS}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#14201B]/50 backdrop-blur-sm p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
          >
            <div className="w-full max-w-sm rounded-3xl bg-[#FAF8F2] border border-[#E5DEC9] p-6 shadow-2xl">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-base font-bold text-[#1A2420]">{t.installIOS}</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.closeLabel}
                  className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#55635C] hover:bg-[#14533C]/8 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-[#43524B] leading-relaxed">
                {lang === 'fa'
                  ? '۱. در نوار پایین مرورگر سافاری دکمه اشتراک‌گذاری (Share) را لمس کنید.\n۲. گزینه «افزودن به صفحه اصلی» (Add to Home Screen) را انتخاب کنید.'
                  : lang === 'ar'
                    ? '١. اضغط على زر المشاركة (Share) في شريط Safari.\n٢. اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).'
                    : '1. Tap the Share button in the Safari toolbar.\n2. Scroll down and tap Add to Home Screen.'}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#14533C] text-white text-sm font-semibold hover:bg-[#0F422F] cursor-pointer"
              >
                {t.closeLabel}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
