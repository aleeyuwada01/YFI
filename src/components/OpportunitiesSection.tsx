import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BellRing,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  FileSearch,
  History,
  Search,
  X,
} from 'lucide-react';
import { FOCUS_AREAS, type UIStrings } from '../data/yfiData';
import {
  formatReminderTriggerDate,
  type DeadlineReminder,
} from '../utils/deadlineReminders';
import { triggerHaptic } from '../utils/haptics';
import {
  addRecentSearch,
  loadRecentSearches,
  removeRecentSearch,
  saveRecentSearches,
} from '../utils/recentSearches';
import {
  formatDeadlineDate,
  type FocusAreaId,
  type Language,
  type Opportunity,
  type OpportunityFilterState,
  type OpportunitySortOrder,
  type OpportunityStatus,
} from '../utils/yfiLogic';

interface OpportunitiesSectionProps {
  t: UIStrings;
  lang: Language;
  opportunities: Opportunity[];
  totalCount: number;
  filter: OpportunityFilterState;
  appliedIds: string[];
  savedIds: string[];
  reminders?: DeadlineReminder[];
  onFilterChange: (next: OpportunityFilterState) => void;
  onResetFilters: () => void;
  onSelectOpportunity: (opportunity: Opportunity) => void;
  onToggleSave: (opportunityId: string) => void;
  onToggleReminder?: (opportunity: Opportunity) => void;
  onOpenTracker: () => void;
  standalone?: boolean;
  hasExternalFilter?: boolean;
  onOpenFullPage?: () => void;
}

export function OpportunitiesSection({
  t,
  lang,
  opportunities,
  totalCount,
  filter,
  appliedIds,
  savedIds,
  reminders = [],
  onFilterChange,
  onResetFilters,
  onSelectOpportunity,
  onToggleSave,
  onToggleReminder,
  onOpenTracker,
  standalone = false,
  hasExternalFilter = false,
  onOpenFullPage,
}: OpportunitiesSectionProps) {
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    loadRecentSearches()
  );
  const debounceRef = useRef<number | null>(null);

  const commitRecentSearch = useCallback((rawQuery: string) => {
    const cleaned = rawQuery.trim();
    if (cleaned.length < 2) return;
    setRecentSearches((prev) => {
      const next = addRecentSearch(prev, cleaned);
      saveRecentSearches(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const trimmed = filter.query.trim();
    if (trimmed.length < 2) return;
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      commitRecentSearch(trimmed);
    }, 900);
    return () => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, [filter.query, commitRecentSearch]);

  const handleSelectRecentSearch = (query: string) => {
    triggerHaptic('tap');
    onFilterChange({ ...filter, query });
    commitRecentSearch(query);
  };

  const handleRemoveRecentSearch = (query: string) => {
    triggerHaptic('tap');
    setRecentSearches((prev) => {
      const next = removeRecentSearch(prev, query);
      saveRecentSearches(next);
      return next;
    });
  };

  const handleClearRecentSearches = () => {
    triggerHaptic('tap');
    setRecentSearches([]);
    saveRecentSearches([]);
  };

  const hasActiveFilters =
    hasExternalFilter ||
    filter.query.trim().length > 0 ||
    filter.category !== 'All' ||
    (filter.status ?? 'All') !== 'All' ||
    (filter.sort ?? 'default') !== 'default';

  const getCategoryDisplayName = (categoryId: FocusAreaId) => {
    const found = FOCUS_AREAS.find((f) => f.id === categoryId);
    if (!found) return categoryId;
    return lang === 'ha' ? found.ha.name : found.en.name;
  };

  const getStatusClassName = (status: Opportunity['status']) => {
    switch (status) {
      case 'Open':
        return 'text-emerald-800 font-semibold';
      case 'Closing Soon':
        return 'text-amber-800 font-semibold';
      case 'Upcoming':
        return 'text-[#132A4F] font-semibold';
    }
  };

  return (
    <section
      id="opportunities"
      className={
        standalone
          ? 'bg-[#F3F1EB] py-10 sm:py-12'
          : 'scroll-mt-20 border-b border-[#071224]/15 bg-[#F3F1EB] py-16 sm:py-24'
      }
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Swiss Editorial Section Header */}
        {!standalone ? (
          <div className="grid grid-cols-1 items-end gap-6 border-b border-[#071224]/20 pb-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#996D0F] uppercase">
                {lang === 'ha' ? 'SHIRYE-SHIRYEN MISALI' : 'PROGRAMME DIRECTORY'}
              </p>
              <h2
                className="mt-3 font-display font-extrabold tracking-[-0.04em] text-[#071224]"
                style={{
                  fontSize: 'clamp(2.1rem, 4.2vw, 3.6rem)',
                  lineHeight: 0.98,
                }}
              >
                {t.opportunitiesHeading}
              </h2>
              <p className="mt-3 max-w-xl text-base text-slate-700 sm:text-lg">
                {t.opportunitiesDescription}
              </p>
              <p className="mt-2 font-mono text-[11px] text-slate-500">
                {t.sampleDisclaimer}
              </p>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4 lg:col-span-4 lg:flex-col lg:items-end">
              <div className="lg:text-right">
                <span className="font-display text-4xl font-black tracking-tight text-[#071224] tabular-nums">
                  {String(opportunities.length).padStart(2, '0')}
                  <span className="text-[#996D0F]">/</span>
                  {String(totalCount).padStart(2, '0')}
                </span>
                <p className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
                  {t.showingCount(opportunities.length, totalCount)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onOpenFullPage && (
                  <button
                    type="button"
                    onClick={onOpenFullPage}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#071224] px-4 py-2 font-display text-xs font-bold whitespace-nowrap text-white transition-colors hover:bg-[#132A4F] active:scale-[0.98]"
                  >
                    <span>
                      {lang === 'ha' ? 'Buɗe Shafin Damarmaki' : 'Open Full Directory'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenTracker}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#071224]/25 bg-white px-4 py-2 font-display text-xs font-bold whitespace-nowrap text-[#071224] transition-colors hover:border-[#071224] hover:bg-[#071224] hover:text-white active:scale-[0.98]"
                >
                  <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.navTrack}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#071224]/15 pb-4">
            <p className="font-mono text-xs text-slate-600">
              {t.sampleDisclaimer}
            </p>
            <p className="font-mono text-xs font-semibold text-[#071224] tabular-nums">
              {t.showingCount(opportunities.length, totalCount)}
            </p>
          </div>
        )}

        {/* Native Mobile Horizontal Category Pill Scroller */}
        <div
          className="no-scrollbar momentum-scroll -mx-4 mt-5 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:hidden"
          role="group"
          aria-label="Quick category filter"
        >
          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              onFilterChange({ ...filter, category: 'All' });
            }}
            aria-pressed={filter.category === 'All'}
            className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 font-display text-xs font-bold whitespace-nowrap transition-all active:scale-95 ${
              filter.category === 'All'
                ? 'bg-[#071224] text-white shadow-xs'
                : 'border border-[#071224]/18 bg-white text-[#071224]'
            }`}
          >
            {t.allCategories}
          </button>
          {FOCUS_AREAS.map((area) => {
            const active = filter.category === area.id;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  onFilterChange({ ...filter, category: area.id });
                }}
                aria-pressed={active}
                className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 font-display text-xs font-bold whitespace-nowrap transition-all active:scale-95 ${
                  active
                    ? 'bg-[#071224] text-white shadow-xs'
                    : 'border border-[#071224]/18 bg-white text-[#071224]'
                }`}
              >
                {lang === 'ha' ? area.ha.name : area.en.name}
              </button>
            );
          })}
        </div>

        {/* Architectural Hairline Search, Category, Status & Sort Bar */}
        <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-2xl border border-[#071224]/20 bg-white sm:mt-6 sm:grid-cols-12 sm:rounded-none">
          <div className="relative col-span-2 border-b border-[#071224]/15 sm:col-span-12 lg:col-span-5 lg:border-r lg:border-b-0">
            <label htmlFor="opportunity-search" className="sr-only">
              {t.searchLabel}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#071224]/50"
              aria-hidden="true"
            />
            <input
              id="opportunity-search"
              type="search"
              value={filter.query}
              onChange={(e) =>
                onFilterChange({ ...filter, query: e.target.value })
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  commitRecentSearch(filter.query);
                }
              }}
              onBlur={() => commitRecentSearch(filter.query)}
              placeholder={t.searchPlaceholder}
              className="h-12 w-full bg-transparent pr-11 pl-11 text-base text-[#071224] placeholder:text-slate-400 focus:bg-[#FAF9F6] focus:outline-none sm:h-14 sm:text-base"
            />
            {filter.query && (
              <button
                type="button"
                onClick={() => onFilterChange({ ...filter, query: '' })}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#071224]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="relative hidden border-b border-[#071224]/15 sm:col-span-4 sm:block sm:border-r sm:border-b-0 lg:col-span-3">
            <label htmlFor="opportunity-category" className="sr-only">
              {t.categoryLabel}
            </label>
            <select
              id="opportunity-category"
              value={filter.category}
              onChange={(e) =>
                onFilterChange({
                  ...filter,
                  category: e.target.value as OpportunityFilterState['category'],
                })
              }
              className="h-14 w-full appearance-none bg-transparent pr-9 pl-4 font-display text-sm font-bold text-[#071224] focus:bg-[#FAF9F6] focus:outline-none"
            >
              <option value="All">{t.allCategories}</option>
              {FOCUS_AREAS.map((area) => (
                <option key={area.id} value={area.id}>
                  {lang === 'ha' ? area.ha.name : area.en.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#071224]/70"
              aria-hidden="true"
            />
          </div>

          <div className="relative col-span-1 border-r border-[#071224]/15 sm:col-span-4 lg:col-span-2">
            <label htmlFor="opportunity-status" className="sr-only">
              {lang === 'ha' ? 'Tace ta Matsayi' : 'Filter by status'}
            </label>
            <select
              id="opportunity-status"
              value={filter.status ?? 'All'}
              onChange={(e) =>
                onFilterChange({
                  ...filter,
                  status: e.target.value as 'All' | OpportunityStatus,
                })
              }
              className="h-12 w-full appearance-none bg-transparent pr-8 pl-3.5 font-display text-xs font-bold text-[#071224] focus:bg-[#FAF9F6] focus:outline-none sm:h-14 sm:pr-9 sm:pl-4 sm:text-sm"
            >
              <option value="All">
                {lang === 'ha' ? 'Dukkan Matsayi' : 'All statuses'}
              </option>
              <option value="Open">{t.statusLabels.Open}</option>
              <option value="Closing Soon">{t.statusLabels['Closing Soon']}</option>
              <option value="Upcoming">{t.statusLabels.Upcoming}</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#071224]/70 sm:right-3.5"
              aria-hidden="true"
            />
          </div>

          <div className="relative col-span-1 sm:col-span-4 lg:col-span-2">
            <label htmlFor="opportunity-sort" className="sr-only">
              {lang === 'ha' ? 'Tsara ta' : 'Sort opportunities'}
            </label>
            <select
              id="opportunity-sort"
              value={filter.sort ?? 'default'}
              onChange={(e) =>
                onFilterChange({
                  ...filter,
                  sort: e.target.value as OpportunitySortOrder,
                })
              }
              className="h-12 w-full appearance-none bg-transparent pr-8 pl-3.5 font-display text-xs font-bold text-[#071224] focus:bg-[#FAF9F6] focus:outline-none sm:h-14 sm:pr-9 sm:pl-4 sm:text-sm"
            >
              <option value="default">
                {lang === 'ha' ? 'Tsari: Na Asali' : 'Sort: Featured'}
              </option>
              <option value="deadline-asc">
                {lang === 'ha' ? 'Wa’adi Mafi Kusa' : 'Soonest deadline'}
              </option>
              <option value="title-asc">
                {lang === 'ha' ? 'Sunaye (A–Z)' : 'Title (A–Z)'}
              </option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#071224]/70 sm:right-3.5"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Locally Persisted Recent Searches (Last 3 Queries) */}
        {recentSearches.length > 0 && (
          <div
            data-testid="recent-searches-bar"
            className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-[#071224]/15 bg-white/85 px-3.5 py-2.5 sm:px-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold tracking-[0.12em] text-[#996D0F] uppercase">
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {lang === 'ha' ? 'Binciken Kwanan Nan' : 'Recent Searches'}
                </span>
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                {recentSearches.map((query) => {
                  const isActive =
                    filter.query.trim().toLowerCase() === query.toLowerCase();
                  return (
                    <span
                      key={query}
                      className={`inline-flex items-center overflow-hidden rounded-full border transition-colors ${
                        isActive
                          ? 'border-[#071224] bg-[#071224] text-white'
                          : 'border-[#071224]/20 bg-[#FAF9F6] text-[#071224] hover:border-[#071224]'
                      }`}
                    >
                      <button
                        type="button"
                        data-testid="recent-search-chip"
                        onClick={() => handleSelectRecentSearch(query)}
                        className="px-3 py-1 font-display text-xs font-bold"
                      >
                        {query}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveRecentSearch(query)}
                        aria-label={
                          lang === 'ha'
                            ? `Cire binciken '${query}'`
                            : `Remove '${query}' from recent searches`
                        }
                        className={`flex h-6 w-6 items-center justify-center pr-1 transition-colors ${
                          isActive
                            ? 'text-white/75 hover:text-[#DFB44A]'
                            : 'text-slate-400 hover:text-[#071224]'
                        }`}
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              data-testid="recent-searches-clear"
              onClick={handleClearRecentSearches}
              className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-slate-500 uppercase transition-colors hover:text-[#071224]"
            >
              {lang === 'ha' ? 'Share duka' : 'Clear'}
            </button>
          </div>
        )}

        {/* Opportunities Grid or Empty State */}
        {opportunities.length === 0 ? (
          <div
            data-testid="opportunities-empty-state"
            className="mt-8 border border-dashed border-[#071224]/30 bg-white px-6 py-16 text-center"
          >
            <h3 className="font-display text-xl font-extrabold tracking-tight text-[#071224]">
              {t.emptyTitle}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              {t.emptyDescription}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#071224] px-6 py-2.5 font-display text-sm font-bold text-white transition-colors hover:bg-[#132A4F]"
              >
                {t.resetFilters}
              </button>
            )}
          </div>
        ) : (
          <div
            data-testid="opportunities-grid"
            className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2"
          >
            {opportunities.map((opp, idx) => {
              const title = lang === 'ha' && opp.titleHa ? opp.titleHa : opp.title;
              const summary =
                lang === 'ha' && opp.summaryHa ? opp.summaryHa : opp.summary;
              const location =
                lang === 'ha' && opp.locationHa ? opp.locationHa : opp.location;
              const isApplied = appliedIds.includes(opp.id);
              const isSaved = savedIds.includes(opp.id);
              const activeReminder =
                reminders.find((r) => r.opportunityId === opp.id) ?? null;

              return (
                <article
                  key={opp.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#071224]/16 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#071224] hover:shadow-lg hover:shadow-[#071224]/6 sm:rounded-none sm:p-8 sm:shadow-none"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-0 left-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#C89524] to-[#E5BC56] transition-transform duration-300 group-hover:scale-x-100"
                  />
                  <div>
                    {/* Clean Unboxed Swiss Metadata Header */}
                    <div className="flex items-center justify-between gap-3 border-b border-[#071224]/10 pb-3.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-slate-600">
                        <span className="font-semibold text-[#996D0F] uppercase">
                          {getCategoryDisplayName(opp.category)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={getStatusClassName(opp.status)}>
                          {t.statusLabels[opp.status]}
                        </span>
                        {opp.isSample && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{t.sampleTag}</span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        {onToggleReminder && (
                          <button
                            type="button"
                            data-testid="remind-me-button"
                            onClick={() => onToggleReminder(opp)}
                            aria-pressed={Boolean(activeReminder)}
                            title={
                              activeReminder
                                ? lang === 'ha'
                                  ? `An saita tunatarwar sa’o’i 24 (${formatReminderTriggerDate(activeReminder.triggerAtIso, lang)})`
                                  : `24h deadline alert set for ${formatReminderTriggerDate(activeReminder.triggerAtIso, lang)}`
                                : lang === 'ha'
                                  ? 'Tunatar da ni sa’o’i 24 kafin wa’adi'
                                  : 'Remind me 24h before deadline'
                            }
                            aria-label={
                              activeReminder
                                ? lang === 'ha'
                                  ? `Cire tunatarwar '${title}'`
                                  : `Cancel deadline reminder for '${title}'`
                                : lang === 'ha'
                                  ? `Tunatar da ni sa’o’i 24 kafin wa’adin '${title}'`
                                  : `Remind me 24 hours before '${title}' deadline`
                            }
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all active:scale-90 sm:h-8 sm:w-8 sm:rounded-none ${
                              activeReminder
                                ? 'border-[#C89524] bg-[#FAF4DF] text-[#996D0F]'
                                : 'border-[#071224]/15 bg-[#FAF9F6] text-slate-500 hover:border-[#071224] hover:text-[#071224] sm:bg-white'
                            }`}
                          >
                            {activeReminder ? (
                              <BellRing
                                className="h-4 w-4 sm:h-3.5 sm:w-3.5"
                                aria-hidden="true"
                              />
                            ) : (
                              <Bell
                                className="h-4 w-4 sm:h-3.5 sm:w-3.5"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleSave(opp.id)}
                          aria-pressed={isSaved}
                          aria-label={
                            isSaved
                              ? `Remove '${title}' from saved`
                              : `Save '${title}'`
                          }
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all active:scale-90 sm:h-8 sm:w-8 sm:rounded-none ${
                            isSaved
                              ? 'border-[#C89524] bg-[#FAF4DF] text-[#996D0F]'
                              : 'border-[#071224]/15 bg-[#FAF9F6] text-slate-500 hover:border-[#071224] hover:text-[#071224] sm:bg-white'
                          }`}
                        >
                          <Bookmark
                            className={`h-4 w-4 sm:h-3.5 sm:w-3.5 ${isSaved ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                        <span className="hidden font-mono text-xs font-semibold text-slate-400 tabular-nums sm:inline">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-4 font-display text-xl leading-tight font-extrabold tracking-[-0.02em] text-[#071224] transition-colors group-hover:text-[#132A4F] sm:mt-5 sm:text-2xl">
                      {title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:mt-3 sm:text-[15px]">
                      {summary}
                    </p>

                    <p className="mt-3.5 font-mono text-xs text-slate-500 sm:mt-4">
                      {location}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 flex flex-col gap-3 border-t border-[#071224]/12 pt-4 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:pt-5">
                    <div className="font-mono text-xs text-slate-600 tabular-nums">
                      <div>
                        <span className="text-slate-500">{t.deadlinePrefix}: </span>
                        <span className="font-semibold text-[#071224]">
                          {formatDeadlineDate(opp.deadline, lang)}
                        </span>
                      </div>
                      {activeReminder && (
                        <p
                          data-testid="card-reminder-meta"
                          className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#996D0F]"
                        >
                          <BellRing className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>
                            {lang === 'ha'
                              ? `Tunatarwa: ${formatReminderTriggerDate(activeReminder.triggerAtIso, lang)} (sa'o'i 24 kafin)`
                              : `24h alert: ${formatReminderTriggerDate(activeReminder.triggerAtIso, lang)}`}
                          </span>
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectOpportunity(opp)}
                      className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-2.5 font-display text-sm font-bold tracking-[0.02em] whitespace-nowrap transition-all duration-150 active:scale-[0.97] sm:min-h-[42px] sm:w-auto sm:rounded-full sm:py-2 ${
                        isApplied
                          ? 'border border-emerald-700/30 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                          : 'bg-[#071224] text-white hover:bg-[#C89524] hover:text-[#071224]'
                      }`}
                    >
                      {isApplied ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>{t.appliedLabel}</span>
                        </>
                      ) : (
                        <>
                          <span>{t.viewOpportunity}</span>
                          <ArrowRight
                            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
