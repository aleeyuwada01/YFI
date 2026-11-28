import {
  HERO_IMAGE_PATH,
  INITIAL_GALLERY,
  INITIAL_NEWS,
  INITIAL_OPPORTUNITIES,
  INITIAL_SITE_SETTINGS,
  NETWORK_IMAGE_PATH,
  TECH_WORKSHOP_IMAGE_PATH,
  YFI_LOGO_PATH,
} from '../data/yfiData';
import type {
  GalleryItem,
  Language,
  MemberProfile,
  NewsItem,
  Opportunity,
  OpportunityApplication,
  SiteSettings,
} from './yfiLogic';

const KEYS = {
  members: 'yfi_registered_members_v1',
  opportunities: 'yfi_opportunities_v1',
  applications: 'yfi_applications_v1',
  news: 'yfi_news_v1',
  gallery: 'yfi_gallery_v1',
  siteSettings: 'yfi_site_settings_v1',
  language: 'yfi_language_v1',
  savedOpportunities: 'yfi_saved_opportunities_v1',
} as const;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadMembers(): MemberProfile[] {
  if (typeof window === 'undefined') return [];
  const data = safeParse<MemberProfile[]>(window.localStorage.getItem(KEYS.members), []);
  return Array.isArray(data) ? data : [];
}

export function saveMembers(members: MemberProfile[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.members, JSON.stringify(members));
  } catch {
    // Ignore quota errors in restricted sandboxes
  }
}

export function loadOpportunities(): Opportunity[] {
  if (typeof window === 'undefined') return INITIAL_OPPORTUNITIES;
  const data = safeParse<Opportunity[]>(
    window.localStorage.getItem(KEYS.opportunities),
    INITIAL_OPPORTUNITIES
  );
  return Array.isArray(data) && data.length > 0 ? data : INITIAL_OPPORTUNITIES;
}

export function saveOpportunities(opportunities: Opportunity[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.opportunities, JSON.stringify(opportunities));
  } catch {
    // Ignore storage write errors
  }
}

export function loadApplications(): OpportunityApplication[] {
  if (typeof window === 'undefined') return [];
  const data = safeParse<OpportunityApplication[]>(
    window.localStorage.getItem(KEYS.applications),
    []
  );
  return Array.isArray(data) ? data : [];
}

export function saveApplications(applications: OpportunityApplication[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.applications, JSON.stringify(applications));
  } catch {
    // Ignore storage write errors
  }
}

export function loadNews(): NewsItem[] {
  if (typeof window === 'undefined') return INITIAL_NEWS;
  const data = safeParse<NewsItem[]>(window.localStorage.getItem(KEYS.news), INITIAL_NEWS);
  return Array.isArray(data) ? data : INITIAL_NEWS;
}

export function saveNews(news: NewsItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.news, JSON.stringify(news));
  } catch {
    // Ignore storage write errors
  }
}

const LEGACY_IMAGE_PATH_MAP: Record<string, string> = {
  '/assets/aistudio/logoooo_22db1933.jpeg': YFI_LOGO_PATH,
  '/src/assets/images/yfi_hero_innovators_1795853410836.jpg': HERO_IMAGE_PATH,
  '/src/assets/images/yfi_network_hub_1795853408474.jpg': NETWORK_IMAGE_PATH,
  '/src/assets/images/yfi_tech_workshop_1795853409514.jpg': TECH_WORKSHOP_IMAGE_PATH,
};

export function loadGallery(): GalleryItem[] {
  if (typeof window === 'undefined') return INITIAL_GALLERY;
  const data = safeParse<GalleryItem[]>(
    window.localStorage.getItem(KEYS.gallery),
    INITIAL_GALLERY
  );
  if (!Array.isArray(data)) return INITIAL_GALLERY;
  return data.map((item) => ({
    ...item,
    imageUrl: LEGACY_IMAGE_PATH_MAP[item.imageUrl] ?? item.imageUrl,
  }));
}

export function saveGallery(gallery: GalleryItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.gallery, JSON.stringify(gallery));
  } catch {
    // Ignore storage write errors
  }
}

export function loadSiteSettings(): SiteSettings {
  if (typeof window === 'undefined') return INITIAL_SITE_SETTINGS;
  const data = safeParse<SiteSettings>(
    window.localStorage.getItem(KEYS.siteSettings),
    INITIAL_SITE_SETTINGS
  );
  if (!data || typeof data.bannerMessage !== 'string') {
    return INITIAL_SITE_SETTINGS;
  }
  return {
    ...INITIAL_SITE_SETTINGS,
    ...data,
    updates: Array.isArray(data.updates) ? data.updates : INITIAL_SITE_SETTINGS.updates,
  };
}

export function saveSiteSettings(settings: SiteSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.siteSettings, JSON.stringify(settings));
  } catch {
    // Ignore storage write errors
  }
}

export function loadLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  const stored = window.localStorage.getItem(KEYS.language);
  return stored === 'ha' ? 'ha' : 'en';
}

export function saveLanguage(lang: Language): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.language, lang);
  } catch {
    // Ignore storage write errors
  }
}

export function loadSavedOpportunityIds(): string[] {
  if (typeof window === 'undefined') return [];
  const data = safeParse<string[]>(
    window.localStorage.getItem(KEYS.savedOpportunities),
    []
  );
  return Array.isArray(data) ? data.filter((id) => typeof id === 'string') : [];
}

export function saveSavedOpportunityIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.savedOpportunities, JSON.stringify(ids));
  } catch {
    // Ignore storage write errors
  }
}
