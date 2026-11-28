import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildApplicationGrowthSeries,
  buildFocusAreaDemographicsSeries,
  buildStateDemographicsSeries,
  buildZoneDemographicsSeries,
  computeDemographicsSummary,
} from './adminAnalytics';
import type { MemberProfile, OpportunityApplication } from './yfiLogic';

const MOCK_MEMBERS: MemberProfile[] = [
  {
    id: 'YFI-KN-2026-0001',
    fullName: 'Amina Yusuf',
    email: 'amina@example.com',
    phone: '+2348011111111',
    state: 'Kano',
    focusArea: 'Technology',
    goal: 'Build local software tools',
    createdAt: '2026-08-12T10:00:00Z',
  },
  {
    id: 'YFI-KT-2026-0002',
    fullName: 'Aliyu Wada',
    email: 'aliyu@example.com',
    phone: '+2348022222222',
    state: 'Katsina',
    focusArea: 'Education',
    goal: 'Expand digital learning',
    createdAt: '2026-10-04T09:00:00Z',
  },
  {
    id: 'YFI-BO-2026-0003',
    fullName: 'Fatima Bukar',
    email: 'fatima@example.com',
    phone: '+2348033333333',
    state: 'Borno',
    focusArea: 'Innovation',
    goal: 'Solar cold-chain logistics',
    createdAt: '2026-11-15T14:00:00Z',
  },
];

const MOCK_APPS: OpportunityApplication[] = [
  {
    id: 'YFI-APP-2026-0001',
    opportunityId: 'sample-tech-2026',
    opportunityTitle: 'Northern Youth Digital Track',
    opportunityCategory: 'Technology',
    memberId: 'YFI-KN-2026-0001',
    fullName: 'Amina Yusuf',
    email: 'amina@example.com',
    phone: '+2348011111111',
    state: 'Kano',
    statement: 'Passionate about full-stack engineering.',
    status: 'Shortlisted',
    submittedAt: '2026-09-10T11:00:00Z',
    updatedAt: '2026-09-12T11:00:00Z',
  },
  {
    id: 'YFI-APP-2026-0002',
    opportunityId: 'sample-edu-2026',
    opportunityTitle: 'Northern Scholars Fellowship',
    opportunityCategory: 'Education',
    memberId: 'YFI-KT-2026-0002',
    fullName: 'Aliyu Wada',
    email: 'aliyu@example.com',
    phone: '+2348022222222',
    state: 'Katsina',
    statement: 'Advancing STEM education in Katsina.',
    status: 'Submitted',
    submittedAt: '2026-11-20T15:00:00Z',
    updatedAt: '2026-11-20T15:00:00Z',
  },
  {
    id: 'YFI-APP-2026-0003',
    opportunityId: 'sample-tech-2026',
    opportunityTitle: 'Northern Youth Digital Track',
    opportunityCategory: 'Technology',
    fullName: 'Sadiq Bello',
    email: 'sadiq@example.com',
    phone: '+2348044444444',
    state: 'Kano',
    statement: 'Building mobile civic apps.',
    status: 'Accepted',
    submittedAt: '2026-11-22T15:00:00Z',
    updatedAt: '2026-11-23T15:00:00Z',
  },
];

describe('Admin Dashboard Analytics', () => {
  it('builds a chronological 6-month growth timeline with accurate cumulative totals', () => {
    const series = buildApplicationGrowthSeries(
      MOCK_APPS,
      MOCK_MEMBERS,
      new Date('2026-11-28T12:00:00Z'),
      6
    );
    assert.equal(series.length, 6);
    assert.equal(series[0].monthKey, '2026-06');
    assert.equal(series[5].monthKey, '2026-11');
    assert.equal(series[5].newApplications, 2);
    assert.equal(series[5].cumulativeApplications, 3);
    assert.equal(series[5].cumulativeMembers, 3);
  });

  it('computes demographics across all 19 Northern states sorted by combined activity', () => {
    const states = buildStateDemographicsSeries(MOCK_MEMBERS, MOCK_APPS);
    assert.equal(states.length, 19);
    assert.equal(states[0].state, 'Kano');
    assert.equal(states[0].members, 1);
    assert.equal(states[0].applications, 2);
    assert.equal(states[0].total, 3);
  });

  it('aggregates geo-political zones and focus areas accurately', () => {
    const zones = buildZoneDemographicsSeries(MOCK_MEMBERS, MOCK_APPS);
    assert.equal(zones.length, 3);
    const nw = zones.find((z) => z.zone === 'North-West');
    assert.ok(nw);
    assert.equal(nw.totalStates, 7);
    assert.equal(nw.activeStates, 2);
    assert.equal(nw.members, 2);
    assert.equal(nw.applications, 3);

    const focus = buildFocusAreaDemographicsSeries(MOCK_MEMBERS, MOCK_APPS);
    assert.equal(focus.length, 4);
    assert.equal(
      focus.find((f) => f.focusArea === 'Technology')?.applications,
      2
    );
  });

  it('summarizes 19-state coverage and active application pipeline accurately', () => {
    const summary = computeDemographicsSummary(MOCK_MEMBERS, MOCK_APPS);
    assert.equal(summary.coveredStatesCount, 3);
    assert.equal(summary.totalStatesCount, 19);
    assert.equal(summary.coveragePercent, 16);
    assert.equal(summary.topState, 'Kano');
    assert.equal(summary.topZone, 'North-West');
    assert.equal(summary.activePipelineCount, 2);
  });
});
