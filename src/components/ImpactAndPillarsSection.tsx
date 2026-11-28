import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  MousePointerClick,
  Search,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  FOCUS_AREAS,
  NORTHERN_STATES_DIRECTORY,
  NORTHERN_ZONES,
  TECH_WORKSHOP_IMAGE_PATH,
  YFI_LOGO_PATH,
  type NorthernZone,
  type UIStrings,
} from '../data/yfiData';
import { triggerHaptic } from '../utils/haptics';
import {
  filterNorthernStates,
  type FocusAreaId,
  type Language,
  type PlatformStats,
} from '../utils/yfiLogic';

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

interface ImpactAndPillarsSectionProps {
  t: UIStrings;
  lang: Language;
  stats: PlatformStats;
  onSelectFocusArea: (category: FocusAreaId) => void;
  onSelectState: (stateName: string) => void;
  onOpenStatesPage: () => void;
  onOpenOpportunitiesPage: () => void;
}

export function ImpactAndPillarsSection({
  t,
  lang,
  stats,
  onSelectFocusArea,
  onSelectState,
  onOpenStatesPage,
  onOpenOpportunitiesPage,
}: ImpactAndPillarsSectionProps) {
  const [workshopImgFailed, setWorkshopImgFailed] = useState(false);
  const [stateSearch, setStateSearch] = useState('');
  const [stateZone, setStateZone] = useState<'All' | NorthernZone>('All');

  const filteredStates = useMemo(
    () => filterNorthernStates(NORTHERN_STATES_DIRECTORY, stateSearch, stateZone),
    [stateSearch, stateZone]
  );

  return (
    <div className="bg-[#F3F1EB]">
      {/* Architectural Warm-Gold Ribbon — Swiss Poster Band */}
      <div className="border-y border-[#071224]/20 bg-gradient-to-r from-[#C89524] via-[#D6A22F] to-[#C89524] text-[#071224]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase sm:px-6 lg:px-8">
          <span>19 {lang === 'ha' ? 'JIHOHIN AREWA' : 'NORTHERN STATES'}</span>
          <span aria-hidden="true">•</span>
          <span>04 {lang === 'ha' ? 'FANNONI' : 'FOCUS AREAS'}</span>
          <span aria-hidden="true" className="hidden sm:inline">
            •
          </span>
          <span className="hidden sm:inline">{t.footerPillars}</span>
          <span aria-hidden="true" className="hidden lg:inline">
            •
          </span>
          <span className="hidden lg:inline">YARI FUTURE INITIATIVE · EST. 2026</span>
        </div>
      </div>

      {/* Swiss Modular Monumental Impact Grid */}
      <section
        aria-label="Platform statistics"
        className="mx-auto max-w-[1440px] border-b border-[#071224]/15"
      >
        {/* Top Row: Compact 2-Column Native Tiles on Mobile, Monumental Poster Cells on Desktop */}
        <div className="grid grid-cols-2 divide-x divide-[#071224]/15 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: EASE_LUXURY }}
            className="flex flex-col justify-between p-4 sm:p-10 lg:col-span-6 lg:p-12"
          >
            <div className="flex items-start justify-between gap-2 sm:gap-6">
              <span className="font-display text-5xl leading-none font-black tracking-[-0.06em] text-[#071224] tabular-nums sm:text-8xl lg:text-[6.75rem]">
                19
              </span>
              <div className="flex flex-col items-end pt-1 sm:pt-2">
                <div className="hidden h-2 w-24 bg-[#071224] sm:block sm:w-32" aria-hidden="true" />
                <span className="font-mono text-[10px] font-semibold tracking-[0.1em] text-[#996D0F] uppercase sm:mt-3 sm:text-xs">
                  NG · NORTH
                </span>
              </div>
            </div>
            <p className="mt-4 max-w-md font-display text-xs leading-snug font-bold tracking-tight text-[#071224] sm:mt-8 sm:text-xl">
              {t.stat19Label}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.08, ease: EASE_LUXURY }}
            className="flex flex-col justify-between p-4 sm:p-10 lg:col-span-6 lg:p-12"
          >
            <div className="flex items-start justify-between gap-2 sm:gap-6">
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#C89524] p-0.5 shadow-sm sm:h-20 sm:w-20 sm:border-[3px] sm:p-1">
                  <img
                    src={YFI_LOGO_PATH}
                    alt="Yari Future Initiative emblem"
                    className="h-full w-full rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span className="font-display text-5xl leading-none font-black tracking-[-0.06em] text-[#071224] tabular-nums sm:text-8xl lg:text-[6.75rem]">
                  04
                </span>
              </div>
              <span
                aria-hidden="true"
                className="font-display text-2xl leading-none font-black text-[#C89524] sm:text-4xl"
              >
                *
              </span>
            </div>
            <p className="mt-4 max-w-md font-display text-xs leading-snug font-bold tracking-tight text-[#071224] sm:mt-8 sm:text-xl">
              {t.stat4Label}
            </p>
          </motion.div>
        </div>

        {/* Bottom Row: 3-Column Native Metric Strip on Mobile & Desktop */}
        <div className="grid grid-cols-3 divide-x divide-[#071224]/15 border-t border-[#071224]/15 bg-white">
          <div className="group p-3.5 transition-colors duration-200 hover:bg-[#FAF9F5] sm:p-8 lg:px-12" data-testid="stat-registered-members">
            <div className="flex items-baseline justify-between gap-1">
              <p className="font-display text-2xl font-extrabold tracking-tight text-[#071224] tabular-nums sm:text-5xl">
                {stats.registeredMembers}
              </p>
              <span className="hidden font-mono text-[11px] font-semibold text-[#996D0F] sm:inline">
                01
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-tight font-medium text-slate-600 sm:mt-2.5 sm:text-sm">
              {t.statRegisteredLabel}
            </p>
          </div>

          <div className="group p-3.5 transition-colors duration-200 hover:bg-[#FAF9F5] sm:p-8 lg:px-12" data-testid="stat-sample-opportunities">
            <div className="flex items-baseline justify-between gap-1">
              <p className="font-display text-2xl font-extrabold tracking-tight text-[#071224] tabular-nums sm:text-5xl">
                {stats.sampleOpportunities}
              </p>
              <span className="hidden font-mono text-[11px] font-semibold text-[#996D0F] sm:inline">
                02
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-tight font-medium text-slate-600 sm:mt-2.5 sm:text-sm">
              {t.statSampleLabel}
            </p>
          </div>

          <div className="group p-3.5 transition-colors duration-200 hover:bg-[#FAF9F5] sm:p-8 lg:px-12" data-testid="stat-northern-states">
            <div className="flex items-baseline justify-between gap-1">
              <p className="font-display text-2xl font-extrabold tracking-tight text-[#996D0F] tabular-nums sm:text-5xl">
                {stats.northernStates}
              </p>
              <span className="hidden font-mono text-[11px] font-semibold text-[#996D0F] sm:inline">
                03
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-tight font-medium text-slate-600 sm:mt-2.5 sm:text-sm">
              {t.statTargetedLabel}
            </p>
          </div>
        </div>
      </section>

      {/* Full-Bleed Color-Blocked Editorial Manifesto Band (Warm Gold — Reference Plate 3) */}
      <section
        id="focus-areas"
        className="scroll-mt-20 bg-gradient-to-br from-[#D6A22F] via-[#C89524] to-[#B68216] text-[#071224]"
      >
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="flex items-center justify-between border-b border-[#071224]/20 pb-4 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase">
            <span>{t.pillarsEyebrow}</span>
            <span>01 — 04</span>
          </div>

          <div className="mt-8 grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: EASE_LUXURY }}
              className="lg:col-span-8"
            >
              <h2
                className="font-display font-extrabold tracking-[-0.035em] text-balance"
                style={{
                  fontSize: 'clamp(1.85rem, 3.8vw, 3.35rem)',
                  lineHeight: 1.08,
                }}
              >
                <span className="text-[#071224]">{t.pillarsHeading} </span>
                <span className="text-white">{t.pillarsSubheading}</span>
              </h2>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onOpenOpportunitiesPage}
                  className="group inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#071224] px-6 py-3 font-display text-sm font-bold text-white shadow-md transition-all duration-200 hover:bg-[#132A4F] active:scale-[0.98]"
                >
                  <span>{t.heroSecondaryCta}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
                <span className="font-mono text-xs font-semibold text-[#071224]/85">
                  {t.footerPillars}
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.72, delay: 0.1, ease: EASE_LUXURY }}
              className="lg:col-span-4"
            >
              <div className="group overflow-hidden rounded-xl border border-[#071224]/25 bg-[#071224] shadow-2xl shadow-[#071224]/30">
                {!workshopImgFailed ? (
                  <img
                    src={TECH_WORKSHOP_IMAGE_PATH}
                    alt="Young Nigerian software and hardware innovator building a solar prototype"
                    onError={() => setWorkshopImgFailed(true)}
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center bg-[#071224] p-6 text-center text-white">
                    <span className="font-display text-lg font-bold">
                      {t.footerPillars}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Four Focus Areas — Native Horizontal Snap Carousel on Mobile, Swiss 4-Column Grid on Desktop */}
      <section aria-label="Four strategic focus areas" className="border-b border-[#071224]/15 bg-[#F3F1EB] py-5 sm:bg-white sm:py-0">
        <div className="mb-3 flex items-center justify-between px-4 sm:hidden">
          <p className="font-mono text-[10.5px] font-bold tracking-[0.12em] text-[#996D0F] uppercase">
            04 {lang === 'ha' ? 'FANNONIN AIKI' : 'FOCUS AREAS'}
          </p>
          <span className="font-mono text-[10px] font-semibold text-slate-500 uppercase">
            {lang === 'ha' ? 'Zame don gani →' : 'Swipe cards →'}
          </span>
        </div>

        <div className="no-scrollbar momentum-scroll mx-auto flex max-w-[1440px] snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:grid sm:grid-cols-2 sm:gap-0 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 lg:divide-x lg:divide-[#071224]/15">
          {FOCUS_AREAS.map((area, idx) => {
            const content = lang === 'ha' ? area.ha : area.en;
            return (
              <article
                key={area.id}
                className={`group flex w-[80vw] max-w-[300px] shrink-0 snap-center flex-col justify-between rounded-2xl border border-[#071224]/15 bg-white p-5 shadow-xs transition-all duration-200 hover:bg-[#F7F5F0] sm:w-auto sm:max-w-none sm:rounded-none sm:border-0 sm:p-8 sm:shadow-none ${
                  idx % 2 === 1 ? 'sm:border-l sm:border-[#071224]/15 lg:border-l-0' : ''
                } ${idx >= 2 ? 'sm:border-t sm:border-[#071224]/15 lg:border-t-0' : ''}`}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#071224]/10 pb-3">
                    <span className="font-mono text-xs font-semibold text-[#996D0F] tabular-nums">
                      {area.index}
                    </span>
                    <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                      {content.name}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg leading-snug font-extrabold tracking-tight text-[#071224] sm:mt-6 sm:text-xl">
                    {content.headline}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {content.description}
                  </p>
                </div>

                <div className="mt-6 pt-3 sm:mt-8 sm:pt-4">
                  <p className="font-mono text-[11px] text-slate-500">
                    {content.outcomes}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectFocusArea(area.id)}
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] px-3.5 py-2 font-display text-sm font-bold text-[#071224] transition-all hover:text-[#996D0F] active:scale-[0.97] sm:w-auto sm:justify-start sm:rounded-none sm:bg-transparent sm:px-0 sm:py-0"
                  >
                    <span>{t.pillarsFilterCta}</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#071224]/25 bg-white transition-colors group-hover:border-[#071224] group-hover:bg-[#071224] group-hover:text-white">
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 19 Northern States Interactive Regional Selector */}
      <section
        id="states"
        className="scroll-mt-20 border-b border-[#071224]/15 bg-white"
      >
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left Editorial Intro + Dedicated Page CTA */}
            <div className="flex flex-col justify-between lg:col-span-4 lg:border-r lg:border-[#071224]/15 lg:pr-8">
              <div>
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#996D0F] uppercase">
                  19 / 19 {lang === 'ha' ? 'JIHOHIN AREWA' : 'NORTHERN STATES'}
                </p>
                <h2 className="mt-3 font-display text-3xl leading-[1.06] font-extrabold tracking-[-0.03em] text-[#071224] text-balance">
                  {t.statesHeading}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  {t.statesSubheading}
                </p>

                {/* Unmistakable Interactive Callout */}
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#C89524]/35 bg-[#FAF4DF]/65 p-3.5 text-xs leading-relaxed text-[#071224]">
                  <MousePointerClick
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#996D0F]"
                    aria-hidden="true"
                  />
                  <p className="font-medium">
                    {lang === 'ha'
                      ? 'Danna kowace jiha a nan domin fara rajistar bayananka da sunan jiharka a shirye.'
                      : 'Select any state button to immediately open registration pre-filled with your state.'}
                  </p>
                </div>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={onOpenStatesPage}
                    className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#071224] px-5 py-2.5 font-display text-xs font-bold whitespace-nowrap text-white transition-all hover:bg-[#132A4F] active:scale-[0.98]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#DFB44A]" aria-hidden="true" />
                    <span>
                      {lang === 'ha'
                        ? 'Buɗe Shafin Jihohi 19'
                        : 'Open 19 States Directory'}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              {/* Signature Swiss Geometric Ring + Twin Semicircles Motif */}
              <div className="mt-8 hidden items-center gap-3 lg:flex" aria-hidden="true">
                <svg width="156" height="52" viewBox="0 0 156 52" fill="none">
                  <circle cx="26" cy="26" r="25" stroke="#071224" strokeWidth="1.25" />
                  <path d="M104 1 A25 25 0 0 0 104 51 Z" fill="#071224" />
                  <path d="M155 1 A25 25 0 0 0 155 51 Z" fill="#C89524" />
                </svg>
              </div>
            </div>

            {/* Right Clearly Clickable 19-State Interactive Grid */}
            <div className="lg:col-span-8">
              {/* Quick Find Bar + Native One-Tap Zone Filter Chips */}
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-xs">
                  <label htmlFor="home-state-filter" className="sr-only">
                    {lang === 'ha' ? 'Nemi jiharka' : 'Find your state'}
                  </label>
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="home-state-filter"
                    type="search"
                    value={stateSearch}
                    onChange={(e) => setStateSearch(e.target.value)}
                    placeholder={
                      lang === 'ha'
                        ? 'Nemi jiharka (misali Kano, Kaduna)...'
                        : 'Find your state (e.g. Kano, Jos)...'
                    }
                    className="h-12 w-full rounded-2xl border border-[#071224]/20 bg-[#FAF9F6] pr-10 pl-10 text-base text-[#071224] placeholder:text-slate-400 focus:border-[#071224] focus:bg-white focus:outline-none sm:h-11 sm:rounded-lg sm:text-sm"
                  />
                  {stateSearch && (
                    <button
                      type="button"
                      onClick={() => setStateSearch('')}
                      aria-label="Clear state filter"
                      className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200/70 hover:text-[#071224]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <p className="font-mono text-[11px] font-semibold tracking-[0.06em] text-slate-600 uppercase tabular-nums">
                  {lang === 'ha'
                    ? `${filteredStates.length} cikin 19 · Danna don rajista`
                    : `${filteredStates.length} of 19 states · Tap to register`}
                </p>
              </div>

              {/* Horizontal Scrollable Zone Chips */}
              <div
                className="no-scrollbar momentum-scroll -mx-4 mb-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
                role="group"
                aria-label="Filter Northern states by geopolitical zone"
              >
                {(['All', ...NORTHERN_ZONES] as const).map((zoneOption) => {
                  const isActive = stateZone === zoneOption;
                  return (
                    <button
                      key={zoneOption}
                      type="button"
                      onClick={() => {
                        triggerHaptic('tap');
                        setStateZone(zoneOption);
                      }}
                      aria-pressed={isActive}
                      className={`min-h-[38px] shrink-0 rounded-full px-3.5 py-1.5 font-display text-xs font-bold whitespace-nowrap transition-all active:scale-95 ${
                        isActive
                          ? 'bg-[#071224] text-white shadow-xs'
                          : 'border border-[#071224]/18 bg-[#FAF9F6] text-[#071224] hover:border-[#071224]'
                      }`}
                    >
                      {zoneOption === 'All'
                        ? lang === 'ha'
                          ? 'Duka (19)'
                          : 'All (19)'
                        : zoneOption}
                    </button>
                  );
                })}
              </div>

              {filteredStates.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#071224]/25 bg-[#FAF9F6] p-8 text-center">
                  <p className="text-sm font-medium text-slate-600">
                    {lang === 'ha'
                      ? 'Ba a sami jiha da ta dace ba.'
                      : 'No Northern state matches your search.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStateSearch('');
                      setStateZone('All');
                    }}
                    className="mt-3 font-mono text-xs font-bold text-[#996D0F] uppercase hover:underline"
                  >
                    {t.resetFilters}
                  </button>
                </div>
              ) : (
                <ol
                  data-testid="home-states-grid"
                  className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4"
                >
                  {filteredStates.map((entry) => (
                    <li key={entry.name}>
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('tap');
                          onSelectState(entry.name);
                        }}
                        aria-label={
                          lang === 'ha'
                            ? `Yi rajista daga jihar ${entry.name} (${entry.capital})`
                            : `Register from ${entry.name} State (${entry.capital})`
                        }
                        className="group flex min-h-[62px] w-full items-center justify-between gap-2 rounded-2xl border border-[#071224]/16 bg-[#FAF9F6] px-3.5 py-2.5 text-left shadow-[0_1px_2px_rgba(7,18,36,0.06)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#071224] hover:bg-[#071224] hover:text-white hover:shadow-md active:scale-[0.96] active:bg-[#071224] active:text-white sm:rounded-xl"
                      >
                        <span className="min-w-0">
                          <span className="flex items-baseline gap-1.5">
                            <span className="font-mono text-[10px] font-bold text-[#996D0F] tabular-nums transition-colors group-hover:text-[#DFB44A]">
                              {entry.index}
                            </span>
                            <span className="truncate font-display text-sm font-extrabold text-[#071224] transition-colors group-hover:text-white">
                              {entry.name}
                            </span>
                          </span>
                          <span className="mt-0.5 block truncate font-mono text-[10px] text-slate-500 transition-colors group-hover:text-slate-300">
                            {entry.capital}
                          </span>
                        </span>

                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#071224]/18 bg-white text-[#071224] transition-colors group-hover:border-[#DFB44A] group-hover:bg-[#DFB44A] group-hover:text-[#071224] sm:h-7 sm:w-7">
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
