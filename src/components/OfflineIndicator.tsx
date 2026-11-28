import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { Language } from '../utils/yfiLogic';

export function OfflineIndicator({ lang }: { lang: Language }) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-full border border-[#DFB44A]/40 bg-[#071224] px-3.5 py-2 font-mono text-[11px] font-semibold text-[#F5D072] shadow-xl md:bottom-5"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        {lang === 'ha'
          ? 'Babu Yanar Gizo — Ana amfani da bayanan da aka adana'
          : 'Offline Mode — Using saved local data'}
      </span>
    </div>
  );
}
