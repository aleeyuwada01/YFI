import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  NORTHERN_STATES_DIRECTORY,
  NORTHERN_ZONES,
  type NorthernZone,
  type UIStrings,
} from '../data/yfiData';
import { triggerHaptic } from '../utils/haptics';
import {
  filterNorthernStates,
  type Language,
  type MemberProfile,
} from '../utils/yfiLogic';

interface StatesDirectoryPageProps {
  t: UIStrings;
  lang: Language;
  members: MemberProfile[];
  opportunitiesCount: number;
  onSelectState: (stateName: string) => void;
  onBrowseOpportunities: () => void;
  onBackHome: () => void;
}

export function StatesDirectoryPage({
  t,
  lang,
  members,
  opportunitiesCount,
  onSelectState,
  onBrowseOpportunities,
  onBackHome,
}: StatesDirectoryPageProps) {
  const [query, setQuery] = useState('');
  const [zone, setZone] = useState<'All' | NorthernZone>('All');

  const memberCountsByState = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of members) {
      counts[m.state] = (counts[m.state] ?? 0) + 1;
    }
    return counts;
  }, [members]);

  const filteredStates = useMemo(
    () => filterNorthernStates(NORTHERN_STATES_DIRECTORY, query, zone),
    [query, zone]
  );

  const representedCount = Object.keys(memberCountsByState).length;

  return (
    <div className="min-h-[70vh] bg-[#F3F1EB] pb-16">
      {/* Deep Navy Swiss Editorial Page Masthead */}
      <section className="border-b border-white/15 bg-[#071224] text-white">
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-14 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="hidden min-h-[38px] items-center gap-2 font-mono text-xs font-semibold tracking-[0.1em] text-[#DFB44A] uppercase transition-colors hover:text-white md:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'ha' ? 'Koma Babban Shafi' : 'Back to Home'}</span>
          </button>

          <div className="grid grid-cols-1 items-end gap-5 md:mt-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-8">
              <p className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#DFB44A] uppercase sm:text-[11px]">
                19 / 19 {lang === 'ha' ? 'JIHOHIN AREWA' : 'NORTHERN STATES DIRECTORY'}
              </p>
              <h1
                className="mt-2 font-display font-extrabold tracking-[-0.04em] text-white text-balance sm:mt-3"
                style={{
                  fontSize: 'clamp(1.85rem, 5vw, 4rem)',
                  lineHeight: 0.98,
                }}
              >
                {t.statesHeading}
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:mt-4 sm:text-base">
                {lang === 'ha'
                  ? 'Zaɓi jiharka a ƙasa domin buɗe fom ɗin rajista da sunan jiharka a shirye, ko binciki shirye-shiryen da ke buɗe a yankin Arewa.'
                  : 'Select your state below to register your YFI profile with your state pre-filled, or browse youth opportunities available across Northern Nigeria.'}
              </p>
            </div>

            <div className="grid grid-cols-3 divide-x divide-white/15 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] sm:rounded-none lg:col-span-4">
              <div className="p-3 sm:p-4">
                <p className="font-display text-2xl font-black text-[#F5D072] tabular-nums sm:text-3xl">
                  19
                </p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.08em] text-slate-300 uppercase">
                  {lang === 'ha' ? 'Jihohi' : 'States'}
                </p>
              </div>
              <div className="p-3 sm:p-4">
                <p className="font-display text-2xl font-black text-white tabular-nums sm:text-3xl">
                  03
                </p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.08em] text-slate-300 uppercase">
                  {lang === 'ha' ? 'Yankuna' : 'Zones'}
                </p>
              </div>
              <div className="p-3 sm:p-4">
                <p className="font-display text-2xl font-black text-white tabular-nums sm:text-3xl">
                  {String(representedCount).padStart(2, '0')}
                </p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.08em] text-slate-300 uppercase">
                  {lang === 'ha' ? 'Masu Rajista' : 'Active'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Search & Geopolitical Zone Filter Bar */}
      <section className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#071224]/20 bg-white sm:rounded-none">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative border-b border-[#071224]/15 lg:col-span-5 lg:border-r lg:border-b-0">
              <label htmlFor="states-directory-search" className="sr-only">
                {lang === 'ha' ? 'Nemi jiha ko babban birni' : 'Search state or capital'}
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#071224]/50"
                aria-hidden="true"
              />
              <input
                id="states-directory-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'ha'
                    ? 'Nemi jiha ko birni (misali Kano, Jos, Maiduguri)...'
                    : 'Search state or capital (e.g. Kano, Jos, Maiduguri)...'
                }
                className="h-12 w-full bg-transparent pr-11 pl-11 text-base text-[#071224] placeholder:text-slate-400 focus:bg-[#FAF9F6] focus:outline-none sm:h-14"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear state search"
                  className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-[#071224]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-col justify-between gap-2.5 px-3.5 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:px-4 lg:col-span-7">
              <div
                className="no-scrollbar momentum-scroll -mx-3.5 flex items-center gap-1.5 overflow-x-auto px-3.5 sm:mx-0 sm:flex-wrap sm:px-0"
                role="group"
                aria-label="Filter by geopolitical zone"
              >
                {(['All', ...NORTHERN_ZONES] as const).map((zoneOption) => {
                  const isActive = zone === zoneOption;
                  const count =
                    zoneOption === 'All'
                      ? NORTHERN_STATES_DIRECTORY.length
                      : NORTHERN_STATES_DIRECTORY.filter(
                          (s) => s.zone === zoneOption
                        ).length;

                  return (
                    <button
                      key={zoneOption}
                      type="button"
                      onClick={() => {
                        triggerHaptic('tap');
                        setZone(zoneOption);
                      }}
                      aria-pressed={isActive}
                      className={`min-h-[38px] shrink-0 rounded-full px-3.5 py-1.5 font-display text-xs font-bold whitespace-nowrap transition-all active:scale-95 ${
                        isActive
                          ? 'bg-[#071224] text-white'
                          : 'border border-[#071224]/20 bg-[#FAF9F6] text-[#071224] hover:border-[#071224]'
                      }`}
                    >
                      {zoneOption === 'All'
                        ? lang === 'ha'
                          ? `Duka (${count})`
                          : `All (${count})`
                        : `${zoneOption} (${count})`}
                    </button>
                  );
                })}
              </div>

              <span className="font-mono text-[11px] font-semibold text-slate-600 tabular-nums sm:text-xs">
                {lang === 'ha'
                  ? `Ana nuna ${filteredStates.length} cikin 19`
                  : `Showing ${filteredStates.length} of 19 states`}
              </span>
            </div>
          </div>
        </div>

        {/* 19 Northern States Interactive Cards */}
        {filteredStates.length === 0 ? (
          <div className="mt-8 border border-dashed border-[#071224]/30 bg-white p-12 text-center">
            <p className="font-display text-lg font-extrabold text-[#071224]">
              {lang === 'ha'
                ? 'Ba a sami jiha da ta dace ba'
                : 'No Northern state matched your search'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setZone('All');
              }}
              className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#071224] px-5 py-2 font-display text-xs font-bold text-white hover:bg-[#132A4F]"
            >
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <div
            data-testid="states-directory-grid"
            className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredStates.map((entry, idx) => {
              const localMembers = memberCountsByState[entry.name] ?? 0;

              return (
                <motion.article
                  key={entry.name}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.25,
                    delay: Math.min(idx * 0.02, 0.2),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group flex flex-col justify-between rounded-xl border border-[#071224]/20 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#071224] hover:shadow-lg hover:shadow-[#071224]/8"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-[#071224]/10 pb-3">
                      <span className="font-mono text-xs font-bold text-[#996D0F] tabular-nums">
                        {entry.index} / 19
                      </span>
                      <span className="font-mono text-[11px] font-semibold tracking-[0.06em] text-slate-500 uppercase">
                        {entry.zone}
                      </span>
                    </div>

                    <div className="mt-4 flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#071224]">
                          {entry.name}
                        </h2>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                          <MapPin className="h-3.5 w-3.5 text-[#996D0F]" aria-hidden="true" />
                          <span>
                            {lang === 'ha' ? 'Babban Birni:' : 'Capital:'}{' '}
                            <strong className="font-semibold text-[#071224]">
                              {entry.capital}
                            </strong>
                          </span>
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-600 tabular-nums">
                        <Users className="h-3.5 w-3.5 text-[#996D0F]" aria-hidden="true" />
                        <span>{localMembers}</span>
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-600">
                      {lang === 'ha'
                        ? `Shirye-shirye ${opportunitiesCount} a buɗe ga matasan jihar ${entry.name} a fannonin Ilimi, Ƙirƙira, Fasaha da Kasuwanci.`
                        : `${opportunitiesCount} regional programmes open to youth applicants from ${entry.name} State across all 4 YFI focus areas.`}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#071224]/10 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('tap');
                        onSelectState(entry.name);
                      }}
                      className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#071224] px-4 py-2 font-display text-xs font-bold whitespace-nowrap text-white transition-all hover:bg-[#C89524] hover:text-[#071224] active:scale-[0.98]"
                    >
                      <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {lang === 'ha'
                          ? `Yi rajista (${entry.name})`
                          : `Register from ${entry.name}`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={onBrowseOpportunities}
                      aria-label={`Browse programmes for ${entry.name} State`}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 py-2 font-display text-xs font-bold whitespace-nowrap text-[#071224] transition-colors hover:border-[#071224] hover:bg-white active:scale-[0.98]"
                    >
                      <span>{lang === 'ha' ? 'Damarmaki' : 'Programmes'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Bottom CTA Strip */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#071224] p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#DFB44A] uppercase">
              {t.networkCardSupport}
            </p>
            <p className="mt-1.5 font-display text-xl font-extrabold text-white sm:text-2xl">
              {t.networkCardHeadline}
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseOpportunities}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-b from-[#E5BC56] to-[#C89524] px-6 py-2.5 font-display text-sm font-bold whitespace-nowrap text-[#071224] transition-all hover:brightness-105 active:scale-[0.98]"
          >
            <span>{t.heroSecondaryCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
