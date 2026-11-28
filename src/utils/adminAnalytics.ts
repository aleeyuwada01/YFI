import {
  NORTHERN_STATES_DIRECTORY,
  type NorthernZone,
} from '../data/yfiData';
import type {
  FocusAreaId,
  MemberProfile,
  OpportunityApplication,
} from './yfiLogic';

export interface GrowthTimelinePoint {
  monthKey: string;
  label: string;
  newApplications: number;
  cumulativeApplications: number;
  newMembers: number;
  cumulativeMembers: number;
}

export interface StateDemographicPoint {
  state: string;
  shortLabel: string;
  zone: NorthernZone;
  members: number;
  applications: number;
  total: number;
}

export interface ZoneDemographicPoint {
  zone: NorthernZone;
  totalStates: number;
  activeStates: number;
  members: number;
  applications: number;
}

export interface FocusAreaDemographicPoint {
  focusArea: FocusAreaId;
  members: number;
  applications: number;
}

export interface DemographicsSummary {
  coveredStatesCount: number;
  totalStatesCount: number;
  coveragePercent: number;
  topState: string | null;
  topZone: NorthernZone | null;
  activePipelineCount: number;
}

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const FOCUS_ORDER: FocusAreaId[] = [
  'Education',
  'Innovation',
  'Technology',
  'Entrepreneurship',
];

const ZONE_ORDER: NorthernZone[] = [
  'North-West',
  'North-Central',
  'North-East',
];

function toMonthKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function parseMonthKeyFromIso(iso: string): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return toMonthKey(parsed);
}

/**
 * Builds a 6-month chronological application & member growth series ending at
 * the latest recorded month (or referenceDate). Records older than the 6-month
 * window contribute to the opening cumulative baseline.
 */
export function buildApplicationGrowthSeries(
  applications: OpportunityApplication[],
  members: MemberProfile[],
  referenceDate: Date = new Date('2026-11-28T12:00:00Z'),
  monthCount = 6
): GrowthTimelinePoint[] {
  const allDates: Date[] = [referenceDate];
  for (const app of applications) {
    const d = new Date(app.submittedAt);
    if (!Number.isNaN(d.getTime())) allDates.push(d);
  }
  for (const member of members) {
    const d = new Date(member.createdAt);
    if (!Number.isNaN(d.getTime())) allDates.push(d);
  }

  const latest = allDates.reduce(
    (max, cur) => (cur.getTime() > max.getTime() ? cur : max),
    referenceDate
  );

  const buckets: { monthKey: string; label: string }[] = [];
  for (let i = monthCount - 1; i >= 0; i -= 1) {
    const d = new Date(
      Date.UTC(latest.getUTCFullYear(), latest.getUTCMonth() - i, 1)
    );
    buckets.push({
      monthKey: toMonthKey(d),
      label: `${MONTH_SHORT[d.getUTCMonth()]} '${String(d.getUTCFullYear()).slice(-2)}`,
    });
  }

  const firstKey = buckets[0].monthKey;
  const appsPerMonth = new Map<string, number>();
  const membersPerMonth = new Map<string, number>();

  let baseApps = 0;
  let baseMembers = 0;

  for (const app of applications) {
    const key = parseMonthKeyFromIso(app.submittedAt);
    if (!key) continue;
    if (key < firstKey) {
      baseApps += 1;
    } else {
      appsPerMonth.set(key, (appsPerMonth.get(key) ?? 0) + 1);
    }
  }

  for (const member of members) {
    const key = parseMonthKeyFromIso(member.createdAt);
    if (!key) continue;
    if (key < firstKey) {
      baseMembers += 1;
    } else {
      membersPerMonth.set(key, (membersPerMonth.get(key) ?? 0) + 1);
    }
  }

  let runningApps = baseApps;
  let runningMembers = baseMembers;

  return buckets.map((bucket) => {
    const newApplications = appsPerMonth.get(bucket.monthKey) ?? 0;
    const newMembers = membersPerMonth.get(bucket.monthKey) ?? 0;
    runningApps += newApplications;
    runningMembers += newMembers;

    return {
      monthKey: bucket.monthKey,
      label: bucket.label,
      newApplications,
      cumulativeApplications: runningApps,
      newMembers,
      cumulativeMembers: runningMembers,
    };
  });
}

/**
 * Returns member and application counts across all 19 Northern states,
 * sorted by combined activity descending, then alphabetically.
 */
export function buildStateDemographicsSeries(
  members: MemberProfile[],
  applications: OpportunityApplication[]
): StateDemographicPoint[] {
  const memberCounts = new Map<string, number>();
  const appCounts = new Map<string, number>();

  for (const m of members) {
    memberCounts.set(m.state, (memberCounts.get(m.state) ?? 0) + 1);
  }
  for (const a of applications) {
    appCounts.set(a.state, (appCounts.get(a.state) ?? 0) + 1);
  }

  return NORTHERN_STATES_DIRECTORY.map((entry) => {
    const mCount = memberCounts.get(entry.name) ?? 0;
    const aCount = appCounts.get(entry.name) ?? 0;
    return {
      state: entry.name,
      shortLabel: entry.name.length > 8 ? `${entry.name.slice(0, 7)}.` : entry.name,
      zone: entry.zone,
      members: mCount,
      applications: aCount,
      total: mCount + aCount,
    };
  }).sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    if (b.members !== a.members) return b.members - a.members;
    return a.state.localeCompare(b.state);
  });
}

/**
 * Aggregates member and application demographics across the 3 Northern
 * geo-political zones (North-West, North-Central, North-East).
 */
export function buildZoneDemographicsSeries(
  members: MemberProfile[],
  applications: OpportunityApplication[]
): ZoneDemographicPoint[] {
  const perState = buildStateDemographicsSeries(members, applications);
  return ZONE_ORDER.map((zone) => {
    const zoneStates = perState.filter((s) => s.zone === zone);
    return {
      zone,
      totalStates: zoneStates.length,
      activeStates: zoneStates.filter((s) => s.total > 0).length,
      members: zoneStates.reduce((sum, s) => sum + s.members, 0),
      applications: zoneStates.reduce((sum, s) => sum + s.applications, 0),
    };
  });
}

/**
 * Aggregates members and applications across YFI's 4 core focus areas.
 */
export function buildFocusAreaDemographicsSeries(
  members: MemberProfile[],
  applications: OpportunityApplication[]
): FocusAreaDemographicPoint[] {
  return FOCUS_ORDER.map((focusArea) => ({
    focusArea,
    members: members.filter((m) => m.focusArea === focusArea).length,
    applications: applications.filter((a) => a.opportunityCategory === focusArea)
      .length,
  }));
}

/**
 * Computes headline demographic coverage metrics across all 19 Northern states.
 */
export function computeDemographicsSummary(
  members: MemberProfile[],
  applications: OpportunityApplication[]
): DemographicsSummary {
  const perState = buildStateDemographicsSeries(members, applications);
  const activeStates = perState.filter((s) => s.total > 0);
  const coveredStatesCount = activeStates.length;
  const totalStatesCount = NORTHERN_STATES_DIRECTORY.length;
  const coveragePercent = Math.round(
    (coveredStatesCount / totalStatesCount) * 100
  );

  const zones = buildZoneDemographicsSeries(members, applications).sort(
    (a, b) => b.members + b.applications - (a.members + a.applications)
  );
  const topZoneEntry = zones[0];
  const topZone =
    topZoneEntry && topZoneEntry.members + topZoneEntry.applications > 0
      ? topZoneEntry.zone
      : null;

  const activePipelineCount = applications.filter(
    (a) =>
      a.status === 'Under Review' ||
      a.status === 'Shortlisted' ||
      a.status === 'Accepted'
  ).length;

  return {
    coveredStatesCount,
    totalStatesCount,
    coveragePercent,
    topState: activeStates[0]?.state ?? null,
    topZone,
    activePipelineCount,
  };
}
