import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Bell,
  BellRing,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  FileSearch,
  Send,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FOCUS_AREAS, NORTHERN_STATES, type UIStrings } from '../data/yfiData';
import {
  formatReminderTriggerDate,
  type DeadlineReminder,
} from '../utils/deadlineReminders';
import { triggerHaptic } from '../utils/haptics';
import {
  buildOpportunitySharePayload,
  shareOpportunityLink,
  type ShareOutcome,
} from '../utils/webShare';
import {
  formatDeadlineDate,
  validateApplicationForm,
  type ApplicationFormInput,
  type Language,
  type MemberProfile,
  type Opportunity,
  type OpportunityApplication,
} from '../utils/yfiLogic';
import { ApplicationSparkBurst } from './ApplicationSparkBurst';

interface OpportunityModalProps {
  opportunity: Opportunity | null;
  t: UIStrings;
  lang: Language;
  activeMember: MemberProfile | null;
  existingApplication: OpportunityApplication | null;
  activeReminder?: DeadlineReminder | null;
  onClose: () => void;
  onToggleReminder?: (opportunity: Opportunity) => void;
  onSubmitApplication: (
    opportunity: Opportunity,
    input: ApplicationFormInput
  ) => OpportunityApplication;
  onTrackApplication: (trackingId: string) => void;
}

export function OpportunityModal({
  opportunity,
  t,
  lang,
  activeMember,
  existingApplication,
  activeReminder = null,
  onClose,
  onToggleReminder,
  onSubmitApplication,
  onTrackApplication,
}: OpportunityModalProps) {
  const [showForm, setShowForm] = useState(false);
  const [showSummaryAfterSubmit, setShowSummaryAfterSubmit] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [shareStatus, setShareStatus] = useState<ShareOutcome | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [form, setForm] = useState<ApplicationFormInput>({
    fullName: '',
    email: '',
    phone: '',
    state: '',
    statement: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedApp, setSubmittedApp] = useState<OpportunityApplication | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const touchStartYRef = useRef<number | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const confirmationRef = useRef<HTMLDivElement | null>(null);
  const shareTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!opportunity) return;
    setShowForm(false);
    setShowSummaryAfterSubmit(false);
    setCopiedId(false);
    setShareStatus(null);
    setIsSharing(false);
    setErrors({});
    setSubmittedApp(null);
    setDragOffsetY(0);
    setForm({
      fullName: activeMember?.fullName ?? '',
      email: activeMember?.email ?? '',
      phone: activeMember?.phone ?? '',
      state: activeMember?.state ?? '',
      statement: '',
    });
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [opportunity, activeMember]);

  // Lock background page scroll while modal sheet is open
  useEffect(() => {
    if (!opportunity || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [opportunity]);

  // Auto-scroll to the celebration stage when an application is freshly submitted
  useEffect(() => {
    if (!submittedApp) return;
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTo({ top: 0, behavior: 'smooth' });
      container.scrollTop = 0;
    }
    const frame = window.requestAnimationFrame(() => {
      confirmationRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [submittedApp]);

  // Scroll to top cleanly when switching to the application form
  useEffect(() => {
    if (!showForm) return;
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [showForm]);

  useEffect(() => {
    if (!opportunity) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [opportunity, onClose]);

  if (!opportunity) return null;

  const activeApp = submittedApp ?? existingApplication;
  const isFreshCelebration = Boolean(submittedApp);

  const title =
    lang === 'ha' && opportunity.titleHa ? opportunity.titleHa : opportunity.title;
  const summary =
    lang === 'ha' && opportunity.summaryHa ? opportunity.summaryHa : opportunity.summary;
  const eligibility =
    lang === 'ha' && opportunity.eligibilityHa
      ? opportunity.eligibilityHa
      : opportunity.eligibility;
  const location =
    lang === 'ha' && opportunity.locationHa
      ? opportunity.locationHa
      : opportunity.location;
  const highlights =
    lang === 'ha' && opportunity.highlightsHa && opportunity.highlightsHa.length > 0
      ? opportunity.highlightsHa
      : opportunity.highlights;

  const categoryDef = FOCUS_AREAS.find((f) => f.id === opportunity.category);
  const categoryLabel = categoryDef
    ? lang === 'ha'
      ? categoryDef.ha.name
      : categoryDef.en.name
    : opportunity.category;

  const handleCopyTrackingId = (refId: string) => {
    triggerHaptic('tap');
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(refId).catch(() => {});
    }
    setCopiedId(true);
    window.setTimeout(() => setCopiedId(false), 1800);
  };

  const handleShareOpportunity = async () => {
    if (isSharing) return;
    triggerHaptic('tap');
    setIsSharing(true);

    const payload = buildOpportunitySharePayload(opportunity, lang);
    const result = await shareOpportunityLink(payload);

    setIsSharing(false);

    if (result.outcome === 'shared' || result.outcome === 'copied') {
      triggerHaptic('success');
      setShareStatus(result.outcome);
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
      shareTimerRef.current = window.setTimeout(() => {
        setShareStatus(null);
        shareTimerRef.current = null;
      }, 2400);
    } else if (result.outcome === 'unsupported') {
      setShareStatus('unsupported');
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
      shareTimerRef.current = window.setTimeout(() => {
        setShareStatus(null);
        shareTimerRef.current = null;
      }, 2400);
    }
  };

  const shareButtonLabel =
    shareStatus === 'shared'
      ? lang === 'ha'
        ? 'An raba'
        : 'Shared'
      : shareStatus === 'copied'
        ? lang === 'ha'
          ? 'An kwafi'
          : 'Link copied'
        : lang === 'ha'
          ? 'Raba'
          : 'Share';

  const handleApplySubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateApplicationForm(form, lang);
    if (!validation.valid) {
      triggerHaptic('error');
      setErrors(validation.errors);
      return;
    }

    const created = onSubmitApplication(opportunity, form);
    triggerHaptic('success');
    setErrors({});
    setSubmittedApp(created);
    setShowForm(false);
    setShowSummaryAfterSubmit(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="opportunity-modal-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#071326]/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={scrollContainerRef}
        data-testid="opportunity-modal-scroll"
        initial={{ opacity: 0, y: 44 }}
        animate={{ opacity: 1, y: dragOffsetY }}
        transition={
          dragOffsetY > 0
            ? { duration: 0 }
            : { type: 'spring', stiffness: 360, damping: 34 }
        }
        className="pb-safe max-h-[92vh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl"
      >
        <div
          data-testid="sheet-drag-handle"
          onTouchStart={(e) => {
            touchStartYRef.current = e.touches[0]?.clientY ?? null;
          }}
          onTouchMove={(e) => {
            if (touchStartYRef.current === null) return;
            const delta = (e.touches[0]?.clientY ?? 0) - touchStartYRef.current;
            if (delta > 0) {
              setDragOffsetY(Math.min(delta, 240));
            }
          }}
          onTouchEnd={() => {
            if (dragOffsetY > 95) {
              triggerHaptic('tap');
              setDragOffsetY(0);
              onClose();
            } else {
              setDragOffsetY(0);
            }
            touchStartYRef.current = null;
          }}
          className="flex cursor-grab items-center justify-center py-3 sm:hidden"
        >
          <span className="h-1.5 w-11 rounded-full bg-slate-300" />
        </div>
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-md sm:static sm:px-7 sm:py-5">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
              <span className="font-semibold text-[#9A7012]">{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#0B1B34]">
                {t.statusLabels[opportunity.status]}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {t.deadlinePrefix}: {formatDeadlineDate(opportunity.deadline, lang)}
              </span>
            </div>
            <h2
              id="opportunity-modal-title"
              className="mt-1.5 font-display text-lg font-bold text-[#0B1B34] sm:mt-2 sm:text-2xl"
            >
              {title}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {onToggleReminder && (
              <button
                type="button"
                data-testid="opportunity-remind-button"
                onClick={() => onToggleReminder(opportunity)}
                aria-pressed={Boolean(activeReminder)}
                title={
                  activeReminder
                    ? lang === 'ha'
                      ? `An saita tunatarwa: ${formatReminderTriggerDate(activeReminder.triggerAtIso, lang)}`
                      : `24h alert set for ${formatReminderTriggerDate(activeReminder.triggerAtIso, lang)}`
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
                className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-all active:scale-95 sm:rounded-lg sm:px-3.5 ${
                  activeReminder
                    ? 'border-[#C89524] bg-[#FAF4DF] text-[#996D0F]'
                    : 'border-slate-200 bg-[#FAF9F6] text-[#071224] hover:border-[#071224]/30 hover:bg-slate-100'
                }`}
              >
                {activeReminder ? (
                  <BellRing className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Bell className="h-4 w-4 shrink-0 text-[#9A7012]" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {activeReminder
                    ? lang === 'ha'
                      ? 'An saita (24h)'
                      : '24h Alert Set'
                    : lang === 'ha'
                      ? 'Tunatar da ni'
                      : 'Remind me'}
                </span>
              </button>
            )}

            <button
              type="button"
              data-testid="opportunity-share-button"
              onClick={handleShareOpportunity}
              disabled={isSharing}
              aria-label={
                lang === 'ha' ? `Raba '${title}'` : `Share '${title}'`
              }
              className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold whitespace-nowrap transition-all active:scale-95 sm:rounded-lg ${
                shareStatus === 'shared' || shareStatus === 'copied'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-[#FAF9F6] text-[#071224] hover:border-[#071224]/30 hover:bg-slate-100'
              }`}
            >
              {shareStatus === 'shared' || shareStatus === 'copied' ? (
                <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              ) : (
                <Share2 className="h-4 w-4 text-[#9A7012]" aria-hidden="true" />
              )}
              <span>{shareButtonLabel}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeLabel}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 hover:text-[#0B1B34] active:scale-90 sm:rounded-lg sm:bg-transparent"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <span className="sr-only" aria-live="polite">
            {shareStatus === 'shared'
              ? lang === 'ha'
                ? 'An raba hanyar wannan dama.'
                : 'Opportunity shared.'
              : shareStatus === 'copied'
                ? lang === 'ha'
                  ? 'An kwafi hanyar wannan dama zuwa allo.'
                  : 'Opportunity link copied to clipboard.'
                : ''}
          </span>
        </div>

        <div className="space-y-5 p-5 sm:space-y-6 sm:p-7">
          {!isFreshCelebration && opportunity.isSample && (
            <p className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs font-medium text-amber-950">
              {t.oppSampleBanner}
            </p>
          )}

          {/* Full-Stage Centered Celebration View immediately after fresh submission */}
          {isFreshCelebration && submittedApp ? (
            <motion.div
              ref={confirmationRef}
              key={submittedApp.id}
              data-testid="application-submitted-confirmation"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 340, damping: 24 }}
              className="relative overflow-hidden rounded-3xl border border-[#DFB44A]/65 bg-gradient-to-b from-[#FAF4DF]/90 via-white to-emerald-50/60 px-5 pt-7 pb-6 text-center shadow-[0_18px_44px_rgba(200,149,36,0.18)] sm:px-7"
            >
              {/* Subtle top gold celebration bar */}
              <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#C89524] via-[#F5D072] to-emerald-500" />

              {/* Center Celebratory Badge + Multi-Layer Spark & Confetti Burst */}
              <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
                <motion.div
                  initial={{ scale: 0.35, rotate: -18 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 16 }}
                  className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 text-white shadow-[0_10px_28px_rgba(16,185,129,0.42)] ring-4 ring-[#DFB44A]/65"
                >
                  <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                </motion.div>
                <ApplicationSparkBurst burstKey={submittedApp.id} variant="stage" />
              </div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.3 }}
                className="mt-4"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#071224] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-[#F5D072] uppercase">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {lang === 'ha' ? 'AN AIKA NEMAN SHIRI' : 'APPLICATION SUBMITTED'}
                  </span>
                </span>

                <h3 className="mt-3 font-display text-xl font-extrabold tracking-tight text-[#071224] sm:text-2xl">
                  {t.oppAppliedConfirm}
                </h3>

                <p className="mt-2 text-xs font-medium text-slate-700 sm:text-sm">
                  {submittedApp.fullName} · {submittedApp.state} · Status:{' '}
                  <span className="font-bold text-emerald-800">{submittedApp.status}</span>
                </p>
              </motion.div>

              {/* Prominent Copyable Tracking Reference Plate */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
                className="mt-5 rounded-2xl border border-[#071224]/15 bg-white p-4 text-left shadow-xs"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-slate-500 uppercase">
                      {t.trackRefLabel}
                    </p>
                    <p
                      data-testid="submitted-tracking-id"
                      className="mt-0.5 font-mono text-[15px] font-extrabold tracking-tight whitespace-nowrap text-[#071224] tabular-nums sm:text-xl sm:tracking-normal"
                    >
                      {submittedApp.id}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyTrackingId(submittedApp.id)}
                    aria-label="Copy tracking reference"
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-[#071224]/15 bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#071224] transition-colors hover:border-[#071224] active:scale-95 sm:px-3"
                  >
                    {copiedId ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        <span>{lang === 'ha' ? 'An Kwafa' : 'Copied'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === 'ha' ? 'Kwafa' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      onClose();
                      onTrackApplication(submittedApp.id);
                    }}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#071224] px-5 py-2.5 font-display text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#132A4F] active:scale-[0.98]"
                  >
                    <FileSearch className="h-4 w-4 text-[#DFB44A]" aria-hidden="true" />
                    <span>{t.navTrack}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      onClose();
                    }}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border border-slate-300 bg-white px-5 py-2.5 font-display text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98]"
                  >
                    {t.closeLabel}
                  </button>
                </div>
              </motion.div>

              {/* Optional toggle to review programme details below */}
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  setShowSummaryAfterSubmit((prev) => !prev);
                }}
                aria-expanded={showSummaryAfterSubmit}
                className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-600 transition-colors hover:text-[#071224]"
              >
                <span>
                  {showSummaryAfterSubmit
                    ? lang === 'ha'
                      ? 'Ɓoye bayanan shiri'
                      : 'Hide programme details'
                    : lang === 'ha'
                      ? 'Duba bayanan shiri'
                      : 'View programme details'}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    showSummaryAfterSubmit ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </motion.div>
          ) : activeApp ? (
            /* Returning visit to an already-applied opportunity */
            <div
              ref={confirmationRef}
              data-testid="application-submitted-confirmation"
              className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-sm font-bold text-emerald-950">
                    {t.oppAppliedConfirm}
                  </p>
                  <p className="mt-1 text-xs text-emerald-900">
                    {activeApp.fullName} · {activeApp.state} · Status:{' '}
                    <span className="font-bold">{activeApp.status}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3">
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                    {t.trackRefLabel}
                  </p>
                  <p
                    data-testid="submitted-tracking-id"
                    className="font-mono text-base font-bold text-[#071224] tabular-nums"
                  >
                    {activeApp.id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    onClose();
                    onTrackApplication(activeApp.id);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#071224] px-4 py-2 font-display text-xs font-bold text-white transition-colors hover:bg-[#132A4F] active:scale-95"
                >
                  <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.navTrack}</span>
                </button>
              </div>
            </div>
          ) : null}

          {!showForm ? (
            (!isFreshCelebration || showSummaryAfterSubmit) && (
              <>
                <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
                  {summary}
                </p>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.oppLocation}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#0B1B34]">{location}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.oppEligibility}
                    </p>
                    <p className="mt-1 text-sm text-slate-700">{eligibility}</p>
                  </div>
                </div>

                {highlights.length > 0 && (
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#0B1B34]">
                      {t.oppHighlights}
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-slate-700"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7012]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {!isFreshCelebration && (
                  <div className="sticky bottom-0 -mx-5 flex flex-col-reverse gap-2.5 border-t border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-md sm:static sm:mx-0 sm:flex-row sm:justify-end sm:border-slate-100 sm:bg-transparent sm:px-0 sm:pb-0">
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98] sm:min-h-[44px] sm:rounded-lg"
                    >
                      {t.closeLabel}
                    </button>

                    {!activeApp && (
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('tap');
                          setShowForm(true);
                        }}
                        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#E5BC56] to-[#C89524] px-6 py-2.5 font-display text-sm font-bold text-[#071326] shadow-md transition-all hover:brightness-105 active:scale-[0.98] sm:min-h-[44px] sm:rounded-lg sm:shadow-none"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>{t.applyNow}</span>
                      </button>
                    )}
                  </div>
                )}
              </>
            )
          ) : (
            <form onSubmit={handleApplySubmit} noValidate className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-[#FAF9F6] px-4 py-3 text-xs text-slate-700">
                {activeMember
                  ? `Pre-filled from your YFI Profile (${activeMember.id}). Complete your statement of interest below to submit.`
                  : 'Complete your applicant details below to submit your application and receive a tracking reference ID.'}
              </div>

              <div>
                <label
                  htmlFor="app-fullname"
                  className="block text-sm font-medium text-[#0B1B34]"
                >
                  {t.fieldFullName} <span className="text-red-600">*</span>
                </label>
                <input
                  id="app-fullname"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g., Amina Abdullahi"
                  className="mt-1 h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-[#0B1B34] focus:border-[#0B1B34] focus:outline-none sm:h-11 sm:rounded-lg sm:text-sm"
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="app-email"
                    className="block text-sm font-medium text-[#0B1B34]"
                  >
                    {t.fieldEmail} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="app-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@example.com"
                    className="mt-1 h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-[#0B1B34] focus:border-[#0B1B34] focus:outline-none sm:h-11 sm:rounded-lg sm:text-sm"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="app-phone"
                    className="block text-sm font-medium text-[#0B1B34]"
                  >
                    {t.fieldPhone} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="app-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+234 803 000 0000"
                    className="mt-1 h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-[#0B1B34] focus:border-[#0B1B34] focus:outline-none sm:h-11 sm:rounded-lg sm:text-sm"
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="app-state"
                  className="block text-sm font-medium text-[#0B1B34]"
                >
                  {t.fieldState} <span className="text-red-600">*</span>
                </label>
                <select
                  id="app-state"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="mt-1 h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-[#0B1B34] focus:border-[#0B1B34] focus:outline-none sm:h-11 sm:rounded-lg sm:text-sm"
                >
                  <option value="">{t.fieldStatePlaceholder}</option>
                  {NORTHERN_STATES.map((stateName) => (
                    <option key={stateName} value={stateName}>
                      {stateName}
                    </option>
                  ))}
                </select>
                {errors.state && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.state}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="app-statement"
                  className="block text-sm font-medium text-[#0B1B34]"
                >
                  {lang === 'ha'
                    ? 'Dalilin neman wannan shiri'
                    : 'Statement of interest'}{' '}
                  <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="app-statement"
                  rows={3}
                  value={form.statement}
                  onChange={(e) => setForm({ ...form, statement: e.target.value })}
                  placeholder={
                    lang === 'ha'
                      ? 'Bayyana a taƙaice abin da kake son cimma ta wannan shiri...'
                      : 'Briefly share your background, goals, and how this programme will help you move forward...'
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-[#0B1B34] focus:border-[#0B1B34] focus:outline-none sm:rounded-lg sm:text-sm"
                />
                {errors.statement && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.statement}
                  </p>
                )}
              </div>

              <div className="sticky bottom-0 -mx-5 flex flex-col-reverse gap-2.5 border-t border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-md sm:static sm:mx-0 sm:flex-row sm:justify-end sm:border-slate-100 sm:bg-transparent sm:px-0 sm:pb-0">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98] sm:min-h-[44px] sm:rounded-lg"
                >
                  {lang === 'ha' ? 'Koma baya' : 'Back to details'}
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#071224] px-6 py-2.5 font-display text-sm font-bold text-white shadow-md transition-all hover:bg-[#132A4F] active:scale-[0.98] sm:min-h-[44px] sm:rounded-lg sm:shadow-none"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{t.oppConfirmApply}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
