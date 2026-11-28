import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  ChevronRight,
  Clock,
  FileSearch,
  MapPin,
  Newspaper,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { triggerHaptic } from '../utils/haptics';
import {
  getSmartMobileNextAction,
  searchMobileSpotlight,
  type MobileSpotlightResult,
} from '../utils/mobileSmartUx';
import {
  addRecentSearch,
  loadRecentSearches,
  saveRecentSearches,
} from '../utils/recentSearches';
import type {
  Language,
  MemberProfile,
  NewsItem,
  Opportunity,
  OpportunityApplication,
} from '../utils/yfiLogic';

interface MobileQuickSearchSheetProps {
  isOpen: boolean;
  lang: Language;
  activeMember: MemberProfile | null;
  applications: OpportunityApplication[];
  opportunities: Opportunity[];
  news: NewsItem[];
  savedIds: string[];
  onClose: () => void;
  onSelectOpportunity: (opportunity: Opportunity) => void;
  onSelectState: (stateName: string) => void;
  onOpenNews: () => void;
  onOpenRegister: () => void;
  onOpenTracker: (trackingId?: string) => void;
}

export function MobileQuickSearchSheet({
  isOpen,
  lang,
  activeMember,
  applications,
  opportunities,
  news,
  savedIds,
  onClose,
  onSelectOpportunity,
  onSelectState,
  onOpenNews,
  onOpenRegister,
  onOpenTracker,
}: MobileQuickSearchSheetProps) {
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setRecentSearches(loadRecentSearches());
    setQuery('');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 180);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const smartAction = useMemo(
    () =>
      getSmartMobileNextAction({
        activeMember,
        applications,
        opportunities,
        savedIds,
        lang,
      }),
    [activeMember, applications, opportunities, savedIds, lang]
  );

  const results = useMemo(
    () => searchMobileSpotlight(query, opportunities, news, lang),
    [query, opportunities, news, lang]
  );

  const handleSmartActionClick = () => {
    triggerHaptic('tap');
    onClose();
    if (smartAction.kind === 'track') {
      onOpenTracker(smartAction.payload);
      return;
    }
    if (
      (smartAction.kind === 'saved' || smartAction.kind === 'recommended') &&
      smartAction.payload
    ) {
      const opp = opportunities.find((o) => o.id === smartAction.payload);
      if (opp) {
        onSelectOpportunity(opp);
        return;
      }
    }
    onOpenRegister();
  };

  const handleSelectResult = (item: MobileSpotlightResult) => {
    triggerHaptic('tap');
    if (query.trim().length >= 2) {
      const next = addRecentSearch(recentSearches, query.trim());
      saveRecentSearches(next);
    }
    onClose();
    if (item.kind === 'opportunity') {
      const found = opportunities.find((o) => o.id === item.id);
      if (found) onSelectOpportunity(found);
    } else if (item.kind === 'state') {
      onSelectState(item.id);
    } else {
      onOpenNews();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#040B17]/75 backdrop-blur-sm xl:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            data-testid="mobile-quick-search-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={
              lang === 'ha' ? 'Bincike Mai Sauri na YFI' : 'YFI Smart Quick Search'
            }
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 35 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.35 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 95 || info.velocity.y > 420) {
                triggerHaptic('tap');
                onClose();
              }
            }}
            className="pb-safe flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border-t border-white/15 bg-[#071224] text-white shadow-2xl"
          >
            {/* Native Drag Handle */}
            <div className="shrink-0 px-5 pt-2.5 pb-3">
              <div className="mx-auto mb-3.5 h-1.5 w-11 rounded-full bg-white/25" />

              {/* Search Input Row */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#DFB44A]"
                    aria-hidden="true"
                  />
                  <input
                    ref={inputRef}
                    data-testid="mobile-spotlight-input"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      lang === 'ha'
                        ? 'Nemo damarmaki, jihohi 19, ko labarai...'
                        : 'Jump to programmes, 19 states, or news...'
                    }
                    className="h-12 w-full rounded-2xl border border-white/18 bg-white/[0.08] pr-10 pl-10 text-base text-white placeholder:text-slate-400 focus:border-[#DFB44A] focus:bg-white/[0.12] focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-300 active:scale-90"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close quick search"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-white active:scale-90"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="momentum-scroll flex-1 space-y-4 overflow-y-auto px-5 pb-6">
              {/* Contextual Smart Next Action Card */}
              {!query.trim() && (
                <button
                  type="button"
                  data-testid="mobile-smart-next-action"
                  onClick={handleSmartActionClick}
                  className="group w-full rounded-2xl border border-[#DFB44A]/40 bg-gradient-to-br from-[#132A4F] via-[#0B1B34] to-[#071224] p-4 text-left transition-transform active:scale-[0.985]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[#F5D072] uppercase">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>{smartAction.eyebrow}</span>
                      </p>
                      <p className="mt-1.5 font-display text-base font-extrabold text-white">
                        {smartAction.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                        {smartAction.subtitle}
                      </p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DFB44A] text-[#071224]">
                      {smartAction.kind === 'track' ? (
                        <FileSearch className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                  </div>
                </button>
              )}

              {/* Recent Searches Quick Chips */}
              {!query.trim() && recentSearches.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-slate-400 uppercase">
                    <Clock className="h-3 w-3 text-[#DFB44A]" aria-hidden="true" />
                    <span>
                      {lang === 'ha' ? 'Binciken Kwanan Nan' : 'Recent Searches'}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          triggerHaptic('tap');
                          setQuery(term);
                        }}
                        className="min-h-[38px] rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 font-display text-xs font-bold text-slate-100 active:scale-95"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Unified Live Results */}
              <div>
                <p className="mb-2 font-mono text-[10px] font-bold tracking-[0.12em] text-slate-400 uppercase">
                  {query.trim()
                    ? lang === 'ha'
                      ? `Sakamako (${results.length})`
                      : `Instant Matches (${results.length})`
                    : lang === 'ha'
                      ? 'Shahararrun Damarmaki'
                      : 'Featured Programmes'}
                </p>

                {results.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-4 py-8 text-center text-xs text-slate-400">
                    {lang === 'ha'
                      ? `Babu abin da ya dace da “${query}”. Gwada wata kalma.`
                      : `No matches found for “${query}”. Try a state name (e.g., Kano) or focus area.`}
                  </div>
                ) : (
                  <div
                    data-testid="mobile-spotlight-results"
                    className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04]"
                  >
                    {results.map((item) => {
                      const Icon =
                        item.kind === 'opportunity'
                          ? Briefcase
                          : item.kind === 'state'
                            ? MapPin
                            : Newspaper;
                      return (
                        <button
                          key={`${item.kind}-${item.id}`}
                          type="button"
                          onClick={() => handleSelectResult(item)}
                          className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors active:bg-white/10"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DFB44A]/15 text-[#F5D072]">
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-display text-sm font-bold text-white">
                                {item.title}
                              </p>
                              <p className="truncate text-xs text-slate-400">
                                {item.subtitle} · {item.meta}
                              </p>
                            </div>
                          </div>
                          <ChevronRight
                            className="h-4 w-4 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
