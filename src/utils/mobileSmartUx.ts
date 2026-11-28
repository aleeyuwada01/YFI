import { NORTHERN_STATES_DIRECTORY } from '../data/yfiData';
import type {
  AppViewRoute,
  Language,
  MemberProfile,
  NewsItem,
  Opportunity,
  OpportunityApplication,
} from './yfiLogic';

export const MOBILE_TAB_ORDER: readonly AppViewRoute[] = [
  'home',
  'opportunities',
  'states',
  'updates',
  'profile',
] as const;

/**
 * Computes directional slide polarity (+1 = slide from right, -1 = slide from left, 0 = neutral)
 * so switching bottom navigation tabs feels like a native mobile tab bar.
 */
export function computeRouteSlideDirection(
  fromRoute: AppViewRoute,
  toRoute: AppViewRoute
): -1 | 0 | 1 {
  if (fromRoute === toRoute) return 0;
  const fromIdx = MOBILE_TAB_ORDER.indexOf(fromRoute);
  const toIdx = MOBILE_TAB_ORDER.indexOf(toRoute);
  if (fromIdx === -1 || toIdx === -1) return 0;
  return toIdx > fromIdx ? 1 : -1;
}

export interface MobileScrollChromeState {
  compactBottomNav: boolean;
  showBackToTop: boolean;
}

/**
 * Pure state transition for scroll-aware mobile chrome:
 * - Compacts the bottom bar during sustained downward reading (> 160px) to maximize viewport space.
 * - Immediately restores full bottom bar on upward scroll or near top of page.
 * - Surfaces a thumb-reachable Scroll-to-Top button once scrolled past 480px.
 */
export function computeScrollChromeState(
  prevScrollY: number,
  nextScrollY: number,
  currentlyCompact: boolean
): MobileScrollChromeState {
  const safeY = Math.max(0, nextScrollY);
  const delta = safeY - Math.max(0, prevScrollY);
  const showBackToTop = safeY >= 480;

  if (safeY <= 80) {
    return { compactBottomNav: false, showBackToTop };
  }
  if (delta >= 16 && safeY >= 160) {
    return { compactBottomNav: true, showBackToTop };
  }
  if (delta <= -10) {
    return { compactBottomNav: false, showBackToTop };
  }
  return { compactBottomNav: currentlyCompact, showBackToTop };
}

export interface SmartMobileNextAction {
  kind: 'track' | 'saved' | 'recommended' | 'register';
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  payload?: string;
}

/**
 * Computes a single contextual "Smart Next Action" card for mobile users
 * based on their current journey state (active applications, saved items, profile focus area).
 */
export function getSmartMobileNextAction(params: {
  activeMember: MemberProfile | null;
  applications: OpportunityApplication[];
  opportunities: Opportunity[];
  savedIds: string[];
  lang: Language;
}): SmartMobileNextAction {
  const { activeMember, applications, opportunities, savedIds, lang } = params;

  if (applications.length > 0) {
    const latest = applications[0];
    return {
      kind: 'track',
      eyebrow: lang === 'ha' ? 'CI GABA DA BIN DIDDIGI' : 'CONTINUE TRACKING',
      title: `${latest.id} · ${latest.status}`,
      subtitle: latest.opportunityTitle,
      ctaLabel: lang === 'ha' ? 'Duba Matsayi' : 'Track Status',
      payload: latest.id,
    };
  }

  if (savedIds.length > 0) {
    const savedOpp = opportunities.find((o) => savedIds.includes(o.id));
    if (savedOpp) {
      return {
        kind: 'saved',
        eyebrow:
          lang === 'ha'
            ? `ADANANNU (${savedIds.length})`
            : `SAVED PROGRAMMES (${savedIds.length})`,
        title: lang === 'ha' && savedOpp.titleHa ? savedOpp.titleHa : savedOpp.title,
        subtitle:
          lang === 'ha'
            ? 'Kammala neman wannan dama da ka ajiye.'
            : 'Pick up right where you left off and submit your application.',
        ctaLabel: lang === 'ha' ? 'Buɗe Dama' : 'Open Saved',
        payload: savedOpp.id,
      };
    }
  }

  if (activeMember) {
    const match =
      opportunities.find((o) => o.category === activeMember.focusArea) ??
      opportunities[0];
    if (match) {
      return {
        kind: 'recommended',
        eyebrow:
          lang === 'ha'
            ? `AN ZAƁA MAKA · ${activeMember.focusArea.toUpperCase()}`
            : `PICKED FOR YOU · ${activeMember.focusArea.toUpperCase()}`,
        title: lang === 'ha' && match.titleHa ? match.titleHa : match.title,
        subtitle:
          lang === 'ha'
            ? `Ya dace da sha’awarka a ${activeMember.state}.`
            : `Matched to your ${activeMember.focusArea} focus in ${activeMember.state}.`,
        ctaLabel: lang === 'ha' ? 'Duba Shiri' : 'View Match',
        payload: match.id,
      };
    }
  }

  return {
    kind: 'register',
    eyebrow: lang === 'ha' ? 'FARA A CIKIN SAƘANNI 60' : 'GET STARTED IN 60 SECONDS',
    title:
      lang === 'ha'
        ? 'Ƙirƙiri Shafin Mamban YFI'
        : 'Create Your Free YFI Youth Profile',
    subtitle:
      lang === 'ha'
        ? 'Ajiye bayananka don cike takardar neman dama da taɓawa ɗaya.'
        : 'Auto-fill programme applications and track every stage across 19 Northern states.',
    ctaLabel: lang === 'ha' ? 'Ƙirƙiri Shafi' : 'Create Profile',
  };
}

export interface MobileSpotlightResult {
  id: string;
  kind: 'opportunity' | 'state' | 'news';
  title: string;
  subtitle: string;
  meta: string;
}

/**
 * Fast unified client-side spotlight search across Opportunities, all 19 Northern States,
 * and YFI News stories for instant one-thumb mobile jumping.
 */
export function searchMobileSpotlight(
  rawQuery: string,
  opportunities: Opportunity[],
  news: NewsItem[],
  lang: Language
): MobileSpotlightResult[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return opportunities.slice(0, 3).map((opp) => ({
      id: opp.id,
      kind: 'opportunity',
      title: lang === 'ha' && opp.titleHa ? opp.titleHa : opp.title,
      subtitle: `${opp.category} · ${opp.location}`,
      meta: opp.status,
    }));
  }

  const results: MobileSpotlightResult[] = [];

  for (const opp of opportunities) {
    const title = lang === 'ha' && opp.titleHa ? opp.titleHa : opp.title;
    const haystack = `${opp.title} ${opp.titleHa ?? ''} ${opp.category} ${opp.summary} ${opp.location}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        id: opp.id,
        kind: 'opportunity',
        title,
        subtitle: `${opp.category} · ${opp.location}`,
        meta: opp.status,
      });
    }
  }

  for (const st of NORTHERN_STATES_DIRECTORY) {
    const haystack = `${st.name} ${st.capital} ${st.zone}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        id: st.name,
        kind: 'state',
        title: `${st.name} State`,
        subtitle: `${st.capital} · ${st.zone}`,
        meta: lang === 'ha' ? 'Jiha' : '19 States',
      });
    }
  }

  for (const item of news) {
    const haystack = `${item.title} ${item.category} ${item.summary}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        id: item.id,
        kind: 'news',
        title: item.title,
        subtitle: item.summary,
        meta: item.category,
      });
    }
  }

  return results.slice(0, 8);
}
