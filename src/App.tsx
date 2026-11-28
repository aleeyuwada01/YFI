import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { ImpactAndPillarsSection } from './components/ImpactAndPillarsSection';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileQuickSearchSheet } from './components/MobileQuickSearchSheet';
import { Navbar } from './components/Navbar';
import { NetworkSection } from './components/NetworkSection';
import { NewsAndGallerySection } from './components/NewsAndGallerySection';
import { NewsroomPage } from './components/NewsroomPage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OpportunitiesPage } from './components/OpportunitiesPage';
import { OpportunitiesSection } from './components/OpportunitiesSection';
import { OpportunityModal } from './components/OpportunityModal';
import { CreateProfilePage } from './components/CreateProfilePage';
import { PushNotificationToast } from './components/PushNotificationToast';
import { StatesDirectoryPage } from './components/StatesDirectoryPage';
import { UserProfilePage, type ProfileSection } from './components/UserProfilePage';
import { TRANSLATIONS } from './data/yfiData';
import {
  MAX_SAFE_TIMEOUT_MS,
  buildDeadlineReminderAlert,
  buildReminderScheduledAlert,
  getRemainingReminderDelayMs,
  isReminderDue,
  loadDeadlineReminders,
  markReminderNotified,
  removeDeadlineReminder,
  saveDeadlineReminders,
  upsertDeadlineReminder,
  type DeadlineReminder,
} from './utils/deadlineReminders';
import { triggerHaptic } from './utils/haptics';
import { computeRouteSlideDirection } from './utils/mobileSmartUx';
import {
  buildNewOpportunityAlert,
  buildStatusChangeAlert,
  dispatchPushNotification,
  getBrowserNotificationPermission,
  loadNotificationPreferences,
  requestBrowserNotificationPermission,
  saveNotificationPreferences,
  shouldNotifyForNewOpportunity,
  type BrowserNotificationPermission,
  type InAppAlert,
  type NotificationPreferences,
} from './utils/notifications';
import { parseSharedOpportunityId } from './utils/webShare';
import {
  loadApplications,
  loadGallery,
  loadLanguage,
  loadMembers,
  loadNews,
  loadOpportunities,
  loadSavedOpportunityIds,
  loadSiteSettings,
  saveApplications,
  saveGallery,
  saveLanguage,
  saveMembers,
  saveNews,
  saveOpportunities,
  saveSavedOpportunityIds,
  saveSiteSettings,
} from './utils/storage';
import {
  computePlatformStats,
  filterOpportunities,
  generateApplicationId,
  generateMemberId,
  getNextApplicationSequence,
  getNextMemberSequence,
  getRouteHash,
  parseAppRoute,
  updateMemberInList,
  type AdminGalleryInput,
  type AdminNewsInput,
  type AdminOpportunityInput,
  type AdminSiteUpdateInput,
  type AppViewRoute,
  type ApplicationFormInput,
  type ApplicationStatus,
  type FocusAreaId,
  type GalleryItem,
  type Language,
  type MemberProfile,
  type NewsItem,
  type Opportunity,
  type OpportunityApplication,
  type OpportunityFilterState,
  type ProfileFormInput,
  type SiteSettings,
} from './utils/yfiLogic';

const PAGE_EASE = [0.16, 1, 0.3, 1] as const;

function getCurrentRouteSource(): string {
  if (typeof window === 'undefined') return '#/';
  const hash = window.location.hash;
  if (hash && hash !== '#') {
    return hash;
  }
  return `${window.location.pathname}${window.location.search}`;
}

export default function App() {
  const [route, setRoute] = useState<AppViewRoute>(() =>
    parseAppRoute(getCurrentRouteSource())
  );
  const [lang, setLang] = useState<Language>(() => loadLanguage());
  const [members, setMembers] = useState<MemberProfile[]>(() => loadMembers());
  const [opportunities, setOpportunities] = useState<Opportunity[]>(() =>
    loadOpportunities()
  );
  const [applications, setApplications] = useState<OpportunityApplication[]>(() =>
    loadApplications()
  );
  const [news, setNews] = useState<NewsItem[]>(() => loadNews());
  const [gallery, setGallery] = useState<GalleryItem[]>(() => loadGallery());
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() =>
    loadSiteSettings()
  );
  const [savedOpportunityIds, setSavedOpportunityIds] = useState<string[]>(() =>
    loadSavedOpportunityIds()
  );
  const [filter, setFilter] = useState<OpportunityFilterState>({
    query: '',
    category: 'All',
    status: 'All',
    sort: 'default',
  });

  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(false);
  const [routeSlideDir, setRouteSlideDir] = useState<-1 | 0 | 1>(0);
  const [preselectedState, setPreselectedState] = useState('');
  const [selectedOpportunity, setSelectedOpportunity] =
    useState<Opportunity | null>(null);
  const [profileInitialSection, setProfileInitialSection] =
    useState<ProfileSection>('profile');
  const [trackerInitialQuery, setTrackerInitialQuery] = useState('');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [notificationPrefs, setNotificationPrefs] =
    useState<NotificationPreferences>(() => loadNotificationPreferences());
  const [notificationPermission, setNotificationPermission] =
    useState<BrowserNotificationPermission>(() =>
      getBrowserNotificationPermission()
    );
  const [deadlineReminders, setDeadlineReminders] = useState<
    DeadlineReminder[]
  >(() => loadDeadlineReminders());
  const [activeAlert, setActiveAlert] = useState<InAppAlert | null>(null);

  const t = TRANSLATIONS[lang];
  const activeMember = members[0] ?? null;

  useEffect(() => {
    const syncRouteFromLocation = () => {
      const routeSource = getCurrentRouteSource();
      setRoute(parseAppRoute(routeSource));
      const sharedOppId =
        parseSharedOpportunityId(window.location.hash) ??
        parseSharedOpportunityId(window.location.search);
      if (sharedOppId) {
        const matched = opportunities.find((o) => o.id === sharedOppId);
        if (matched) {
          setSelectedOpportunity(matched);
        }
      }
    };
    syncRouteFromLocation();
    window.addEventListener('hashchange', syncRouteFromLocation);
    window.addEventListener('popstate', syncRouteFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('popstate', syncRouteFromLocation);
    };
  }, [opportunities]);

  const navigateTo = useCallback((nextRoute: AppViewRoute) => {
    setRoute((prevRoute) => {
      setRouteSlideDir(computeRouteSlideDirection(prevRoute, nextRoute));
      return nextRoute;
    });
    if (typeof window !== 'undefined') {
      const targetHash = getRouteHash(nextRoute);
      const targetUrl = `/${targetHash}`;
      if (window.location.pathname !== '/' || window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetUrl);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [route]);

  useEffect(() => {
    document.documentElement.lang = lang;
    saveLanguage(lang);
  }, [lang]);

  useEffect(() => {
    saveMembers(members);
  }, [members]);

  useEffect(() => {
    saveOpportunities(opportunities);
  }, [opportunities]);

  useEffect(() => {
    saveApplications(applications);
  }, [applications]);

  useEffect(() => {
    saveNews(news);
  }, [news]);

  useEffect(() => {
    saveGallery(gallery);
  }, [gallery]);

  useEffect(() => {
    saveSiteSettings(siteSettings);
  }, [siteSettings]);

  useEffect(() => {
    saveSavedOpportunityIds(savedOpportunityIds);
  }, [savedOpportunityIds]);

  useEffect(() => {
    saveNotificationPreferences(notificationPrefs);
  }, [notificationPrefs]);

  useEffect(() => {
    saveDeadlineReminders(deadlineReminders);
  }, [deadlineReminders]);

  useEffect(() => {
    if (!activeAlert) return;
    const timer = window.setTimeout(() => {
      setActiveAlert(null);
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [activeAlert]);

  const emitPushAlert = useCallback(async (alert: InAppAlert) => {
    setActiveAlert(alert);
    triggerHaptic('success');
    await dispatchPushNotification(alert);
  }, []);

  const handleEnableBrowserNotifications = useCallback(async () => {
    const result = await requestBrowserNotificationPermission();
    setNotificationPermission(result);
    if (result === 'granted') {
      setNotificationPrefs((prev) => ({ ...prev, enabled: true }));
      const welcomeAlert: InAppAlert = {
        id: `alert-welcome-${Date.now()}`,
        kind: 'system',
        title:
          lang === 'ha'
            ? 'An Kunna Sanarwar YFI'
            : 'YFI Push Alerts Enabled',
        body:
          lang === 'ha'
            ? 'Za ka riƙa samun sanarwa nan take kan sauyin matsayin neman shiri da sabbin damarmaki.'
            : 'You will now receive alerts for application status updates and new relevant opportunities.',
        createdAt: new Date().toISOString(),
      };
      await emitPushAlert(welcomeAlert);
    }
  }, [emitPushAlert, lang]);

  const handleSendTestNotification = useCallback(async () => {
    let perm = getBrowserNotificationPermission();
    if (perm === 'default') {
      perm = await requestBrowserNotificationPermission();
      setNotificationPermission(perm);
    }
    const testAlert: InAppAlert = {
      id: `alert-test-${Date.now()}`,
      kind: 'system',
      title:
        lang === 'ha'
          ? 'Gwajin Sanarwar YFI'
          : 'YFI Live Notification Active',
      body:
        lang === 'ha'
          ? 'Wannan gwaji ne na sanarwar sauyin matsayin neman shiri da sabbin damarmaki a YFI.'
          : 'Alerts are ready for application status updates and newly posted Northern Nigeria youth programmes.',
      createdAt: new Date().toISOString(),
      actionRoute: 'opportunities',
    };
    await emitPushAlert(testAlert);
  }, [emitPushAlert, lang]);

  // Schedule & fire local Notification API alerts 24 hours before opportunity deadlines
  useEffect(() => {
    const triggerDueReminders = () => {
      const nowMs = Date.now();
      const due = deadlineReminders.filter((rem) => isReminderDue(rem, nowMs));
      if (due.length === 0) return;

      const notifiedAtIso = new Date(nowMs).toISOString();
      setDeadlineReminders((prev) =>
        due.reduce(
          (acc, rem) =>
            markReminderNotified(acc, rem.opportunityId, notifiedAtIso),
          prev
        )
      );

      for (const rem of due) {
        void emitPushAlert(buildDeadlineReminderAlert(rem, lang));
      }
    };

    triggerDueReminders();

    const timers: number[] = [];
    const nowMs = Date.now();
    for (const rem of deadlineReminders) {
      const delayMs = getRemainingReminderDelayMs(rem, nowMs);
      if (delayMs !== null && delayMs > 0 && delayMs <= MAX_SAFE_TIMEOUT_MS) {
        const timerId = window.setTimeout(() => {
          triggerDueReminders();
        }, delayMs);
        timers.push(timerId);
      }
    }

    const intervalId = window.setInterval(triggerDueReminders, 60_000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        triggerDueReminders();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [deadlineReminders, emitPushAlert, lang]);

  const handleToggleDeadlineReminder = useCallback(
    async (opportunity: Opportunity) => {
      const existing = deadlineReminders.find(
        (rem) => rem.opportunityId === opportunity.id
      );

      if (existing) {
        triggerHaptic('tap');
        setDeadlineReminders((prev) =>
          removeDeadlineReminder(prev, opportunity.id)
        );
        const oppTitle =
          lang === 'ha' && opportunity.titleHa
            ? opportunity.titleHa
            : opportunity.title;
        setActiveAlert({
          id: `alert-reminder-removed-${opportunity.id}-${Date.now()}`,
          kind: 'system',
          title: lang === 'ha' ? 'An Cire Tunatarwa' : 'Deadline Reminder Removed',
          body:
            lang === 'ha'
              ? `An soke tunatarwar wa'adin "${oppTitle}".`
              : `24-hour deadline alert cancelled for "${oppTitle}".`,
          createdAt: new Date().toISOString(),
        });
        return;
      }

      let perm = getBrowserNotificationPermission();
      if (perm === 'default') {
        perm = await requestBrowserNotificationPermission();
        setNotificationPermission(perm);
      }

      const nowIso = new Date().toISOString();
      const { reminders: nextReminders, created } = upsertDeadlineReminder(
        deadlineReminders,
        opportunity,
        nowIso
      );

      if (isReminderDue(created, Date.now())) {
        setDeadlineReminders(
          markReminderNotified(nextReminders, created.opportunityId, nowIso)
        );
        await emitPushAlert(buildDeadlineReminderAlert(created, lang));
      } else {
        setDeadlineReminders(nextReminders);
        await emitPushAlert(buildReminderScheduledAlert(created, lang, perm));
      }
    },
    [deadlineReminders, emitPushAlert, lang]
  );

  const filteredOpportunities = useMemo(
    () => filterOpportunities(opportunities, filter, lang),
    [opportunities, filter, lang]
  );

  const appliedOpportunityIds = useMemo(
    () => Array.from(new Set(applications.map((a) => a.opportunityId))),
    [applications]
  );

  const stats = useMemo(
    () => computePlatformStats(members, opportunities, applications),
    [members, opportunities, applications]
  );

  const handleSelectLanguage = (nextLang: Language) => {
    triggerHaptic('tap');
    setLang(nextLang);
  };

  const handleOpenRegister = (stateName = '') => {
    setPreselectedState(stateName);
    navigateTo('register');
  };

  const handleOpenProfilePortal = (
    section: ProfileSection = 'profile',
    initialQuery = ''
  ) => {
    setProfileInitialSection(section);
    setTrackerInitialQuery(initialQuery);
    navigateTo('profile');
  };

  const handleOpenAdminPortal = () => {
    navigateTo('admin');
  };

  const handleSelectFocusArea = (category: FocusAreaId) => {
    setFilter({ query: '', category, status: 'All', sort: 'default' });
    navigateTo('opportunities');
  };

  const handleResetFilters = () => {
    setFilter({
      query: '',
      category: 'All',
      status: 'All',
      sort: 'default',
    });
  };

  const handleRegisterMember = (input: ProfileFormInput): MemberProfile => {
    const nextSeq = getNextMemberSequence(members.map((m) => m.id));
    const newMember: MemberProfile = {
      id: generateMemberId(input.state, nextSeq),
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      state: input.state,
      focusArea: input.focusArea as FocusAreaId,
      goal: input.goal.trim(),
      createdAt: new Date().toISOString(),
    };
    setMembers((prev) => [newMember, ...prev]);
    return newMember;
  };

  const handleUpdateMember = (memberId: string, input: ProfileFormInput) => {
    setMembers((prev) => updateMemberInList(prev, memberId, input));
  };

  const handleDeleteMember = (memberId: string) => {
    setMembers((prev) => prev.filter((member) => member.id !== memberId));
  };

  const handleWithdrawApplication = (appId: string) => {
    setApplications((prev) => prev.filter((app) => app.id !== appId));
  };

  const handleToggleSaveOpportunity = (opportunityId: string) => {
    triggerHaptic('toggleSave');
    setSavedOpportunityIds((prev) =>
      prev.includes(opportunityId)
        ? prev.filter((id) => id !== opportunityId)
        : [opportunityId, ...prev]
    );
  };

  const handleSubmitApplication = (
    opportunity: Opportunity,
    input: ApplicationFormInput
  ): OpportunityApplication => {
    const now = new Date().toISOString();
    const nextSeq = getNextApplicationSequence(applications.map((a) => a.id));
    const created: OpportunityApplication = {
      id: generateApplicationId(nextSeq),
      opportunityId: opportunity.id,
      opportunityTitle: opportunity.title,
      opportunityCategory: opportunity.category,
      memberId: activeMember?.id,
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      state: input.state,
      statement: input.statement.trim(),
      status: 'Submitted',
      submittedAt: now,
      updatedAt: now,
    };
    setApplications((prev) => [created, ...prev]);
    return created;
  };

  const handleUpdateApplicationStatus = (
    appId: string,
    status: ApplicationStatus,
    adminNote: string
  ) => {
    const now = new Date().toISOString();
    const targetApp = applications.find((app) => app.id === appId);
    setApplications((prev) =>
      prev.map((app) =>
        app.id === appId
          ? { ...app, status, adminNote: adminNote || undefined, updatedAt: now }
          : app
      )
    );
    if (
      targetApp &&
      notificationPrefs.enabled &&
      notificationPrefs.statusChanges
    ) {
      const alert = buildStatusChangeAlert(targetApp, status, adminNote, lang);
      void emitPushAlert(alert);
    }
  };

  const handleAddNews = (input: AdminNewsInput) => {
    const created: NewsItem = {
      id: `news-${Date.now()}`,
      title: input.title.trim(),
      category: input.category,
      date: input.date,
      summary: input.summary.trim(),
      content: input.content.trim() || input.summary.trim(),
    };
    setNews((prev) => [created, ...prev]);
  };

  const handleDeleteNews = (id: string) => {
    setNews((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddGalleryItem = (input: AdminGalleryInput) => {
    const created: GalleryItem = {
      id: `gal-${Date.now()}`,
      title: input.title.trim(),
      caption: input.caption.trim(),
      location: input.location.trim() || 'Northern Nigeria',
      date: input.date,
      imageUrl: input.imageUrl.trim(),
    };
    setGallery((prev) => [created, ...prev]);
  };

  const handleDeleteGalleryItem = (id: string) => {
    setGallery((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateSiteBanner = (patch: {
    bannerEnabled: boolean;
    bannerTag: string;
    bannerMessage: string;
    contactEmail: string;
  }) => {
    setSiteSettings((prev) => ({
      ...prev,
      ...patch,
    }));
  };

  const handleAddSiteUpdate = (input: AdminSiteUpdateInput) => {
    const entry = {
      id: `upd-${Date.now()}`,
      title: input.title.trim(),
      message: input.message.trim(),
      date: input.date,
    };
    setSiteSettings((prev) => ({
      ...prev,
      updates: [entry, ...prev.updates],
    }));
  };

  const handleDeleteSiteUpdate = (id: string) => {
    setSiteSettings((prev) => ({
      ...prev,
      updates: prev.updates.filter((upd) => upd.id !== id),
    }));
  };

  const handleAddOpportunity = (input: AdminOpportunityInput) => {
    const created: Opportunity = {
      id: `sample-custom-${Date.now()}`,
      title: input.title.trim(),
      category: input.category,
      status: input.status,
      deadline: input.deadline,
      location: input.location.trim() || 'All 19 Northern States',
      isSample: true,
      summary: input.summary.trim(),
      eligibility:
        input.eligibility.trim() ||
        'Open to young people across the 19 Northern states.',
      highlights: [
        'Sample programme added via Admin Portal',
        'Open to youth applicants across Northern Nigeria',
      ],
    };
    setOpportunities((prev) => [created, ...prev]);
    if (shouldNotifyForNewOpportunity(created, notificationPrefs, activeMember)) {
      const alert = buildNewOpportunityAlert(created, lang);
      void emitPushAlert(alert);
    }
  };

  const handleDeleteOpportunity = (id: string) => {
    setOpportunities((prev) => prev.filter((opp) => opp.id !== id));
    if (selectedOpportunity?.id === id) {
      setSelectedOpportunity(null);
    }
  };

  const existingAppForSelected = selectedOpportunity
    ? applications.find((a) => a.opportunityId === selectedOpportunity.id) ?? null
    : null;

  const activeReminderForSelected = selectedOpportunity
    ? deadlineReminders.find((r) => r.opportunityId === selectedOpportunity.id) ??
      null
    : null;

  const isStandalonePortal =
    route === 'admin' || route === 'profile' || route === 'register';

  const nextMemberSequence = useMemo(
    () => getNextMemberSequence(members.map((m) => m.id)),
    [members]
  );

  return (
    <MotionConfig reducedMotion="user">
      <OfflineIndicator lang={lang} />
      <PushNotificationToast
        alert={activeAlert}
        lang={lang}
        onDismiss={() => setActiveAlert(null)}
        onOpenAction={(alert) => {
          setActiveAlert(null);
          if (alert.kind === 'status' && alert.actionPayload) {
            handleOpenProfilePortal('track', alert.actionPayload);
          } else if (
            (alert.kind === 'opportunity' || alert.kind === 'reminder') &&
            alert.actionPayload
          ) {
            const matched = opportunities.find(
              (o) => o.id === alert.actionPayload
            );
            navigateTo('opportunities');
            if (matched) {
              setSelectedOpportunity(matched);
            }
          } else if (alert.actionRoute) {
            navigateTo(alert.actionRoute);
          }
        }}
      />

      {isStandalonePortal ? (
        <AnimatePresence mode="wait">
          {route === 'admin' ? (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: PAGE_EASE }}
            >
              <AdminDashboardPage
                isAuthenticated={isAdminAuthenticated}
                t={t}
                lang={lang}
                stats={stats}
                members={members}
                opportunities={opportunities}
                applications={applications}
                news={news}
                gallery={gallery}
                siteSettings={siteSettings}
                onSelectLanguage={handleSelectLanguage}
                onAuthenticate={setIsAdminAuthenticated}
                onExitToSite={() => navigateTo('home')}
                onAddNews={handleAddNews}
                onDeleteNews={handleDeleteNews}
                onAddGalleryItem={handleAddGalleryItem}
                onDeleteGalleryItem={handleDeleteGalleryItem}
                onUpdateSiteBanner={handleUpdateSiteBanner}
                onAddSiteUpdate={handleAddSiteUpdate}
                onDeleteSiteUpdate={handleDeleteSiteUpdate}
                onUpdateApplicationStatus={handleUpdateApplicationStatus}
                onAddOpportunity={handleAddOpportunity}
                onDeleteOpportunity={handleDeleteOpportunity}
                onDeleteMember={handleDeleteMember}
                onClearMembers={() => setMembers([])}
              />
            </motion.div>
          ) : route === 'register' ? (
            <motion.div
              key="register"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: PAGE_EASE }}
            >
              <CreateProfilePage
                t={t}
                lang={lang}
                initialState={preselectedState}
                nextMemberSequence={nextMemberSequence}
                existingMembersCount={members.length}
                onSelectLanguage={handleSelectLanguage}
                onRegisterMember={handleRegisterMember}
                onOpenProfilePortal={() => {
                  setPreselectedState('');
                  handleOpenProfilePortal('profile');
                }}
                onExploreMatchingOpportunities={(focusArea) => {
                  setPreselectedState('');
                  handleSelectFocusArea(focusArea);
                }}
                onExitToSite={() => {
                  setPreselectedState('');
                  navigateTo('home');
                }}
              />
            </motion.div>
          ) : (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: PAGE_EASE }}
            >
              <UserProfilePage
                t={t}
                lang={lang}
                initialSection={profileInitialSection}
                initialTrackQuery={trackerInitialQuery}
                activeMember={activeMember}
                applications={applications}
                opportunities={opportunities}
                savedIds={savedOpportunityIds}
                notificationPrefs={notificationPrefs}
                notificationPermission={notificationPermission}
                onUpdateNotificationPrefs={setNotificationPrefs}
                onEnableBrowserNotifications={handleEnableBrowserNotifications}
                onSendTestNotification={handleSendTestNotification}
                onSelectLanguage={handleSelectLanguage}
                onRegisterMember={handleRegisterMember}
                onUpdateMember={handleUpdateMember}
                onSelectOpportunity={setSelectedOpportunity}
                onToggleSave={handleToggleSaveOpportunity}
                onWithdrawApplication={handleWithdrawApplication}
                onExitToSite={() => navigateTo('home')}
              />

              <OpportunityModal
                opportunity={selectedOpportunity}
                t={t}
                lang={lang}
                activeMember={activeMember}
                existingApplication={existingAppForSelected}
                activeReminder={activeReminderForSelected}
                onClose={() => setSelectedOpportunity(null)}
                onToggleReminder={handleToggleDeadlineReminder}
                onSubmitApplication={handleSubmitApplication}
                onTrackApplication={(trackingId) =>
                  handleOpenProfilePortal('track', trackingId)
                }
              />

              <MobileBottomNav
                currentRoute="profile"
                lang={lang}
                applicationsCount={applications.length}
                onNavigate={(nextRoute) => {
                  if (nextRoute === 'profile') {
                    handleOpenProfilePortal('profile');
                  } else {
                    navigateTo(nextRoute);
                  }
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      ) : (
        <div className="min-h-screen bg-[#F3F1EB] text-[#071224]">
          <Navbar
            t={t}
            lang={lang}
            currentRoute={route}
            activeMember={activeMember}
            isAdminAuthenticated={isAdminAuthenticated}
            applicationsCount={applications.length}
            onSelectLanguage={handleSelectLanguage}
            onNavigate={navigateTo}
            onOpenAdmin={handleOpenAdminPortal}
            onOpenRegister={() => handleOpenRegister()}
            onOpenProfile={() => handleOpenProfilePortal('profile')}
            onOpenQuickSearch={() => setIsQuickSearchOpen(true)}
          />

          <main>
            <AnimatePresence mode="wait">
              {route === 'opportunities' ? (
                <motion.div
                  key="opportunities"
                  initial={{ opacity: 0, x: routeSlideDir * 22 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: routeSlideDir * -14 }}
                  transition={{ duration: 0.2, ease: PAGE_EASE }}
                >
                  <OpportunitiesPage
                    t={t}
                    lang={lang}
                    opportunities={filteredOpportunities}
                    totalCount={opportunities.length}
                    filter={filter}
                    appliedIds={appliedOpportunityIds}
                    savedIds={savedOpportunityIds}
                    reminders={deadlineReminders}
                    onFilterChange={setFilter}
                    onResetFilters={handleResetFilters}
                    onSelectOpportunity={setSelectedOpportunity}
                    onToggleSave={handleToggleSaveOpportunity}
                    onToggleReminder={handleToggleDeadlineReminder}
                    onOpenTracker={() => handleOpenProfilePortal('track')}
                    onBackHome={() => navigateTo('home')}
                  />
                </motion.div>
              ) : route === 'states' ? (
                <motion.div
                  key="states"
                  initial={{ opacity: 0, x: routeSlideDir * 22 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: routeSlideDir * -14 }}
                  transition={{ duration: 0.2, ease: PAGE_EASE }}
                >
                  <StatesDirectoryPage
                    t={t}
                    lang={lang}
                    members={members}
                    opportunitiesCount={opportunities.length}
                    onSelectState={(stateName) => handleOpenRegister(stateName)}
                    onBrowseOpportunities={() => navigateTo('opportunities')}
                    onBackHome={() => navigateTo('home')}
                  />
                </motion.div>
              ) : route === 'updates' ? (
                <motion.div
                  key="updates"
                  initial={{ opacity: 0, x: routeSlideDir * 22 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: routeSlideDir * -14 }}
                  transition={{ duration: 0.2, ease: PAGE_EASE }}
                >
                  <NewsroomPage
                    t={t}
                    lang={lang}
                    news={news}
                    gallery={gallery}
                    siteSettings={siteSettings}
                    onBackHome={() => navigateTo('home')}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="home"
                  initial={{ opacity: 0, x: routeSlideDir * 22 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: routeSlideDir * -14 }}
                  transition={{ duration: 0.2, ease: PAGE_EASE }}
                >
                  <HeroSection
                    t={t}
                    siteSettings={siteSettings}
                    applicationsCount={applications.length}
                    onOpenRegister={() => handleOpenRegister()}
                    onOpenTracker={() => handleOpenProfilePortal('track')}
                    onOpenOpportunities={() => navigateTo('opportunities')}
                    onOpenUpdates={() => navigateTo('updates')}
                  />

                  <ImpactAndPillarsSection
                    t={t}
                    lang={lang}
                    stats={stats}
                    onSelectFocusArea={handleSelectFocusArea}
                    onSelectState={(stateName) => handleOpenRegister(stateName)}
                    onOpenStatesPage={() => navigateTo('states')}
                    onOpenOpportunitiesPage={() => navigateTo('opportunities')}
                  />

                  <OpportunitiesSection
                    t={t}
                    lang={lang}
                    opportunities={filteredOpportunities}
                    totalCount={opportunities.length}
                    filter={filter}
                    appliedIds={appliedOpportunityIds}
                    savedIds={savedOpportunityIds}
                    reminders={deadlineReminders}
                    onFilterChange={setFilter}
                    onResetFilters={handleResetFilters}
                    onSelectOpportunity={setSelectedOpportunity}
                    onToggleSave={handleToggleSaveOpportunity}
                    onToggleReminder={handleToggleDeadlineReminder}
                    onOpenTracker={() => handleOpenProfilePortal('track')}
                    onOpenFullPage={() => navigateTo('opportunities')}
                  />

                  <NewsAndGallerySection
                    t={t}
                    lang={lang}
                    news={news}
                    gallery={gallery}
                    siteSettings={siteSettings}
                    onOpenFullPage={() => navigateTo('updates')}
                  />

                  <FaqSection
                    lang={lang}
                    contactEmail={siteSettings.contactEmail}
                    onOpenRegister={() => handleOpenRegister()}
                    onOpenTracker={() => handleOpenProfilePortal('track')}
                  />

                  <NetworkSection
                    t={t}
                    registeredCount={stats.registeredMembers}
                    onOpenRegister={() => handleOpenRegister()}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          <Footer
            t={t}
            lang={lang}
            contactEmail={siteSettings.contactEmail}
            onSelectLanguage={handleSelectLanguage}
            onNavigate={navigateTo}
            onOpenRegister={() => handleOpenRegister()}
            onOpenTracker={() => handleOpenProfilePortal('track')}
            onOpenAdmin={handleOpenAdminPortal}
          />

          <MobileBottomNav
            currentRoute={route}
            lang={lang}
            applicationsCount={applications.length}
            onNavigate={(nextRoute) => {
              if (nextRoute === 'profile') {
                handleOpenProfilePortal('profile');
              } else {
                navigateTo(nextRoute);
              }
            }}
          />

          <MobileQuickSearchSheet
            isOpen={isQuickSearchOpen}
            lang={lang}
            activeMember={activeMember}
            applications={applications}
            opportunities={opportunities}
            news={news}
            savedIds={savedOpportunityIds}
            onClose={() => setIsQuickSearchOpen(false)}
            onSelectOpportunity={(opp) => {
              navigateTo('opportunities');
              setSelectedOpportunity(opp);
            }}
            onSelectState={(stateName) => {
              handleOpenRegister(stateName);
            }}
            onOpenNews={() => navigateTo('updates')}
            onOpenRegister={() => handleOpenRegister()}
            onOpenTracker={(trackingId) =>
              handleOpenProfilePortal('track', trackingId ?? '')
            }
          />

          <OpportunityModal
            opportunity={selectedOpportunity}
            t={t}
            lang={lang}
            activeMember={activeMember}
            existingApplication={existingAppForSelected}
            activeReminder={activeReminderForSelected}
            onClose={() => {
              setSelectedOpportunity(null);
              if (
                typeof window !== 'undefined' &&
                (parseSharedOpportunityId(window.location.hash) ||
                  parseSharedOpportunityId(window.location.search))
              ) {
                window.history.replaceState(null, '', '/#/opportunities');
              }
            }}
            onToggleReminder={handleToggleDeadlineReminder}
            onSubmitApplication={handleSubmitApplication}
            onTrackApplication={(trackingId) =>
              handleOpenProfilePortal('track', trackingId)
            }
          />
        </div>
      )}
    </MotionConfig>
  );
}
