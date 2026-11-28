import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REMINDER_LEAD_TIME_MS,
  buildDeadlineReminderAlert,
  buildReminderScheduledAlert,
  computeReminderTriggerTimestamp,
  getRemainingReminderDelayMs,
  isReminderDue,
  loadDeadlineReminders,
  markReminderNotified,
  removeDeadlineReminder,
  saveDeadlineReminders,
  upsertDeadlineReminder,
} from './deadlineReminders';

test('computeReminderTriggerTimestamp schedules exactly 24 hours before the deadline day', () => {
  const deadlineAnchor = new Date('2026-12-20T09:00:00').getTime();
  const triggerMs = computeReminderTriggerTimestamp('2026-12-20');
  assert.equal(deadlineAnchor - triggerMs, REMINDER_LEAD_TIME_MS);
  assert.equal(new Date(triggerMs).getDate(), 19);
  assert.equal(Number.isNaN(computeReminderTriggerTimestamp('invalid-date')), true);
});

test('isReminderDue and getRemainingReminderDelayMs detect 24h threshold and respect notifiedAt', () => {
  const { created } = upsertDeadlineReminder(
    [],
    {
      id: 'sample-inno-2026',
      title: 'Regional Civic & Agritech Innovation Challenge',
      deadline: '2026-12-20',
    },
    '2026-11-28T06:00:00.000Z'
  );

  const triggerMs = Date.parse(created.triggerAtIso);
  assert.equal(isReminderDue(created, triggerMs - 60_000), false);
  assert.equal(getRemainingReminderDelayMs(created, triggerMs - 60_000), 60_000);

  assert.equal(isReminderDue(created, triggerMs), true);
  assert.equal(getRemainingReminderDelayMs(created, triggerMs), 0);

  const notifiedList = markReminderNotified(
    [created],
    created.opportunityId,
    new Date(triggerMs + 1000).toISOString()
  );
  assert.equal(isReminderDue(notifiedList[0], triggerMs + 5000), false);
  assert.equal(getRemainingReminderDelayMs(notifiedList[0], triggerMs + 5000), null);
});

test('upsert, remove, and storage persistence round-trip deadline reminders cleanly', () => {
  const mem = new Map<string, string>();
  const storage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };

  const { reminders: list1 } = upsertDeadlineReminder([], {
    id: 'opp-1',
    title: 'Northern Scholars Merit Fellowship',
    deadline: '2027-02-15',
  });
  const { reminders: list2 } = upsertDeadlineReminder(list1, {
    id: 'opp-2',
    title: 'Northern Youth Digital & Software Track',
    deadline: '2027-01-30',
  });
  // Deduplicate on upsert
  const { reminders: list3 } = upsertDeadlineReminder(list2, {
    id: 'opp-1',
    title: 'Northern Scholars Merit Fellowship',
    deadline: '2027-02-15',
  });

  assert.equal(list3.length, 2);
  saveDeadlineReminders(list3, storage);
  const loaded = loadDeadlineReminders(storage);
  assert.equal(loaded.length, 2);
  assert.equal(loaded[0].opportunityId, 'opp-1');

  const afterRemove = removeDeadlineReminder(loaded, 'opp-1');
  assert.equal(afterRemove.length, 1);
  assert.equal(afterRemove[0].opportunityId, 'opp-2');
});

test('localized deadline reminder alerts format EN and HA copy with opportunity action payload', () => {
  const { created } = upsertDeadlineReminder([], {
    id: 'sample-edu-2026',
    title: 'Northern Scholars Merit Fellowship',
    titleHa: 'Shirin Tallafin Karatu na Matasan Arewa',
    deadline: '2027-02-15',
  });

  const dueEn = buildDeadlineReminderAlert(created, 'en');
  assert.equal(dueEn.kind, 'reminder');
  assert.equal(dueEn.actionPayload, 'sample-edu-2026');
  assert.ok(dueEn.body.includes('24 hours'));

  const dueHa = buildDeadlineReminderAlert(created, 'ha');
  assert.ok(dueHa.body.includes('Shirin Tallafin Karatu na Matasan Arewa'));

  const scheduledDenied = buildReminderScheduledAlert(created, 'en', 'denied');
  assert.ok(scheduledDenied.body.includes('inside YFI'));
});
