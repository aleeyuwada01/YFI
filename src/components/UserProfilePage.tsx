import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Copy,
  Edit3,
  FileSearch,
  Fingerprint,
  Loader2,
  Lock,
  Menu,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FOCUS_AREAS, NORTHERN_STATES, YFI_LOGO_PATH, type UIStrings } from '../data/yfiData';
import {
  checkBiometricAvailability,
  loadBiometricLockEnabled,
  maskSensitiveName,
  saveBiometricLockEnabled,
  type BiometricCapability,
} from '../utils/biometricAuth';
import { triggerHaptic } from '../utils/haptics';
import {
  filterOpportunities,
  findApplicationsByQuery,
  formatDeadlineDate,
  getApplicationStageIndex,
  validateProfileForm,
  type ApplicationStatus,
  type FocusAreaId,
  type Language,
  type MemberProfile,
  type Opportunity,
  type OpportunityApplication,
  type ProfileFormInput,
} from '../utils/yfiLogic';
import {
  type BrowserNotificationPermission,
  type NotificationPreferences,
} from '../utils/notifications';
import { BiometricGate } from './BiometricGate';
import { LanguageSwitch } from './LanguageSwitch';
import { NotificationSettingsCard } from './NotificationSettingsCard';

export type ProfileSection = 'profile' | 'applications' | 'track' | 'programmes';

interface UserProfilePageProps {
  t: UIStrings;
  lang: Language;
  initialSection?: ProfileSection;
  initialTrackQuery?: string;
  activeMember: MemberProfile | null;
  applications: OpportunityApplication[];
  opportunities: Opportunity[];
  savedIds: string[];
  notificationPrefs: NotificationPreferences;
  notificationPermission: BrowserNotificationPermission;
  onUpdateNotificationPrefs: (next: NotificationPreferences) => void;
  onEnableBrowserNotifications: () => Promise<void>;
  onSendTestNotification: () => Promise<void>;
  onSelectLanguage: (lang: Language) => void;
  onRegisterMember: (input: ProfileFormInput) => MemberProfile;
  onUpdateMember: (memberId: string, input: ProfileFormInput) => void;
  onSelectOpportunity: (opportunity: Opportunity) => void;
  onToggleSave: (opportunityId: string) => void;
  onWithdrawApplication: (appId: string) => void;
  onExitToSite: () => void;
}

const STAGES_EN = ['Submitted', 'Under Review', 'Shortlisted', 'Decision'] as const;
const STAGES_HA = ['An Aika', 'Ana Nazari', 'An Zaɓa', 'Sakamako'] as const;

export function UserProfilePage({
  t,
  lang,
  initialSection = 'profile',
  initialTrackQuery = '',
  activeMember,
  applications,
  opportunities,
  savedIds,
  notificationPrefs,
  notificationPermission,
  onUpdateNotificationPrefs,
  onEnableBrowserNotifications,
  onSendTestNotification,
  onSelectLanguage,
  onRegisterMember,
  onUpdateMember,
  onSelectOpportunity,
  onToggleSave,
  onWithdrawApplication,
  onExitToSite,
}: UserProfilePageProps) {
  const [activeSection, setActiveSection] = useState<ProfileSection>(initialSection);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(!activeMember);
  const [profileFeedback, setProfileFeedback] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  // Biometric lock protection for sensitive profile data
  const [biometricLockEnabled, setBiometricLockEnabled] = useState<boolean>(() =>
    loadBiometricLockEnabled(),
  );
  const [isBiometricUnlocked, setIsBiometricUnlocked] = useState<boolean>(
    () => !activeMember || !loadBiometricLockEnabled(),
  );
  const [biometricCapability, setBiometricCapability] = useState<BiometricCapability>({
    webAuthnSupported: false,
    platformAuthenticatorAvailable: false,
    mode: 'simulated-biometric',
    labelEn: 'Native Biometric Simulation',
    labelHa: 'Kwaikwayon Biometric Na Wayar',
  });

  // Portal Programmes filter state
  const [progQuery, setProgQuery] = useState('');
  const [progCategory, setProgCategory] = useState<'All' | FocusAreaId>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const [form, setForm] = useState<ProfileFormInput>({
    fullName: activeMember?.fullName ?? '',
    email: activeMember?.email ?? '',
    phone: activeMember?.phone ?? '',
    state: activeMember?.state ?? '',
    focusArea: activeMember?.focusArea ?? '',
    goal: activeMember?.goal ?? '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Tracker search & animated lookup state
  const [trackQuery, setTrackQuery] = useState(initialTrackQuery);
  const [searchedTrackQuery, setSearchedTrackQuery] = useState(initialTrackQuery);
  const [isTrackingLoading, setIsTrackingLoading] = useState(false);
  const [trackingScanStep, setTrackingScanStep] = useState(0);
  const [trackAnimationKey, setTrackAnimationKey] = useState(0);
  const trackTimersRef = useRef<number[]>([]);

  const clearTrackTimers = useCallback(() => {
    trackTimersRef.current.forEach((id) => window.clearTimeout(id));
    trackTimersRef.current = [];
  }, []);

  const runTrackLookup = useCallback(
    (rawQuery: string) => {
      clearTrackTimers();
      const cleaned = rawQuery.trim();
      triggerHaptic('tap');
      setIsTrackingLoading(true);
      setTrackingScanStep(0);

      const t1 = window.setTimeout(() => setTrackingScanStep(1), 220);
      const t2 = window.setTimeout(() => setTrackingScanStep(2), 450);
      const t3 = window.setTimeout(() => {
        setSearchedTrackQuery(cleaned);
        setTrackAnimationKey((prev) => prev + 1);
        setIsTrackingLoading(false);
        triggerHaptic('success');
      }, 720);

      trackTimersRef.current = [t1, t2, t3];
    },
    [clearTrackTimers]
  );

  useEffect(() => {
    return () => clearTrackTimers();
  }, [clearTrackTimers]);

  useEffect(() => {
    let active = true;
    checkBiometricAvailability().then((cap) => {
      if (active) setBiometricCapability(cap);
    });
    return () => {
      active = false;
    };
  }, []);

  const isProfileLocked = Boolean(
    activeMember && biometricLockEnabled && !isBiometricUnlocked,
  );

  const handleToggleBiometricLock = () => {
    const next = !biometricLockEnabled;
    triggerHaptic('toggleSave');
    setBiometricLockEnabled(next);
    saveBiometricLockEnabled(next);
    if (!next) {
      setIsBiometricUnlocked(true);
    }
    setProfileFeedback(
      next
        ? lang === 'ha'
          ? 'An kunna kariyar biometric don shafinka.'
          : 'Biometric profile lock is now enabled for this device.'
        : lang === 'ha'
          ? 'An kashe kariyar biometric.'
          : 'Biometric profile lock has been disabled.',
    );
  };

  const copyText = (key: string, value: string) => {
    triggerHaptic('tap');
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? '' : prev));
    }, 1800);
  };

  const portalFilteredOpportunities = useMemo(() => {
    const base = filterOpportunities(
      opportunities,
      { query: progQuery, category: progCategory },
      lang
    );
    if (!savedOnly) return base;
    return base.filter((opp) => savedIds.includes(opp.id));
  }, [opportunities, progQuery, progCategory, savedOnly, savedIds, lang]);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (initialTrackQuery) {
      setTrackQuery(initialTrackQuery);
      runTrackLookup(initialTrackQuery);
    }
  }, [initialTrackQuery, runTrackLookup]);

  useEffect(() => {
    if (activeMember) {
      setForm({
        fullName: activeMember.fullName,
        email: activeMember.email,
        phone: activeMember.phone,
        state: activeMember.state,
        focusArea: activeMember.focusArea,
        goal: activeMember.goal,
      });
    } else {
      setIsEditingProfile(true);
      setIsBiometricUnlocked(true);
    }
  }, [activeMember]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileSidebarOpen) {
        setMobileSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileSidebarOpen]);

  const handleSaveProfile = (event: FormEvent) => {
    event.preventDefault();
    const result = validateProfileForm(form, lang);
    if (!result.valid) {
      triggerHaptic('error');
      setFormErrors(result.errors);
      return;
    }

    setFormErrors({});
    if (activeMember) {
      onUpdateMember(activeMember.id, form);
      triggerHaptic('success');
      setIsEditingProfile(false);
      setProfileFeedback(
        lang === 'ha'
          ? 'An sabunta bayananka na YFI cikin nasara.'
          : 'Your YFI profile details have been updated.'
      );
    } else {
      const created = onRegisterMember(form);
      triggerHaptic('success');
      setIsBiometricUnlocked(true);
      setIsEditingProfile(false);
      setProfileFeedback(
        lang === 'ha'
          ? `An ƙirƙiri bayananka na YFI (${created.id}).`
          : `Welcome to YFI. Your member profile (${created.id}) is now active.`
      );
    }
  };

  const handleTrackSubmit = (event: FormEvent) => {
    event.preventDefault();
    runTrackLookup(trackQuery);
  };

  const handleTrackFromApplication = (appId: string) => {
    setActiveSection('track');
    setTrackQuery(appId);
    runTrackLookup(appId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stages = lang === 'ha' ? STAGES_HA : STAGES_EN;
  const isSearching = searchedTrackQuery.trim().length > 0;
  const trackedApplications = isSearching
    ? findApplicationsByQuery(applications, searchedTrackQuery)
    : applications;

  const appliedIds = new Set(applications.map((a) => a.opportunityId));

  const navItems: {
    id: ProfileSection;
    index: string;
    label: string;
    icon: typeof User;
    count?: number;
  }[] = [
    {
      id: 'profile',
      index: '01',
      label: lang === 'ha' ? 'Bayanin Mamba' : 'My Profile',
      icon: User,
    },
    {
      id: 'applications',
      index: '02',
      label: lang === 'ha' ? 'Nemowata' : 'My Applications',
      icon: ClipboardCheck,
      count: applications.length,
    },
    {
      id: 'track',
      index: '03',
      label: lang === 'ha' ? 'Bi Diddigin Lamba' : 'Track by Code',
      icon: FileSearch,
    },
    {
      id: 'programmes',
      index: '04',
      label: lang === 'ha' ? 'Damarmaki' : 'Browse Programmes',
      icon: Briefcase,
      count: opportunities.length,
    },
  ];

  const currentNav = navItems.find((item) => item.id === activeSection) ?? navItems[0];

  const getStatusClassName = (status: ApplicationStatus) => {
    switch (status) {
      case 'Accepted':
        return 'text-emerald-800';
      case 'Shortlisted':
        return 'text-blue-800';
      case 'Under Review':
        return 'text-amber-800';
      case 'Not Selected':
        return 'text-rose-800';
      default:
        return 'text-[#071224]';
    }
  };

  const renderApplicationCard = (
    app: OpportunityApplication,
    options?: { animateProgress?: boolean; showTrackTrigger?: boolean }
  ) => {
    const stageIdx = getApplicationStageIndex(app.status);
    const progressPercent = Math.round(((stageIdx + 1) / 4) * 100);
    const isRejected = app.status === 'Not Selected';

    return (
      <motion.article
        key={`${app.id}-${options?.animateProgress ? trackAnimationKey : 'list'}`}
        initial={options?.animateProgress ? { opacity: 0, y: 14 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="border border-[#071224]/20 bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#071224]/12 pb-4">
          <div>
            <p className="font-mono text-xs text-slate-500 tabular-nums">
              <span className="font-bold text-[#071224]">{app.id}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-semibold text-[#996D0F] uppercase">
                {app.opportunityCategory}
              </span>
            </p>
            <h3 className="mt-1 font-display text-lg font-extrabold text-[#071224] sm:text-xl">
              {app.opportunityTitle}
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              {app.fullName} · {app.state} · {app.email}
            </p>
          </div>

          <div className="text-right">
            <span
              data-testid={`app-status-${app.id}`}
              className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase ${getStatusClassName(
                app.status
              )}`}
            >
              {app.status === 'Accepted' ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{app.status}</span>
            </span>
            <p className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums">
              {formatDeadlineDate(app.submittedAt.slice(0, 10), lang)}
            </p>
          </div>
        </div>

        {/* Animated Stage Progress Rail */}
        <div className="mt-4">
          <div className="flex items-center justify-between font-mono text-[10px] font-bold tracking-[0.08em] text-slate-500 uppercase">
            <span>
              {lang === 'ha' ? 'MATSAYIN NAZARI' : 'LIVE REVIEW PROGRESS'}
            </span>
            <span className="text-[#071224] tabular-nums">{progressPercent}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden bg-[#071224]/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className={isRejected ? 'h-full bg-rose-600' : 'h-full bg-[#C89524]'}
            />
          </div>
        </div>

        {/* Architectural 4-Stage Stepper */}
        <ol className="mt-4 grid grid-cols-2 border border-[#071224]/15 sm:grid-cols-4">
          {stages.map((label, idx) => {
            const completed = idx <= stageIdx;
            const isCurrent = idx === stageIdx;
            const isNotSelected = idx === 3 && app.status === 'Not Selected';
            return (
              <li
                key={label}
                className={`relative border-b border-[#071224]/12 p-3 sm:border-r sm:border-b-0 sm:last:border-r-0 ${
                  isNotSelected
                    ? 'bg-rose-50 text-rose-900'
                    : completed
                      ? 'bg-[#FAF4DF] text-[#071224]'
                      : 'bg-[#FAF9F6] text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="block font-mono text-[10px] font-bold">
                    0{idx + 1}
                  </span>
                  {isCurrent && (
                    <span
                      aria-hidden="true"
                      className="relative flex h-2.5 w-2.5"
                    >
                      <span
                        className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                          isNotSelected ? 'bg-rose-500' : 'bg-[#C89524]'
                        }`}
                      />
                      <span
                        className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                          isNotSelected ? 'bg-rose-700' : 'bg-[#996D0F]'
                        }`}
                      />
                    </span>
                  )}
                </div>
                <span className="mt-0.5 block font-display text-xs font-extrabold">
                  {idx === 3 && app.status === 'Accepted'
                    ? 'Accepted'
                    : idx === 3 && app.status === 'Not Selected'
                      ? 'Not Selected'
                      : label}
                </span>
              </li>
            );
          })}
        </ol>

        {app.adminNote && (
          <div className="mt-4 border border-[#071224]/15 bg-[#F3F1EB] p-3.5 text-xs leading-relaxed text-[#071224]">
            <span className="font-mono font-bold text-[#996D0F] uppercase">
              YFI Review Note:{' '}
            </span>
            <span>{app.adminNote}</span>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#071224]/10 pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => copyText(app.id, app.id)}
              className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#071224]/20 bg-[#FAF9F6] px-3 py-1 font-mono text-[11px] font-bold text-[#071224] transition-colors hover:border-[#071224]"
            >
              {copiedKey === app.id ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Copied {app.id}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Tracking ID</span>
                </>
              )}
            </button>

            {options?.showTrackTrigger && (
              <button
                type="button"
                data-testid="track-live-status-btn"
                onClick={() => handleTrackFromApplication(app.id)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#071224] px-3.5 py-1 font-display text-xs font-bold text-white transition-colors hover:bg-[#132A4F]"
              >
                <Activity className="h-3.5 w-3.5 text-[#DFB44A]" aria-hidden="true" />
                <span>
                  {lang === 'ha' ? 'Duba Matsayi' : 'Track status'}
                </span>
              </button>
            )}
          </div>

          {app.status === 'Submitted' && (
            <button
              type="button"
              onClick={() => {
                onWithdrawApplication(app.id);
                setProfileFeedback(`Withdrew application ${app.id}.`);
              }}
              aria-label={`Withdraw application ${app.id}`}
              className="inline-flex min-h-[34px] items-center gap-1.5 border border-red-200 bg-white px-3 py-1 font-display text-xs font-bold text-red-700 transition-colors hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Withdraw</span>
            </button>
          )}
        </div>
      </motion.article>
    );
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#071224] text-white">
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/12 px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full p-[1.5px] ring-1 ring-[#DFB44A]/80">
            <img
              src={YFI_LOGO_PATH}
              alt="Yari Future Initiative crest"
              className="h-full w-full rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-xs font-extrabold tracking-[0.1em] text-white uppercase">
              YFI PORTAL
            </p>
            <p className="truncate font-mono text-[10px] text-[#DFB44A]">
              MEMBER WORKSPACE
            </p>
          </div>
        </div>

        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close member sidebar"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Active Member Mini Summary */}
      <div className="border-b border-white/12 px-5 py-4">
        {activeMember ? (
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#DFB44A] uppercase tabular-nums">
              {activeMember.id}
            </p>
            <p className="mt-1 truncate font-display text-sm font-bold text-white">
              {isProfileLocked
                ? maskSensitiveName(activeMember.fullName)
                : activeMember.fullName}
            </p>
            <p className="truncate text-xs text-slate-400">
              {isProfileLocked
                ? lang === 'ha'
                  ? 'A kulle da Biometric'
                  : 'Locked · Biometric Protected'
                : `${activeMember.state} · ${activeMember.focusArea}`}
            </p>
          </div>
        ) : (
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-slate-400 uppercase">
              GUEST APPLICANT
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Create your YFI profile to pre-fill applications and manage submissions.
            </p>
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav aria-label="Member portal navigation" className="flex-1 overflow-y-auto px-3 py-5">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileSidebarOpen(false);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? 'bg-[#C89524] font-bold text-[#071224]'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate font-display text-xs tracking-[0.04em] uppercase">
                      {item.label}
                    </span>
                  </span>
                  {typeof item.count === 'number' ? (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive ? 'font-bold text-[#071224]' : 'text-slate-400'
                      }`}
                    >
                      {String(item.count).padStart(2, '0')}
                    </span>
                  ) : (
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        isActive ? 'font-bold text-[#071224]' : 'text-slate-500'
                      }`}
                    >
                      {item.index}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Return Button */}
      <div className="shrink-0 border-t border-white/12 p-4">
        <button
          type="button"
          onClick={onExitToSite}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 border border-white/20 px-4 py-2.5 font-display text-xs font-bold text-white transition-colors hover:border-[#DFB44A] hover:text-[#DFB44A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to YFI Website</span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      data-testid="user-profile-page"
      className="flex min-h-screen bg-[#F3F1EB] text-[#071224]"
    >
      {/* Desktop Sidebar */}
      <aside className="hidden w-[264px] shrink-0 border-r border-[#071224]/20 lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex bg-[#071224]/70 backdrop-blur-xs lg:hidden"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileSidebarOpen(false);
            }}
          >
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-[280px] max-w-[85vw] shadow-2xl"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Bar */}
        <header className="pt-safe sticky top-0 z-30 flex h-[54px] items-center justify-between gap-3 border-b border-[#071224]/15 bg-white/95 px-3 backdrop-blur-xl sm:h-16 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open profile menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#071224]/15 bg-[#FAF9F6] text-[#071224] active:scale-90 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-extrabold text-[#071224] sm:hidden">
                {currentNav.label}
              </p>
              <p className="hidden truncate font-mono text-[11px] font-semibold tracking-[0.08em] text-slate-500 uppercase sm:block">
                Member Portal <span aria-hidden="true">/</span>{' '}
                <span className="text-[#071224]">{currentNav.label}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="rounded-full bg-[#071224] p-0.5">
              <LanguageSwitch
                lang={lang}
                onSelectLanguage={onSelectLanguage}
                layoutGroupId="profile-top-lang"
                size="compact"
              />
            </div>

            <button
              type="button"
              onClick={onExitToSite}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full border border-[#071224]/25 bg-white px-4 py-2 font-display text-xs font-bold whitespace-nowrap text-[#071224] transition-colors hover:border-[#071224] hover:bg-[#071224] hover:text-white sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>YFI Website</span>
            </button>
          </div>
        </header>

        {/* Native Mobile Horizontal Segmented Tab Switcher */}
        {!isProfileLocked && (
          <div
            data-testid="mobile-profile-tabs"
            role="tablist"
            aria-label="Member portal sections"
            className="no-scrollbar momentum-scroll sticky top-[54px] z-20 flex items-center gap-1.5 overflow-x-auto border-b border-[#071224]/12 bg-white/95 px-3 py-2 backdrop-blur-md lg:hidden"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    triggerHaptic('tap');
                    setActiveSection(item.id);
                  }}
                  className={`relative inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 font-display text-xs font-bold whitespace-nowrap transition-colors active:scale-95 ${
                    isActive
                      ? 'text-[#F5D072]'
                      : 'border border-[#071224]/12 bg-[#FAF9F6] text-[#071224]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="profile-mobile-tab-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#071224] shadow-xs"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                  <span className="relative z-10">{item.label}</span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span
                      className={`relative z-10 rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none tabular-nums ${
                        isActive
                          ? 'bg-[#DFB44A] text-[#071224]'
                          : 'bg-[#071224]/10 text-[#071224]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 pt-5 pb-24 sm:px-6 sm:py-8 md:pb-10 lg:px-8 lg:py-10">
          {/* Section Header */}
          {!isProfileLocked && (
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#071224]/20 pb-6">
              <div>
                <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#996D0F] uppercase">
                  {currentNav.index} · YFI MEMBER &amp; APPLICANT PORTAL
                </p>
                <h1 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#071224] sm:text-4xl">
                  {currentNav.label}
                </h1>
              </div>
              {activeMember && (
                <p className="font-mono text-xs font-bold text-[#071224] tabular-nums">
                  {activeMember.id} · {activeMember.state}
                </p>
              )}
            </div>
          )}

          {profileFeedback && (
            <div
              role="status"
              className="mt-6 flex items-center justify-between gap-3 border border-emerald-700/25 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>{profileFeedback}</span>
              </div>
              <button
                type="button"
                onClick={() => setProfileFeedback('')}
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* 01. MY PROFILE */}
          {isProfileLocked && activeMember ? (
            <BiometricGate
              lang={lang}
              member={activeMember}
              capability={biometricCapability}
              onUnlocked={(method) => {
                setIsBiometricUnlocked(true);
                setProfileFeedback(
                  lang === 'ha'
                    ? 'An buɗe bayanan sirrinka cikin nasara.'
                    : method === 'webauthn'
                      ? 'Verified via device biometrics. Sensitive profile details unlocked.'
                      : method === 'passcode'
                        ? 'Verified via device passcode. Sensitive profile details unlocked.'
                        : 'Biometric verification passed. Sensitive profile details unlocked.',
                );
              }}
            />
          ) : null}

          {!isProfileLocked && activeSection === 'profile' && (
            <div className="mt-8 space-y-6">
              {activeMember && !isEditingProfile ? (
                <>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Iconic Gold YFI Digital Membership Plate (Echoing Landing Page Hero) */}
                  <div
                    data-testid="member-identity-plate"
                    className="flex flex-col justify-between bg-gradient-to-br from-[#DFB44A] via-[#C89524] to-[#B68216] p-6 text-[#071224] sm:p-8 lg:col-span-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#071224]/75 uppercase">
                          YFI DIGITAL MEMBER PASS
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <p className="font-mono text-lg font-extrabold text-[#071224] tabular-nums">
                            {activeMember.id}
                          </p>
                          <button
                            type="button"
                            onClick={() => copyText('member-id', activeMember.id)}
                            aria-label="Copy member ID"
                            className="inline-flex h-7 items-center gap-1 rounded-full bg-[#071224]/12 px-2.5 font-mono text-[10px] font-bold text-[#071224] transition-colors hover:bg-[#071224] hover:text-white"
                          >
                            {copiedKey === 'member-id' ? (
                              <>
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>COPIED</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                <span>COPY</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[#071224] p-0.5">
                        <img
                          src={YFI_LOGO_PATH}
                          alt="Yari Future Initiative crest"
                          className="h-full w-full rounded-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    </div>

                    <div className="mt-10 border-t border-[#071224]/20 pt-5">
                      <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#071224] sm:text-3xl">
                        {activeMember.fullName}
                      </h2>
                      <p className="mt-1 font-mono text-xs font-bold tracking-[0.06em] text-[#071224]/85 uppercase">
                        {activeMember.state} State · {activeMember.focusArea}
                      </p>
                    </div>
                  </div>

                  {/* Structured Profile Details & Activity */}
                  <div className="flex flex-col justify-between border border-[#071224]/20 bg-white p-6 sm:p-8 lg:col-span-7">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#071224]/12 pb-4">
                        <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#996D0F] uppercase">
                          <UserCheck className="h-4 w-4" aria-hidden="true" />
                          <span>Verified Local Profile</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(true)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#071224]/25 px-3.5 py-1.5 font-display text-xs font-bold text-[#071224] hover:border-[#071224] hover:bg-[#071224] hover:text-white"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit Profile</span>
                        </button>
                      </div>

                      <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <dt className="font-mono text-[10.5px] font-bold tracking-[0.1em] text-slate-500 uppercase">
                            Email Address
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-[#071224]">
                            {activeMember.email}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10.5px] font-bold tracking-[0.1em] text-slate-500 uppercase">
                            Phone Number
                          </dt>
                          <dd className="mt-1 font-mono text-sm text-[#071224] tabular-nums">
                            {activeMember.phone}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10.5px] font-bold tracking-[0.1em] text-slate-500 uppercase">
                            Northern State
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-[#071224]">
                            {activeMember.state}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10.5px] font-bold tracking-[0.1em] text-slate-500 uppercase">
                            Primary Focus Area
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-[#071224]">
                            {activeMember.focusArea}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="font-mono text-[10.5px] font-bold tracking-[0.1em] text-slate-500 uppercase">
                            Ambition &amp; Goal
                          </dt>
                          <dd className="mt-1 text-sm leading-relaxed text-slate-700">
                            {activeMember.goal ||
                              'No ambition statement added yet. Click Edit Profile to share your focus.'}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-7 flex flex-wrap gap-3 border-t border-[#071224]/12 pt-5">
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('tap');
                          setActiveSection('programmes');
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#071224] px-5 py-2.5 font-display text-xs font-bold text-white hover:bg-[#132A4F]"
                      >
                        <span>Browse &amp; Apply</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('tap');
                          setActiveSection('applications');
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#071224]/25 bg-white px-5 py-2.5 font-display text-xs font-bold text-[#071224] hover:border-[#071224]"
                      >
                        <span>View My Applications ({applications.length})</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Native Device Privacy & Biometric Lock Card */}
                <section
                  data-testid="biometric-settings-card"
                  aria-label="Biometric Profile Protection Settings"
                  className="rounded-2xl border border-[#071224]/18 bg-white p-5 shadow-xs sm:rounded-none sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#071224] text-[#F5D072]">
                        <Fingerprint className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-sm font-extrabold text-[#071224] sm:text-base">
                            {lang === 'ha'
                              ? 'Kariyar Biometric Ta Shafi'
                              : 'Biometric Profile Lock'}
                          </h3>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF4DF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#996D0F]">
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {lang === 'ha'
                                ? biometricCapability.labelHa
                                : biometricCapability.labelEn}
                            </span>
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {lang === 'ha'
                            ? 'Yana buƙatar tabbatarwar Face ID ko zanen yatsa kafin buɗe bayanan sirrinka da neman shirye-shirye.'
                            : 'Require Face ID, Touch ID, or native biometric verification before revealing your personal details and applications.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={biometricLockEnabled}
                        data-testid="biometric-lock-toggle"
                        onClick={handleToggleBiometricLock}
                        className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors ${
                          biometricLockEnabled
                            ? 'border-[#C89524] bg-[#071224]'
                            : 'border-slate-300 bg-slate-200'
                        }`}
                      >
                        <span className="sr-only">
                          {lang === 'ha'
                            ? 'Kunna ko kashe kariyar biometric'
                            : 'Toggle biometric profile lock'}
                        </span>
                        <span
                          className={`inline-block h-6 w-6 transform rounded-full shadow-sm transition-transform ${
                            biometricLockEnabled
                              ? 'translate-x-7 bg-[#DFB44A]'
                              : 'translate-x-1 bg-white'
                          }`}
                        />
                      </button>

                      {biometricLockEnabled && (
                        <button
                          type="button"
                          data-testid="lock-profile-now-btn"
                          onClick={() => {
                            triggerHaptic('tap');
                            setIsBiometricUnlocked(false);
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#071224]/20 bg-[#FAF9F6] px-4 py-1.5 font-display text-xs font-bold text-[#071224] transition-colors hover:border-[#071224] hover:bg-[#071224] hover:text-white active:scale-95"
                        >
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {lang === 'ha' ? 'Kulle Yanzu' : 'Lock Profile Now'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </section>
                </>
              ) : (
                <form
                  onSubmit={handleSaveProfile}
                  noValidate
                  className="max-w-2xl border border-[#071224]/20 bg-white p-6 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-[#071224]/12 pb-4">
                    <div>
                      <h2 className="font-display text-xl font-extrabold text-[#071224]">
                        {activeMember ? 'Update Your YFI Profile' : t.regModalTitle}
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">{t.regModalSubtitle}</p>
                    </div>
                    {activeMember && (
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="text-xs font-semibold text-slate-500 hover:text-[#071224]"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div className="mt-5 space-y-4">
                    <div>
                      <label
                        htmlFor="portal-fullname"
                        className="block font-mono text-[11px] font-bold text-slate-600 uppercase"
                      >
                        {t.fieldFullName} <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="portal-fullname"
                        type="text"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="e.g., Amina Abdullahi"
                        className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 text-base text-[#071224] sm:text-sm"
                      />
                      {formErrors.fullName && (
                        <p role="alert" className="mt-1 text-xs text-red-700">
                          {formErrors.fullName}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="portal-email"
                          className="block font-mono text-[11px] font-bold text-slate-600 uppercase"
                        >
                          {t.fieldEmail} <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="portal-email"
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="name@example.com"
                          className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 text-base text-[#071224] sm:text-sm"
                        />
                        {formErrors.email && (
                          <p role="alert" className="mt-1 text-xs text-red-700">
                            {formErrors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="portal-phone"
                          className="block font-mono text-[11px] font-bold text-slate-600 uppercase"
                        >
                          {t.fieldPhone} <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="portal-phone"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="+234 803 000 0000"
                          className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 text-base text-[#071224] sm:text-sm"
                        />
                        {formErrors.phone && (
                          <p role="alert" className="mt-1 text-xs text-red-700">
                            {formErrors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="portal-state"
                          className="block font-mono text-[11px] font-bold text-slate-600 uppercase"
                        >
                          {t.fieldState} <span className="text-red-600">*</span>
                        </label>
                        <select
                          id="portal-state"
                          value={form.state}
                          onChange={(e) => setForm({ ...form, state: e.target.value })}
                          className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 text-base text-[#071224] sm:text-sm"
                        >
                          <option value="">{t.fieldStatePlaceholder}</option>
                          {NORTHERN_STATES.map((stateName) => (
                            <option key={stateName} value={stateName}>
                              {stateName}
                            </option>
                          ))}
                        </select>
                        {formErrors.state && (
                          <p role="alert" className="mt-1 text-xs text-red-700">
                            {formErrors.state}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="portal-focus"
                          className="block font-mono text-[11px] font-bold text-slate-600 uppercase"
                        >
                          {t.fieldFocusArea} <span className="text-red-600">*</span>
                        </label>
                        <select
                          id="portal-focus"
                          value={form.focusArea}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              focusArea: e.target.value as FocusAreaId | '',
                            })
                          }
                          className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 text-base text-[#071224] sm:text-sm"
                        >
                          <option value="">Select focus area</option>
                          {FOCUS_AREAS.map((area) => (
                            <option key={area.id} value={area.id}>
                              {lang === 'ha' ? area.ha.name : area.en.name}
                            </option>
                          ))}
                        </select>
                        {formErrors.focusArea && (
                          <p role="alert" className="mt-1 text-xs text-red-700">
                            {formErrors.focusArea}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="portal-goal"
                        className="block font-mono text-[11px] font-bold text-slate-600 uppercase"
                      >
                        {t.fieldGoal}
                      </label>
                      <textarea
                        id="portal-goal"
                        rows={3}
                        value={form.goal}
                        onChange={(e) => setForm({ ...form, goal: e.target.value })}
                        placeholder={t.fieldGoalPlaceholder}
                        className="mt-1.5 w-full border border-[#071224]/25 bg-[#FAF9F6] p-3 text-base text-[#071224] sm:text-sm"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#071224] px-7 py-2.5 font-display text-sm font-bold text-white transition-colors hover:bg-[#132A4F]"
                      >
                        <Save className="h-4 w-4" aria-hidden="true" />
                        <span>{activeMember ? 'Save Profile Changes' : t.regSubmit}</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Push Notification Alerts Settings */}
              <NotificationSettingsCard
                lang={lang}
                activeMember={activeMember}
                prefs={notificationPrefs}
                permission={notificationPermission}
                onUpdatePrefs={onUpdateNotificationPrefs}
                onEnableBrowserNotifications={onEnableBrowserNotifications}
                onSendTestNotification={onSendTestNotification}
              />
            </div>
          )}

          {/* 02. MY APPLICATIONS */}
          {!isProfileLocked && activeSection === 'applications' && (
            <div className="mt-8 space-y-5">
              {applications.length === 0 ? (
                <div className="border border-dashed border-[#071224]/25 bg-white p-10 text-center">
                  <p className="text-sm text-slate-600">{t.trackEmptyDevice}</p>
                  <button
                    type="button"
                    onClick={() => setActiveSection('programmes')}
                    className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#071224] px-6 py-2.5 font-display text-xs font-bold text-white hover:bg-[#132A4F]"
                  >
                    <span>Browse Programmes</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div data-testid="my-applications-list" className="space-y-4">
                  {applications.map((app) =>
                    renderApplicationCard(app, {
                      animateProgress: false,
                      showTrackTrigger: true,
                    })
                  )}
                </div>
              )}
            </div>
          )}

          {/* 03. TRACK BY CODE */}
          {!isProfileLocked && activeSection === 'track' && (
            <div className="mt-8 space-y-6">
              <div className="border border-[#071224]/20 bg-white p-6">
                <p className="text-sm text-slate-600">{t.trackAppSubtitle}</p>
                <form
                  onSubmit={handleTrackSubmit}
                  className="mt-4 flex flex-col gap-3 sm:flex-row"
                >
                  <div className="relative flex-1">
                    <label htmlFor="track-application-input" className="sr-only">
                      {t.trackAppPlaceholder}
                    </label>
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="track-application-input"
                      type="text"
                      value={trackQuery}
                      onChange={(e) => {
                        setTrackQuery(e.target.value);
                        if (!e.target.value.trim()) setSearchedTrackQuery('');
                      }}
                      placeholder={t.trackAppPlaceholder}
                      className="h-12 w-full border border-[#071224]/25 bg-[#FAF9F6] pr-4 pl-10 text-base text-[#071224] focus:border-[#071224] focus:bg-white focus:outline-none sm:text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isTrackingLoading}
                    data-testid="track-status-submit-btn"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#071224] px-6 font-display text-sm font-bold text-white transition-colors hover:bg-[#132A4F] disabled:opacity-75"
                  >
                    {isTrackingLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#DFB44A]" aria-hidden="true" />
                    ) : (
                      <FileSearch className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {isTrackingLoading
                        ? lang === 'ha'
                          ? 'Ana Bincikawa...'
                          : 'Checking Status...'
                        : t.trackAppButton}
                    </span>
                  </button>
                </form>
              </div>

              <AnimatePresence mode="wait">
                {isTrackingLoading ? (
                  <motion.div
                    key="track-scanner"
                    data-testid="track-status-loading"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="relative overflow-hidden border border-[#071224]/25 bg-[#071224] p-6 text-white sm:p-8"
                  >
                    {/* Sweeping gold scan bar */}
                    <motion.div
                      aria-hidden="true"
                      initial={{ x: '-100%' }}
                      animate={{ x: '220%' }}
                      transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                      className="pointer-events-none absolute top-0 left-0 h-1 w-1/2 bg-gradient-to-r from-transparent via-[#DFB44A] to-transparent"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#DFB44A]/50 bg-[#132A4F]">
                          <span className="absolute inset-0 animate-ping rounded-full border border-[#DFB44A]/40" />
                          <Sparkles className="h-5 w-5 text-[#DFB44A]" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#DFB44A] uppercase">
                            {lang === 'ha'
                              ? 'BINCIKEN RAJISTAR YFI'
                              : 'YFI LIVE REGISTRY LOOKUP'}
                          </p>
                          <p className="mt-1 font-display text-base font-extrabold text-white sm:text-lg">
                            {trackingScanStep === 0 &&
                              (lang === 'ha'
                                ? 'Ana haɗawa da rajistar neman dama...'
                                : 'Connecting to YFI applications registry...')}
                            {trackingScanStep === 1 &&
                              (lang === 'ha'
                                ? 'Ana tabbatar da lambar bin diddigi...'
                                : 'Verifying tracking reference & applicant profile...')}
                            {trackingScanStep === 2 &&
                              (lang === 'ha'
                                ? 'Ana sabunta matakin nazari...'
                                : 'Syncing live 4-stage review pipeline...')}
                          </p>
                        </div>
                      </div>

                      {trackQuery.trim() && (
                        <span className="border border-[#DFB44A]/40 bg-white/5 px-3 py-1 font-mono text-xs font-bold text-[#DFB44A] tabular-nums">
                          {trackQuery.trim()}
                        </span>
                      )}
                    </div>

                    {/* Pulsing 4-stage verification shimmer */}
                    <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {stages.map((label, idx) => {
                        const lit = idx <= trackingScanStep + 1;
                        return (
                          <div
                            key={label}
                            className={`border px-3 py-2.5 transition-colors duration-200 ${
                              lit
                                ? 'border-[#DFB44A]/50 bg-white/10 text-white'
                                : 'border-white/10 bg-white/[0.03] text-white/40'
                            }`}
                          >
                            <span className="block font-mono text-[10px] font-bold text-[#DFB44A]">
                              0{idx + 1}
                            </span>
                            <span className="mt-0.5 block font-display text-xs font-bold">
                              {label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : trackedApplications.length === 0 ? (
                  <motion.div
                    key="track-empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="border border-dashed border-[#071224]/25 bg-white p-10 text-center text-sm text-slate-600"
                  >
                    {isSearching ? t.trackNoResults : t.trackEmptyDevice}
                  </motion.div>
                ) : (
                  <motion.div
                    key={`track-results-${trackAnimationKey}`}
                    data-testid="tracker-results-list"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    {trackedApplications.map((app) =>
                      renderApplicationCard(app, {
                        animateProgress: true,
                        showTrackTrigger: false,
                      })
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* 04. BROWSE PROGRAMMES INSIDE MEMBER PORTAL */}
          {!isProfileLocked && activeSection === 'programmes' && (
            <div className="mt-8 space-y-5">
              {/* Portal Programme Search, Category & Saved Filter Bar */}
              <div className="grid grid-cols-1 border border-[#071224]/20 bg-white sm:grid-cols-12">
                <div className="relative border-b border-[#071224]/15 sm:col-span-6 sm:border-r sm:border-b-0">
                  <label htmlFor="portal-prog-search" className="sr-only">
                    Search programmes
                  </label>
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="portal-prog-search"
                    type="search"
                    value={progQuery}
                    onChange={(e) => setProgQuery(e.target.value)}
                    placeholder="Search programmes, skills, or keywords..."
                    className="h-12 w-full bg-transparent pr-4 pl-10 text-base text-[#071224] placeholder:text-slate-400 focus:bg-[#FAF9F6] focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="relative border-b border-[#071224]/15 sm:col-span-3 sm:border-r sm:border-b-0">
                  <label htmlFor="portal-prog-category" className="sr-only">
                    Filter programmes by focus area
                  </label>
                  <select
                    id="portal-prog-category"
                    value={progCategory}
                    onChange={(e) =>
                      setProgCategory(e.target.value as 'All' | FocusAreaId)
                    }
                    className="h-12 w-full appearance-none bg-transparent pr-9 pl-3.5 font-display text-xs font-bold text-[#071224] focus:bg-[#FAF9F6] focus:outline-none"
                  >
                    <option value="All">{t.allCategories}</option>
                    {FOCUS_AREAS.map((area) => (
                      <option key={area.id} value={area.id}>
                        {lang === 'ha' ? area.ha.name : area.en.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                </div>

                <div className="flex items-center justify-center p-1.5 sm:col-span-3">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      setSavedOnly((prev) => !prev);
                    }}
                    aria-pressed={savedOnly}
                    className={`inline-flex h-9 w-full items-center justify-center gap-1.5 px-3 font-display text-xs font-bold transition-colors ${
                      savedOnly
                        ? 'bg-[#071224] text-white'
                        : 'bg-[#FAF9F6] text-[#071224] hover:bg-[#F3F1EB]'
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${savedOnly ? 'fill-current text-[#DFB44A]' : ''}`}
                      aria-hidden="true"
                    />
                    <span>Saved ({savedIds.length})</span>
                  </button>
                </div>
              </div>

              {portalFilteredOpportunities.length === 0 ? (
                <div className="border border-dashed border-[#071224]/25 bg-white p-10 text-center">
                  <p className="text-sm text-slate-600">
                    {savedOnly
                      ? 'You have not bookmarked any opportunities yet. Click the bookmark icon on any programme to save it here.'
                      : 'No programmes match your search filter.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setProgQuery('');
                      setProgCategory('All');
                      setSavedOnly(false);
                    }}
                    className="mt-4 inline-flex min-h-[40px] items-center rounded-full bg-[#071224] px-5 py-2 font-display text-xs font-bold text-white hover:bg-[#132A4F]"
                  >
                    Show all programmes
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {portalFilteredOpportunities.map((opp, idx) => {
                    const isApplied = appliedIds.has(opp.id);
                    const isSaved = savedIds.includes(opp.id);
                    return (
                      <article
                        key={opp.id}
                        className="flex flex-col justify-between border border-[#071224]/20 bg-white p-6"
                      >
                        <div>
                          <div className="flex items-center justify-between border-b border-[#071224]/10 pb-3 font-mono text-[11px] text-slate-500">
                            <span>
                              <span className="font-bold text-[#996D0F] uppercase">
                                {opp.category}
                              </span>{' '}
                              · {opp.status}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onToggleSave(opp.id)}
                                aria-pressed={isSaved}
                                aria-label={
                                  isSaved
                                    ? `Remove '${opp.title}' from saved`
                                    : `Save '${opp.title}'`
                                }
                                className={`inline-flex h-7 w-7 items-center justify-center border transition-colors ${
                                  isSaved
                                    ? 'border-[#C89524] bg-[#FAF4DF] text-[#996D0F]'
                                    : 'border-[#071224]/15 bg-white text-slate-500 hover:border-[#071224]'
                                }`}
                              >
                                <Bookmark
                                  className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                                  aria-hidden="true"
                                />
                              </button>
                              <span className="tabular-nums">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                            </div>
                          </div>
                          <h3 className="mt-4 font-display text-xl font-extrabold text-[#071224]">
                            {opp.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            {opp.summary}
                          </p>
                        </div>

                        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#071224]/12 pt-4">
                          <span className="font-mono text-xs text-slate-600 tabular-nums">
                            {t.deadlinePrefix}: {formatDeadlineDate(opp.deadline, lang)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectOpportunity(opp)}
                            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 font-display text-xs font-bold transition-colors ${
                              isApplied
                                ? 'border border-emerald-700/30 bg-emerald-50 text-emerald-900'
                                : 'bg-[#071224] text-white hover:bg-[#C89524] hover:text-[#071224]'
                            }`}
                          >
                            {isApplied ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Applied</span>
                              </>
                            ) : (
                              <>
                                <span>{t.viewOpportunity}</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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
          )}
        </main>
      </div>
    </div>
  );
}
