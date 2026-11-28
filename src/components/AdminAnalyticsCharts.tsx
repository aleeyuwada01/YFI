import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, MapPin, TrendingUp } from 'lucide-react';
import {
  buildApplicationGrowthSeries,
  buildFocusAreaDemographicsSeries,
  buildStateDemographicsSeries,
  buildZoneDemographicsSeries,
  computeDemographicsSummary,
} from '../utils/adminAnalytics';
import type { MemberProfile, OpportunityApplication } from '../utils/yfiLogic';

interface AdminAnalyticsChartsProps {
  members: MemberProfile[];
  applications: OpportunityApplication[];
}

type GrowthMode = 'cumulative' | 'monthly';
type DemographicsView = 'states' | 'zones' | 'focus';

const ZONE_BAR_COLORS: Record<string, string> = {
  'North-West': '#071224',
  'North-Central': '#C89524',
  'North-East': '#1D4E89',
};

const FOCUS_BAR_COLORS = ['#071224', '#C89524', '#1D4E89', '#0F766E'];

export function AdminAnalyticsCharts({
  members,
  applications,
}: AdminAnalyticsChartsProps) {
  const [growthMode, setGrowthMode] = useState<GrowthMode>('cumulative');
  const [demoView, setDemoView] = useState<DemographicsView>('states');

  const growthSeries = useMemo(
    () => buildApplicationGrowthSeries(applications, members),
    [applications, members]
  );

  const stateSeries = useMemo(
    () => buildStateDemographicsSeries(members, applications),
    [members, applications]
  );

  const zoneSeries = useMemo(
    () => buildZoneDemographicsSeries(members, applications),
    [members, applications]
  );

  const focusSeries = useMemo(
    () => buildFocusAreaDemographicsSeries(members, applications),
    [members, applications]
  );

  const summary = useMemo(
    () => computeDemographicsSummary(members, applications),
    [members, applications]
  );

  const displayedStates = useMemo(() => {
    const active = stateSeries.filter((s) => s.total > 0);
    if (active.length >= 10) return stateSeries;
    // Show all active states plus remaining Northern states up to 12 so the 19-state distribution is legible
    return stateSeries.slice(0, 12);
  }, [stateSeries]);

  return (
    <section
      data-testid="admin-analytics-section"
      aria-label="Application growth and Northern states demographic analytics"
      className="space-y-6"
    >
      {/* 19-State Reach Summary Strip */}
      <div className="grid grid-cols-1 gap-4 border border-[#071224]/20 bg-white p-5 sm:grid-cols-3 sm:p-6">
        <div>
          <p className="font-mono text-[10.5px] font-bold tracking-[0.12em] text-slate-500 uppercase">
            19-State Coverage
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-extrabold text-[#071224] tabular-nums">
              {summary.coveredStatesCount} / {summary.totalStatesCount}
            </span>
            <span className="font-mono text-xs font-bold text-[#996D0F] tabular-nums">
              {summary.coveragePercent}%
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden bg-slate-100">
            <div
              className="h-full bg-gradient-to-r from-[#071224] to-[#C89524] transition-all duration-500"
              style={{ width: `${Math.max(summary.coveragePercent, 3)}%` }}
            />
          </div>
        </div>

        <div className="border-t border-[#071224]/10 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
          <p className="font-mono text-[10.5px] font-bold tracking-[0.12em] text-slate-500 uppercase">
            Leading State &amp; Zone
          </p>
          <p className="mt-2 font-display text-xl font-extrabold text-[#071224]">
            {summary.topState ?? 'Awaiting first cohort'}
          </p>
          <p className="mt-1 font-mono text-xs text-slate-500">
            {summary.topZone
              ? `Most active zone: ${summary.topZone}`
              : 'All 19 Northern states ready for intake'}
          </p>
        </div>

        <div className="border-t border-[#071224]/10 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
          <p className="font-mono text-[10.5px] font-bold tracking-[0.12em] text-slate-500 uppercase">
            Active Review Pipeline
          </p>
          <p className="mt-2 font-display text-xl font-extrabold text-[#996D0F] tabular-nums">
            {summary.activePipelineCount}{' '}
            <span className="text-sm font-semibold text-slate-500">
              of {applications.length}
            </span>
          </p>
          <p className="mt-1 font-mono text-xs text-slate-500">
            Under review, shortlisted, or accepted
          </p>
        </div>
      </div>

      {/* Recharts Two-Column Data Visualization Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Chart 1: Application & Member Growth Area Chart */}
        <div
          data-testid="recharts-application-growth"
          className="border border-[#071224]/20 bg-white p-5 sm:p-6 xl:col-span-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#071224]/12 pb-4">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold tracking-[0.12em] text-[#996D0F] uppercase">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Growth Velocity</span>
              </p>
              <h2 className="mt-1 font-display text-base font-extrabold tracking-tight text-[#071224] sm:text-lg">
                Application &amp; Member Growth
              </h2>
            </div>

            <div
              role="group"
              aria-label="Growth chart mode"
              className="inline-flex border border-[#071224]/20 bg-[#FAF9F6] p-0.5"
            >
              <button
                type="button"
                onClick={() => setGrowthMode('cumulative')}
                className={`px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase transition-colors ${
                  growthMode === 'cumulative'
                    ? 'bg-[#071224] text-[#F5D072]'
                    : 'text-slate-600 hover:text-[#071224]'
                }`}
              >
                Cumulative
              </button>
              <button
                type="button"
                onClick={() => setGrowthMode('monthly')}
                className={`px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase transition-colors ${
                  growthMode === 'monthly'
                    ? 'bg-[#071224] text-[#F5D072]'
                    : 'text-slate-600 hover:text-[#071224]'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-5 font-mono text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-[#C89524]" />
              Applications
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-[#071224]" />
              Registered Members
            </span>
          </div>

          <div className="mt-4 h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={growthSeries}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="yfiAppsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C89524" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#C89524" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="yfiMembersFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#071224" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#071224" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#071224"
                  strokeOpacity={0.08}
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#071224',
                    border: '1px solid rgba(223, 180, 74, 0.45)',
                    borderRadius: '0px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  labelStyle={{
                    color: '#F5D072',
                    fontWeight: 700,
                    marginBottom: '4px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={
                    growthMode === 'cumulative'
                      ? 'cumulativeMembers'
                      : 'newMembers'
                  }
                  name="Registered Members"
                  stroke="#071224"
                  strokeWidth={2.2}
                  fill="url(#yfiMembersFill)"
                  activeDot={{ r: 4, fill: '#071224' }}
                />
                <Area
                  type="monotone"
                  dataKey={
                    growthMode === 'cumulative'
                      ? 'cumulativeApplications'
                      : 'newApplications'
                  }
                  name="Applications"
                  stroke="#C89524"
                  strokeWidth={2.5}
                  fill="url(#yfiAppsFill)"
                  activeDot={{ r: 5, fill: '#C89524' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Member & Applicant Demographics Across 19 Northern States */}
        <div
          data-testid="recharts-northern-demographics"
          className="border border-[#071224]/20 bg-white p-5 sm:p-6 xl:col-span-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#071224]/12 pb-4">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold tracking-[0.12em] text-[#996D0F] uppercase">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Regional Demographics</span>
              </p>
              <h2 className="mt-1 font-display text-base font-extrabold tracking-tight text-[#071224] sm:text-lg">
                19 Northern States Breakdown
              </h2>
            </div>

            <div
              role="group"
              aria-label="Demographics grouping"
              className="inline-flex border border-[#071224]/20 bg-[#FAF9F6] p-0.5"
            >
              <button
                type="button"
                onClick={() => setDemoView('states')}
                className={`px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase transition-colors ${
                  demoView === 'states'
                    ? 'bg-[#071224] text-[#F5D072]'
                    : 'text-slate-600 hover:text-[#071224]'
                }`}
              >
                States
              </button>
              <button
                type="button"
                onClick={() => setDemoView('zones')}
                className={`px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase transition-colors ${
                  demoView === 'zones'
                    ? 'bg-[#071224] text-[#F5D072]'
                    : 'text-slate-600 hover:text-[#071224]'
                }`}
              >
                Zones
              </button>
              <button
                type="button"
                onClick={() => setDemoView('focus')}
                className={`px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase transition-colors ${
                  demoView === 'focus'
                    ? 'bg-[#071224] text-[#F5D072]'
                    : 'text-slate-600 hover:text-[#071224]'
                }`}
              >
                Focus
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-600">
            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 bg-[#071224]" />
                Members
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 bg-[#C89524]" />
                Applications
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[10.5px] text-slate-500">
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {demoView === 'states'
                  ? 'Top 12 of 19 states'
                  : demoView === 'zones'
                    ? '3 Northern zones'
                    : '4 YFI pillars'}
              </span>
            </span>
          </div>

          <div className="mt-4 h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              {demoView === 'states' ? (
                <BarChart
                  data={displayedStates}
                  margin={{ top: 10, right: 8, left: -18, bottom: 20 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#071224"
                    strokeOpacity={0.08}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="shortLabel"
                    interval={0}
                    angle={-30}
                    textAnchor="end"
                    height={46}
                    tick={{ fontSize: 10.5, fill: '#475569' }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#071224',
                      border: '1px solid rgba(223, 180, 74, 0.45)',
                      borderRadius: '0px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                    labelFormatter={(_, payload) => {
                      const row = payload?.[0]?.payload as
                        | { state?: string; zone?: string }
                        | undefined;
                      return row?.state
                        ? `${row.state} (${row.zone})`
                        : '';
                    }}
                    labelStyle={{ color: '#F5D072', fontWeight: 700 }}
                  />
                  <Bar
                    dataKey="members"
                    name="Members"
                    fill="#071224"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={20}
                  />
                  <Bar
                    dataKey="applications"
                    name="Applications"
                    fill="#C89524"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={20}
                  />
                </BarChart>
              ) : demoView === 'zones' ? (
                <BarChart
                  data={zoneSeries}
                  margin={{ top: 10, right: 12, left: -18, bottom: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#071224"
                    strokeOpacity={0.08}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="zone"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#071224',
                      border: '1px solid rgba(223, 180, 74, 0.45)',
                      borderRadius: '0px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                    labelStyle={{ color: '#F5D072', fontWeight: 700 }}
                  />
                  <Bar
                    dataKey="members"
                    name="Members"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={36}
                  >
                    {zoneSeries.map((entry) => (
                      <Cell
                        key={entry.zone}
                        fill={ZONE_BAR_COLORS[entry.zone] ?? '#071224'}
                      />
                    ))}
                  </Bar>
                  <Bar
                    dataKey="applications"
                    name="Applications"
                    fill="#C89524"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              ) : (
                <BarChart
                  data={focusSeries}
                  margin={{ top: 10, right: 12, left: -18, bottom: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#071224"
                    strokeOpacity={0.08}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="focusArea"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#071224',
                      border: '1px solid rgba(223, 180, 74, 0.45)',
                      borderRadius: '0px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                    labelStyle={{ color: '#F5D072', fontWeight: 700 }}
                  />
                  <Bar
                    dataKey="members"
                    name="Members"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={32}
                  >
                    {focusSeries.map((entry, idx) => (
                      <Cell
                        key={entry.focusArea}
                        fill={FOCUS_BAR_COLORS[idx % FOCUS_BAR_COLORS.length]}
                      />
                    ))}
                  </Bar>
                  <Bar
                    dataKey="applications"
                    name="Applications"
                    fill="#DFB44A"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
