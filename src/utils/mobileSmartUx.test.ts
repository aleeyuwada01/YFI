import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRouteSlideDirection,
  computeScrollChromeState,
  getSmartMobileNextAction,
  searchMobileSpotlight,
} from './mobileSmartUx';
import { INITIAL_NEWS, INITIAL_OPPORTUNITIES } from '../data/yfiData';
import type { MemberProfile, OpportunityApplication } from './yfiLogic';

const SAMPLE_MEMBER: MemberProfile = {
  id: 'YFI-2026-0001',
  fullName: 'Aliyu Wada',
  email: 'aliyu@example.com',
  phone: '+234 803 000 0001',
  state: 'Katsina',
  focusArea: 'Technology',
  goal: 'Build offline civic software',
  createdAt: '2026-11-20T10:00:00.000Z',
};

const SAMPLE_APP: OpportunityApplication = {
  id: 'YFI-APP-2026-0001',
  opportunityId: INITIAL_OPPORTUNITIES[1].id,
  opportunityTitle: INITIAL_OPPORTUNITIES[1].title,
  opportunityCategory: INITIAL_OPPORTUNITIES[1].category,
  fullName: 'Aliyu Wada',
  email: 'aliyu@example.com',
  phone: '+234 803 000 0001',
  state: 'Katsina',
  statement: 'Applying for software track.',
  status: 'Shortlisted',
  submittedAt: '2026-11-21T10:00:00.000Z',
  updatedAt: '2026-11-22T10:00:00.000Z',
};

test('Smart Mobile UX Utilities', async (t) => {
  await t.test('computes directional tab slide polarity across mobile tabs', () => {
    assert.equal(computeRouteSlideDirection('home', 'opportunities'), 1);
    assert.equal(computeRouteSlideDirection('states', 'profile'), 1);
    assert.equal(computeRouteSlideDirection('profile', 'home'), -1);
    assert.equal(computeRouteSlideDirection('updates', 'opportunities'), -1);
    assert.equal(computeRouteSlideDirection('home', 'home'), 0);
  });

  await t.test('computes scroll-aware chrome compacting and back-to-top visibility', () => {
    // Near top -> never compact, no back-to-top
    assert.deepEqual(computeScrollChromeState(20, 60, true), {
      compactBottomNav: false,
      showBackToTop: false,
    });
    // Scrolling down deep -> compacts nav & shows back-to-top
    assert.deepEqual(computeScrollChromeState(460, 520, false), {
      compactBottomNav: true,
      showBackToTop: true,
    });
    // Scrolling back up -> restores nav immediately while keeping back-to-top if deep
    assert.deepEqual(computeScrollChromeState(520, 495, true), {
      compactBottomNav: false,
      showBackToTop: true,
    });
  });

  await t.test('prioritizes smart mobile next action: track > saved > recommended > register', () => {
    const trackAction = getSmartMobileNextAction({
      activeMember: SAMPLE_MEMBER,
      applications: [SAMPLE_APP],
      opportunities: INITIAL_OPPORTUNITIES,
      savedIds: [INITIAL_OPPORTUNITIES[0].id],
      lang: 'en',
    });
    assert.equal(trackAction.kind, 'track');
    assert.equal(trackAction.payload, 'YFI-APP-2026-0001');

    const savedAction = getSmartMobileNextAction({
      activeMember: SAMPLE_MEMBER,
      applications: [],
      opportunities: INITIAL_OPPORTUNITIES,
      savedIds: [INITIAL_OPPORTUNITIES[0].id],
      lang: 'en',
    });
    assert.equal(savedAction.kind, 'saved');
    assert.equal(savedAction.payload, INITIAL_OPPORTUNITIES[0].id);

    const recAction = getSmartMobileNextAction({
      activeMember: SAMPLE_MEMBER,
      applications: [],
      opportunities: INITIAL_OPPORTUNITIES,
      savedIds: [],
      lang: 'en',
    });
    assert.equal(recAction.kind, 'recommended');
    assert.equal(recAction.payload, INITIAL_OPPORTUNITIES[1].id);

    const regAction = getSmartMobileNextAction({
      activeMember: null,
      applications: [],
      opportunities: INITIAL_OPPORTUNITIES,
      savedIds: [],
      lang: 'en',
    });
    assert.equal(regAction.kind, 'register');
  });

  await t.test('unified mobile spotlight searches opportunities, states, and news accurately', () => {
    const katsinaMatches = searchMobileSpotlight(
      'Katsina',
      INITIAL_OPPORTUNITIES,
      INITIAL_NEWS,
      'en'
    );
    assert.ok(katsinaMatches.some((r) => r.kind === 'state' && r.id === 'Katsina'));

    const softwareMatches = searchMobileSpotlight(
      'software',
      INITIAL_OPPORTUNITIES,
      INITIAL_NEWS,
      'en'
    );
    assert.ok(softwareMatches.some((r) => r.kind === 'opportunity'));

    const emptyDefaults = searchMobileSpotlight(
      '',
      INITIAL_OPPORTUNITIES,
      INITIAL_NEWS,
      'en'
    );
    assert.equal(emptyDefaults.length, 3);
  });
});
