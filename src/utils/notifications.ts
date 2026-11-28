import type {
  ApplicationStatus,
  AppViewRoute,
  Language,
  MemberProfile,
  Opportunity,
  OpportunityApplication,
} from './yfiLogic';

export type BrowserNotificationPermission =
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported';

export interface NotificationPreferences {
  enabled: boolean;
  statusChanges: boolean;
  newOpportunities: boolean;
  onlyMyFocusArea: boolean;
}

export interface InAppAlert {
  id: string;
  kind: 'status' | 'opportunity' | 'reminder' | 'system';
  title: string;
  body: string;
  createdAt: string;
  actionRoute?: AppViewRoute;
  actionPayload?: string;
}

export interface DispatchNotificationResult {
  deliveredViaBrowserApi: boolean;
  alert: InAppAlert;
}

const PREFS_STORAGE_KEY = 'yfi_notification_prefs_v1';

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  enabled: true,
  statusChanges: true,
  newOpportunities: true,
  onlyMyFocusArea: false,
};

export function isNotificationApiSupported(
  globalObj: { Notification?: unknown } = typeof window !== 'undefined'
    ? window
    : {}
): boolean {
  return typeof globalObj.Notification === 'function';
}

export function getBrowserNotificationPermission(
  globalObj: { Notification?: { permission?: string } } = typeof window !==
  'undefined'
    ? window
    : {}
): BrowserNotificationPermission {
  if (!isNotificationApiSupported(globalObj)) {
    return 'unsupported';
  }
  const perm = globalObj.Notification?.permission;
  if (perm === 'granted' || perm === 'denied' || perm === 'default') {
    return perm;
  }
  return 'default';
}

export function loadNotificationPreferences(
  storage?: Pick<Storage, 'getItem'>
): NotificationPreferences {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return { ...DEFAULT_NOTIFICATION_PREFS };
  try {
    const raw = store.getItem(PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_NOTIFICATION_PREFS };
    const parsed = JSON.parse(raw) as Partial<NotificationPreferences>;
    return {
      enabled:
        typeof parsed.enabled === 'boolean'
          ? parsed.enabled
          : DEFAULT_NOTIFICATION_PREFS.enabled,
      statusChanges:
        typeof parsed.statusChanges === 'boolean'
          ? parsed.statusChanges
          : DEFAULT_NOTIFICATION_PREFS.statusChanges,
      newOpportunities:
        typeof parsed.newOpportunities === 'boolean'
          ? parsed.newOpportunities
          : DEFAULT_NOTIFICATION_PREFS.newOpportunities,
      onlyMyFocusArea:
        typeof parsed.onlyMyFocusArea === 'boolean'
          ? parsed.onlyMyFocusArea
          : DEFAULT_NOTIFICATION_PREFS.onlyMyFocusArea,
    };
  } catch {
    return { ...DEFAULT_NOTIFICATION_PREFS };
  }
}

export function saveNotificationPreferences(
  prefs: NotificationPreferences,
  storage?: Pick<Storage, 'setItem'>
): void {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return;
  try {
    store.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore quota / private mode failures
  }
}

export async function requestBrowserNotificationPermission(
  notificationApi?: {
    permission: string;
    requestPermission: () => Promise<NotificationPermission>;
  }
): Promise<BrowserNotificationPermission> {
  const api =
    notificationApi ??
    (typeof window !== 'undefined' && 'Notification' in window
      ? window.Notification
      : undefined);

  if (!api || typeof api.requestPermission !== 'function') {
    return 'unsupported';
  }

  try {
    const result = await api.requestPermission();
    if (result === 'granted' || result === 'denied' || result === 'default') {
      return result;
    }
    return 'default';
  } catch {
    return 'denied';
  }
}

export function shouldNotifyForNewOpportunity(
  opportunity: Opportunity,
  prefs: NotificationPreferences,
  activeMember: MemberProfile | null
): boolean {
  if (!prefs.enabled || !prefs.newOpportunities) return false;
  if (prefs.onlyMyFocusArea && activeMember) {
    return opportunity.category === activeMember.focusArea;
  }
  return true;
}

export function buildStatusChangeAlert(
  application: OpportunityApplication,
  nextStatus: ApplicationStatus,
  adminNote: string | undefined,
  lang: Language
): InAppAlert {
  const title =
    lang === 'ha'
      ? `Sabuntawar Neman Shiri: ${nextStatus}`
      : `Application Status Updated: ${nextStatus}`;

  const noteSnippet = adminNote?.trim() ? ` — "${adminNote.trim()}"` : '';
  const body =
    lang === 'ha'
      ? `${application.opportunityTitle} (${application.id}) yanzu yana matsayin ${nextStatus}.${noteSnippet}`
      : `${application.opportunityTitle} (${application.id}) is now ${nextStatus}.${noteSnippet}`;

  return {
    id: `alert-status-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'status',
    title,
    body,
    createdAt: new Date().toISOString(),
    actionRoute: 'profile',
    actionPayload: application.id,
  };
}

export function buildNewOpportunityAlert(
  opportunity: Opportunity,
  lang: Language
): InAppAlert {
  const oppTitle =
    lang === 'ha' && opportunity.titleHa
      ? opportunity.titleHa
      : opportunity.title;

  const title =
    lang === 'ha'
      ? `Sabuwar Dama: ${opportunity.category}`
      : `New ${opportunity.category} Opportunity Posted`;

  const body =
    lang === 'ha'
      ? `${oppTitle} · Wa'adi: ${opportunity.deadline}. Danna don dubawa da nema.`
      : `${oppTitle} · Deadline: ${opportunity.deadline}. Open YFI to view details and apply.`;

  return {
    id: `alert-opp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'opportunity',
    title,
    body,
    createdAt: new Date().toISOString(),
    actionRoute: 'opportunities',
    actionPayload: opportunity.id,
  };
}

export async function dispatchPushNotification(
  alert: InAppAlert,
  deps?: {
    createNotification?: (
      title: string,
      options?: NotificationOptions
    ) => unknown;
    permission?: BrowserNotificationPermission;
  }
): Promise<DispatchNotificationResult> {
  const permission = deps?.permission ?? getBrowserNotificationPermission();
  let deliveredViaBrowserApi = false;

  if (permission === 'granted') {
    const options: NotificationOptions = {
      body: alert.body,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: `yfi-${alert.kind}`,
    };

    try {
      if (deps?.createNotification) {
        deps.createNotification(alert.title, options);
        deliveredViaBrowserApi = true;
      } else if (
        typeof navigator !== 'undefined' &&
        'serviceWorker' in navigator &&
        navigator.serviceWorker.controller
      ) {
        const reg = await navigator.serviceWorker.ready;
        if (typeof reg.showNotification === 'function') {
          await reg.showNotification(alert.title, options);
          deliveredViaBrowserApi = true;
        }
      } else if (typeof window !== 'undefined' && 'Notification' in window) {
        new window.Notification(alert.title, options);
        deliveredViaBrowserApi = true;
      }
    } catch {
      // Fallback safely to in-app alert banner if OS/iframe blocks direct Notification()
      deliveredViaBrowserApi = false;
    }
  }

  return { deliveredViaBrowserApi, alert };
}
