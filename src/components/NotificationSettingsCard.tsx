import { Bell, BellRing, CheckCircle2, Send, ShieldAlert } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import type {
  BrowserNotificationPermission,
  NotificationPreferences,
} from '../utils/notifications';
import type { Language, MemberProfile } from '../utils/yfiLogic';

interface NotificationSettingsCardProps {
  lang: Language;
  activeMember: MemberProfile | null;
  prefs: NotificationPreferences;
  permission: BrowserNotificationPermission;
  onUpdatePrefs: (next: NotificationPreferences) => void;
  onEnableBrowserNotifications: () => Promise<void>;
  onSendTestNotification: () => Promise<void>;
}

export function NotificationSettingsCard({
  lang,
  activeMember,
  prefs,
  permission,
  onUpdatePrefs,
  onEnableBrowserNotifications,
  onSendTestNotification,
}: NotificationSettingsCardProps) {
  const permissionBadge =
    permission === 'granted'
      ? {
          text: lang === 'ha' ? 'An ba da izini' : 'Browser Push Active',
          className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        }
      : permission === 'denied'
        ? {
            text: lang === 'ha' ? 'An hana a burauza' : 'Blocked in Browser',
            className: 'bg-red-50 text-red-800 border-red-200',
          }
        : permission === 'unsupported'
          ? {
              text: lang === 'ha' ? 'Sanarwar cikin shafi' : 'In-App Alerts Active',
              className: 'bg-slate-100 text-slate-700 border-slate-200',
            }
          : {
              text: lang === 'ha' ? 'Ba a kunna ba' : 'Permission Pending',
              className: 'bg-[#FAF4DF] text-[#996D0F] border-[#DFB44A]/50',
            };

  const togglePref = (key: keyof NotificationPreferences) => {
    triggerHaptic('tap');
    onUpdatePrefs({
      ...prefs,
      [key]: !prefs[key],
    });
  };

  return (
    <section
      data-testid="push-notifications-card"
      aria-label="Push Notification Settings"
      className="rounded-2xl border border-[#071224]/18 bg-white p-5 shadow-xs sm:rounded-none sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#071224] text-[#F5D072]">
            {permission === 'granted' && prefs.enabled ? (
              <BellRing className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Bell className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-sm font-extrabold text-[#071224] sm:text-base">
                {lang === 'ha'
                  ? 'Sanarwar Kai-Tsaye (Push Notifications)'
                  : 'Push Notifications & Live Alerts'}
              </h3>
              <span
                data-testid="notification-permission-badge"
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${permissionBadge.className}`}
              >
                {permission === 'granted' ? (
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                ) : permission === 'denied' ? (
                  <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                ) : null}
                <span>{permissionBadge.text}</span>
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {lang === 'ha'
                ? 'Karɓi sanarwa nan take lokacin da matsayin neman shirinka ya sauya ko aka wallafa sabbin damarmaki masu dacewa.'
                : 'Receive instant browser alerts whenever your application status changes or new relevant opportunities are posted.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
          {permission !== 'granted' && permission !== 'unsupported' && (
            <button
              type="button"
              data-testid="enable-push-btn"
              onClick={() => {
                triggerHaptic('tap');
                void onEnableBrowserNotifications();
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#071224] px-4 py-2 font-display text-xs font-bold text-[#F5D072] transition-colors hover:bg-[#132A4F] active:scale-95"
            >
              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {lang === 'ha' ? 'Kunna Sanarwa' : 'Enable Push Alerts'}
              </span>
            </button>
          )}

          <button
            type="button"
            data-testid="test-push-btn"
            onClick={() => {
              triggerHaptic('tap');
              void onSendTestNotification();
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#071224]/20 bg-[#FAF9F6] px-4 py-2 font-display text-xs font-bold text-[#071224] transition-colors hover:border-[#071224] hover:bg-[#071224] hover:text-white active:scale-95"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {lang === 'ha' ? 'Gwada Sanarwa' : 'Send Test Alert'}
            </span>
          </button>
        </div>
      </div>

      {/* Granular Notification Toggles */}
      <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#071224]/10 pt-4 sm:grid-cols-3">
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#071224]/12 bg-[#FAF9F6] px-3.5 py-3">
          <div>
            <p className="font-display text-xs font-bold text-[#071224]">
              {lang === 'ha' ? 'Sauyin Matsayi' : 'Application Status'}
            </p>
            <p className="text-[11px] text-slate-500">
              {lang === 'ha'
                ? 'Lokacin da admin ya sabunta'
                : 'Shortlisted, reviewed & decisions'}
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.enabled && prefs.statusChanges}
            onChange={() => {
              if (!prefs.enabled) {
                onUpdatePrefs({ ...prefs, enabled: true, statusChanges: true });
              } else {
                togglePref('statusChanges');
              }
            }}
            className="h-4 w-4 accent-[#071224]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#071224]/12 bg-[#FAF9F6] px-3.5 py-3">
          <div>
            <p className="font-display text-xs font-bold text-[#071224]">
              {lang === 'ha' ? 'Sabbin Damarmaki' : 'New Opportunities'}
            </p>
            <p className="text-[11px] text-slate-500">
              {lang === 'ha'
                ? 'Lokacin da aka wallafa shiri'
                : 'Alerts when new programmes launch'}
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.enabled && prefs.newOpportunities}
            onChange={() => {
              if (!prefs.enabled) {
                onUpdatePrefs({
                  ...prefs,
                  enabled: true,
                  newOpportunities: true,
                });
              } else {
                togglePref('newOpportunities');
              }
            }}
            className="h-4 w-4 accent-[#071224]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#071224]/12 bg-[#FAF9F6] px-3.5 py-3">
          <div>
            <p className="font-display text-xs font-bold text-[#071224]">
              {lang === 'ha' ? 'Fannina Kawai' : 'My Focus Area Only'}
            </p>
            <p className="text-[11px] text-slate-500">
              {activeMember
                ? activeMember.focusArea
                : lang === 'ha'
                  ? 'Dukkan fannoni 4'
                  : 'All 4 YFI focus areas'}
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.onlyMyFocusArea}
            disabled={!prefs.enabled || !prefs.newOpportunities}
            onChange={() => togglePref('onlyMyFocusArea')}
            className="h-4 w-4 accent-[#071224] disabled:opacity-40"
          />
        </label>
      </div>
    </section>
  );
}
