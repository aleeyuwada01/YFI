import type { BrowserNotificationPermission, InAppAlert } from './notifications';
import type { Language, Opportunity } from './yfiLogic';

export interface DeadlineReminder {
  opportunityId: string;
  opportunityTitle: string;
  opportunityTitleHa?: string;
  deadline: string; // YYYY-MM-DD
  triggerAtIso: string; // Exactly 24 hours before the deadline date (09:00 local)
  createdAt: string;
  notifiedAt?: string;
}

export const REMINDER_LEAD_TIME_MS = 24 * 60 * 60 * 1000; // 24 hours
export const MAX_SAFE_TIMEOUT_MS = 2_147_483_647; // 32-bit signed int cap (~24.8 days)

const REMINDERS_STORAGE_KEY = 'yfi_deadline_reminders_v1';

/**
 * Computes the local timestamp exactly 24 hours before the opportunity deadline
 * (anchored at 09:00 local time on the deadline date -> fires at 09:00 the day prior).
 */
export function computeReminderTriggerTimestamp(deadlineIso: string): number {
  const trimmed = deadlineIso.trim();
  const parsed = new Date(`${trimmed}T09:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return Number.NaN;
  }
  return parsed.getTime() - REMINDER_LEAD_TIME_MS;
}

export function isReminderDue(
  reminder: DeadlineReminder,
  nowMs: number = Date.now()
): boolean {
  if (reminder.notifiedAt) return false;
  const triggerMs = Date.parse(reminder.triggerAtIso);
  if (Number.isNaN(triggerMs)) return false;
  return nowMs >= triggerMs;
}

export function getRemainingReminderDelayMs(
  reminder: DeadlineReminder,
  nowMs: number = Date.now()
): number | null {
  if (reminder.notifiedAt) return null;
  const triggerMs = Date.parse(reminder.triggerAtIso);
  if (Number.isNaN(triggerMs)) return null;
  return Math.max(0, triggerMs - nowMs);
}

export function formatReminderTriggerDate(
  triggerAtIso: string,
  lang: Language = 'en'
): string {
  const parsed = new Date(triggerAtIso);
  if (Number.isNaN(parsed.getTime())) {
    return triggerAtIso;
  }
  return new Intl.DateTimeFormat(lang === 'ha' ? 'en-NG' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function loadDeadlineReminders(
  storage?: Pick<Storage, 'getItem'>
): DeadlineReminder[] {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return [];
  try {
    const raw = store.getItem(REMINDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is DeadlineReminder =>
        Boolean(item) &&
        typeof item.opportunityId === 'string' &&
        typeof item.opportunityTitle === 'string' &&
        typeof item.deadline === 'string' &&
        typeof item.triggerAtIso === 'string'
    );
  } catch {
    return [];
  }
}

export function saveDeadlineReminders(
  reminders: DeadlineReminder[],
  storage?: Pick<Storage, 'setItem'>
): void {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return;
  try {
    store.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function upsertDeadlineReminder(
  reminders: DeadlineReminder[],
  opportunity: Pick<Opportunity, 'id' | 'title' | 'titleHa' | 'deadline'>,
  nowIso: string = new Date().toISOString()
): { reminders: DeadlineReminder[]; created: DeadlineReminder } {
  const triggerMs = computeReminderTriggerTimestamp(opportunity.deadline);
  const triggerAtIso = Number.isNaN(triggerMs)
    ? nowIso
    : new Date(triggerMs).toISOString();

  const created: DeadlineReminder = {
    opportunityId: opportunity.id,
    opportunityTitle: opportunity.title,
    opportunityTitleHa: opportunity.titleHa,
    deadline: opportunity.deadline,
    triggerAtIso,
    createdAt: nowIso,
  };

  const withoutExisting = reminders.filter(
    (item) => item.opportunityId !== opportunity.id
  );
  return {
    reminders: [created, ...withoutExisting],
    created,
  };
}

export function removeDeadlineReminder(
  reminders: DeadlineReminder[],
  opportunityId: string
): DeadlineReminder[] {
  return reminders.filter((item) => item.opportunityId !== opportunityId);
}

export function markReminderNotified(
  reminders: DeadlineReminder[],
  opportunityId: string,
  notifiedAtIso: string = new Date().toISOString()
): DeadlineReminder[] {
  return reminders.map((item) =>
    item.opportunityId === opportunityId
      ? { ...item, notifiedAt: notifiedAtIso }
      : item
  );
}

export function buildDeadlineReminderAlert(
  reminder: DeadlineReminder,
  lang: Language
): InAppAlert {
  const oppTitle =
    lang === 'ha' && reminder.opportunityTitleHa
      ? reminder.opportunityTitleHa
      : reminder.opportunityTitle;

  return {
    id: `alert-reminder-due-${reminder.opportunityId}-${Date.now()}`,
    kind: 'reminder',
    title:
      lang === 'ha'
        ? "Tunatarwar Wa'adi: Saura Sa'o'i 24"
        : 'Deadline Reminder: 24 Hours Left',
    body:
      lang === 'ha'
        ? `Wa'adin neman "${oppTitle}" zai ƙare gobe (${reminder.deadline}). Buɗe YFI don kammala aikawa.`
        : `"${oppTitle}" closes in 24 hours (${reminder.deadline}). Open YFI now to submit your application.`,
    createdAt: new Date().toISOString(),
    actionRoute: 'opportunities',
    actionPayload: reminder.opportunityId,
  };
}

export function buildReminderScheduledAlert(
  reminder: DeadlineReminder,
  lang: Language,
  permission: BrowserNotificationPermission
): InAppAlert {
  const oppTitle =
    lang === 'ha' && reminder.opportunityTitleHa
      ? reminder.opportunityTitleHa
      : reminder.opportunityTitle;
  const triggerDate = formatReminderTriggerDate(reminder.triggerAtIso, lang);

  const permissionNote =
    permission === 'denied'
      ? lang === 'ha'
        ? ' (An toshe sanarwar burauza — za a nuna a cikin shafin YFI.)'
        : ' (Browser notifications blocked — alert will appear inside YFI.)'
      : '';

  return {
    id: `alert-reminder-set-${reminder.opportunityId}-${Date.now()}`,
    kind: 'reminder',
    title:
      lang === 'ha'
        ? 'An Saita Tunatarwar Sa’o’i 24'
        : '24-Hour Deadline Reminder Set',
    body:
      lang === 'ha'
        ? `Za mu tunatar da kai ranar ${triggerDate} (sa’o’i 24 kafin wa’adin "${oppTitle}").${permissionNote}`
        : `You’ll be alerted on ${triggerDate} — 24 hours before "${oppTitle}" closes.${permissionNote}`,
    createdAt: new Date().toISOString(),
    actionRoute: 'opportunities',
    actionPayload: reminder.opportunityId,
  };
}
