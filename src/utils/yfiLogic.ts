import {
  NORTHERN_STATES,
  type NorthernStateEntry,
  type NorthernZone,
} from '../data/yfiData';

export type Language = 'en' | 'ha';

export type AppViewRoute =
  | 'home'
  | 'opportunities'
  | 'updates'
  | 'states'
  | 'register'
  | 'profile'
  | 'admin';

export type FocusAreaId = 'Education' | 'Innovation' | 'Technology' | 'Entrepreneurship';

export type OpportunityStatus = 'Open' | 'Closing Soon' | 'Upcoming';

export type ApplicationStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Shortlisted'
  | 'Accepted'
  | 'Not Selected';

export type NewsCategory = 'Announcement' | 'Programme' | 'Community' | 'Event';

export interface Opportunity {
  id: string;
  title: string;
  titleHa?: string;
  category: FocusAreaId;
  status: OpportunityStatus;
  deadline: string;
  location: string;
  locationHa?: string;
  isSample: boolean;
  summary: string;
  summaryHa?: string;
  eligibility: string;
  eligibilityHa?: string;
  highlights: string[];
  highlightsHa?: string[];
}

export interface MemberProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  state: string;
  focusArea: FocusAreaId;
  goal: string;
  createdAt: string;
}

export interface OpportunityApplication {
  id: string; // e.g. YFI-APP-2026-0001
  opportunityId: string;
  opportunityTitle: string;
  opportunityCategory: FocusAreaId;
  memberId?: string;
  fullName: string;
  email: string;
  phone: string;
  state: string;
  statement: string;
  status: ApplicationStatus;
  adminNote?: string;
  submittedAt: string;
  updatedAt: string;
}

export interface NewsItem {
  id: string;
  title: string;
  titleHa?: string;
  category: NewsCategory;
  date: string;
  summary: string;
  summaryHa?: string;
  content: string;
  contentHa?: string;
  featured?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  titleHa?: string;
  caption: string;
  captionHa?: string;
  location: string;
  date: string;
  imageUrl: string;
}

export interface SiteUpdateEntry {
  id: string;
  title: string;
  message: string;
  date: string;
}

export interface SiteSettings {
  bannerEnabled: boolean;
  bannerTag: string;
  bannerMessage: string;
  contactEmail: string;
  updates: SiteUpdateEntry[];
}

export type OpportunitySortOrder = 'default' | 'deadline-asc' | 'title-asc';

export interface OpportunityFilterState {
  query: string;
  category: 'All' | FocusAreaId;
  status?: 'All' | OpportunityStatus;
  sort?: OpportunitySortOrder;
}

export interface AdminMemberFilterState {
  query: string;
  state: 'All' | string;
  focusArea: 'All' | FocusAreaId;
}

export interface AdminApplicationFilterState {
  query: string;
  status: 'All' | ApplicationStatus;
  state: 'All' | string;
}

export interface ProfileFormInput {
  fullName: string;
  email: string;
  phone: string;
  state: string;
  focusArea: FocusAreaId | '';
  goal: string;
}

export interface ApplicationFormInput {
  fullName: string;
  email: string;
  phone: string;
  state: string;
  statement: string;
}

export interface AdminOpportunityInput {
  title: string;
  category: FocusAreaId;
  status: OpportunityStatus;
  deadline: string;
  location: string;
  summary: string;
  eligibility: string;
}

export interface AdminNewsInput {
  title: string;
  category: NewsCategory;
  date: string;
  summary: string;
  content: string;
}

export interface AdminGalleryInput {
  title: string;
  caption: string;
  location: string;
  date: string;
  imageUrl: string;
}

export interface AdminSiteUpdateInput {
  title: string;
  message: string;
  date: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export const VALID_FOCUS_AREAS: readonly FocusAreaId[] = [
  'Education',
  'Innovation',
  'Technology',
  'Entrepreneurship',
] as const;

export const VALID_APPLICATION_STATUSES: readonly ApplicationStatus[] = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Accepted',
  'Not Selected',
] as const;

export const VALID_NEWS_CATEGORIES: readonly NewsCategory[] = [
  'Announcement',
  'Programme',
  'Community',
  'Event',
] as const;

export const DEMO_ADMIN_PASSCODE = 'YFI2026';

export function filterOpportunities(
  opportunities: Opportunity[],
  filter: OpportunityFilterState,
  lang: Language = 'en'
): Opportunity[] {
  const normalizedQuery = filter.query.trim().toLowerCase();
  const statusFilter = filter.status ?? 'All';

  const matched = opportunities.filter((opp) => {
    if (filter.category !== 'All' && opp.category !== filter.category) {
      return false;
    }

    if (statusFilter !== 'All' && opp.status !== statusFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchableParts = [
      opp.title,
      opp.titleHa ?? '',
      opp.summary,
      opp.summaryHa ?? '',
      opp.category,
      opp.location,
      opp.locationHa ?? '',
      opp.eligibility,
      opp.eligibilityHa ?? '',
      opp.status,
      lang === 'ha' ? 'misali' : 'sample',
    ];

    return searchableParts.some((part) => part.toLowerCase().includes(normalizedQuery));
  });

  if (filter.sort === 'deadline-asc') {
    return [...matched].sort((a, b) => a.deadline.localeCompare(b.deadline));
  }

  if (filter.sort === 'title-asc') {
    return [...matched].sort((a, b) => {
      const aTitle = lang === 'ha' && a.titleHa ? a.titleHa : a.title;
      const bTitle = lang === 'ha' && b.titleHa ? b.titleHa : b.title;
      return aTitle.localeCompare(bTitle);
    });
  }

  return matched;
}

export function validateProfileForm(
  input: ProfileFormInput,
  lang: Language = 'en'
): ValidationResult {
  const errors: Record<string, string> = {};
  const isHa = lang === 'ha';

  const trimmedName = input.fullName.trim();
  if (trimmedName.length < 2) {
    errors.fullName = isHa
      ? 'Da fatan a shigar da cikakken sunanka (aƙalla haruffa 2).'
      : 'Please enter your full name (at least 2 characters).';
  }

  const trimmedEmail = input.email.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(trimmedEmail)) {
    errors.email = isHa
      ? 'Da fatan a shigar da ingantaccen adireshin imel.'
      : 'Please enter a valid email address.';
  }

  const digitsOnly = input.phone.replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phone = isHa
      ? 'Da fatan a shigar da ingantacciyar lambar waya (lambobi 10–15).'
      : 'Please enter a valid phone number (10–15 digits).';
  }

  if (!NORTHERN_STATES.includes(input.state as (typeof NORTHERN_STATES)[number])) {
    errors.state = isHa
      ? 'Da fatan a zaɓi ɗaya daga cikin jihohin Arewa 19.'
      : 'Please select one of the 19 Northern states.';
  }

  if (!VALID_FOCUS_AREAS.includes(input.focusArea as FocusAreaId)) {
    errors.focusArea = isHa
      ? 'Da fatan a zaɓi fannin da kake sha’awa.'
      : 'Please choose your primary focus area.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateApplicationForm(
  input: ApplicationFormInput,
  lang: Language = 'en'
): ValidationResult {
  const errors: Record<string, string> = {};
  const isHa = lang === 'ha';

  if (input.fullName.trim().length < 2) {
    errors.fullName = isHa
      ? 'Da fatan a shigar da cikakken sunanka.'
      : 'Please enter your full name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(input.email.trim())) {
    errors.email = isHa
      ? 'Da fatan a shigar da ingantaccen adireshin imel.'
      : 'Please enter a valid email address.';
  }

  const digitsOnly = input.phone.replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phone = isHa
      ? 'Da fatan a shigar da ingantacciyar lambar waya (lambobi 10–15).'
      : 'Please enter a valid phone number (10–15 digits).';
  }

  if (!NORTHERN_STATES.includes(input.state as (typeof NORTHERN_STATES)[number])) {
    errors.state = isHa
      ? 'Da fatan a zaɓi ɗaya daga cikin jihohin Arewa 19.'
      : 'Please select one of the 19 Northern states.';
  }

  if (input.statement.trim().length < 15) {
    errors.statement = isHa
      ? 'Da fatan a rubuta taƙaitaccen dalilin neman wannan dama (aƙalla haruffa 15).'
      : 'Please write a short statement of interest (at least 15 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateAdminOpportunity(input: AdminOpportunityInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.title.trim().length < 4) {
    errors.title = 'Enter a programme title (at least 4 characters).';
  }

  if (!VALID_FOCUS_AREAS.includes(input.category)) {
    errors.category = 'Select a valid focus area.';
  }

  if (!input.deadline.trim() || Number.isNaN(Date.parse(input.deadline))) {
    errors.deadline = 'Enter a valid application deadline date.';
  }

  if (input.summary.trim().length < 12) {
    errors.summary = 'Provide a clear short description (at least 12 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateNewsItem(input: AdminNewsInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.title.trim().length < 5) {
    errors.title = 'Enter a news headline (at least 5 characters).';
  }

  if (!VALID_NEWS_CATEGORIES.includes(input.category)) {
    errors.category = 'Select a valid news category.';
  }

  if (!input.date.trim() || Number.isNaN(Date.parse(input.date))) {
    errors.date = 'Select a valid publication date.';
  }

  if (input.summary.trim().length < 12) {
    errors.summary = 'Provide a short summary (at least 12 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateGalleryItem(input: AdminGalleryInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.title.trim().length < 3) {
    errors.title = 'Enter a photo title (at least 3 characters).';
  }

  if (input.caption.trim().length < 8) {
    errors.caption = 'Provide a descriptive caption (at least 8 characters).';
  }

  const trimmedUrl = input.imageUrl.trim();
  const isSafeUrl =
    trimmedUrl.startsWith('/') ||
    trimmedUrl.startsWith('https://') ||
    trimmedUrl.startsWith('http://') ||
    trimmedUrl.startsWith('data:image/');

  if (!isSafeUrl) {
    errors.imageUrl = 'Provide a valid image URL (https://...) or upload a photo.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateSiteUpdate(input: AdminSiteUpdateInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.title.trim().length < 4) {
    errors.title = 'Enter an update title (at least 4 characters).';
  }

  if (input.message.trim().length < 10) {
    errors.message = 'Provide an update message (at least 10 characters).';
  }

  if (!input.date.trim() || Number.isNaN(Date.parse(input.date))) {
    errors.date = 'Select a valid date.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function verifyAdminPasscode(passcode: string): boolean {
  return passcode.trim().toUpperCase() === DEMO_ADMIN_PASSCODE;
}

export function getNextMemberSequence(existingIds: readonly string[]): number {
  let maxSeq = 0;
  for (const id of existingIds) {
    const match = /-(\d+)$/.exec(id.trim());
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }
  return maxSeq + 1;
}

export function getNextApplicationSequence(existingIds: readonly string[]): number {
  return getNextMemberSequence(existingIds);
}

export function generateMemberId(state: string, sequence: number): string {
  const stateCode = state.slice(0, 3).toUpperCase();
  const padded = String(sequence).padStart(4, '0');
  return `YFI-${stateCode}-${padded}`;
}

export function generateApplicationId(sequence: number, year = 2026): string {
  const padded = String(sequence).padStart(4, '0');
  return `YFI-APP-${year}-${padded}`;
}

export function findApplicationsByQuery(
  applications: OpportunityApplication[],
  query: string
): OpportunityApplication[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  return applications.filter(
    (app) =>
      app.id.toLowerCase() === normalized ||
      app.id.toLowerCase().includes(normalized) ||
      app.email.toLowerCase() === normalized ||
      (app.memberId && app.memberId.toLowerCase() === normalized)
  );
}

export function getApplicationStageIndex(status: ApplicationStatus): number {
  switch (status) {
    case 'Submitted':
      return 0;
    case 'Under Review':
      return 1;
    case 'Shortlisted':
      return 2;
    case 'Accepted':
    case 'Not Selected':
      return 3;
  }
}

export function formatDeadlineDate(isoDate: string, lang: Language = 'en'): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat(lang === 'ha' ? 'en-NG' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export interface PlatformStats {
  northernStates: number;
  focusAreas: number;
  registeredMembers: number;
  sampleOpportunities: number;
  statesRepresented: number;
  totalApplications: number;
}

export function computePlatformStats(
  members: MemberProfile[],
  opportunities: Opportunity[],
  applications: OpportunityApplication[] = []
): PlatformStats {
  const uniqueStates = new Set(members.map((m) => m.state));
  return {
    northernStates: NORTHERN_STATES.length,
    focusAreas: VALID_FOCUS_AREAS.length,
    registeredMembers: members.length,
    sampleOpportunities: opportunities.length,
    statesRepresented: uniqueStates.size,
    totalApplications: applications.length,
  };
}

export function parseAppRoute(hash: string): AppViewRoute {
  const normalized = hash.replace(/^#/, '').split('?')[0].toLowerCase();
  if (normalized === '/admin' || normalized.startsWith('/admin/')) {
    return 'admin';
  }
  if (normalized === '/profile' || normalized.startsWith('/profile/')) {
    return 'profile';
  }
  if (
    normalized === '/opportunities' ||
    normalized.startsWith('/opportunities/')
  ) {
    return 'opportunities';
  }
  if (normalized === '/updates' || normalized.startsWith('/updates/')) {
    return 'updates';
  }
  if (normalized === '/states' || normalized.startsWith('/states/')) {
    return 'states';
  }
  if (normalized === '/register' || normalized.startsWith('/register/')) {
    return 'register';
  }
  return 'home';
}

export function getRouteHash(route: AppViewRoute): string {
  switch (route) {
    case 'opportunities':
      return '#/opportunities';
    case 'updates':
      return '#/updates';
    case 'states':
      return '#/states';
    case 'register':
      return '#/register';
    case 'profile':
      return '#/profile';
    case 'admin':
      return '#/admin';
    case 'home':
    default:
      return '#/';
  }
}

export function filterNorthernStates(
  states: readonly NorthernStateEntry[],
  query: string,
  zone: 'All' | NorthernZone
): NorthernStateEntry[] {
  const q = query.trim().toLowerCase();
  return states.filter((entry) => {
    if (zone !== 'All' && entry.zone !== zone) {
      return false;
    }
    if (!q) {
      return true;
    }
    return (
      entry.name.toLowerCase().includes(q) ||
      entry.capital.toLowerCase().includes(q) ||
      entry.zone.toLowerCase().includes(q) ||
      entry.index.includes(q)
    );
  });
}

export function updateMemberInList(
  members: MemberProfile[],
  memberId: string,
  input: ProfileFormInput
): MemberProfile[] {
  return members.map((member) =>
    member.id === memberId
      ? {
          ...member,
          fullName: input.fullName.trim(),
          email: input.email.trim(),
          phone: input.phone.trim(),
          state: input.state,
          focusArea: input.focusArea as FocusAreaId,
          goal: input.goal.trim(),
        }
      : member
  );
}

export function filterAdminMembers(
  members: MemberProfile[],
  filter: AdminMemberFilterState
): MemberProfile[] {
  const q = filter.query.trim().toLowerCase();

  return members.filter((member) => {
    if (filter.state !== 'All' && member.state !== filter.state) {
      return false;
    }
    if (filter.focusArea !== 'All' && member.focusArea !== filter.focusArea) {
      return false;
    }
    if (!q) {
      return true;
    }
    return (
      member.fullName.toLowerCase().includes(q) ||
      member.state.toLowerCase().includes(q) ||
      member.id.toLowerCase().includes(q) ||
      member.email.toLowerCase().includes(q) ||
      member.phone.toLowerCase().includes(q) ||
      member.focusArea.toLowerCase().includes(q)
    );
  });
}

export function filterAdminApplications(
  applications: OpportunityApplication[],
  filter: AdminApplicationFilterState
): OpportunityApplication[] {
  const q = filter.query.trim().toLowerCase();

  return applications.filter((app) => {
    if (filter.status !== 'All' && app.status !== filter.status) {
      return false;
    }
    if (filter.state !== 'All' && app.state !== filter.state) {
      return false;
    }
    if (!q) {
      return true;
    }
    return (
      app.id.toLowerCase().includes(q) ||
      app.fullName.toLowerCase().includes(q) ||
      app.email.toLowerCase().includes(q) ||
      app.state.toLowerCase().includes(q) ||
      app.opportunityTitle.toLowerCase().includes(q) ||
      app.opportunityCategory.toLowerCase().includes(q) ||
      (app.memberId ? app.memberId.toLowerCase().includes(q) : false)
    );
  });
}

export function countApplicationsByStatus(
  applications: OpportunityApplication[]
): Record<'All' | ApplicationStatus, number> {
  const counts: Record<'All' | ApplicationStatus, number> = {
    All: applications.length,
    Submitted: 0,
    'Under Review': 0,
    Shortlisted: 0,
    Accepted: 0,
    'Not Selected': 0,
  };

  for (const app of applications) {
    counts[app.status] = (counts[app.status] ?? 0) + 1;
  }

  return counts;
}

export function filterNewsItems(
  news: NewsItem[],
  query: string,
  category: 'All' | NewsCategory,
  lang: Language = 'en'
): NewsItem[] {
  const q = query.trim().toLowerCase();
  return news.filter((item) => {
    if (category !== 'All' && item.category !== category) {
      return false;
    }
    if (!q) {
      return true;
    }
    const parts = [
      item.title,
      item.titleHa ?? '',
      item.summary,
      item.summaryHa ?? '',
      item.content,
      item.contentHa ?? '',
      item.category,
      lang === 'ha' ? 'labari' : 'news',
    ];
    return parts.some((p) => p.toLowerCase().includes(q));
  });
}

export function buildCsvContent(headers: string[], rows: string[][]): string {
  const escapeCell = (value: string) => {
    const str = String(value ?? '');
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  return [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');
}

