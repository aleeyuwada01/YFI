import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  Cpu,
  Lightbulb,
  MapPin,
  Search,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  FOCUS_AREAS,
  NETWORK_IMAGE_PATH,
  NORTHERN_STATES_DIRECTORY,
  NORTHERN_ZONES,
  YFI_LOGO_PATH,
  type NorthernZone,
  type UIStrings,
} from '../data/yfiData';
import { triggerHaptic } from '../utils/haptics';
import {
  GOAL_STARTER_PROMPTS,
  computeOnboardingProgress,
  getMemberInitials,
  getNextOnboardingStep,
  getPreviewMemberId,
  getPreviousOnboardingStep,
  getStepBackMeta,
  validateOnboardingStep,
  type OnboardingStep,
} from '../utils/profileOnboarding';
import {
  filterNorthernStates,
  type FocusAreaId,
  type Language,
  type MemberProfile,
  type ProfileFormInput,
} from '../utils/yfiLogic';
import { LanguageSwitch } from './LanguageSwitch';
import { ProfileCompletionStage } from './ProfileCompletionStage';

interface CreateProfilePageProps {
  t: UIStrings;
  lang: Language;
  initialState?: string;
  nextMemberSequence: number;
  existingMembersCount: number;
  onSelectLanguage: (lang: Language) => void;
  onRegisterMember: (input: ProfileFormInput) => MemberProfile;
  onOpenProfilePortal: () => void;
  onExploreMatchingOpportunities: (focusArea: FocusAreaId) => void;
  onExitToSite: () => void;
}

const STEP_EASE = [0.16, 1, 0.3, 1] as const;

const FOCUS_ICONS: Record<FocusAreaId, typeof BookOpen> = {
  Education: BookOpen,
  Innovation: Lightbulb,
  Technology: Cpu,
  Entrepreneurship: Briefcase,
};

export function CreateProfilePage({
  t,
  lang,
  initialState = '',
  nextMemberSequence,
  existingMembersCount,
  onSelectLanguage,
  onRegisterMember,
  onOpenProfilePortal,
  onExploreMatchingOpportunities,
  onExitToSite,
}: CreateProfilePageProps) {
  const [step, setStep] = useState<OnboardingStep>(1);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [form, setForm] = useState<ProfileFormInput>({
    fullName: '',
    email: '',
    phone: '',
    state: initialState,
    focusArea: '',
    goal: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [stateSearch, setStateSearch] = useState('');
  const [stateZone, setStateZone] = useState<'All' | NorthernZone>('All');
  const [isMinting, setIsMinting] = useState(false);
  const [createdMember, setCreatedMember] = useState<MemberProfile | null>(null);
  const mintTimerRef = useRef<number | null>(null);
  const formCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialState) {
      setForm((prev) => ({ ...prev, state: initialState }));
    }
  }, [initialState]);

  useEffect(() => {
    return () => {
      if (mintTimerRef.current !== null) {
        window.clearTimeout(mintTimerRef.current);
      }
    };
  }, []);

  const progress = useMemo(() => computeOnboardingProgress(form), [form]);
  const previewMemberId = useMemo(
    () => getPreviewMemberId(form.state, nextMemberSequence),
    [form.state, nextMemberSequence]
  );

  const selectedStateMeta = useMemo(
    () => NORTHERN_STATES_DIRECTORY.find((entry) => entry.name === form.state) ?? null,
    [form.state]
  );

  const selectedFocusMeta = useMemo(
    () => FOCUS_AREAS.find((area) => area.id === form.focusArea) ?? null,
    [form.focusArea]
  );

  const filteredStates = useMemo(
    () => filterNorthernStates(NORTHERN_STATES_DIRECTORY, stateSearch, stateZone),
    [stateSearch, stateZone]
  );

  const steps: {
    id: OnboardingStep;
    number: string;
    label: string;
    shortLabel: string;
  }[] = [
    {
      id: 1,
      number: '01',
      label: lang === 'ha' ? 'Bayanan Kai' : 'Identity',
      shortLabel: lang === 'ha' ? 'Bayani' : 'Identity',
    },
    {
      id: 2,
      number: '02',
      label: lang === 'ha' ? 'Jiha da Fanni' : 'State & Track',
      shortLabel: lang === 'ha' ? 'Jiha' : 'State',
    },
    {
      id: 3,
      number: '03',
      label: lang === 'ha' ? 'Manufa da Duba' : 'Goals & Review',
      shortLabel: lang === 'ha' ? 'Duba' : 'Review',
    },
  ];

  const updateField = <K extends keyof ProfileFormInput>(
    key: K,
    value: ProfileFormInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const scrollToFormTop = () => {
    if (typeof window === 'undefined') return;
    if (window.innerWidth < 1024 && formCardRef.current) {
      const rect = formCardRef.current.getBoundingClientRect();
      const targetTop = Math.max(0, rect.top + window.scrollY - 68);
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToStep = (target: OnboardingStep) => {
    if (target === step) return;
    if (target < step) {
      triggerHaptic('tap');
      setErrors({});
      setStepDirection(-1);
      setStep(target);
      scrollToFormTop();
      return;
    }

    // Validate intermediate steps when stepping forward
    for (let s = step; s < target; s += 1) {
      const check = validateOnboardingStep(s as OnboardingStep, form, lang);
      if (!check.valid) {
        triggerHaptic('error');
        setErrors(check.errors);
        setStep(s as OnboardingStep);
        return;
      }
    }

    triggerHaptic('tap');
    setErrors({});
    setStepDirection(1);
    setStep(target);
    scrollToFormTop();
  };

  const handleNextStep = (event?: MouseEvent<HTMLButtonElement>) => {
    event?.preventDefault();
    const check = validateOnboardingStep(step, form, lang);
    if (!check.valid) {
      triggerHaptic('error');
      setErrors(check.errors);
      return;
    }
    const nextStep = getNextOnboardingStep(step);
    if (!nextStep) return;
    triggerHaptic('tap');
    setErrors({});
    setStepDirection(1);
    setStep(nextStep);
    scrollToFormTop();
  };

  const handlePrevStep = () => {
    const prevStep = getPreviousOnboardingStep(step);
    if (!prevStep) return;
    triggerHaptic('tap');
    setErrors({});
    setStepDirection(-1);
    setStep(prevStep);
    scrollToFormTop();
  };

  const stepBackMeta = useMemo(
    () => getStepBackMeta(step, lang),
    [step, lang]
  );
  const canStepBackInHeader = !isMinting && !createdMember && stepBackMeta.targetStep !== null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (step < 3) {
      handleNextStep();
      return;
    }

    const validation = validateOnboardingStep(3, form, lang);
    if (!validation.valid) {
      triggerHaptic('error');
      setErrors(validation.errors);
      if (validation.errors.fullName || validation.errors.email || validation.errors.phone) {
        setStepDirection(-1);
        setStep(1);
      } else if (validation.errors.state || validation.errors.focusArea) {
        setStepDirection(-1);
        setStep(2);
      }
      return;
    }

    setErrors({});
    triggerHaptic('tap');
    setIsMinting(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const finalize = () => {
      const member = onRegisterMember(form);
      setIsMinting(false);
      setCreatedMember(member);
      triggerHaptic('success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (reducedMotion) {
      finalize();
    } else {
      mintTimerRef.current = window.setTimeout(finalize, 680);
    }
  };

  const starterPrompts = GOAL_STARTER_PROMPTS[lang];

  return (
    <div
      data-testid="create-profile-page"
      className="min-h-screen bg-[#F3F1EB] text-[#071224]"
    >
      {/* Dedicated Single-Row Editorial Top Bar */}
      <header className="pt-safe sticky top-0 z-40 border-b border-white/12 bg-[#071224]/95 text-white backdrop-blur-xl">
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#C89524]/75 to-transparent"
        />
        <div className="mx-auto flex h-[56px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:h-[68px] sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              data-testid="create-profile-header-back-btn"
              onClick={() => {
                if (canStepBackInHeader) {
                  handlePrevStep();
                } else {
                  triggerHaptic('tap');
                  onExitToSite();
                }
              }}
              aria-label={
                canStepBackInHeader
                  ? stepBackMeta.ariaLabel
                  : lang === 'ha'
                    ? 'Koma Babban Shafi'
                    : 'Back to Home'
              }
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 text-xs font-semibold whitespace-nowrap text-slate-100 transition-colors hover:border-[#DFB44A]/60 hover:bg-white/12 active:scale-95"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">
                {canStepBackInHeader
                  ? stepBackMeta.shortLabel
                  : lang === 'ha'
                    ? 'Gida'
                    : 'Home'}
              </span>
              <span className="hidden sm:inline">
                {canStepBackInHeader
                  ? stepBackMeta.buttonLabel
                  : lang === 'ha'
                    ? 'Koma Gida'
                    : 'Back to Home'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onExitToSite();
              }}
              aria-label={lang === 'ha' ? 'Koma Babban Shafi' : 'Return to Home'}
              className="flex min-w-0 shrink-0 items-center gap-2.5 rounded-full py-1 text-left transition-opacity hover:opacity-90 active:scale-[0.99] sm:pr-2"
            >
              <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full p-[1.5px] ring-1 ring-[#DFB44A]/80 sm:h-9 sm:w-9">
                <img
                  src={YFI_LOGO_PATH}
                  alt="Yari Future Initiative crest"
                  className="h-full w-full rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="hidden truncate font-display text-sm font-extrabold tracking-[0.06em] whitespace-nowrap text-white sm:inline">
                {t.brandName}
              </span>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <LanguageSwitch
              lang={lang}
              onSelectLanguage={onSelectLanguage}
              layoutGroupId="register-lang-pill"
              size="compact"
            />
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onOpenProfilePortal();
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DFB44A]/45 bg-[#DFB44A]/12 px-3.5 font-display text-xs font-bold whitespace-nowrap text-[#F5D072] transition-colors hover:bg-[#DFB44A]/22 active:scale-95"
            >
              <UserCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">
                {lang === 'ha' ? 'Shafin Mamba' : 'Member Portal'}
              </span>
              <span className="sm:hidden">
                {lang === 'ha' ? 'Shafi' : 'Portal'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area: Minting State -> Completion Celebration OR Split Registration Studio */}
      <main className="mx-auto max-w-[1440px] pb-16 sm:pb-20">
        <AnimatePresence mode="wait">
          {isMinting ? (
            <motion.section
              key="minting"
              data-testid="registration-minting"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.03 }}
              transition={{ duration: 0.25, ease: STEP_EASE }}
              className="flex min-h-[72vh] flex-col items-center justify-center px-6 text-center"
            >
              <div className="relative flex h-24 w-24 items-center justify-center">
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 rounded-full border-2 border-[#DFB44A]/25 border-t-[#C89524]"
                />
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full ring-2 ring-[#DFB44A]/70">
                  <img
                    src={YFI_LOGO_PATH}
                    alt="Issuing YFI Credential"
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
              <p className="mt-6 font-mono text-xs font-semibold tracking-[0.14em] text-[#996D0F]">
                {previewMemberId}
              </p>
              <h1 className="mt-2 font-display text-2xl font-extrabold text-[#071224] sm:text-3xl">
                {lang === 'ha'
                  ? 'Ana Ƙirƙirar Shafin Mamba...'
                  : 'Issuing Your YFI Member Pass...'}
              </h1>
              <div className="mt-5 h-1.5 w-56 overflow-hidden rounded-full bg-[#071224]/10">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ duration: 0.65, ease: STEP_EASE }}
                  className="h-full w-full bg-gradient-to-r from-[#C89524] via-[#F5D072] to-emerald-500"
                />
              </div>
            </motion.section>
          ) : createdMember ? (
            <motion.div
              key="celebration"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <ProfileCompletionStage
                member={createdMember}
                t={t}
                lang={lang}
                onOpenProfilePortal={onOpenProfilePortal}
                onExploreMatchingOpportunities={onExploreMatchingOpportunities}
                onReturnHome={onExitToSite}
              />
            </motion.div>
          ) : (
            <motion.div
              key="onboarding-studio"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: STEP_EASE }}
              className="grid grid-cols-1 gap-8 px-4 pt-6 sm:px-6 sm:pt-10 lg:grid-cols-12 lg:items-start lg:gap-10 lg:px-8 lg:pt-12"
            >
              {/* LEFT RAIL: Editorial Identity + Live Digital YFI Member Pass Preview */}
              <aside className="lg:sticky lg:top-24 lg:col-span-5">
                <div className="relative overflow-hidden rounded-3xl border border-[#071224]/15 bg-[#071224] text-white shadow-[0_24px_60px_rgba(7,18,36,0.18)]">
                  {/* Subtle Editorial Photo Backdrop on Top */}
                  <div className="relative h-32 overflow-hidden sm:h-40 lg:h-44">
                    <img
                      src={NETWORK_IMAGE_PATH}
                      alt="Young leaders collaborating across Northern Nigeria"
                      className="h-full w-full object-cover opacity-50"
                      referrerPolicy="no-referrer"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#071224] via-[#071224]/70 to-[#071224]/30"
                    />
                    <div className="absolute inset-x-5 bottom-4 sm:inset-x-7">
                      <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#DFB44A]">
                        {lang === 'ha'
                          ? 'Shiga Cibiyar Matasan Arewa 19'
                          : 'Northern Nigeria Youth Registry · Free Membership'}
                      </p>
                      <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white text-balance sm:text-[28px]">
                        {t.regModalTitle}
                      </h1>
                    </div>
                  </div>

                  {/* Live Digital Member Pass Card */}
                  <div className="px-5 pt-2 pb-6 sm:px-7 sm:pb-7">
                    <p className="text-sm leading-relaxed text-slate-300">
                      {t.regModalSubtitle}
                    </p>

                    <div
                      data-testid="live-member-pass-preview"
                      className="mt-5 rounded-2xl border border-[#DFB44A]/35 bg-gradient-to-br from-[#0F2347] via-[#0B1B34] to-[#071224] p-4 sm:p-5"
                    >
                      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E5BC56] to-[#C89524] font-display text-base font-extrabold text-[#071224]">
                            {getMemberInitials(form.fullName)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-display text-base font-bold text-white">
                              {form.fullName.trim() ||
                                (lang === 'ha' ? 'Cikakken Sunanka' : 'Your Full Name')}
                            </p>
                            <p className="truncate font-mono text-[11px] text-[#DFB44A] tabular-nums">
                              {previewMemberId}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-bold text-[#F5D072] tabular-nums">
                          {progress.percent}%
                        </span>
                      </div>

                      <div className="mt-3.5 grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="block font-mono text-[10px] text-slate-400">
                            {t.fieldState}
                          </span>
                          <span className="mt-0.5 block truncate font-medium text-slate-100">
                            {selectedStateMeta
                              ? `${selectedStateMeta.name} · ${selectedStateMeta.zone}`
                              : lang === 'ha'
                                ? 'Ba a zaɓa ba tukuna'
                                : 'Select state'}
                          </span>
                        </div>
                        <div>
                          <span className="block font-mono text-[10px] text-slate-400">
                            {t.fieldFocusArea}
                          </span>
                          <span className="mt-0.5 block truncate font-medium text-slate-100">
                            {selectedFocusMeta
                              ? lang === 'ha'
                                ? selectedFocusMeta.ha.name
                                : selectedFocusMeta.en.name
                              : lang === 'ha'
                                ? 'Zaɓi fanni'
                                : 'Choose focus track'}
                          </span>
                        </div>
                      </div>

                      {/* Smooth Live Completion Bar */}
                      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={false}
                          animate={{ scaleX: Math.max(0.06, progress.percent / 100) }}
                          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                          className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#C89524] via-[#F5D072] to-emerald-400"
                        />
                      </div>
                    </div>

                    {/* Desktop-Only Editorial Member Benefits */}
                    <div className="mt-6 hidden space-y-3 border-t border-white/10 pt-5 lg:block">
                      <div className="flex items-start gap-3">
                        <span className="font-mono text-xs font-bold text-[#DFB44A] tabular-nums">
                          01.
                        </span>
                        <p className="text-xs leading-relaxed text-slate-300">
                          {lang === 'ha'
                            ? 'Lambar Mamba ɗaya don shiga dukkan shirye-shiryen jihohin Arewa 19.'
                            : 'One verified Member ID unlocks quick applications across all 19 Northern states.'}
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="font-mono text-xs font-bold text-[#DFB44A] tabular-nums">
                          02.
                        </span>
                        <p className="text-xs leading-relaxed text-slate-300">
                          {lang === 'ha'
                            ? 'Bibiyar matsayin neman shiri kai tsaye tare da sanarwa nan take.'
                            : 'Real-time application stage tracking and instant status updates.'}
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="font-mono text-xs font-bold text-[#DFB44A] tabular-nums">
                          03.
                        </span>
                        <p className="text-xs leading-relaxed text-slate-300">
                          {lang === 'ha'
                            ? `Haɗu da matasa ${existingMembersCount > 0 ? `${existingMembersCount}+` : ''} masu burin ci gaba a Ilimi, Ƙirƙira, Fasaha, da Kasuwanci.`
                            : `Join ${existingMembersCount > 0 ? `${existingMembersCount}+ registered youth` : 'fellow Northern youth'} across Education, Innovation, Technology, and Entrepreneurship.`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </aside>

              {/* RIGHT PANEL: Interactive 3-Step Onboarding Studio */}
              <section className="lg:col-span-7">
                <div
                  ref={formCardRef}
                  className="rounded-3xl border border-[#071224]/12 bg-white p-5 pb-0 shadow-[0_14px_40px_rgba(7,18,36,0.06)] sm:p-8 sm:pb-0 lg:p-9 lg:pb-0"
                >
                  {/* Stepper Navigation */}
                  <nav
                    aria-label={
                      lang === 'ha' ? 'Matakan rajista' : 'Registration steps'
                    }
                    className="grid grid-cols-3 gap-2 border-b border-slate-200 pb-5"
                  >
                    {steps.map((item) => {
                      const isActive = step === item.id;
                      const isCompleted = step > item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => goToStep(item.id)}
                          aria-current={isActive ? 'step' : undefined}
                          className={`relative flex min-h-[52px] flex-col items-start justify-center rounded-2xl border px-3 py-2 text-left transition-all sm:px-4 ${
                            isActive
                              ? 'border-[#071224] bg-[#071224] text-white'
                              : isCompleted
                                ? 'border-emerald-200 bg-emerald-50/70 text-[#071224] hover:border-emerald-300'
                                : 'border-slate-200 bg-[#F9F8F4] text-slate-500 hover:border-slate-300 hover:text-[#071224]'
                          }`}
                        >
                          <span className="flex w-full items-center justify-between font-mono text-[11px] font-bold tabular-nums">
                            <span
                              className={
                                isActive
                                  ? 'text-[#F5D072]'
                                  : isCompleted
                                    ? 'text-emerald-700'
                                    : 'text-slate-400'
                              }
                            >
                              {item.number}
                            </span>
                            {isCompleted && (
                              <Check
                                className="h-3.5 w-3.5 text-emerald-600"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                          <span className="mt-0.5 block w-full truncate font-display text-xs font-bold sm:text-sm">
                            <span className="sm:hidden">{item.shortLabel}</span>
                            <span className="hidden sm:inline">{item.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </nav>

                  {/* Top Inline Step Traversal Bar — Always Above the Fold on Steps 2 & 3 */}
                  <div className="mt-4 flex items-center justify-between gap-3">
                    {step > 1 ? (
                      <button
                        type="button"
                        data-testid="create-profile-top-prev-btn"
                        onClick={handlePrevStep}
                        aria-label={stepBackMeta.ariaLabel}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F9F8F4] px-3 py-1.5 font-display text-xs font-bold text-[#071224] transition-colors hover:border-[#071224]/35 hover:bg-slate-100 active:scale-[0.98]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5 text-[#996D0F]" aria-hidden="true" />
                        <span>{stepBackMeta.buttonLabel}</span>
                      </button>
                    ) : (
                      <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#996D0F] uppercase">
                        {lang === 'ha' ? 'Mataki na 1 cikin 3' : 'Step 01 of 03'}
                      </span>
                    )}

                    <span className="font-mono text-[11px] font-semibold text-slate-400 tabular-nums">
                      0{step} / 03
                    </span>
                  </div>

                  {/* Form Content */}
                  <form onSubmit={handleSubmit} noValidate className="mt-4">
                    <AnimatePresence mode="wait" initial={false}>
                      {step === 1 && (
                        <motion.div
                          key="step-1"
                          initial={{ opacity: 0, x: stepDirection * 18 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: stepDirection * -14 }}
                          transition={{ duration: 0.2, ease: STEP_EASE }}
                          className="space-y-5"
                        >
                          <div>
                            <h2 className="font-display text-xl font-extrabold text-[#071224] sm:text-2xl">
                              {lang === 'ha'
                                ? 'Fara da Bayanan Kanka'
                                : 'Start with your personal details'}
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">
                              {lang === 'ha'
                                ? 'Wannan bayani zai bayyana kan katin mambanka na YFI da takardun neman shiri.'
                                : 'These details appear on your YFI Member Pass and pre-fill future programme applications.'}
                            </p>
                          </div>

                          <div>
                            <label
                              htmlFor="reg-fullname"
                              className="block text-sm font-semibold text-[#071224]"
                            >
                              {t.fieldFullName} <span className="text-red-600">*</span>
                            </label>
                            <input
                              id="reg-fullname"
                              type="text"
                              autoComplete="name"
                              value={form.fullName}
                              onChange={(e) => updateField('fullName', e.target.value)}
                              placeholder="e.g., Amina Abdullahi"
                              aria-invalid={Boolean(errors.fullName)}
                              className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 bg-[#FCFBF8] px-4 text-base text-[#071224] transition-colors focus:border-[#071224] focus:bg-white focus:outline-none sm:text-sm"
                            />
                            {errors.fullName && (
                              <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                                {errors.fullName}
                              </p>
                            )}
                          </div>

                          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor="reg-email"
                                className="block text-sm font-semibold text-[#071224]"
                              >
                                {t.fieldEmail} <span className="text-red-600">*</span>
                              </label>
                              <input
                                id="reg-email"
                                type="email"
                                autoComplete="email"
                                value={form.email}
                                onChange={(e) => updateField('email', e.target.value)}
                                placeholder="name@example.com"
                                aria-invalid={Boolean(errors.email)}
                                className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 bg-[#FCFBF8] px-4 text-base text-[#071224] transition-colors focus:border-[#071224] focus:bg-white focus:outline-none sm:text-sm"
                              />
                              {errors.email && (
                                <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                                  {errors.email}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="reg-phone"
                                className="block text-sm font-semibold text-[#071224]"
                              >
                                {t.fieldPhone} <span className="text-red-600">*</span>
                              </label>
                              <input
                                id="reg-phone"
                                type="tel"
                                autoComplete="tel"
                                value={form.phone}
                                onChange={(e) => updateField('phone', e.target.value)}
                                placeholder="+234 803 000 0000"
                                aria-invalid={Boolean(errors.phone)}
                                className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 bg-[#FCFBF8] px-4 text-base text-[#071224] transition-colors focus:border-[#071224] focus:bg-white focus:outline-none sm:text-sm"
                              />
                              {errors.phone && (
                                <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                                  {errors.phone}
                                </p>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {step === 2 && (
                        <motion.div
                          key="step-2"
                          initial={{ opacity: 0, x: stepDirection * 18 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: stepDirection * -14 }}
                          transition={{ duration: 0.2, ease: STEP_EASE }}
                          className="space-y-7"
                        >
                          {/* Northern State Interactive Picker */}
                          <div>
                            <div className="flex flex-wrap items-end justify-between gap-2">
                              <div>
                                <h2 className="font-display text-xl font-extrabold text-[#071224] sm:text-2xl">
                                  {lang === 'ha'
                                    ? 'Zaɓi Jiharka da Fannin Sha’awa'
                                    : 'Choose your Northern state & focus track'}
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                  {lang === 'ha'
                                    ? 'Muna haɗa matasa a dukkan jihohin Arewa 19 da fannoni 4 na ci gaba.'
                                    : 'We tailor programme alerts and fellowship matching to your state and chosen pillar.'}
                                </p>
                              </div>
                            </div>

                            {/* State Controls: Search + Zone Filter */}
                            <div className="mt-5">
                              <div className="flex items-center justify-between gap-2">
                                <label
                                  htmlFor="reg-state-search"
                                  className="text-sm font-semibold text-[#071224]"
                                >
                                  {t.fieldState} <span className="text-red-600">*</span>
                                </label>
                                {selectedStateMeta && (
                                  <span className="font-mono text-xs font-semibold text-[#996D0F]">
                                    {selectedStateMeta.name} · {selectedStateMeta.capital}
                                  </span>
                                )}
                              </div>

                              <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                                <div className="relative flex-1">
                                  <Search
                                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                  />
                                  <input
                                    id="reg-state-search"
                                    type="search"
                                    value={stateSearch}
                                    onChange={(e) => setStateSearch(e.target.value)}
                                    placeholder={
                                      lang === 'ha'
                                        ? 'Nemo jiha ko babban birni...'
                                        : 'Filter 19 states or capital...'
                                    }
                                    className="h-11 w-full rounded-xl border border-slate-300 bg-[#FCFBF8] pr-3.5 pl-10 text-sm text-[#071224] focus:border-[#071224] focus:bg-white focus:outline-none"
                                  />
                                </div>

                                <div
                                  role="group"
                                  aria-label="Filter states by zone"
                                  className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1"
                                >
                                  {(['All', ...NORTHERN_ZONES] as const).map((zone) => {
                                    const active = stateZone === zone;
                                    return (
                                      <button
                                        key={zone}
                                        type="button"
                                        onClick={() => {
                                          triggerHaptic('tap');
                                          setStateZone(zone);
                                        }}
                                        className={`min-h-[36px] shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                                          active
                                            ? 'bg-[#071224] text-white shadow-xs'
                                            : 'text-slate-600 hover:text-[#071224]'
                                        }`}
                                      >
                                        {zone === 'All'
                                          ? lang === 'ha'
                                            ? 'Duka 19'
                                            : 'All 19'
                                          : zone.replace('North-', 'N-')}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Interactive State Grid */}
                              <div className="mt-3 rounded-2xl border border-slate-200/85 bg-[#F7F5EF] p-2.5">
                                <div
                                  role="radiogroup"
                                  aria-label={t.fieldState}
                                  className="grid max-h-[228px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3"
                                >
                                  {filteredStates.map((entry) => {
                                    const selected = form.state === entry.name;
                                    return (
                                      <button
                                        key={entry.name}
                                        type="button"
                                        role="radio"
                                        aria-checked={selected}
                                        onClick={() => {
                                          triggerHaptic('tap');
                                          updateField('state', entry.name);
                                        }}
                                        className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-all active:scale-[0.98] ${
                                          selected
                                            ? 'border-[#C89524] bg-[#071224] text-white shadow-sm'
                                            : 'border-slate-200 bg-white text-[#071224] hover:border-[#071224]/40'
                                        }`}
                                      >
                                        <div className="min-w-0">
                                          <span className="block truncate font-display text-xs font-bold sm:text-sm">
                                            {entry.name}
                                          </span>
                                          <span
                                            className={`block truncate text-[11px] ${
                                              selected ? 'text-[#DFB44A]' : 'text-slate-500'
                                            }`}
                                          >
                                            {entry.capital}
                                          </span>
                                        </div>
                                        {selected ? (
                                          <Check
                                            className="h-4 w-4 shrink-0 text-[#F5D072]"
                                            aria-hidden="true"
                                          />
                                        ) : (
                                          <MapPin
                                            className="h-3.5 w-3.5 shrink-0 text-slate-300"
                                            aria-hidden="true"
                                          />
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                              {errors.state && (
                                <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                                  {errors.state}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* 4 Focus Area Visual Track Cards */}
                          <div className="border-t border-slate-200 pt-6">
                            <p className="text-sm font-semibold text-[#071224]">
                              {t.fieldFocusArea} <span className="text-red-600">*</span>
                            </p>
                            <div
                              role="radiogroup"
                              aria-label={t.fieldFocusArea}
                              className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"
                            >
                              {FOCUS_AREAS.map((area) => {
                                const Icon = FOCUS_ICONS[area.id];
                                const content = lang === 'ha' ? area.ha : area.en;
                                const selected = form.focusArea === area.id;
                                return (
                                  <button
                                    key={area.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() => {
                                      triggerHaptic('tap');
                                      updateField('focusArea', area.id);
                                    }}
                                    className={`group flex min-h-[96px] flex-col justify-between rounded-2xl border p-4 text-left transition-all active:scale-[0.99] ${
                                      selected
                                        ? 'border-[#C89524] bg-[#071224] text-white shadow-md'
                                        : 'border-slate-200 bg-[#FCFBF8] text-[#071224] hover:border-[#071224]/40 hover:bg-white'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="flex items-center gap-2">
                                        <span
                                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                                            selected
                                              ? 'bg-[#DFB44A] text-[#071224]'
                                              : 'bg-[#071224]/8 text-[#071224]'
                                          }`}
                                        >
                                          <Icon className="h-4 w-4" aria-hidden="true" />
                                        </span>
                                        <span className="font-display text-sm font-extrabold">
                                          {area.index} {content.name}
                                        </span>
                                      </span>
                                      {selected && (
                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                        </span>
                                      )}
                                    </div>
                                    <p
                                      className={`mt-2.5 text-xs leading-relaxed ${
                                        selected ? 'text-slate-300' : 'text-slate-600'
                                      }`}
                                    >
                                      {content.headline}
                                    </p>
                                  </button>
                                );
                              })}
                            </div>
                            {errors.focusArea && (
                              <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                                {errors.focusArea}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )}

                      {step === 3 && (
                        <motion.div
                          key="step-3"
                          initial={{ opacity: 0, x: stepDirection * 18 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: stepDirection * -14 }}
                          transition={{ duration: 0.2, ease: STEP_EASE }}
                          className="space-y-6"
                        >
                          <div>
                            <h2 className="font-display text-xl font-extrabold text-[#071224] sm:text-2xl">
                              {lang === 'ha'
                                ? 'Bayyana Burinka kuma Ka Tabbatar'
                                : 'Share your ambition & activate your pass'}
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">
                              {lang === 'ha'
                                ? 'Faɗa mana abin da kake fatan cimmawa ko zaɓi ɗaya daga cikin misalan ƙasa.'
                                : 'Tell us what you want to achieve with YFI, or tap a quick starter below.'}
                            </p>
                          </div>

                          {/* Goal Textarea + Quick Starter Buttons */}
                          <div>
                            <label
                              htmlFor="reg-goal"
                              className="block text-sm font-semibold text-[#071224]"
                            >
                              {t.fieldGoal}
                            </label>
                            <textarea
                              id="reg-goal"
                              rows={4}
                              value={form.goal}
                              onChange={(e) => updateField('goal', e.target.value)}
                              placeholder={t.fieldGoalPlaceholder}
                              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-[#FCFBF8] px-4 py-3 text-base text-[#071224] transition-colors focus:border-[#071224] focus:bg-white focus:outline-none sm:text-sm"
                            />

                            <div className="mt-2.5 flex flex-wrap gap-2">
                              {starterPrompts.map((prompt) => (
                                <button
                                  key={prompt.id}
                                  type="button"
                                  onClick={() => {
                                    triggerHaptic('tap');
                                    updateField('goal', prompt.text);
                                  }}
                                  className="min-h-[36px] rounded-lg border border-slate-200 bg-[#F9F8F4] px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#C89524] hover:bg-[#FAF4DF] hover:text-[#071224] active:scale-95"
                                >
                                  + {prompt.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Clean Unboxed Summary Review */}
                          <div className="rounded-2xl border border-slate-200 bg-[#F9F8F4] p-4 sm:p-5">
                            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                              <span className="font-mono text-xs font-semibold text-slate-500">
                                {lang === 'ha' ? 'Taƙaitaccen Bayani' : 'Profile Summary'}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                {lang === 'ha' ? 'Shirye don Rajista' : 'Ready to activate'}
                              </span>
                            </div>

                            <dl className="mt-3.5 divide-y divide-slate-200/80 text-sm">
                              <div className="flex items-center justify-between gap-4 py-2.5">
                                <dt className="text-slate-500">{t.fieldFullName}</dt>
                                <dd className="flex items-center gap-2 font-semibold text-[#071224]">
                                  <span>{form.fullName}</span>
                                  <button
                                    type="button"
                                    onClick={() => goToStep(1)}
                                    className="text-xs font-semibold text-[#996D0F] underline-offset-2 hover:underline"
                                  >
                                    {lang === 'ha' ? 'Gyara' : 'Edit'}
                                  </button>
                                </dd>
                              </div>
                              <div className="flex items-center justify-between gap-4 py-2.5">
                                <dt className="text-slate-500">{t.fieldEmail}</dt>
                                <dd className="truncate font-medium text-[#071224]">
                                  {form.email}
                                </dd>
                              </div>
                              <div className="flex items-center justify-between gap-4 py-2.5">
                                <dt className="text-slate-500">{t.fieldPhone}</dt>
                                <dd className="font-mono text-xs font-semibold text-[#071224] tabular-nums">
                                  {form.phone}
                                </dd>
                              </div>
                              <div className="flex items-center justify-between gap-4 py-2.5">
                                <dt className="text-slate-500">
                                  {t.fieldState} / {t.fieldFocusArea}
                                </dt>
                                <dd className="flex items-center gap-2 font-semibold text-[#071224]">
                                  <span>
                                    {form.state} ·{' '}
                                    {selectedFocusMeta
                                      ? lang === 'ha'
                                        ? selectedFocusMeta.ha.name
                                        : selectedFocusMeta.en.name
                                      : form.focusArea}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => goToStep(2)}
                                    className="text-xs font-semibold text-[#996D0F] underline-offset-2 hover:underline"
                                  >
                                    {lang === 'ha' ? 'Gyara' : 'Edit'}
                                  </button>
                                </dd>
                              </div>
                            </dl>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Sticky Always-Visible Footer Action Bar */}
                    <div className="sticky bottom-0 z-20 -mx-5 mt-8 flex items-center justify-between gap-3 rounded-b-3xl border-t border-slate-200 bg-white/95 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:-mx-8 sm:px-8 sm:py-5 lg:-mx-9 lg:px-9">
                      {step > 1 ? (
                        <button
                          key="prev-step-btn"
                          type="button"
                          data-testid="create-profile-prev-btn"
                          onClick={handlePrevStep}
                          aria-label={stepBackMeta.ariaLabel}
                          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#071224]/25 bg-white px-4 py-2.5 font-display text-sm font-bold whitespace-nowrap text-[#071224] transition-colors hover:border-[#071224] hover:bg-slate-50 active:scale-[0.98] sm:px-5"
                        >
                          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span className="sm:hidden">{stepBackMeta.shortLabel}</span>
                          <span className="hidden sm:inline">
                            {lang === 'ha' ? 'Koma Baya' : 'Previous Step'}
                          </span>
                        </button>
                      ) : (
                        <button
                          key="cancel-profile-btn"
                          type="button"
                          data-testid="create-profile-cancel-btn"
                          onClick={() => {
                            triggerHaptic('tap');
                            onExitToSite();
                          }}
                          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium whitespace-nowrap text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#071224] active:scale-[0.98] sm:px-5"
                        >
                          <span>{lang === 'ha' ? 'Soke' : 'Cancel'}</span>
                        </button>
                      )}

                      {step < 3 ? (
                        <button
                          key="continue-step-btn"
                          type="button"
                          data-testid="create-profile-next-btn"
                          onClick={(e) => handleNextStep(e)}
                          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#071224] px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap text-white shadow-md transition-all hover:bg-[#132A4F] active:scale-[0.98] sm:flex-none sm:px-7"
                        >
                          <span>
                            {lang === 'ha' ? 'Ci Gaba' : 'Continue'}
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-[#DFB44A]" aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          key="submit-profile-btn"
                          type="submit"
                          data-testid="create-profile-submit-btn"
                          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#E5BC56] to-[#C89524] px-5 py-2.5 font-display text-sm font-extrabold whitespace-nowrap text-[#071224] shadow-lg shadow-[#C89524]/30 transition-all hover:brightness-105 active:scale-[0.98] sm:flex-none sm:px-8"
                        >
                          <span>{t.regSubmit}</span>
                          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
