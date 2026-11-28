import { useEffect, useState } from 'react';
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Home,
  Lock,
  MapPin,
  Menu,
  Newspaper,
  Search,
  UserCheck,
  UserCircle2,
  UserPlus,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { YFI_LOGO_PATH, type UIStrings } from '../data/yfiData';
import { triggerHaptic } from '../utils/haptics';
import type { AppViewRoute, Language, MemberProfile } from '../utils/yfiLogic';
import { LanguageSwitch } from './LanguageSwitch';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  t: UIStrings;
  lang: Language;
  currentRoute: AppViewRoute;
  activeMember: MemberProfile | null;
  isAdminAuthenticated: boolean;
  applicationsCount: number;
  onSelectLanguage: (lang: Language) => void;
  onNavigate: (route: AppViewRoute) => void;
  onOpenAdmin: () => void;
  onOpenRegister: () => void;
  onOpenProfile: () => void;
  onOpenQuickSearch?: () => void;
}

export function Navbar({
  t,
  lang,
  currentRoute,
  activeMember,
  isAdminAuthenticated,
  applicationsCount,
  onSelectLanguage,
  onNavigate,
  onOpenAdmin,
  onOpenRegister,
  onOpenProfile,
  onOpenQuickSearch,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const navItems: { route: AppViewRoute; label: string; icon: typeof Home }[] = [
    { route: 'home', label: lang === 'ha' ? 'Gida' : 'Home', icon: Home },
    { route: 'opportunities', label: t.navOpportunities, icon: Briefcase },
    { route: 'states', label: t.navReach, icon: MapPin },
    { route: 'updates', label: t.navUpdates, icon: Newspaper },
  ];

  const profileNavLabel = activeMember
    ? lang === 'ha'
      ? 'Shafina'
      : 'My Profile'
    : lang === 'ha'
      ? 'Shafi da Bincike'
      : 'Profile & Track';

  const mobilePageTitle =
    currentRoute === 'opportunities'
      ? lang === 'ha'
        ? 'Damarmaki'
        : 'Programmes'
      : currentRoute === 'states'
        ? lang === 'ha'
          ? 'Jihohin Arewa 19'
          : '19 Northern States'
        : currentRoute === 'updates'
          ? lang === 'ha'
            ? 'Labarai da Hotuna'
            : 'Newsroom & Gallery'
          : null;

  const isSubPage = mobilePageTitle !== null;

  return (
    <>
      <header
        className={`pt-safe sticky top-0 z-40 border-b transition-colors duration-300 ${
          scrolled
            ? 'border-[#DFB44A]/25 bg-[#050E1E]/92 shadow-xl shadow-black/30 backdrop-blur-2xl'
            : 'border-white/12 bg-[#071224]/92 backdrop-blur-xl'
        }`}
      >
        {/* Subtle architectural top gold hairline */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#C89524]/70 to-transparent"
        />

        <div className="mx-auto flex h-[54px] max-w-[1440px] items-center justify-between gap-2 px-3 sm:h-[72px] sm:gap-4 sm:px-6 lg:px-8">
          {/* Zone 1: Native Mobile Back/Title OR Brand Identity */}
          <div className="flex min-w-0 items-center gap-2">
            {/* Native mobile back button on sub-pages */}
            {isSubPage && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  onNavigate('home');
                }}
                aria-label={lang === 'ha' ? 'Koma Babban Shafi' : 'Back to Home'}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-white transition-transform active:scale-90 md:hidden"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            {/* Mobile sub-page native title */}
            {isSubPage && (
              <div className="min-w-0 md:hidden">
                <p className="truncate font-display text-[15px] font-extrabold tracking-tight text-white">
                  {mobilePageTitle}
                </p>
                <p className="truncate font-mono text-[9.5px] font-semibold tracking-[0.1em] text-[#DFB44A]/90 uppercase">
                  YFI · Northern Nigeria
                </p>
              </div>
            )}

            {/* Full Brand Identity (always on desktop/tablet; on mobile home) */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('home');
              }}
              className={`group min-w-0 items-center gap-2.5 text-left sm:gap-3.5 ${
                isSubPage ? 'hidden md:flex' : 'flex'
              }`}
              aria-label="Yari Future Initiative Home"
            >
              <div className="relative h-8 w-8 shrink-0 rounded-full p-[1.5px] ring-1 ring-[#DFB44A]/80 transition-transform duration-200 group-hover:scale-[1.04] sm:h-11 sm:w-11 sm:p-[2px]">
                <img
                  src={YFI_LOGO_PATH}
                  alt="Yari Future Initiative official crest"
                  className="h-full w-full rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="min-w-0">
                <span className="block truncate font-display text-[12.5px] font-extrabold tracking-[0.05em] whitespace-nowrap text-white sm:text-[13px] sm:tracking-[0.1em]">
                  <span className="sm:hidden">YARI FUTURE</span>
                  <span className="hidden sm:inline">{t.brandName}</span>
                </span>
                <span className="block truncate font-mono text-[9.5px] font-semibold tracking-[0.08em] whitespace-nowrap text-[#DFB44A]/95 sm:text-[10px]">
                  <span className="sm:hidden">Initiative · 19 States</span>
                  <span className="hidden sm:inline">{t.brandDescriptor}</span>
                </span>
              </div>
            </button>
          </div>

          {/* Zone 2: Swiss Editorial Page Navigation (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden h-full items-center xl:flex"
          >
            {navItems.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative flex h-full items-center border-l border-white/10 px-4 font-display text-[11.5px] font-bold tracking-[0.09em] uppercase whitespace-nowrap transition-colors duration-200 hover:bg-white/[0.04] hover:text-white ${
                    isActive ? 'bg-white/[0.05] text-[#F5D072]' : 'text-slate-200/95'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute right-4 bottom-0 left-4 h-[2px] origin-left bg-[#DFB44A] transition-transform duration-200 ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </button>
              );
            })}
            <button
              type="button"
              onClick={onOpenProfile}
              aria-current={currentRoute === 'profile' ? 'page' : undefined}
              className={`group relative flex h-full items-center gap-1.5 border-x border-white/10 px-4 font-display text-[11.5px] font-bold tracking-[0.09em] uppercase whitespace-nowrap transition-colors duration-200 hover:bg-white/[0.04] hover:text-white ${
                currentRoute === 'profile'
                  ? 'bg-white/[0.06] text-white'
                  : 'text-[#F2D078]'
              }`}
            >
              {activeMember ? (
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <UserCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {profileNavLabel}
                {applicationsCount > 0 ? ` (${applicationsCount})` : ''}
              </span>
              <span
                aria-hidden="true"
                className={`absolute right-4 bottom-0 left-4 h-[2px] origin-left bg-[#DFB44A] transition-transform duration-200 ${
                  currentRoute === 'profile'
                    ? 'scale-x-100'
                    : 'scale-x-0 group-hover:scale-x-100'
                }`}
              />
            </button>
          </nav>

          {/* Zone 3: Language Switch, Native Install & Action Sheet Trigger */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden md:block">
              <PWAInstallButton lang={lang} variant="header" />
            </div>

            {onOpenQuickSearch && (
              <button
                type="button"
                data-testid="mobile-smart-search-trigger"
                onClick={() => {
                  triggerHaptic('tap');
                  onOpenQuickSearch();
                }}
                aria-label={
                  lang === 'ha' ? 'Buɗe Bincike Mai Sauri' : 'Open quick search'
                }
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/18 bg-white/[0.08] text-[#F5D072] transition-all hover:border-[#DFB44A]/60 hover:bg-white/12 active:scale-90 xl:hidden"
              >
                <Search className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            )}

            <LanguageSwitch
              lang={lang}
              onSelectLanguage={onSelectLanguage}
              layoutGroupId="header-lang-pill"
              size="compact"
            />

            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden h-9 items-center gap-1.5 rounded-full bg-gradient-to-b from-[#E5BC56] to-[#C89524] px-4 font-display text-xs font-bold tracking-[0.04em] whitespace-nowrap text-[#071224] shadow-sm shadow-[#C89524]/25 transition-all duration-200 hover:brightness-105 active:scale-[0.98] sm:inline-flex"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isAdminAuthenticated ? t.adminConsole : t.adminLogin}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                setMobileMenuOpen((prev) => !prev);
              }}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/18 bg-white/[0.08] text-white transition-all hover:border-[#DFB44A]/60 hover:bg-white/12 active:scale-90 xl:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Reading Progress Gold Line */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress }}
          className="h-[2px] w-full origin-left bg-gradient-to-r from-[#C89524] via-[#F2D078] to-[#C89524]"
        />
      </header>

      {/* Native Mobile Slide-Up Action Sheet (replaces clunky top dropdown) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#040B17]/75 backdrop-blur-sm xl:hidden"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileMenuOpen(false);
            }}
          >
            <motion.div
              id="mobile-navigation-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="YFI App Menu"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.35 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 90 || info.velocity.y > 420) {
                  setMobileMenuOpen(false);
                }
              }}
              className="pb-safe max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border-t border-white/15 bg-[#071224] px-5 pt-2.5 pb-7 text-white shadow-2xl"
            >
              {/* Native Grab Handle */}
              <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-white/25" />

              {/* Sheet Header */}
              <div className="flex items-center justify-between gap-3 pb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 overflow-hidden rounded-full p-[1.5px] ring-1 ring-[#DFB44A]/80">
                    <img
                      src={YFI_LOGO_PATH}
                      alt="Yari Future Initiative crest"
                      className="h-full w-full rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <p className="font-display text-sm font-extrabold text-white">
                      {t.brandName}
                    </p>
                    <p className="font-mono text-[10px] font-semibold tracking-[0.08em] text-[#DFB44A] uppercase">
                      {activeMember
                        ? `${activeMember.fullName} · ${activeMember.state}`
                        : '19 Northern States'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white active:scale-90"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Grouped Native Navigation List */}
              <nav
                aria-label="Mobile navigation"
                className="overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04] divide-y divide-white/10"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentRoute === item.route;
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate(item.route);
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-[54px] w-full items-center justify-between px-4 py-3 text-left transition-colors active:bg-white/10 ${
                        isActive ? 'bg-[#DFB44A]/12 text-[#F5D072]' : 'text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                            isActive
                              ? 'bg-[#DFB44A] text-[#071224]'
                              : 'bg-white/10 text-[#DFB44A]'
                          }`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="font-display text-sm font-bold">
                          {item.label}
                        </span>
                      </span>
                      <ChevronRight
                        className="h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenProfile();
                  }}
                  className="flex min-h-[54px] w-full items-center justify-between px-4 py-3 text-left text-[#F5D072] transition-colors active:bg-white/10"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DFB44A]/18 text-[#F5D072]">
                      {activeMember ? (
                        <UserCheck className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <span className="font-display text-sm font-bold">
                      {profileNavLabel}
                      {applicationsCount > 0 ? ` (${applicationsCount})` : ''}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#DFB44A]/70" aria-hidden="true" />
                </button>
              </nav>

              {/* Language Row */}
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3">
                <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-slate-300 uppercase">
                  {lang === 'ha' ? 'Harshe' : 'Language'}
                </span>
                <LanguageSwitch
                  lang={lang}
                  onSelectLanguage={onSelectLanguage}
                  layoutGroupId="mobile-lang-pill"
                  size="full"
                />
              </div>

              {/* Action Buttons */}
              <div className="mt-4 grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenRegister();
                  }}
                  className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#E5BC56] to-[#C89524] px-5 py-3 font-display text-sm font-bold text-[#071224] shadow-lg shadow-[#C89524]/25 active:scale-[0.98]"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>{t.heroPrimaryCta}</span>
                </button>

                <PWAInstallButton lang={lang} variant="drawer" />

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/[0.05] px-5 py-2.5 font-display text-sm font-semibold text-white transition-colors hover:border-[#DFB44A] active:scale-[0.98]"
                >
                  <Lock className="h-4 w-4 text-[#DFB44A]" aria-hidden="true" />
                  <span>{isAdminAuthenticated ? t.adminConsole : t.adminLogin}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
