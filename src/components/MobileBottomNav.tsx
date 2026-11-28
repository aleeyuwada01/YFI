import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Briefcase,
  Home,
  MapPin,
  Newspaper,
  UserCircle2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { triggerHaptic } from '../utils/haptics';
import { computeScrollChromeState } from '../utils/mobileSmartUx';
import type { AppViewRoute, Language } from '../utils/yfiLogic';

interface MobileBottomNavProps {
  currentRoute: AppViewRoute;
  lang: Language;
  applicationsCount: number;
  onNavigate: (route: AppViewRoute) => void;
}

export function MobileBottomNav({
  currentRoute,
  lang,
  applicationsCount,
  onNavigate,
}: MobileBottomNavProps) {
  const [compactNav, setCompactNav] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const lastScrollYRef = useRef(0);
  const compactRef = useRef(false);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    setCompactNav(false);
    compactRef.current = false;
    setShowBackToTop(window.scrollY >= 480);

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const nextY = window.scrollY;
        const nextState = computeScrollChromeState(
          lastScrollYRef.current,
          nextY,
          compactRef.current
        );
        lastScrollYRef.current = nextY;
        compactRef.current = nextState.compactBottomNav;
        setCompactNav(nextState.compactBottomNav);
        setShowBackToTop(nextState.showBackToTop);
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentRoute]);

  const items: {
    route: AppViewRoute;
    label: string;
    icon: typeof Home;
    badge?: number;
  }[] = [
    {
      route: 'home',
      label: lang === 'ha' ? 'Gida' : 'Home',
      icon: Home,
    },
    {
      route: 'opportunities',
      label: lang === 'ha' ? 'Damarmaki' : 'Programmes',
      icon: Briefcase,
    },
    {
      route: 'states',
      label: lang === 'ha' ? 'Jihohi 19' : '19 States',
      icon: MapPin,
    },
    {
      route: 'updates',
      label: lang === 'ha' ? 'Labarai' : 'News',
      icon: Newspaper,
    },
    {
      route: 'profile',
      label: lang === 'ha' ? 'Shafina' : 'Profile',
      icon: UserCircle2,
      badge: applicationsCount > 0 ? applicationsCount : undefined,
    },
  ];

  const handleTabPress = (route: AppViewRoute) => {
    triggerHaptic('nav');
    if (route === currentRoute) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    onNavigate(route);
  };

  const handleScrollToTop = () => {
    triggerHaptic('tap');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Thumb-Reachable Smart Scroll-to-Top Pill on Mobile */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            data-testid="mobile-scroll-top-btn"
            aria-label={lang === 'ha' ? 'Koma saman shafi' : 'Scroll back to top'}
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: compactNav ? 5 : 0,
            }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            onClick={handleScrollToTop}
            className="fixed right-4 bottom-[74px] z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#DFB44A]/50 bg-[#071224]/92 text-[#F5D072] shadow-xl shadow-black/35 backdrop-blur-xl active:scale-90 md:hidden"
          >
            <ArrowUp className="h-4.5 w-4.5" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Scroll-Aware Native Floating Bottom Tab Bar */}
      <motion.nav
        id="mobile-bottom-nav"
        data-compact={compactNav ? 'true' : 'false'}
        aria-label="Mobile quick navigation"
        animate={{
          y: compactNav ? 3 : 0,
          opacity: compactNav ? 0.94 : 1,
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
        className="pb-safe fixed inset-x-0 bottom-0 z-40 select-none border-t border-white/12 bg-[#071224]/94 shadow-[0_-10px_30px_rgba(4,11,23,0.45)] backdrop-blur-2xl md:hidden"
      >
        <div className="mx-auto grid h-[58px] max-w-lg grid-cols-5 items-stretch px-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleTabPress(item.route)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl transition-transform duration-150 active:scale-90 ${
                  isActive ? 'text-[#F5D072]' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="relative flex h-7 w-12 items-center justify-center rounded-full">
                  {isActive && (
                    <motion.span
                      layoutId="mobile-tab-pill"
                      transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#DFB44A]/18 ring-1 ring-[#DFB44A]/35"
                    />
                  )}
                  <Icon
                    className="relative z-10 h-[19px] w-[19px]"
                    strokeWidth={isActive ? 2.35 : 1.85}
                    aria-hidden="true"
                  />
                  {item.badge !== undefined && (
                    <span className="absolute -top-0.5 right-1.5 z-20 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DFB44A] px-1 font-mono text-[9px] font-extrabold text-[#071224] ring-2 ring-[#071224] tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span
                  className={`font-display text-[10px] leading-none tracking-tight whitespace-nowrap transition-colors ${
                    isActive
                      ? 'font-extrabold text-[#F5D072]'
                      : 'font-semibold text-slate-400'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </motion.nav>
    </>
  );
}
