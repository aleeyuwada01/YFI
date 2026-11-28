import { useState } from 'react';
import { ArrowLeft, Bell, BellRing, Bookmark, FileSearch } from 'lucide-react';
import type { UIStrings } from '../data/yfiData';
import type { DeadlineReminder } from '../utils/deadlineReminders';
import { triggerHaptic } from '../utils/haptics';
import type {
  Language,
  Opportunity,
  OpportunityFilterState,
} from '../utils/yfiLogic';
import { OpportunitiesSection } from './OpportunitiesSection';

interface OpportunitiesPageProps {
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
  onBackHome: () => void;
}

export function OpportunitiesPage({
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
  onBackHome,
}: OpportunitiesPageProps) {
  const [quickFilter, setQuickFilter] = useState<'all' | 'saved' | 'reminded'>(
    'all'
  );

  const remindedIds = reminders.map((r) => r.opportunityId);
  const displayedOpportunities =
    quickFilter === 'saved'
      ? opportunities.filter((opp) => savedIds.includes(opp.id))
      : quickFilter === 'reminded'
        ? opportunities.filter((opp) => remindedIds.includes(opp.id))
        : opportunities;

  return (
    <div className="min-h-[70vh] bg-[#F3F1EB]">
      {/* Deep Navy Editorial Page Masthead */}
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

          <div className="flex flex-col justify-between gap-4 md:mt-6 lg:flex-row lg:items-end lg:gap-6">
            <div>
              <p className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#DFB44A] uppercase sm:text-[11px]">
                {lang === 'ha' ? 'SHAFIN DAMARMAKI' : 'PROGRAMME DIRECTORY · ALL 19 STATES'}
              </p>
              <h1
                className="mt-2 font-display font-extrabold tracking-[-0.04em] text-white sm:mt-3"
                style={{
                  fontSize: 'clamp(1.85rem, 5vw, 4rem)',
                  lineHeight: 0.98,
                }}
              >
                {t.opportunitiesHeading}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:mt-3 sm:text-base">
                {t.opportunitiesDescription}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  setQuickFilter((prev) => (prev === 'saved' ? 'all' : 'saved'));
                }}
                aria-pressed={quickFilter === 'saved'}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 font-display text-xs font-bold whitespace-nowrap transition-colors active:scale-[0.98] ${
                  quickFilter === 'saved'
                    ? 'border-[#DFB44A] bg-[#DFB44A] text-[#071224]'
                    : 'border-white/25 bg-white/[0.06] text-white hover:border-[#DFB44A]'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${quickFilter === 'saved' ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {lang === 'ha'
                    ? `Ajiya (${savedIds.length})`
                    : `Saved (${savedIds.length})`}
                </span>
              </button>

              <button
                type="button"
                data-testid="reminders-filter-button"
                onClick={() => {
                  triggerHaptic('tap');
                  setQuickFilter((prev) =>
                    prev === 'reminded' ? 'all' : 'reminded'
                  );
                }}
                aria-pressed={quickFilter === 'reminded'}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 font-display text-xs font-bold whitespace-nowrap transition-colors active:scale-[0.98] ${
                  quickFilter === 'reminded'
                    ? 'border-[#DFB44A] bg-[#DFB44A] text-[#071224]'
                    : 'border-white/25 bg-white/[0.06] text-white hover:border-[#DFB44A]'
                }`}
              >
                {quickFilter === 'reminded' || reminders.length > 0 ? (
                  <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {lang === 'ha'
                    ? `Tunatarwa (${reminders.length})`
                    : `Reminders (${reminders.length})`}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenTracker}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gradient-to-b from-[#E5BC56] to-[#C89524] px-4 py-2 font-display text-xs font-bold whitespace-nowrap text-[#071224] transition-all hover:brightness-105 active:scale-[0.98]"
              >
                <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.navTrack}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <OpportunitiesSection
        t={t}
        lang={lang}
        opportunities={displayedOpportunities}
        totalCount={totalCount}
        filter={filter}
        appliedIds={appliedIds}
        savedIds={savedIds}
        reminders={reminders}
        onFilterChange={onFilterChange}
        onResetFilters={() => {
          setQuickFilter('all');
          onResetFilters();
        }}
        onSelectOpportunity={onSelectOpportunity}
        onToggleSave={onToggleSave}
        onToggleReminder={onToggleReminder}
        onOpenTracker={onOpenTracker}
        hasExternalFilter={quickFilter !== 'all'}
        standalone
      />
    </div>
  );
}
