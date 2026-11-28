import { ArrowRight, Bell, Briefcase, CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { InAppAlert } from '../utils/notifications';
import type { Language } from '../utils/yfiLogic';

interface PushNotificationToastProps {
  alert: InAppAlert | null;
  lang: Language;
  onDismiss: () => void;
  onOpenAction: (alert: InAppAlert) => void;
}

export function PushNotificationToast({
  alert,
  lang,
  onDismiss,
  onOpenAction,
}: PushNotificationToastProps) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-4 z-[70] flex justify-center px-3 sm:justify-end sm:px-6"
    >
      <AnimatePresence>
        {alert && (
          <motion.div
            key={alert.id}
            data-testid="push-notification-toast"
            role="status"
            initial={{ opacity: 0, y: -24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="pointer-events-auto w-full max-w-md overflow-hidden rounded-2xl border border-[#DFB44A]/55 bg-[#071224] text-white shadow-2xl shadow-black/40"
          >
            <div className="h-1 w-full bg-gradient-to-r from-[#C89524] via-[#F5D072] to-emerald-400" />
            <div className="flex items-start gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DFB44A]/15 text-[#F5D072]">
                {alert.kind === 'status' ? (
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                ) : alert.kind === 'opportunity' ? (
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Bell className="h-5 w-5" aria-hidden="true" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#F5D072] uppercase">
                  {lang === 'ha' ? 'SANARWAR YFI' : 'YFI LIVE ALERT'}
                </p>
                <p className="mt-0.5 font-display text-sm font-bold text-white">
                  {alert.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {alert.body}
                </p>

                {alert.actionRoute && (
                  <button
                    type="button"
                    onClick={() => onOpenAction(alert)}
                    className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#F5D072] uppercase transition-colors hover:text-white"
                  >
                    <span>
                      {alert.kind === 'status'
                        ? lang === 'ha'
                          ? 'Duba Matsayi'
                          : 'Track Status'
                        : lang === 'ha'
                          ? 'Duba Dama'
                          : 'View Opportunity'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label={lang === 'ha' ? 'Rufe sanarwa' : 'Dismiss alert'}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
