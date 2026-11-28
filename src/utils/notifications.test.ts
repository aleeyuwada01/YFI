import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_NOTIFICATION_PREFS,
  buildNewOpportunityAlert,
  buildStatusChangeAlert,
  dispatchPushNotification,
  getBrowserNotificationPermission,
  loadNotificationPreferences,
  requestBrowserNotificationPermission,
  saveNotificationPreferences,
  shouldNotifyForNewOpportunity,
} from './notifications';
import type {
  MemberProfile,
  Opportunity,
  OpportunityApplication,
} from './yfiLogic';

const SAMPLE_MEMBER: MemberProfile = {
  id: 'YFI-KT-2026-0001',
  fullName: 'Aliyu Wada',
  email: 'aliyu@yfi.org.ng',
  phone: '+2348035550199',
  state: 'Katsina',
  focusArea: 'Technology',
  goal: 'Build civic tools',
  createdAt: '2026-11-01T10:00:00Z',
};

const SAMPLE_OPP: Opportunity = {
  id: 'opp-ai-fellows',
  title: 'Arewa Cloud & AI Fellowship',
  category: 'Technology',
  status: 'Open',
  deadline: '2027-04-30',
  location: 'All 19 Northern States',
  isSample: true,
  summary: 'Intensive engineering fellowship.',
  eligibility: 'Northern youth aged 18-30.',
  highlights: ['Cloud credits'],
};

const SAMPLE_APP: OpportunityApplication = {
  id: 'YFI-APP-2026-0001',
  opportunityId: 'opp-ai-fellows',
  opportunityTitle: 'Arewa Cloud & AI Fellowship',
  opportunityCategory: 'Technology',
  memberId: 'YFI-KT-2026-0001',
  fullName: 'Aliyu Wada',
  email: 'aliyu@yfi.org.ng',
  phone: '+2348035550199',
  state: 'Katsina',
  statement: 'Passionate about cloud tools.',
  status: 'Submitted',
  submittedAt: '2026-11-28T10:00:00Z',
  updatedAt: '2026-11-28T10:00:00Z',
};

describe('Push Notification Service (Notification API)', () => {
  it('detects browser Notification API availability and permission state', () => {
    assert.equal(getBrowserNotificationPermission({}), 'unsupported');
    function FakeNotification() {}
    FakeNotification.permission = 'granted';
    assert.equal(
      getBrowserNotificationPermission({ Notification: FakeNotification }),
      'granted'
    );
  });

  it('persists and loads notification preferences cleanly', () => {
    const map = new Map<string, string>();
    const storage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };

    assert.deepEqual(
      loadNotificationPreferences(storage),
      DEFAULT_NOTIFICATION_PREFS
    );

    const updated = {
      enabled: true,
      statusChanges: true,
      newOpportunities: true,
      onlyMyFocusArea: true,
    };
    saveNotificationPreferences(updated, storage);
    assert.deepEqual(loadNotificationPreferences(storage), updated);
  });

  it('requests Notification API permission safely', async () => {
    const granted = await requestBrowserNotificationPermission({
      permission: 'default',
      requestPermission: async () => 'granted',
    });
    assert.equal(granted, 'granted');

    const unsupported = await requestBrowserNotificationPermission(undefined);
    assert.equal(unsupported, 'unsupported');
  });

  it('filters relevant new opportunity notifications by preference and focus area', () => {
    assert.equal(
      shouldNotifyForNewOpportunity(
        SAMPLE_OPP,
        {
          enabled: true,
          statusChanges: true,
          newOpportunities: true,
          onlyMyFocusArea: true,
        },
        SAMPLE_MEMBER
      ),
      true
    );

    assert.equal(
      shouldNotifyForNewOpportunity(
        { ...SAMPLE_OPP, category: 'Education' },
        {
          enabled: true,
          statusChanges: true,
          newOpportunities: true,
          onlyMyFocusArea: true,
        },
        SAMPLE_MEMBER
      ),
      false
    );

    assert.equal(
      shouldNotifyForNewOpportunity(
        SAMPLE_OPP,
        {
          enabled: false,
          statusChanges: true,
          newOpportunities: true,
          onlyMyFocusArea: false,
        },
        SAMPLE_MEMBER
      ),
      false
    );
  });

  it('formats status-change & opportunity alerts and dispatches via Notification API when granted', async () => {
    const statusAlert = buildStatusChangeAlert(
      SAMPLE_APP,
      'Shortlisted',
      'Interview invite sent',
      'en'
    );
    assert.match(statusAlert.title, /Shortlisted/);
    assert.match(statusAlert.body, /YFI-APP-2026-0001/);
    assert.match(statusAlert.body, /Interview invite sent/);

    const oppAlert = buildNewOpportunityAlert(SAMPLE_OPP, 'en');
    assert.match(oppAlert.title, /Technology/);
    assert.match(oppAlert.body, /Arewa Cloud & AI Fellowship/);

    let sentTitle = '';
    let sentBody = '';
    const res = await dispatchPushNotification(statusAlert, {
      permission: 'granted',
      createNotification: (title, opts) => {
        sentTitle = title;
        sentBody = opts?.body ?? '';
      },
    });
    assert.equal(res.deliveredViaBrowserApi, true);
    assert.equal(sentTitle, statusAlert.title);
    assert.equal(sentBody, statusAlert.body);

    const fallbackRes = await dispatchPushNotification(oppAlert, {
      permission: 'default',
    });
    assert.equal(fallbackRes.deliveredViaBrowserApi, false);
    assert.equal(fallbackRes.alert.id, oppAlert.id);
  });
});
