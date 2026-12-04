import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import type { Language } from '../game/types';
import { NOOR_STRINGS } from '../i18n/noorStrings';

export const OfflineIndicator: React.FC<{ lang: Language }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-3 mt-1.5 rounded-xl bg-[#FDF4E2] border border-[#E7CFA0] px-3 py-2 flex items-center gap-2 text-xs font-medium text-[#7A5311]"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span className="leading-snug">{NOOR_STRINGS[lang].offlineBanner}</span>
    </div>
  );
};
