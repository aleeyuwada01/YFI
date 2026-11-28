import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Download,
  ExternalLink,
  Eye,
  FileDown,
  Image,
  ImagePlus,
  LayoutDashboard,
  LayoutGrid,
  List,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  Newspaper,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  FOCUS_AREAS,
  HERO_IMAGE_PATH,
  NETWORK_IMAGE_PATH,
  NORTHERN_STATES,
  TECH_WORKSHOP_IMAGE_PATH,
  YFI_LOGO_PATH,
  type UIStrings,
} from '../data/yfiData';
import { triggerHaptic } from '../utils/haptics';
import {
  VALID_APPLICATION_STATUSES,
  VALID_NEWS_CATEGORIES,
  buildCsvContent,
  countApplicationsByStatus,
  filterAdminApplications,
  filterAdminMembers,
  formatDeadlineDate,
  getApplicationStageIndex,
  validateAdminOpportunity,
  validateGalleryItem,
  validateNewsItem,
  validateSiteUpdate,
  verifyAdminPasscode,
  type AdminGalleryInput,
  type AdminNewsInput,
  type AdminOpportunityInput,
  type AdminSiteUpdateInput,
  type ApplicationStatus,
  type FocusAreaId,
  type GalleryItem,
  type Language,
  type MemberProfile,
  type NewsCategory,
  type NewsItem,
  type Opportunity,
  type OpportunityApplication,
  type OpportunityStatus,
  type PlatformStats,
  type SiteSettings,
} from '../utils/yfiLogic';
import { AdminAnalyticsCharts } from './AdminAnalyticsCharts';
import { AdminApplicationDetailModal } from './AdminApplicationDetailModal';
import { LanguageSwitch } from './LanguageSwitch';

export type AdminSection =
  | 'overview'
  | 'news'
  | 'gallery'
  | 'siteUpdates'
  | 'applications'
  | 'opportunities'
  | 'members';

interface AdminDashboardPageProps {
  isAuthenticated: boolean;
  t: UIStrings;
  lang: Language;
  stats: PlatformStats;
  members: MemberProfile[];
  opportunities: Opportunity[];
  applications: OpportunityApplication[];
  news: NewsItem[];
  gallery: GalleryItem[];
  siteSettings: SiteSettings;
  onSelectLanguage: (lang: Language) => void;
  onAuthenticate: (authenticated: boolean) => void;
  onExitToSite: () => void;
  onAddNews: (input: AdminNewsInput) => void;
  onDeleteNews: (id: string) => void;
  onAddGalleryItem: (input: AdminGalleryInput) => void;
  onDeleteGalleryItem: (id: string) => void;
  onUpdateSiteBanner: (patch: {
    bannerEnabled: boolean;
    bannerTag: string;
    bannerMessage: string;
    contactEmail: string;
  }) => void;
  onAddSiteUpdate: (input: AdminSiteUpdateInput) => void;
  onDeleteSiteUpdate: (id: string) => void;
  onUpdateApplicationStatus: (
    appId: string,
    status: ApplicationStatus,
    adminNote: string
  ) => void;
  onAddOpportunity: (input: AdminOpportunityInput) => void;
  onDeleteOpportunity: (id: string) => void;
  onDeleteMember: (memberId: string) => void;
  onClearMembers: () => void;
}

const TODAY_ISO = '2026-11-28';

const DEFAULT_NEW_OPP: AdminOpportunityInput = {
  title: '',
  category: 'Technology',
  status: 'Open',
  deadline: '2027-04-30',
  location: 'All 19 Northern States',
  summary: '',
  eligibility: 'Open to young people across the 19 Northern states.',
};

const DEFAULT_NEW_NEWS: AdminNewsInput = {
  title: '',
  category: 'Announcement',
  date: TODAY_ISO,
  summary: '',
  content: '',
};

const DEFAULT_NEW_GALLERY: AdminGalleryInput = {
  title: '',
  caption: '',
  location: 'Kano · Northern Nigeria',
  date: TODAY_ISO,
  imageUrl: HERO_IMAGE_PATH,
};

const DEFAULT_NEW_SITE_UPDATE: AdminSiteUpdateInput = {
  title: '',
  message: '',
  date: TODAY_ISO,
};

const PRESET_GALLERY_IMAGES = [
  { label: 'Youth Innovation Hub', url: HERO_IMAGE_PATH },
  { label: 'Tech & Solar Lab', url: TECH_WORKSHOP_IMAGE_PATH },
  { label: 'Founders Seminar', url: NETWORK_IMAGE_PATH },
];

export function AdminDashboardPage({
  isAuthenticated,
  t,
  lang,
  stats,
  members,
  opportunities,
  applications,
  news,
  gallery,
  siteSettings,
  onSelectLanguage,
  onAuthenticate,
  onExitToSite,
  onAddNews,
  onDeleteNews,
  onAddGalleryItem,
  onDeleteGalleryItem,
  onUpdateSiteBanner,
  onAddSiteUpdate,
  onDeleteSiteUpdate,
  onUpdateApplicationStatus,
  onAddOpportunity,
  onDeleteOpportunity,
  onDeleteMember,
  onClearMembers,
}: AdminDashboardPageProps) {
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Applications Search, Filter & Detail View Mode state
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [appStateFilter, setAppStateFilter] = useState<'All' | string>('All');
  const [appViewMode, setAppViewMode] = useState<'cards' | 'list'>('cards');
  const [detailApplicationId, setDetailApplicationId] = useState<string | null>(null);
  const [exportingPdfKey, setExportingPdfKey] = useState<string | null>(null);

  // Members Search & Filter state
  const [memberSearch, setMemberSearch] = useState('');
  const [memberStateFilter, setMemberStateFilter] = useState<'All' | string>('All');
  const [memberFocusFilter, setMemberFocusFilter] = useState<'All' | FocusAreaId>('All');

  // Forms
  const [newNews, setNewNews] = useState<AdminNewsInput>(DEFAULT_NEW_NEWS);
  const [newsErrors, setNewsErrors] = useState<Record<string, string>>({});

  const [newGallery, setNewGallery] = useState<AdminGalleryInput>(DEFAULT_NEW_GALLERY);
  const [galleryErrors, setGalleryErrors] = useState<Record<string, string>>({});

  const [bannerEnabled, setBannerEnabled] = useState(siteSettings.bannerEnabled);
  const [bannerTag, setBannerTag] = useState(siteSettings.bannerTag);
  const [bannerMessage, setBannerMessage] = useState(siteSettings.bannerMessage);
  const [contactEmail, setContactEmail] = useState(siteSettings.contactEmail);
  const [newUpdate, setNewUpdate] = useState<AdminSiteUpdateInput>(
    DEFAULT_NEW_SITE_UPDATE
  );
  const [updateErrors, setUpdateErrors] = useState<Record<string, string>>({});

  const [appNotes, setAppNotes] = useState<Record<string, string>>({});
  const [appStatuses, setAppStatuses] = useState<Record<string, ApplicationStatus>>({});

  const [newOpp, setNewOpp] = useState<AdminOpportunityInput>(DEFAULT_NEW_OPP);
  const [oppErrors, setOppErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setBannerEnabled(siteSettings.bannerEnabled);
    setBannerTag(siteSettings.bannerTag);
    setBannerMessage(siteSettings.bannerMessage);
    setContactEmail(siteSettings.contactEmail);
  }, [siteSettings]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileSidebarOpen) {
        setMobileSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileSidebarOpen]);

  const applicationStatusCounts = useMemo(
    () => countApplicationsByStatus(applications),
    [applications]
  );

  const filteredApplications = useMemo(
    () =>
      filterAdminApplications(applications, {
        query: appSearch,
        status: appStatusFilter,
        state: appStateFilter,
      }),
    [applications, appSearch, appStatusFilter, appStateFilter]
  );

  const filteredMembers = useMemo(
    () =>
      filterAdminMembers(members, {
        query: memberSearch,
        state: memberStateFilter,
        focusArea: memberFocusFilter,
      }),
    [members, memberSearch, memberStateFilter, memberFocusFilter]
  );

  const hasAppFilters =
    appSearch.trim().length > 0 || appStatusFilter !== 'All' || appStateFilter !== 'All';
  const hasMemberFilters =
    memberSearch.trim().length > 0 ||
    memberStateFilter !== 'All' ||
    memberFocusFilter !== 'All';

  const triggerCsvDownload = (filename: string, csvContent: string) => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportMembersCsv = () => {
    const csv = buildCsvContent(
      ['Profile ID', 'Full Name', 'State', 'Focus Area', 'Email', 'Phone', 'Goal'],
      filteredMembers.map((m) => [
        m.id,
        m.fullName,
        m.state,
        m.focusArea,
        m.email,
        m.phone,
        m.goal,
      ])
    );
    triggerCsvDownload('yfi-registered-members.csv', csv);
    setFeedback(`Exported ${filteredMembers.length} member record(s) to CSV.`);
  };

  const handleExportApplicationsCsv = () => {
    const csv = buildCsvContent(
      ['Reference ID', 'Applicant', 'State', 'Email', 'Programme', 'Category', 'Status', 'Submitted'],
      filteredApplications.map((a) => [
        a.id,
        a.fullName,
        a.state,
        a.email,
        a.opportunityTitle,
        a.opportunityCategory,
        a.status,
        a.submittedAt.slice(0, 10),
      ])
    );
    triggerCsvDownload('yfi-applications.csv', csv);
    setFeedback(`Exported ${filteredApplications.length} application record(s) to CSV.`);
  };

  const handleExportBatchApplicationsPdf = async () => {
    if (exportingPdfKey || filteredApplications.length === 0) return;
    triggerHaptic('tap');
    setExportingPdfKey('batch');
    try {
      const { exportApplicationsSummaryPdf } = await import(
        '../utils/applicationPdfExport'
      );
      const filename = await exportApplicationsSummaryPdf(filteredApplications);
      triggerHaptic('success');
      setFeedback(
        `Exported branded PDF summary (${filteredApplications.length} applications → ${filename}).`
      );
    } finally {
      setExportingPdfKey(null);
    }
  };

  const handleExportSingleApplicationPdf = async (app: OpportunityApplication) => {
    if (exportingPdfKey) return;
    triggerHaptic('tap');
    setExportingPdfKey(app.id);
    try {
      const { exportSingleApplicationPdf } = await import(
        '../utils/applicationPdfExport'
      );
      const filename = await exportSingleApplicationPdf(app);
      triggerHaptic('success');
      setFeedback(`Exported branded PDF dossier (${filename}).`);
    } finally {
      setExportingPdfKey(null);
    }
  };

  const detailApplication = useMemo(
    () => applications.find((a) => a.id === detailApplicationId) ?? null,
    [applications, detailApplicationId]
  );

  const getAppStatusBadgeClasses = (status: ApplicationStatus) => {
    switch (status) {
      case 'Accepted':
        return 'border-emerald-700/25 bg-emerald-50 text-emerald-900';
      case 'Shortlisted':
        return 'border-blue-700/25 bg-blue-50 text-blue-900';
      case 'Under Review':
        return 'border-[#C89524]/45 bg-[#FAF4DF] text-[#996D0F]';
      case 'Not Selected':
        return 'border-rose-700/25 bg-rose-50 text-rose-900';
      default:
        return 'border-[#071224]/20 bg-[#F3F1EB] text-[#071224]';
    }
  };

  const handleLogin = (event: FormEvent) => {
    event.preventDefault();
    if (!passcode.trim()) {
      setLoginError(
        lang === 'ha'
          ? 'Da fatan a shigar da lambar sirri.'
          : 'Please enter the admin passcode.'
      );
      return;
    }
    if (!verifyAdminPasscode(passcode)) {
      setLoginError(
        lang === 'ha'
          ? 'Lambar sirri ba daidai ba ce. Gwada YFI2026.'
          : 'Invalid passcode. Use YFI2026 for this preview.'
      );
      return;
    }
    setLoginError('');
    setPasscode('');
    onAuthenticate(true);
  };

  const handleNewsSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateNewsItem(newNews);
    if (!validation.valid) {
      setNewsErrors(validation.errors);
      return;
    }
    const createdTitle = newNews.title.trim();
    onAddNews(newNews);
    setNewNews(DEFAULT_NEW_NEWS);
    setNewsErrors({});
    setFeedback(`Published news article “${createdTitle}”.`);
  };

  const handleGalleryUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewGallery((prev) => ({ ...prev, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGallerySubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateGalleryItem(newGallery);
    if (!validation.valid) {
      setGalleryErrors(validation.errors);
      return;
    }
    const createdTitle = newGallery.title.trim();
    onAddGalleryItem(newGallery);
    setNewGallery(DEFAULT_NEW_GALLERY);
    setGalleryErrors({});
    setFeedback(`Added gallery photograph “${createdTitle}”.`);
  };

  const handleSaveSiteBanner = (event: FormEvent) => {
    event.preventDefault();
    onUpdateSiteBanner({
      bannerEnabled,
      bannerTag: bannerTag.trim() || 'SITE UPDATE',
      bannerMessage: bannerMessage.trim(),
      contactEmail: contactEmail.trim() || 'info@yarifutureinitiative.org',
    });
    setFeedback('Live site announcement banner and contact settings updated.');
  };

  const handleSiteUpdateSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateSiteUpdate(newUpdate);
    if (!validation.valid) {
      setUpdateErrors(validation.errors);
      return;
    }
    const title = newUpdate.title.trim();
    onAddSiteUpdate(newUpdate);
    setNewUpdate(DEFAULT_NEW_SITE_UPDATE);
    setUpdateErrors({});
    setFeedback(`Posted site update “${title}”.`);
  };

  const handleAddOpportunitySubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateAdminOpportunity(newOpp);
    if (!validation.valid) {
      setOppErrors(validation.errors);
      return;
    }
    const createdTitle = newOpp.title.trim();
    onAddOpportunity(newOpp);
    setNewOpp(DEFAULT_NEW_OPP);
    setOppErrors({});
    setFeedback(`Added “${createdTitle}” to Explore opportunities.`);
  };

  const navItems: {
    id: AdminSection;
    index: string;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    { id: 'overview', index: '01', label: 'Overview', icon: LayoutDashboard },
    { id: 'news', index: '02', label: t.adminTabNews, icon: Newspaper, count: news.length },
    { id: 'gallery', index: '03', label: t.adminTabGallery, icon: Image, count: gallery.length },
    {
      id: 'siteUpdates',
      index: '04',
      label: t.adminTabSiteUpdates,
      icon: Megaphone,
      count: siteSettings.updates.length,
    },
    {
      id: 'applications',
      index: '05',
      label: t.adminTabApplications,
      icon: ClipboardList,
      count: applications.length,
    },
    {
      id: 'opportunities',
      index: '06',
      label: t.adminTabOpportunities,
      icon: Briefcase,
      count: opportunities.length,
    },
    {
      id: 'members',
      index: '07',
      label: t.adminTabMembers,
      icon: Users,
      count: members.length,
    },
  ];

  const currentNav = navItems.find((item) => item.id === activeSection) ?? navItems[0];

  // FULL-PAGE ARCHITECTURAL ADMIN SIGN-IN SCREEN
  if (!isAuthenticated) {
    return (
      <div
        data-testid="admin-login-page"
        className="grid min-h-screen grid-cols-1 bg-[#F3F1EB] text-[#071224] lg:grid-cols-12"
      >
        {/* Left Swiss Editorial Navy Column */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#071224] p-6 text-white sm:p-10 lg:col-span-6 lg:p-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-2"
          >
            <div className="border-r border-white/10" />
            <div />
          </div>

          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full p-[2px] ring-1 ring-[#DFB44A]/80">
                <img
                  src={YFI_LOGO_PATH}
                  alt="Yari Future Initiative official crest"
                  className="h-full w-full rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <p className="font-display text-xs font-extrabold tracking-[0.12em] text-white uppercase">
                  {t.brandName}
                </p>
                <p className="font-mono text-[10px] text-[#DFB44A]">
                  ADMINISTRATION WORKSPACE
                </p>
              </div>
            </div>

            <LanguageSwitch
              lang={lang}
              onSelectLanguage={onSelectLanguage}
              layoutGroupId="admin-login-lang"
              size="compact"
            />
          </div>

          <div className="relative my-12 lg:my-0">
            <p className="font-mono text-xs font-bold tracking-[0.16em] text-[#DFB44A] uppercase">
              NORTHERN NIGERIA · PLATFORM OPERATIONS
            </p>
            <h1
              className="mt-4 font-display font-extrabold tracking-[-0.04em] text-white text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)', lineHeight: 0.96 }}
            >
              Manage YFI Content, Gallery &amp; Applicants.
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
              Publish regional news, curate the photo gallery, control homepage site updates,
              publish opportunities, and review youth applications across all 19 Northern states.
            </p>

            <div className="mt-8 grid grid-cols-2 border border-white/15 bg-white/[0.03] sm:grid-cols-3">
              <div className="border-r border-b border-white/15 p-4 sm:border-b-0">
                <p className="font-display text-2xl font-extrabold text-[#DFB44A] tabular-nums">
                  {String(news.length).padStart(2, '0')}
                </p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-slate-300 uppercase">
                  News Stories
                </p>
              </div>
              <div className="border-b border-white/15 p-4 sm:border-r sm:border-b-0">
                <p className="font-display text-2xl font-extrabold text-white tabular-nums">
                  {String(gallery.length).padStart(2, '0')}
                </p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-slate-300 uppercase">
                  Gallery Photos
                </p>
              </div>
              <div className="col-span-2 p-4 sm:col-span-1">
                <p className="font-display text-2xl font-extrabold text-white tabular-nums">
                  {String(applications.length).padStart(2, '0')}
                </p>
                <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-slate-300 uppercase">
                  Applications
                </p>
              </div>
            </div>
          </div>

          <div className="relative flex items-center justify-between border-t border-white/15 pt-5 font-mono text-[11px] text-slate-400">
            <span>EST. 2026 · 19 NORTHERN STATES</span>
            <span>YFI CMS PORTAL</span>
          </div>
        </div>

        {/* Right Clean Swiss Form Column */}
        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6 lg:p-14">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onExitToSite}
              className="inline-flex min-h-[42px] items-center gap-2 border border-[#071224]/20 bg-white px-4 py-2 font-display text-xs font-bold tracking-[0.04em] text-[#071224] uppercase transition-colors hover:border-[#071224] hover:bg-[#071224] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to YFI Website</span>
            </button>
          </div>

          <div className="mx-auto my-12 w-full max-w-md border border-[#071224]/18 bg-white p-7 sm:p-9">
            <div className="flex h-11 w-11 items-center justify-center bg-[#071224] text-[#DFB44A]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>

            <h2 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-[#071224]">
              {t.adminTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {t.adminLoginSubtitle}
            </p>

            <form onSubmit={handleLogin} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-passcode"
                  className="block font-mono text-[11px] font-bold tracking-[0.1em] text-[#071224] uppercase"
                >
                  {t.adminPasscodeLabel}
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder="YFI2026"
                  aria-invalid={Boolean(loginError)}
                  className="mt-2 h-12 w-full border border-[#071224]/25 bg-[#FAF9F6] px-4 text-sm text-[#071224] focus:border-[#071224] focus:bg-white focus:outline-none"
                />
                <p className="mt-2 font-mono text-xs text-slate-500">
                  {t.adminPasscodeHint}
                </p>
                {loginError && (
                  <p role="alert" className="mt-2 text-xs font-semibold text-red-700">
                    {loginError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#071224] px-6 py-3 font-display text-sm font-bold text-white transition-colors hover:bg-[#132A4F]"
              >
                <span>{t.adminSignInBtn}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          <p className="text-center font-mono text-[11px] text-slate-500">
            {t.footerRights}
          </p>
        </div>
      </div>
    );
  }

  // AUTHENTICATED FULL-PAGE ADMIN DASHBOARD WITH SIDEBAR & MOBILE DRAWER
  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#071224] text-white">
      {/* Sidebar Header */}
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
              YFI ADMIN
            </p>
            <p className="truncate font-mono text-[10px] text-[#DFB44A]">
              CMS &amp; OPERATIONS
            </p>
          </div>
        </div>

        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close admin sidebar"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav aria-label="Admin workspace navigation" className="flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
          Workspace
        </p>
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
                    setFeedback('');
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

      {/* Sidebar Footer Utility */}
      <div className="shrink-0 space-y-2 border-t border-white/12 p-4">
        <button
          type="button"
          onClick={onExitToSite}
          className="flex min-h-[42px] w-full items-center justify-between border border-white/20 px-3.5 py-2 font-display text-xs font-bold text-white transition-colors hover:border-[#DFB44A] hover:text-[#DFB44A]"
        >
          <span>View Live Website</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onAuthenticate(false)}
          className="flex min-h-[42px] w-full items-center justify-between px-3.5 py-2 font-display text-xs font-semibold text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-white"
        >
          <span>{t.adminSignOutBtn}</span>
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <div
      data-testid="admin-dashboard-page"
      className="flex min-h-screen bg-[#F3F1EB] text-[#071224]"
    >
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-[264px] shrink-0 border-r border-[#071224]/20 lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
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

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#071224]/15 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open admin navigation menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#071224]/20 bg-[#FAF9F6] text-[#071224] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-mono text-[11px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                YFI Admin <span aria-hidden="true">/</span>{' '}
                <span className="text-[#071224]">{currentNav.label}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="rounded-full bg-[#071224] p-0.5">
              <LanguageSwitch
                lang={lang}
                onSelectLanguage={onSelectLanguage}
                layoutGroupId="admin-top-lang"
                size="compact"
              />
            </div>

            <button
              type="button"
              onClick={onExitToSite}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full border border-[#071224]/25 bg-white px-4 py-2 font-display text-xs font-bold whitespace-nowrap text-[#071224] transition-colors hover:border-[#071224] hover:bg-[#071224] hover:text-white sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Live Site</span>
            </button>
          </div>
        </header>

        {/* Native Mobile Horizontal Admin Section Strip */}
        <div
          data-testid="mobile-admin-tabs"
          role="tablist"
          aria-label="Admin sections"
          className="no-scrollbar momentum-scroll sticky top-16 z-20 flex items-center gap-1.5 overflow-x-auto border-b border-[#071224]/12 bg-white/95 px-3 py-2 backdrop-blur-md lg:hidden"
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
                  setFeedback('');
                }}
                className={`relative inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-xs font-bold whitespace-nowrap transition-colors active:scale-95 ${
                  isActive
                    ? 'text-[#F5D072]'
                    : 'border border-[#071224]/12 bg-[#FAF9F6] text-[#071224]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="admin-mobile-tab-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[#071224] shadow-xs"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative z-10">{item.label}</span>
                {typeof item.count === 'number' && (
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

        {/* Scrollable Workspace Body */}
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          {/* Page Header */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#071224]/20 pb-6">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#996D0F] uppercase">
                SECTION {currentNav.index} · YARI FUTURE INITIATIVE
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#071224] sm:text-4xl">
                {currentNav.label}
              </h1>
            </div>
            <p className="font-mono text-xs text-slate-500 tabular-nums">
              19 Northern States · {stats.statesRepresented} represented
            </p>
          </div>

          {feedback && (
            <div
              role="status"
              className="mt-6 flex items-center justify-between gap-3 border border-emerald-700/25 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>{feedback}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedback('')}
                aria-label="Dismiss message"
                className="text-emerald-800 hover:text-emerald-950"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* 01. OVERVIEW */}
          {activeSection === 'overview' && (
            <div className="mt-8 space-y-8">
              {/* Hairline 4-Column KPI Strip */}
              <div className="grid grid-cols-2 border border-[#071224]/20 bg-white lg:grid-cols-4">
                <div className="border-r border-b border-[#071224]/15 p-5 sm:p-7 lg:border-b-0">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.1em] text-slate-500 uppercase">
                    Registered Members
                  </p>
                  <p className="mt-3 font-display text-4xl font-extrabold text-[#071224] tabular-nums sm:text-5xl">
                    {stats.registeredMembers}
                  </p>
                  <p className="mt-2 font-mono text-xs text-slate-500 tabular-nums">
                    {stats.statesRepresented} / 19 states active
                  </p>
                </div>

                <div className="border-b border-[#071224]/15 p-5 sm:p-7 lg:border-r lg:border-b-0">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.1em] text-slate-500 uppercase">
                    Applications
                  </p>
                  <p className="mt-3 font-display text-4xl font-extrabold text-[#996D0F] tabular-nums sm:text-5xl">
                    {applications.length}
                  </p>
                  <p className="mt-2 font-mono text-xs text-slate-500 tabular-nums">
                    {applications.filter((a) => a.status === 'Shortlisted' || a.status === 'Accepted').length} progressed
                  </p>
                </div>

                <div className="border-r border-[#071224]/15 p-5 sm:p-7">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.1em] text-slate-500 uppercase">
                    Published News
                  </p>
                  <p className="mt-3 font-display text-4xl font-extrabold text-[#071224] tabular-nums sm:text-5xl">
                    {news.length}
                  </p>
                  <p className="mt-2 font-mono text-xs text-slate-500">
                    Live on homepage
                  </p>
                </div>

                <div className="p-5 sm:p-7">
                  <p className="font-mono text-[11px] font-semibold tracking-[0.1em] text-slate-500 uppercase">
                    Gallery Archive
                  </p>
                  <p className="mt-3 font-display text-4xl font-extrabold text-[#071224] tabular-nums sm:text-5xl">
                    {gallery.length}
                  </p>
                  <p className="mt-2 font-mono text-xs text-slate-500">
                    Curated photographs
                  </p>
                </div>
              </div>

              {/* Interactive Recharts Data Visualizations: Growth & 19 Northern States Demographics */}
              <AdminAnalyticsCharts
                members={members}
                applications={applications}
              />

              {/* Quick Management Shortcuts + Live Site Banner Status */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="border border-[#071224]/20 bg-white p-6 lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-[#071224]/12 pb-3">
                    <h2 className="font-display text-base font-extrabold tracking-tight text-[#071224]">
                      Recent Applications Queue
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection('applications')}
                      className="font-mono text-xs font-bold text-[#996D0F] uppercase hover:underline"
                    >
                      Manage all →
                    </button>
                  </div>

                  {applications.length === 0 ? (
                    <p className="py-10 text-center text-sm text-slate-500">
                      No youth applications submitted yet. Submitted applications appear here for status review.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#071224]/10">
                      {applications.slice(0, 4).map((app) => (
                        <div
                          key={app.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-bold text-[#071224]">
                              {app.fullName}{' '}
                              <span className="font-normal text-slate-500">
                                · {app.state}
                              </span>
                            </p>
                            <p className="truncate text-xs text-slate-600">
                              {app.opportunityTitle}
                            </p>
                          </div>
                          <div className="text-right font-mono text-xs tabular-nums">
                            <span className="block font-bold text-[#996D0F]">
                              {app.status}
                            </span>
                            <span className="text-[11px] text-slate-500">{app.id}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-between border border-[#071224]/20 bg-[#071224] p-6 text-white lg:col-span-5">
                  <div>
                    <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#DFB44A] uppercase">
                      LIVE SITE ANNOUNCEMENT
                    </p>
                    <p className="mt-3 font-display text-lg font-bold leading-snug text-white">
                      {siteSettings.bannerEnabled
                        ? siteSettings.bannerMessage
                        : 'Homepage announcement bar is currently disabled.'}
                    </p>
                    <p className="mt-3 font-mono text-xs text-slate-400">
                      Contact: {siteSettings.contactEmail}
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-white/15 pt-5">
                    <button
                      type="button"
                      onClick={() => setActiveSection('news')}
                      className="inline-flex min-h-[42px] items-center justify-center bg-[#C89524] px-3 py-2 font-display text-xs font-bold text-[#071224] transition-colors hover:bg-[#DFB44A]"
                    >
                      Publish News
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('siteUpdates')}
                      className="inline-flex min-h-[42px] items-center justify-center border border-white/25 px-3 py-2 font-display text-xs font-bold text-white transition-colors hover:border-[#DFB44A] hover:text-[#DFB44A]"
                    >
                      Edit Banner
                    </button>
                  </div>
                </div>
              </div>

              {/* Application Pipeline & Regional Reach Snapshot */}
              <div className="border border-[#071224]/20 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#071224]/12 pb-3">
                  <h2 className="font-display text-base font-extrabold tracking-tight text-[#071224]">
                    Application Pipeline by Status
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveSection('members')}
                    className="font-mono text-xs font-bold text-[#996D0F] uppercase hover:underline"
                  >
                    Search Members ({members.length}) →
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {VALID_APPLICATION_STATUSES.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => {
                        setAppStatusFilter(status);
                        setActiveSection('applications');
                      }}
                      className="border border-[#071224]/15 bg-[#FAF9F6] p-4 text-left transition-colors hover:border-[#071224] hover:bg-white"
                    >
                      <p className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-slate-500 uppercase">
                        {status}
                      </p>
                      <p className="mt-2 font-display text-2xl font-extrabold text-[#071224] tabular-nums">
                        {applicationStatusCounts[status]}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 02. NEWS MANAGEMENT */}
          {activeSection === 'news' && (
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleNewsSubmit}
                noValidate
                className="h-fit border border-[#071224]/20 bg-white p-6 lg:col-span-5"
              >
                <h2 className="font-display text-lg font-extrabold text-[#071224]">
                  Publish News Article
                </h2>
                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="admin-news-title"
                      className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                    >
                      Headline
                    </label>
                    <input
                      id="admin-news-title"
                      type="text"
                      value={newNews.title}
                      onChange={(e) =>
                        setNewNews({ ...newNews, title: e.target.value })
                      }
                      placeholder="e.g., Northern Youth Tech Summit Announced"
                      className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 text-sm text-[#071224] focus:border-[#071224] focus:bg-white focus:outline-none"
                    />
                    {newsErrors.title && (
                      <p role="alert" className="mt-1 text-xs text-red-700">
                        {newsErrors.title}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="admin-news-category"
                        className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                      >
                        Category
                      </label>
                      <select
                        id="admin-news-category"
                        value={newNews.category}
                        onChange={(e) =>
                          setNewNews({
                            ...newNews,
                            category: e.target.value as NewsCategory,
                          })
                        }
                        className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3 text-sm text-[#071224]"
                      >
                        {VALID_NEWS_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-news-date"
                        className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                      >
                        Date
                      </label>
                      <input
                        id="admin-news-date"
                        type="date"
                        value={newNews.date}
                        onChange={(e) =>
                          setNewNews({ ...newNews, date: e.target.value })
                        }
                        className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3 text-sm text-[#071224]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-news-summary"
                      className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                    >
                      Summary
                    </label>
                    <textarea
                      id="admin-news-summary"
                      rows={3}
                      value={newNews.summary}
                      onChange={(e) =>
                        setNewNews({ ...newNews, summary: e.target.value })
                      }
                      placeholder="Short summary displayed on the homepage news feed..."
                      className="mt-1.5 w-full border border-[#071224]/25 bg-[#FAF9F6] p-3 text-sm text-[#071224] focus:border-[#071224] focus:bg-white focus:outline-none"
                    />
                    {newsErrors.summary && (
                      <p role="alert" className="mt-1 text-xs text-red-700">
                        {newsErrors.summary}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="admin-news-content"
                      className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                    >
                      Full Article Body (Optional)
                    </label>
                    <textarea
                      id="admin-news-content"
                      rows={3}
                      value={newNews.content}
                      onChange={(e) =>
                        setNewNews({ ...newNews, content: e.target.value })
                      }
                      className="mt-1.5 w-full border border-[#071224]/25 bg-[#FAF9F6] p-3 text-sm text-[#071224] focus:border-[#071224] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#071224] px-5 py-2.5 font-display text-sm font-bold text-white transition-colors hover:bg-[#132A4F]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Publish News</span>
                  </button>
                </div>
              </form>

              <div className="border border-[#071224]/20 bg-white lg:col-span-7">
                <div className="border-b border-[#071224]/15 px-6 py-4">
                  <h2 className="font-display text-base font-extrabold text-[#071224]">
                    Published Articles ({news.length})
                  </h2>
                </div>
                <div className="divide-y divide-[#071224]/12">
                  {news.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-4 p-5"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] text-slate-500">
                          <span className="font-bold text-[#996D0F] uppercase">
                            {item.category}
                          </span>{' '}
                          · {formatDeadlineDate(item.date)}
                        </p>
                        <p className="mt-1 font-display text-base font-bold text-[#071224]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {item.summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteNews(item.id)}
                        aria-label={`Remove news '${item.title}'`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center border border-slate-200 text-slate-500 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 03. GALLERY MANAGEMENT */}
          {activeSection === 'gallery' && (
            <div className="mt-8 space-y-8">
              <form
                onSubmit={handleGallerySubmit}
                noValidate
                className="border border-[#071224]/20 bg-white p-6"
              >
                <h2 className="font-display text-lg font-extrabold text-[#071224]">
                  Add Photograph to YFI Gallery
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="admin-gal-title"
                      className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                    >
                      Photo Title
                    </label>
                    <input
                      id="admin-gal-title"
                      type="text"
                      value={newGallery.title}
                      onChange={(e) =>
                        setNewGallery({ ...newGallery, title: e.target.value })
                      }
                      placeholder="e.g., Maiduguri Clean Energy Hub"
                      className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 text-sm text-[#071224]"
                    />
                    {galleryErrors.title && (
                      <p role="alert" className="mt-1 text-xs text-red-700">
                        {galleryErrors.title}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="admin-gal-location"
                      className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                    >
                      Location / State
                    </label>
                    <input
                      id="admin-gal-location"
                      type="text"
                      value={newGallery.location}
                      onChange={(e) =>
                        setNewGallery({ ...newGallery, location: e.target.value })
                      }
                      className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 text-sm text-[#071224]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="admin-gal-caption"
                      className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                    >
                      Caption
                    </label>
                    <input
                      id="admin-gal-caption"
                      type="text"
                      value={newGallery.caption}
                      onChange={(e) =>
                        setNewGallery({ ...newGallery, caption: e.target.value })
                      }
                      placeholder="Describe the youth event or programme highlight..."
                      className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 text-sm text-[#071224]"
                    />
                    {galleryErrors.caption && (
                      <p role="alert" className="mt-1 text-xs text-red-700">
                        {galleryErrors.caption}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="admin-gal-url"
                      className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                    >
                      Image URL or Preset
                    </label>
                    <input
                      id="admin-gal-url"
                      type="text"
                      value={newGallery.imageUrl}
                      onChange={(e) =>
                        setNewGallery({ ...newGallery, imageUrl: e.target.value })
                      }
                      className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 text-sm text-[#071224]"
                    />
                    <div className="mt-2 flex flex-wrap gap-2">
                      {PRESET_GALLERY_IMAGES.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            setNewGallery((prev) => ({ ...prev, imageUrl: preset.url }))
                          }
                          className="border border-[#071224]/20 bg-[#FAF9F6] px-2.5 py-1 font-mono text-[11px] font-medium text-[#071224] hover:border-[#071224]"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-gal-upload"
                      className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                    >
                      Or Upload Photo File
                    </label>
                    <input
                      id="admin-gal-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleGalleryUpload}
                      className="mt-1.5 block w-full border border-[#071224]/25 bg-[#FAF9F6] p-2.5 text-xs text-slate-600"
                    />
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#071224] px-6 py-2.5 font-display text-sm font-bold text-white transition-colors hover:bg-[#132A4F]"
                  >
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>Add to Gallery</span>
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {gallery.map((item) => (
                  <div
                    key={item.id}
                    className="overflow-hidden border border-[#071224]/20 bg-white"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="aspect-[16/10] w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex items-start justify-between gap-3 p-4">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] font-semibold text-[#996D0F] uppercase">
                          {item.location} · {formatDeadlineDate(item.date)}
                        </p>
                        <p className="mt-1 truncate font-display text-sm font-bold text-[#071224]">
                          {item.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                          {item.caption}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteGalleryItem(item.id)}
                        aria-label={`Remove photo '${item.title}'`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center border border-slate-200 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 04. SITE UPDATES */}
          {activeSection === 'siteUpdates' && (
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleSaveSiteBanner}
                className="h-fit border border-[#071224]/20 bg-white p-6 lg:col-span-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-extrabold text-[#071224]">
                    Homepage Announcement Banner
                  </h2>
                  <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs font-semibold text-[#071224]">
                    <input
                      type="checkbox"
                      checked={bannerEnabled}
                      onChange={(e) => setBannerEnabled(e.target.checked)}
                      className="h-4 w-4"
                    />
                    <span>Active</span>
                  </label>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="admin-banner-tag"
                      className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                    >
                      Banner Label
                    </label>
                    <input
                      id="admin-banner-tag"
                      type="text"
                      value={bannerTag}
                      onChange={(e) => setBannerTag(e.target.value)}
                      className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 text-sm text-[#071224]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-banner-message"
                      className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                    >
                      Announcement Text
                    </label>
                    <textarea
                      id="admin-banner-message"
                      rows={3}
                      value={bannerMessage}
                      onChange={(e) => setBannerMessage(e.target.value)}
                      className="mt-1.5 w-full border border-[#071224]/25 bg-[#FAF9F6] p-3 text-sm text-[#071224]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-contact-email"
                      className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                    >
                      Official Contact Email
                    </label>
                    <input
                      id="admin-contact-email"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="mt-1.5 h-11 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3.5 text-sm text-[#071224]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#071224] px-5 py-2.5 font-display text-sm font-bold text-white hover:bg-[#132A4F]"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Save Site Banner</span>
                  </button>
                </div>
              </form>

              <div className="space-y-6 lg:col-span-6">
                <form
                  onSubmit={handleSiteUpdateSubmit}
                  noValidate
                  className="border border-[#071224]/20 bg-white p-6"
                >
                  <h2 className="font-display text-lg font-extrabold text-[#071224]">
                    Post Noticeboard Update
                  </h2>
                  <div className="mt-4 space-y-3.5">
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="admin-update-title"
                          className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                        >
                          Title
                        </label>
                        <input
                          id="admin-update-title"
                          type="text"
                          value={newUpdate.title}
                          onChange={(e) =>
                            setNewUpdate({ ...newUpdate, title: e.target.value })
                          }
                          placeholder="e.g., Shortlist Review Timeline"
                          className="mt-1 h-10 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3 text-sm"
                        />
                        {updateErrors.title && (
                          <p role="alert" className="mt-1 text-xs text-red-700">
                            {updateErrors.title}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="admin-update-date"
                          className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                        >
                          Date
                        </label>
                        <input
                          id="admin-update-date"
                          type="date"
                          value={newUpdate.date}
                          onChange={(e) =>
                            setNewUpdate({ ...newUpdate, date: e.target.value })
                          }
                          className="mt-1 h-10 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-update-msg"
                        className="block font-mono text-[11px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                      >
                        Message
                      </label>
                      <textarea
                        id="admin-update-msg"
                        rows={2}
                        value={newUpdate.message}
                        onChange={(e) =>
                          setNewUpdate({ ...newUpdate, message: e.target.value })
                        }
                        className="mt-1 w-full border border-[#071224]/25 bg-[#FAF9F6] p-3 text-sm"
                      />
                      {updateErrors.message && (
                        <p role="alert" className="mt-1 text-xs text-red-700">
                          {updateErrors.message}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#C89524] px-5 py-2 font-display text-xs font-bold text-[#071224] hover:bg-[#DFB44A]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Post Site Update</span>
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-[#071224]/12 border border-[#071224]/20 bg-white">
                  {siteSettings.updates.map((upd) => (
                    <div
                      key={upd.id}
                      className="flex items-start justify-between gap-4 p-4"
                    >
                      <div>
                        <p className="font-mono text-[11px] text-slate-500">
                          {formatDeadlineDate(upd.date)}
                        </p>
                        <p className="mt-0.5 font-display text-sm font-bold text-[#071224]">
                          {upd.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">{upd.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteSiteUpdate(upd.id)}
                        aria-label={`Remove site update '${upd.title}'`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 05. APPLICATIONS REVIEW */}
          {activeSection === 'applications' && (
            <div className="mt-8 space-y-5">
              {/* Architectural Search & Filter Toolbar */}
              <div
                data-testid="admin-applications-filter-bar"
                className="border border-[#071224]/20 bg-white"
              >
                <div className="grid grid-cols-1 border-b border-[#071224]/15 md:grid-cols-12">
                  {/* Search input */}
                  <div className="relative border-b border-[#071224]/15 md:col-span-5 md:border-r md:border-b-0">
                    <label htmlFor="admin-apps-search" className="sr-only">
                      Search applications by applicant, tracking code, programme, or state
                    </label>
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-apps-search"
                      type="search"
                      value={appSearch}
                      onChange={(e) => setAppSearch(e.target.value)}
                      placeholder="Search applicant, YFI-APP code, programme, or state..."
                      className="h-12 w-full bg-transparent pr-9 pl-10 text-sm text-[#071224] placeholder:text-slate-400 focus:bg-[#FAF9F6] focus:outline-none"
                    />
                    {appSearch && (
                      <button
                        type="button"
                        onClick={() => setAppSearch('')}
                        aria-label="Clear application search"
                        className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-slate-500 hover:text-[#071224]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Status dropdown */}
                  <div className="relative border-b border-[#071224]/15 md:col-span-4 md:border-r md:border-b-0">
                    <label htmlFor="admin-apps-status-filter" className="sr-only">
                      Filter applications by status
                    </label>
                    <select
                      id="admin-apps-status-filter"
                      value={appStatusFilter}
                      onChange={(e) =>
                        setAppStatusFilter(e.target.value as 'All' | ApplicationStatus)
                      }
                      className="h-12 w-full appearance-none bg-transparent pr-9 pl-3.5 font-display text-sm font-bold text-[#071224] focus:bg-[#FAF9F6] focus:outline-none"
                    >
                      <option value="All">
                        All statuses ({applicationStatusCounts.All})
                      </option>
                      {VALID_APPLICATION_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st} ({applicationStatusCounts[st]})
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500"
                      aria-hidden="true"
                    />
                  </div>

                  {/* State dropdown */}
                  <div className="relative md:col-span-3">
                    <label htmlFor="admin-apps-state-filter" className="sr-only">
                      Filter applications by Northern state
                    </label>
                    <select
                      id="admin-apps-state-filter"
                      value={appStateFilter}
                      onChange={(e) => setAppStateFilter(e.target.value)}
                      className="h-12 w-full appearance-none bg-transparent pr-9 pl-3.5 font-display text-sm font-bold text-[#071224] focus:bg-[#FAF9F6] focus:outline-none"
                    >
                      <option value="All">All 19 states</option>
                      {NORTHERN_STATES.map((stateName) => (
                        <option key={stateName} value={stateName}>
                          {stateName}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Quick Status Filter Tabs + Result Count & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F6] px-3 py-2.5">
                  <div className="flex flex-wrap items-center gap-1">
                    {(['All', ...VALID_APPLICATION_STATUSES] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setAppStatusFilter(status)}
                        aria-pressed={appStatusFilter === status}
                        className={`min-h-[34px] px-3 py-1 font-display text-xs font-bold whitespace-nowrap transition-colors tabular-nums ${
                          appStatusFilter === status
                            ? 'bg-[#071224] text-white'
                            : 'text-slate-600 hover:bg-white hover:text-[#071224]'
                        }`}
                      >
                        {status} ({applicationStatusCounts[status]})
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      data-testid="admin-apps-count"
                      className="font-mono text-xs text-slate-600 tabular-nums"
                    >
                      Showing {filteredApplications.length} of {applications.length}
                    </span>
                    {hasAppFilters && (
                      <button
                        type="button"
                        onClick={() => {
                          setAppSearch('');
                          setAppStatusFilter('All');
                          setAppStateFilter('All');
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1 border border-[#071224]/20 bg-white px-3 py-1 font-display text-xs font-bold text-[#071224] hover:border-[#071224]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                    )}
                    {/* Cards vs List View Mode Switcher */}
                    <div
                      role="group"
                      aria-label="Applications layout mode"
                      className="inline-flex border border-[#071224]/20 bg-white"
                    >
                      <button
                        type="button"
                        data-testid="admin-apps-view-cards"
                        aria-pressed={appViewMode === 'cards'}
                        onClick={() => {
                          triggerHaptic('tap');
                          setAppViewMode('cards');
                        }}
                        className={`inline-flex min-h-[34px] items-center gap-1.5 px-3 py-1 font-display text-xs font-bold transition-colors ${
                          appViewMode === 'cards'
                            ? 'bg-[#071224] text-white'
                            : 'text-slate-600 hover:text-[#071224]'
                        }`}
                      >
                        <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cards</span>
                      </button>
                      <button
                        type="button"
                        data-testid="admin-apps-view-list"
                        aria-pressed={appViewMode === 'list'}
                        onClick={() => {
                          triggerHaptic('tap');
                          setAppViewMode('list');
                        }}
                        className={`inline-flex min-h-[34px] items-center gap-1.5 border-l border-[#071224]/15 px-3 py-1 font-display text-xs font-bold transition-colors ${
                          appViewMode === 'list'
                            ? 'bg-[#071224] text-white'
                            : 'text-slate-600 hover:text-[#071224]'
                        }`}
                      >
                        <List className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>List</span>
                      </button>
                    </div>

                    {filteredApplications.length > 0 && (
                      <>
                        <button
                          type="button"
                          data-testid="admin-export-batch-pdf-btn"
                          disabled={exportingPdfKey === 'batch'}
                          onClick={handleExportBatchApplicationsPdf}
                          className="inline-flex min-h-[34px] items-center gap-1.5 bg-[#071224] px-3.5 py-1 font-display text-xs font-bold text-white transition-colors hover:bg-[#132A4F] disabled:opacity-60"
                        >
                          <FileDown className="h-3.5 w-3.5 text-[#DFB44A]" aria-hidden="true" />
                          <span>
                            {exportingPdfKey === 'batch'
                              ? 'Generating PDF...'
                              : 'Export Branded PDF'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={handleExportApplicationsCsv}
                          className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#071224]/20 bg-white px-3 py-1 font-display text-xs font-bold text-[#071224] hover:border-[#071224] hover:bg-[#071224] hover:text-white"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Export CSV</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {filteredApplications.length === 0 ? (
                <div className="border border-dashed border-[#071224]/25 bg-white p-12 text-center">
                  <p className="text-sm text-slate-600">
                    {hasAppFilters
                      ? 'No applications match your current search or status filters.'
                      : 'No applications submitted yet.'}
                  </p>
                  {hasAppFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setAppSearch('');
                        setAppStatusFilter('All');
                        setAppStateFilter('All');
                      }}
                      className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#071224] px-5 py-2 font-display text-xs font-bold text-white hover:bg-[#132A4F]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset filters</span>
                    </button>
                  )}
                </div>
              ) : appViewMode === 'cards' ? (
                /* DETAIL CARDS VIEW MODE */
                <div
                  data-testid="admin-applications-cards"
                  className="grid grid-cols-1 gap-5 xl:grid-cols-2"
                >
                  {filteredApplications.map((app) => {
                    const currentStatus = appStatuses[app.id] ?? app.status;
                    const currentNote =
                      appNotes[app.id] !== undefined
                        ? appNotes[app.id]
                        : app.adminNote ?? '';
                    const stageIdx = getApplicationStageIndex(app.status);
                    const initials = app.fullName
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part[0]?.toUpperCase() ?? '')
                      .join('');

                    return (
                      <article
                        key={app.id}
                        className="flex flex-col justify-between border border-[#071224]/20 bg-white transition-colors hover:border-[#071224]/45"
                      >
                        <div>
                          {/* Branded Card Header Strip */}
                          <div className="flex items-start justify-between gap-3 border-b border-[#071224]/12 bg-[#FAF9F6] px-5 py-4">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#071224] font-display text-sm font-extrabold text-[#DFB44A]">
                                {initials || 'YF'}
                              </div>
                              <div className="min-w-0">
                                <p className="font-mono text-[11px] font-bold text-[#996D0F] tabular-nums">
                                  {app.id} · {app.opportunityCategory}
                                </p>
                                <h3 className="truncate font-display text-base font-extrabold text-[#071224]">
                                  {app.fullName}
                                </h3>
                              </div>
                            </div>

                            <span
                              className={`shrink-0 border px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase ${getAppStatusBadgeClasses(
                                app.status
                              )}`}
                            >
                              {app.status}
                            </span>
                          </div>

                          {/* Card Body */}
                          <div className="p-5">
                            <p className="font-display text-sm font-extrabold text-[#071224]">
                              {app.opportunityTitle}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[11px] text-slate-600">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-[#996D0F]" aria-hidden="true" />
                                {app.state}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Mail className="h-3 w-3 text-[#996D0F]" aria-hidden="true" />
                                {app.email}
                              </span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Phone className="h-3 w-3 text-[#996D0F]" aria-hidden="true" />
                                {app.phone}
                              </span>
                            </div>

                            {/* Mini 4-Stage Pipeline Indicator */}
                            <div className="mt-4">
                              <div className="flex items-center justify-between font-mono text-[10px] text-slate-500">
                                <span>STAGE 0{stageIdx + 1} / 04</span>
                                <span className="tabular-nums">
                                  {formatDeadlineDate(app.submittedAt.slice(0, 10))}
                                </span>
                              </div>
                              <div className="mt-1.5 grid grid-cols-4 gap-1">
                                {[0, 1, 2, 3].map((step) => (
                                  <div
                                    key={step}
                                    className={`h-1.5 ${
                                      step <= stageIdx
                                        ? app.status === 'Not Selected'
                                          ? 'bg-rose-600'
                                          : 'bg-[#C89524]'
                                        : 'bg-[#071224]/10'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>

                            <p className="mt-4 line-clamp-3 border-l-2 border-[#C89524] bg-[#FAF9F6] px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                              {app.statement}
                            </p>
                          </div>
                        </div>

                        {/* Card Footer: Quick Stage Update + Dossier / PDF Actions */}
                        <div className="border-t border-[#071224]/12 bg-[#FAF9F6] px-5 py-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <select
                                aria-label={`Quick stage for ${app.id}`}
                                value={currentStatus}
                                onChange={(e) =>
                                  setAppStatuses((prev) => ({
                                    ...prev,
                                    [app.id]: e.target.value as ApplicationStatus,
                                  }))
                                }
                                className="h-9 border border-[#071224]/25 bg-white px-2.5 text-xs font-semibold text-[#071224]"
                              >
                                {VALID_APPLICATION_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateApplicationStatus(
                                    app.id,
                                    currentStatus,
                                    currentNote.trim()
                                  );
                                  setFeedback(
                                    `Updated ${app.id} status to ${currentStatus}.`
                                  );
                                }}
                                className="inline-flex h-9 items-center gap-1 bg-[#071224] px-3 font-display text-xs font-bold text-white transition-colors hover:bg-[#132A4F]"
                              >
                                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Save</span>
                              </button>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                data-testid={`open-dossier-${app.id}`}
                                onClick={() => {
                                  triggerHaptic('tap');
                                  setDetailApplicationId(app.id);
                                }}
                                className="inline-flex h-9 items-center gap-1.5 border border-[#071224]/25 bg-white px-3 font-display text-xs font-bold text-[#071224] transition-colors hover:border-[#071224] hover:bg-[#071224] hover:text-white"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>View Dossier</span>
                              </button>
                              <button
                                type="button"
                                data-testid={`export-pdf-${app.id}`}
                                disabled={exportingPdfKey === app.id}
                                onClick={() => handleExportSingleApplicationPdf(app)}
                                aria-label={`Export branded PDF for ${app.id}`}
                                className="inline-flex h-9 items-center gap-1 bg-[#C89524] px-3 font-display text-xs font-bold text-[#071224] transition-colors hover:bg-[#DFB44A] disabled:opacity-60"
                              >
                                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{exportingPdfKey === app.id ? '...' : 'PDF'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                /* CLASSIC LIST VIEW MODE */
                <div data-testid="admin-applications-list" className="space-y-4">
                  {filteredApplications.map((app) => {
                    const currentStatus = appStatuses[app.id] ?? app.status;
                    const currentNote =
                      appNotes[app.id] !== undefined
                        ? appNotes[app.id]
                        : app.adminNote ?? '';

                    return (
                      <div
                        key={app.id}
                        className="border border-[#071224]/20 bg-white p-5 sm:p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#071224]/12 pb-4">
                          <div>
                            <p className="font-mono text-xs font-bold text-[#996D0F] tabular-nums">
                              {app.id} · {app.opportunityCategory}
                            </p>
                            <h3 className="mt-1 font-display text-lg font-extrabold text-[#071224]">
                              {app.opportunityTitle}
                            </h3>
                            <p className="mt-1 text-xs text-slate-600">
                              {app.fullName} · {app.state} · {app.email} · {app.phone}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="mr-2 text-right font-mono text-xs">
                              <span className="font-bold text-[#071224]">
                                Status: {app.status}
                              </span>
                              <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                                {formatDeadlineDate(app.submittedAt.slice(0, 10))}
                              </p>
                            </div>
                            <button
                              type="button"
                              data-testid={`open-dossier-${app.id}`}
                              onClick={() => {
                                triggerHaptic('tap');
                                setDetailApplicationId(app.id);
                              }}
                              className="inline-flex h-9 items-center gap-1.5 border border-[#071224]/25 bg-[#FAF9F6] px-3 font-display text-xs font-bold text-[#071224] transition-colors hover:border-[#071224] hover:bg-[#071224] hover:text-white"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>View Dossier</span>
                            </button>
                            <button
                              type="button"
                              disabled={exportingPdfKey === app.id}
                              onClick={() => handleExportSingleApplicationPdf(app)}
                              className="inline-flex h-9 items-center gap-1 bg-[#C89524] px-3 font-display text-xs font-bold text-[#071224] transition-colors hover:bg-[#DFB44A] disabled:opacity-60"
                            >
                              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{exportingPdfKey === app.id ? '...' : 'PDF'}</span>
                            </button>
                          </div>
                        </div>

                        <p className="mt-4 bg-[#FAF9F6] p-4 text-sm leading-relaxed text-slate-700">
                          {app.statement}
                        </p>

                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
                          <div className="sm:col-span-4">
                            <label
                              htmlFor={`status-${app.id}`}
                              className="block font-mono text-[10.5px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                            >
                              Stage Decision
                            </label>
                            <select
                              id={`status-${app.id}`}
                              value={currentStatus}
                              onChange={(e) =>
                                setAppStatuses((prev) => ({
                                  ...prev,
                                  [app.id]: e.target.value as ApplicationStatus,
                                }))
                              }
                              className="mt-1 h-10 w-full border border-[#071224]/25 bg-white px-3 text-sm text-[#071224]"
                            >
                              {VALID_APPLICATION_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="sm:col-span-5">
                            <label
                              htmlFor={`note-${app.id}`}
                              className="block font-mono text-[10.5px] font-bold tracking-[0.08em] text-slate-600 uppercase"
                            >
                              Official Reviewer Note
                            </label>
                            <input
                              id={`note-${app.id}`}
                              type="text"
                              value={currentNote}
                              onChange={(e) =>
                                setAppNotes((prev) => ({
                                  ...prev,
                                  [app.id]: e.target.value,
                                }))
                              }
                              placeholder="Visible to applicant in their portal..."
                              className="mt-1 h-10 w-full border border-[#071224]/25 bg-white px-3 text-sm text-[#071224]"
                            />
                          </div>

                          <div className="flex items-end sm:col-span-3">
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateApplicationStatus(
                                  app.id,
                                  currentStatus,
                                  currentNote.trim()
                                );
                                setFeedback(
                                  `Updated ${app.id} status to ${currentStatus}.`
                                );
                              }}
                              className="inline-flex h-10 w-full items-center justify-center gap-1.5 bg-[#071224] px-4 font-display text-xs font-bold text-white transition-colors hover:bg-[#132A4F]"
                            >
                              <Save className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Save status</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 06. OPPORTUNITIES */}
          {activeSection === 'opportunities' && (
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleAddOpportunitySubmit}
                noValidate
                className="h-fit border border-[#071224]/20 bg-white p-6 lg:col-span-5"
              >
                <h2 className="font-display text-lg font-extrabold text-[#071224]">
                  {t.adminAddOpportunity}
                </h2>
                <div className="mt-5 space-y-3.5">
                  <div>
                    <label
                      htmlFor="admin-opp-title"
                      className="block font-mono text-[11px] font-bold text-slate-600 uppercase"
                    >
                      Programme title
                    </label>
                    <input
                      id="admin-opp-title"
                      type="text"
                      value={newOpp.title}
                      onChange={(e) => setNewOpp({ ...newOpp, title: e.target.value })}
                      placeholder="e.g., Northern Renewable Energy Youth Lab"
                      className="mt-1 h-10 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3 text-sm"
                    />
                    {oppErrors.title && (
                      <p role="alert" className="mt-1 text-xs text-red-700">
                        {oppErrors.title}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="admin-opp-category"
                        className="block font-mono text-[11px] font-bold text-slate-600 uppercase"
                      >
                        Focus area
                      </label>
                      <div className="relative mt-1">
                        <select
                          id="admin-opp-category"
                          value={newOpp.category}
                          onChange={(e) =>
                            setNewOpp({
                              ...newOpp,
                              category: e.target.value as FocusAreaId,
                            })
                          }
                          className="h-10 w-full appearance-none border border-[#071224]/25 bg-[#FAF9F6] pr-8 pl-3 text-sm"
                        >
                          {FOCUS_AREAS.map((area) => (
                            <option key={area.id} value={area.id}>
                              {area.en.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-opp-status"
                        className="block font-mono text-[11px] font-bold text-slate-600 uppercase"
                      >
                        Status
                      </label>
                      <select
                        id="admin-opp-status"
                        value={newOpp.status}
                        onChange={(e) =>
                          setNewOpp({
                            ...newOpp,
                            status: e.target.value as OpportunityStatus,
                          })
                        }
                        className="mt-1 h-10 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3 text-sm"
                      >
                        <option value="Open">Open</option>
                        <option value="Closing Soon">Closing Soon</option>
                        <option value="Upcoming">Upcoming</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="admin-opp-deadline"
                        className="block font-mono text-[11px] font-bold text-slate-600 uppercase"
                      >
                        Deadline
                      </label>
                      <input
                        id="admin-opp-deadline"
                        type="date"
                        value={newOpp.deadline}
                        onChange={(e) =>
                          setNewOpp({ ...newOpp, deadline: e.target.value })
                        }
                        className="mt-1 h-10 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-opp-location"
                        className="block font-mono text-[11px] font-bold text-slate-600 uppercase"
                      >
                        Coverage
                      </label>
                      <input
                        id="admin-opp-location"
                        type="text"
                        value={newOpp.location}
                        onChange={(e) =>
                          setNewOpp({ ...newOpp, location: e.target.value })
                        }
                        className="mt-1 h-10 w-full border border-[#071224]/25 bg-[#FAF9F6] px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-opp-summary"
                      className="block font-mono text-[11px] font-bold text-slate-600 uppercase"
                    >
                      Description
                    </label>
                    <textarea
                      id="admin-opp-summary"
                      rows={3}
                      value={newOpp.summary}
                      onChange={(e) =>
                        setNewOpp({ ...newOpp, summary: e.target.value })
                      }
                      className="mt-1 w-full border border-[#071224]/25 bg-[#FAF9F6] p-3 text-sm"
                    />
                    {oppErrors.summary && (
                      <p role="alert" className="mt-1 text-xs text-red-700">
                        {oppErrors.summary}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#071224] px-5 py-2.5 font-display text-sm font-bold text-white hover:bg-[#132A4F]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>{t.adminAddOpportunity}</span>
                  </button>
                </div>
              </form>

              <div className="divide-y divide-[#071224]/12 border border-[#071224]/20 bg-white lg:col-span-7">
                {opportunities.map((opp) => (
                  <div
                    key={opp.id}
                    className="flex items-center justify-between gap-4 p-5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold text-[#071224]">
                        {opp.title}
                      </p>
                      <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                        {opp.category} · {opp.status} · {formatDeadlineDate(opp.deadline)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteOpportunity(opp.id)}
                      aria-label={`Remove '${opp.title}'`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 07. REGISTERED MEMBERS */}
          {activeSection === 'members' && (
            <div className="mt-8 space-y-5">
              {/* Architectural Members Search & Filter Bar */}
              <div
                data-testid="admin-members-filter-bar"
                className="border border-[#071224]/20 bg-white"
              >
                <div className="grid grid-cols-1 border-b border-[#071224]/15 md:grid-cols-12">
                  {/* Search by Name, State, ID, or Email */}
                  <div className="relative border-b border-[#071224]/15 md:col-span-5 md:border-r md:border-b-0">
                    <label htmlFor="admin-members-search" className="sr-only">
                      Search members by name, state, ID, or email
                    </label>
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-members-search"
                      type="search"
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder="Search members by name, state, ID, or email..."
                      className="h-12 w-full bg-transparent pr-9 pl-10 text-sm text-[#071224] placeholder:text-slate-400 focus:bg-[#FAF9F6] focus:outline-none"
                    />
                    {memberSearch && (
                      <button
                        type="button"
                        onClick={() => setMemberSearch('')}
                        aria-label="Clear member search"
                        className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-slate-500 hover:text-[#071224]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Filter by Northern State */}
                  <div className="relative border-b border-[#071224]/15 md:col-span-4 md:border-r md:border-b-0">
                    <label htmlFor="admin-members-state-filter" className="sr-only">
                      Filter members by state
                    </label>
                    <select
                      id="admin-members-state-filter"
                      value={memberStateFilter}
                      onChange={(e) => setMemberStateFilter(e.target.value)}
                      className="h-12 w-full appearance-none bg-transparent pr-9 pl-3.5 font-display text-sm font-bold text-[#071224] focus:bg-[#FAF9F6] focus:outline-none"
                    >
                      <option value="All">All 19 Northern states</option>
                      {NORTHERN_STATES.map((stateName) => (
                        <option key={stateName} value={stateName}>
                          {stateName}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500"
                      aria-hidden="true"
                    />
                  </div>

                  {/* Filter by Focus Area */}
                  <div className="relative md:col-span-3">
                    <label htmlFor="admin-members-focus-filter" className="sr-only">
                      Filter members by focus area
                    </label>
                    <select
                      id="admin-members-focus-filter"
                      value={memberFocusFilter}
                      onChange={(e) =>
                        setMemberFocusFilter(e.target.value as 'All' | FocusAreaId)
                      }
                      className="h-12 w-full appearance-none bg-transparent pr-9 pl-3.5 font-display text-sm font-bold text-[#071224] focus:bg-[#FAF9F6] focus:outline-none"
                    >
                      <option value="All">All focus areas</option>
                      {FOCUS_AREAS.map((area) => (
                        <option key={area.id} value={area.id}>
                          {area.en.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Result Counter + Reset / Export / Clear Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F6] px-4 py-2.5">
                  <span
                    data-testid="admin-members-count"
                    className="font-mono text-xs text-slate-600 tabular-nums"
                  >
                    Showing {filteredMembers.length} of {members.length} members
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {hasMemberFilters && (
                      <button
                        type="button"
                        onClick={() => {
                          setMemberSearch('');
                          setMemberStateFilter('All');
                          setMemberFocusFilter('All');
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1 border border-[#071224]/20 bg-white px-3 py-1 font-display text-xs font-bold text-[#071224] hover:border-[#071224]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset filters</span>
                      </button>
                    )}
                    {filteredMembers.length > 0 && (
                      <button
                        type="button"
                        onClick={handleExportMembersCsv}
                        className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#071224]/20 bg-white px-3 py-1 font-display text-xs font-bold text-[#071224] hover:border-[#071224] hover:bg-[#071224] hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Export CSV</span>
                      </button>
                    )}
                    {members.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearMembers}
                        className="inline-flex min-h-[34px] items-center justify-center border border-red-200 bg-white px-3 py-1 font-display text-xs font-bold text-red-700 hover:bg-red-50"
                      >
                        {t.adminClearMembers}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {filteredMembers.length === 0 ? (
                <div className="border border-dashed border-[#071224]/25 bg-white p-12 text-center">
                  <p className="text-sm text-slate-600">
                    {hasMemberFilters
                      ? 'No members match your current name, state, or focus area filters.'
                      : t.adminNoMembers}
                  </p>
                  {hasMemberFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setMemberSearch('');
                        setMemberStateFilter('All');
                        setMemberFocusFilter('All');
                      }}
                      className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#071224] px-5 py-2 font-display text-xs font-bold text-white hover:bg-[#132A4F]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset filters</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto border border-[#071224]/20 bg-white">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#071224]/15 bg-[#FAF9F6] font-mono text-[11px] font-bold text-slate-600 uppercase">
                      <tr>
                        <th className="px-4 py-3.5">Profile ID</th>
                        <th className="px-4 py-3.5">Full Name</th>
                        <th className="px-4 py-3.5">State</th>
                        <th className="px-4 py-3.5">Focus Area</th>
                        <th className="px-4 py-3.5">Email</th>
                        <th className="px-4 py-3.5">Phone</th>
                        <th className="px-4 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody
                      data-testid="admin-members-tbody"
                      className="divide-y divide-[#071224]/10"
                    >
                      {filteredMembers.map((member) => (
                        <tr key={member.id} className="hover:bg-[#FAF9F6]">
                          <td className="px-4 py-3.5 font-mono text-xs font-bold whitespace-nowrap text-[#996D0F] tabular-nums">
                            {member.id}
                          </td>
                          <td className="px-4 py-3.5 font-display font-bold whitespace-nowrap text-[#071224]">
                            {member.fullName}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-slate-700">
                            {member.state}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-slate-700">
                            {member.focusArea}
                          </td>
                          <td className="px-4 py-3.5 text-slate-600">{member.email}</td>
                          <td className="px-4 py-3.5 font-mono text-xs whitespace-nowrap text-slate-600 tabular-nums">
                            {member.phone}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteMember(member.id);
                                setFeedback(`Removed member profile ${member.fullName} (${member.id}).`);
                              }}
                              aria-label={`Remove member '${member.fullName}'`}
                              className="inline-flex h-8 w-8 items-center justify-center border border-slate-200 text-slate-500 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Application Detail Dossier Modal with Print & Branded PDF Export */}
      <AnimatePresence>
        {detailApplication && (
          <AdminApplicationDetailModal
            application={detailApplication}
            onClose={() => setDetailApplicationId(null)}
            onSaveStatus={(appId, nextStatus, nextNote) => {
              onUpdateApplicationStatus(appId, nextStatus, nextNote);
              setFeedback(`Updated ${appId} status to ${nextStatus}.`);
            }}
            onExportSuccess={(msg) => setFeedback(msg)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
