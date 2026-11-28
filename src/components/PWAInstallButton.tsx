import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Language } from '../utils/yfiLogic';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'header' | 'drawer' | 'footer';
}

export function PWAInstallButton({
  lang,
  variant = 'header',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  // In the compact header, only appear when native prompt or iOS install is directly available
  if (variant === 'header' && !isInstallable && !isIOS) {
    return null;
  }

  const label = isInstallable
    ? lang === 'ha'
      ? 'Saka Manhajar YFI'
      : 'Install App'
    : isIOS
      ? lang === 'ha'
        ? 'Saka a iOS'
        : 'Install on iOS'
      : lang === 'ha'
        ? 'Saka Manhajar YFI'
        : 'Install YFI App';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  const buttonClasses =
    variant === 'header'
      ? 'inline-flex h-9 items-center gap-1.5 rounded-full border border-[#DFB44A]/50 bg-[#DFB44A]/15 px-3 font-display text-xs font-bold whitespace-nowrap text-[#F5D072] transition-all hover:bg-[#DFB44A] hover:text-[#071224] active:scale-[0.98]'
      : variant === 'drawer'
        ? 'flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#DFB44A]/45 bg-[#DFB44A]/12 px-5 py-2.5 font-display text-sm font-bold text-[#F5D072] transition-colors hover:bg-[#DFB44A] hover:text-[#071224]'
        : 'inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 font-display text-xs font-bold whitespace-nowrap text-[#F5D072] transition-colors hover:border-[#DFB44A] hover:bg-[#DFB44A] hover:text-[#071224]';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={buttonClasses}
      >
        <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#040B17]/80 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full max-w-sm rounded-t-3xl border border-white/15 bg-[#071224] p-6 pb-8 text-white shadow-2xl sm:rounded-2xl sm:pb-6">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C89524]/20 text-[#DFB44A]">
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3
                  id="pwa-install-guide-title"
                  className="font-display text-base font-extrabold text-white"
                >
                  {lang === 'ha'
                    ? 'Saka YFI a Wayarka'
                    : 'Install YFI on Your Device'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#DFB44A]">
                    01.
                  </span>
                  <span>
                    {lang === 'ha' ? (
                      <>
                        Danna maɓallin <strong>Share</strong> a ƙasan Safari.
                      </>
                    ) : (
                      <>
                        Tap the <Share className="inline h-3.5 w-3.5 text-[#DFB44A]" />{' '}
                        <strong>Share</strong> button in your Safari toolbar.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#DFB44A]">
                    02.
                  </span>
                  <span>
                    {lang === 'ha' ? (
                      <>
                        Gungura ƙasa ka zaɓi <strong>Add to Home Screen</strong>.
                      </>
                    ) : (
                      <>
                        Scroll down and tap <strong>Add to Home Screen</strong>.
                      </>
                    )}
                  </span>
                </li>
              </ol>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                {lang === 'ha'
                  ? 'Buɗe menu na burauzarka (Chrome, Edge, ko Safari) ka zaɓi "Install App" ko "Add to Home Screen" domin amfani da YFI kamar manhaja ta waya.'
                  : 'Open your browser menu (Chrome, Edge, or Safari) and select "Install App" or "Add to Home Screen" to launch YFI as a fast, standalone native-style app.'}
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 flex min-h-[44px] w-full items-center justify-center rounded-full bg-gradient-to-b from-[#E5BC56] to-[#C89524] font-display text-sm font-bold text-[#071224] transition-all hover:brightness-105"
            >
              {lang === 'ha' ? 'Na gane' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
