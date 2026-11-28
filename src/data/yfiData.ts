import type {
  FocusAreaId,
  GalleryItem,
  Language,
  NewsItem,
  Opportunity,
  SiteSettings,
} from '../utils/yfiLogic';

export const YFI_LOGO_PATH = '/assets/aistudio/logoooo_22db1933.jpeg';
export const HERO_IMAGE_PATH = '/src/assets/images/yfi_hero_innovators_1795853410836.jpg';
export const NETWORK_IMAGE_PATH = '/src/assets/images/yfi_network_hub_1795853408474.jpg';
export const TECH_WORKSHOP_IMAGE_PATH = '/src/assets/images/yfi_tech_workshop_1795853409514.jpg';

export const NORTHERN_STATES = [
  'Adamawa',
  'Bauchi',
  'Benue',
  'Borno',
  'Gombe',
  'Jigawa',
  'Kaduna',
  'Kano',
  'Katsina',
  'Kebbi',
  'Kogi',
  'Kwara',
  'Nasarawa',
  'Niger',
  'Plateau',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara',
] as const;

export type NorthernState = (typeof NORTHERN_STATES)[number];

export type NorthernZone = 'North-West' | 'North-East' | 'North-Central';

export interface NorthernStateEntry {
  index: string;
  name: NorthernState;
  capital: string;
  zone: NorthernZone;
}

export const NORTHERN_ZONES: readonly NorthernZone[] = [
  'North-West',
  'North-East',
  'North-Central',
] as const;

export const NORTHERN_STATES_DIRECTORY: readonly NorthernStateEntry[] = [
  { index: '01', name: 'Adamawa', capital: 'Yola', zone: 'North-East' },
  { index: '02', name: 'Bauchi', capital: 'Bauchi', zone: 'North-East' },
  { index: '03', name: 'Benue', capital: 'Makurdi', zone: 'North-Central' },
  { index: '04', name: 'Borno', capital: 'Maiduguri', zone: 'North-East' },
  { index: '05', name: 'Gombe', capital: 'Gombe', zone: 'North-East' },
  { index: '06', name: 'Jigawa', capital: 'Dutse', zone: 'North-West' },
  { index: '07', name: 'Kaduna', capital: 'Kaduna', zone: 'North-West' },
  { index: '08', name: 'Kano', capital: 'Kano', zone: 'North-West' },
  { index: '09', name: 'Katsina', capital: 'Katsina', zone: 'North-West' },
  { index: '10', name: 'Kebbi', capital: 'Birnin Kebbi', zone: 'North-West' },
  { index: '11', name: 'Kogi', capital: 'Lokoja', zone: 'North-Central' },
  { index: '12', name: 'Kwara', capital: 'Ilorin', zone: 'North-Central' },
  { index: '13', name: 'Nasarawa', capital: 'Lafia', zone: 'North-Central' },
  { index: '14', name: 'Niger', capital: 'Minna', zone: 'North-Central' },
  { index: '15', name: 'Plateau', capital: 'Jos', zone: 'North-Central' },
  { index: '16', name: 'Sokoto', capital: 'Sokoto', zone: 'North-West' },
  { index: '17', name: 'Taraba', capital: 'Jalingo', zone: 'North-East' },
  { index: '18', name: 'Yobe', capital: 'Damaturu', zone: 'North-East' },
  { index: '19', name: 'Zamfara', capital: 'Gusau', zone: 'North-West' },
] as const;

export interface FocusAreaDefinition {
  id: FocusAreaId;
  index: string;
  en: {
    name: string;
    headline: string;
    description: string;
    outcomes: string;
  };
  ha: {
    name: string;
    headline: string;
    description: string;
    outcomes: string;
  };
}

export const FOCUS_AREAS: FocusAreaDefinition[] = [
  {
    id: 'Education',
    index: '01.',
    en: {
      name: 'Education',
      headline: 'Academic excellence & scholarships',
      description:
        'Connecting secondary graduates, undergraduates, and emerging researchers to merit scholarships, study fellowships, and mentorship pathways.',
      outcomes: 'Scholarships · Academic Mentorship · Fellowships',
    },
    ha: {
      name: 'Ilimi',
      headline: 'Ƙwarewar karatu da tallafin karatu',
      description:
        'Haɗa matasa da ɗalibai da damar tallafin karatu, bincike, da jagoranci domin cimma burin ilimi.',
      outcomes: 'Tallafin Karatu · Jagoranci · Bincike',
    },
  },
  {
    id: 'Innovation',
    index: '02.',
    en: {
      name: 'Innovation',
      headline: 'Civic solutions & applied ideas',
      description:
        'Supporting young problem-solvers building practical answers in agriculture, clean energy, healthcare access, and community development.',
      outcomes: 'Design Challenges · Idea Showcases · Labs',
    },
    ha: {
      name: 'Ƙirƙira',
      headline: 'Sabbin dabaru don cigaban al’umma',
      description:
        'Tallafa wa matasa masu fito da sabbin hanyoyin magance matsalolin noma, makamashi, kiwon lafiya, da cigaban al’umma.',
      outcomes: 'Gasar Ƙirƙira · Nunin Basira · Bincike',
    },
  },
  {
    id: 'Technology',
    index: '03.',
    en: {
      name: 'Technology',
      headline: 'Software, data & digital fluency',
      description:
        'Structured technical training in software engineering, data literacy, product design, and modern digital careers across Northern Nigeria.',
      outcomes: 'Coding Tracks · Digital Skills · Tech Hubs',
    },
    ha: {
      name: 'Fasaha',
      headline: 'Horo kan na’ura da fasahar zamani',
      description:
        'Horo na musamman kan ƙera manhajoji, sarrafa bayanai, da dabarun aiki a duniyar fasahar zamani.',
      outcomes: 'Horo na Kwamfuta · Fasahar Zamani · Cibiyoyi',
    },
  },
  {
    id: 'Entrepreneurship',
    index: '04.',
    en: {
      name: 'Entrepreneurship',
      headline: 'Venture readiness & enterprise growth',
      description:
        'Equipping young founders and artisans with business fundamentals, financial discipline, market access, and enterprise coaching.',
      outcomes: 'Founders Clinics · Enterprise Grants · Markets',
    },
    ha: {
      name: 'Kasuwanci',
      headline: 'Gina sana’o’i da bunƙasa kasuwanci',
      description:
        'Bai wa matasa ‘yan kasuwa ilimin gudanar da sana’a, tsara kuɗi, da samun kasuwa domin bunƙasa ayyukansu.',
      outcomes: 'Horo na Sana’a · Tallafin Kasuwanci · Kasuwa',
    },
  },
];

export const INITIAL_OPPORTUNITIES: Opportunity[] = [
  {
    id: 'sample-edu-2026',
    title: 'Northern Scholars Merit Fellowship',
    titleHa: 'Tallafin Karatu na Ɗaliban Arewa (Misali)',
    category: 'Education',
    status: 'Open',
    deadline: '2027-02-15',
    location: 'All 19 Northern States',
    locationHa: 'Duka Jihohin Arewa 19',
    isSample: true,
    summary:
      'Sample programme supporting high-potential Northern Nigerian undergraduates and recent secondary school graduates with tuition guidance, academic mentorship, and research readiness.',
    summaryHa:
      'Shirin misali na tallafa wa ƙwararrun ɗalibai a jihohin Arewa da jagorancin karatu, shirye-shiryen jami’a, da bincike.',
    eligibility:
      'Young people aged 16–26 residing in or originating from any of the 19 Northern states.',
    eligibilityHa:
      'Matasa masu shekaru 16–26 da ke zaune ko suka fito daga ɗaya daga cikin jihohin Arewa 19.',
    highlights: [
      'Structured academic mentorship from regional faculty',
      'Scholarship application and essay clinics',
      'Peer learning cohorts across all 19 states',
    ],
    highlightsHa: [
      'Jagoranci daga ƙwararrun malamai',
      'Horo kan neman tallafin karatu',
      'Haɗin gwiwa tsakanin ɗaliban jihohi 19',
    ],
  },
  {
    id: 'sample-tech-2026',
    title: 'Northern Youth Digital & Software Track',
    titleHa: 'Shirin Horon Fasahar Zamani da Manhajoji (Misali)',
    category: 'Technology',
    status: 'Open',
    deadline: '2027-01-30',
    location: 'Hybrid · Northern Regional Hubs',
    locationHa: 'Cibiyoyin Arewa da Yanar Gizo',
    isSample: true,
    summary:
      'Sample 12-week applied skills track introducing aspiring developers and designers to web engineering, data analysis, and portfolio-ready technical projects.',
    summaryHa:
      'Shirin misali na makonni 12 domin koyar da matasa dabarun ƙera shafukan yanar gizo, nazarin bayanai, da aikin fasaha.',
    eligibility:
      'Beginners and intermediate learners across Northern Nigeria with strong commitment to hands-on projects.',
    eligibilityHa:
      'Masu farawa da masu son ƙara sani a fannin fasaha daga jihohin Arewa 19.',
    highlights: [
      'Hands-on weekly project reviews',
      'Practical portfolio built around local challenges',
      'Career readiness and remote work guidance',
    ],
    highlightsHa: [
      'Ayyukan gwaji na mako-mako',
      'Gina kyakkyawan kundin ayyuka',
      'Shawarwari kan samun aikin fasaha',
    ],
  },
  {
    id: 'sample-inn-2026',
    title: 'Regional Civic & Agritech Innovation Challenge',
    titleHa: 'Gasar Ƙirƙirar Fasahar Noma da Al’umma (Misali)',
    category: 'Innovation',
    status: 'Closing Soon',
    deadline: '2026-12-20',
    location: 'All 19 Northern States',
    locationHa: 'Duka Jihohin Arewa 19',
    isSample: true,
    summary:
      'Sample idea showcase inviting youth teams to pitch practical prototypes addressing post-harvest storage, solar energy, water access, and community resilience.',
    summaryHa:
      'Gasar misali da ke gayyatar matasa su gabatar da sabbin dabaru kan adana amfanin gona, makamashin rana, da ruwa.',
    eligibility:
      'Individuals or teams of 2–4 young innovators based in Northern Nigeria.',
    eligibilityHa:
      'Ɗaiɗaikun matasa ko ƙungiyoyin mutane 2–4 daga Arewacin Najeriya.',
    highlights: [
      'Prototype refinement workshops with engineers',
      'Regional demo day showcase opportunity',
      'Direct visibility with community partners',
    ],
    highlightsHa: [
      'Bita tare da ƙwararrun injiniyoyi',
      'Damar baje kolin fasaha a matakin yanki',
      'Haɗuwa da abokan hulɗa na cigaba',
    ],
  },
  {
    id: 'sample-ent-2026',
    title: 'Arewa Emerging Founders & Enterprise Clinic',
    titleHa: 'Cibiyar Tallafa wa Matasan ‘Yan Kasuwa (Misali)',
    category: 'Entrepreneurship',
    status: 'Upcoming',
    deadline: '2027-03-10',
    location: 'Kano · Kaduna · Online',
    locationHa: 'Kano · Kaduna · Yanar Gizo',
    isSample: true,
    summary:
      'Sample venture-readiness clinic equipping young business owners with bookkeeping fundamentals, digital commerce tools, customer discovery, and growth planning.',
    summaryHa:
      'Shirin misali na koyar da matasan ‘yan kasuwa tsarin lissafin kuɗi, kasuwancin zamani, da dabarun faɗaɗa sana’a.',
    eligibility:
      'Youth-led micro and small businesses or validated enterprise ideas across the 19 Northern states.',
    eligibilityHa:
      'Ƙananan sana’o’i na matasa ko sabbin tsare-tsaren kasuwanci a jihohin Arewa 19.',
    highlights: [
      'Practical financial management and pricing models',
      'Digital sales channels and brand positioning',
      'Peer founder accountability circles',
    ],
    highlightsHa: [
      'Tsarin tafiyar da kuɗi da farashi',
      'Hanyoyin tallata haja ta zamani',
      'Zaurukan tattaunawa na ‘yan kasuwa',
    ],
  },
];

export const INITIAL_NEWS: NewsItem[] = [
  {
    id: 'news-launch-2026',
    title: 'Yari Future Initiative Opens 2026 Youth Opportunity Portal Across All 19 Northern States',
    titleHa: 'Yari Future Initiative Ta Buɗe Dandalin Damar Matasa na 2026 a Jihohin Arewa 19',
    category: 'Announcement',
    date: '2026-11-18',
    featured: true,
    summary:
      'Young people across Northern Nigeria can now create a YFI profile, apply for featured fellowships and digital tracks, and monitor every stage of their application online.',
    summaryHa:
      'Matasa a faɗin Arewacin Najeriya yanzu za su iya ƙirƙirar bayani a YFI, neman shirye-shirye, da bin diddigin matsayin nemansu kai tsaye.',
    content:
      'Built as a complementary pillar to the broader Yari platform, YFI brings Education, Innovation, Technology, and Entrepreneurship pathways into one transparent, bilingual digital home. Applicants receive an instant reference code upon submission and can follow review updates in real time.',
    contentHa:
      'An gina YFI ne domin haɗa fannonin Ilimi, Ƙirƙira, Fasaha, da Kasuwanci a wuri guda cikin harshen Turanci da Hausa. Masu nema za su samu lambar shaida nan take domin bin diddigin ci gaban nemansu.',
  },
  {
    id: 'news-hub-cohort-2026',
    title: 'Regional Digital & Agritech Cohort Orientation Announced for Kano, Kaduna & Maiduguri',
    titleHa: 'An Sanar da Shirin Fara Horon Fasaha da Noma a Kano, Kaduna da Maiduguri',
    category: 'Programme',
    date: '2026-11-10',
    summary:
      'Hybrid orientation sessions will welcome accepted youth innovators and aspiring engineers to practical labs focused on software, clean energy, and local enterprise.',
    summaryHa:
      'Za a gudanar da taron maraba ga matasan da aka zaɓa domin shiga horon fasahar zamani, makamashin rana, da kasuwanci.',
    content:
      'Selected participants from all 19 states will join weekly live clinics and regional hub meetups. Mentors drawn from Northern Nigerian universities and technology hubs will guide teams from concept to working prototype.',
    contentHa:
      'Matasan da aka zaɓa daga jihohi 19 za su shiga horo na mako-mako tare da ƙwararrun malamai da injiniyoyi daga jami’o’i da cibiyoyin fasaha na Arewa.',
  },
  {
    id: 'news-campus-outreach-2026',
    title: 'Campus Ambassadors Mobilising First-Time Applicants in Sokoto, Jos, Ilorin & Makurdi',
    titleHa: 'Jakadun Makarantu Suna Wayar da Kan Matasa a Sokoto, Jos, Ilorin da Makurdi',
    category: 'Community',
    date: '2026-11-02',
    summary:
      'Student volunteers are hosting registration clinics to help secondary school graduates and undergraduates prepare strong scholarship and innovation submissions.',
    summaryHa:
      'Masu aikin sa-kai a makarantu suna taimaka wa ɗalibai wajen cike fom da shirya takardun neman tallafin karatu da ƙirƙira.',
    content:
      'Every state chapter is focused on ensuring rural and urban youth alike have equal access to clear guidance, bilingual resources, and timely deadlines.',
    contentHa:
      'Kowace jiha na tabbatar da cewa matasan birni da ƙauye sun samu daidaiton dama da jagora mai sauƙin fahimta.',
  },
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-innovators-hub',
    title: 'Northern Youth Innovation Roundtable',
    titleHa: 'Taron Tattaunawar Matasa Masu Ƙirƙira',
    caption:
      'Young founders, engineers, and students reviewing community prototypes and digital product plans.',
    captionHa:
      'Matasa ‘yan kasuwa da injiniyoyi suna nazarin sabbin tsare-tsaren fasaha da cigaban al’umma.',
    location: 'Kano Innovation Hub',
    date: '2026-11-12',
    imageUrl: HERO_IMAGE_PATH,
  },
  {
    id: 'gal-solar-lab',
    title: 'Applied Hardware & Clean Energy Lab',
    titleHa: 'Dakin Gwajin Fasahar Makamashin Rana',
    caption:
      'Hands-on hardware prototyping and solar diagnostics training during the technology skills workshop.',
    captionHa:
      'Horo na zahiri kan ƙera na’urori da fasahar makamashin rana ga matasan Arewa.',
    location: 'Kaduna Technical Lab',
    date: '2026-11-05',
    imageUrl: TECH_WORKSHOP_IMAGE_PATH,
  },
  {
    id: 'gal-enterprise-seminar',
    title: 'Emerging Founders & Skills Seminar',
    titleHa: 'Taron Horon Kasuwanci da Ƙwarewa',
    caption:
      'Cross-state peer networking, mentorship dialogues, and venture-readiness sessions.',
    captionHa:
      'Zaman sada zumunta, jagoranci, da koyon dabarun bunƙasa sana’o’i tsakanin matasan jihohi.',
    location: 'Abuja · Northern Regional Forum',
    date: '2026-10-28',
    imageUrl: NETWORK_IMAGE_PATH,
  },
];

export const INITIAL_SITE_SETTINGS: SiteSettings = {
  bannerEnabled: true,
  bannerTag: 'SITE UPDATE',
  bannerMessage:
    '2026 Youth Opportunity Applications & Live Status Tracking are now open across all 19 Northern states.',
  contactEmail: 'info@yarifutureinitiative.org',
  updates: [
    {
      id: 'upd-1',
      title: 'Application Tracker Live',
      message:
        'Applicants can now submit full opportunity applications and track review stages using their YFI-APP reference code or email.',
      date: '2026-11-28',
    },
    {
      id: 'upd-2',
      title: 'Bilingual English & Hausa Support',
      message:
        'Switch seamlessly between English and Hausa across opportunity listings, registration, and news updates.',
      date: '2026-11-20',
    },
  ],
};

export interface UIStrings {
  brandName: string;
  brandDescriptor: string;
  navOpportunities: string;
  navUpdates: string;
  navFocusAreas: string;
  navNetwork: string;
  navReach: string;
  navTrack: string;
  toggleLangLabel: string;
  adminLogin: string;
  adminConsole: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroDescription: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroPlateLine1: string;
  heroPlateLine2: string;
  heroImageCaption: string;
  stat19Label: string;
  stat4Label: string;
  statRegisteredLabel: string;
  statSampleLabel: string;
  statTargetedLabel: string;
  pillarsEyebrow: string;
  pillarsHeading: string;
  pillarsSubheading: string;
  pillarsFilterCta: string;
  statesHeading: string;
  statesSubheading: string;
  opportunitiesHeading: string;
  opportunitiesDescription: string;
  sampleDisclaimer: string;
  searchPlaceholder: string;
  searchLabel: string;
  categoryLabel: string;
  allCategories: string;
  showingCount: (shown: number, total: number) => string;
  sampleTag: string;
  deadlinePrefix: string;
  viewOpportunity: string;
  applyNow: string;
  appliedLabel: string;
  statusLabels: Record<'Open' | 'Closing Soon' | 'Upcoming', string>;
  emptyTitle: string;
  emptyDescription: string;
  resetFilters: string;
  networkHeading: string;
  networkDescription: string;
  networkCardHeadline: string;
  networkCardSupport: string;
  networkBenefits: string[];
  registerNow: string;
  registeredCountNote: (count: number) => string;
  // News & Gallery
  newsGalleryEyebrow: string;
  newsGalleryHeading: string;
  newsGallerySubheading: string;
  newsTabHeading: string;
  galleryTabHeading: string;
  siteUpdatesHeading: string;
  readStory: string;
  // Application Tracker
  trackAppTitle: string;
  trackAppSubtitle: string;
  trackAppPlaceholder: string;
  trackAppButton: string;
  trackMyAppsHeading: string;
  trackNoResults: string;
  trackEmptyDevice: string;
  trackRefLabel: string;
  trackProfileBadge: string;
  footerTagline: string;
  footerPillars: string;
  footerComplementary: string;
  footerNavHeading: string;
  footerContactHeading: string;
  footerRights: string;
  // Registration modal
  regModalTitle: string;
  regModalSubtitle: string;
  fieldFullName: string;
  fieldEmail: string;
  fieldPhone: string;
  fieldState: string;
  fieldStatePlaceholder: string;
  fieldFocusArea: string;
  fieldGoal: string;
  fieldGoalPlaceholder: string;
  regSubmit: string;
  regSuccessTitle: string;
  regSuccessBody: string;
  regMemberIdLabel: string;
  regDoneButton: string;
  // Opportunity modal
  oppEligibility: string;
  oppHighlights: string;
  oppLocation: string;
  oppSampleBanner: string;
  oppConfirmApply: string;
  oppAppliedConfirm: string;
  closeLabel: string;
  // Admin modal
  adminTitle: string;
  adminLoginSubtitle: string;
  adminPasscodeLabel: string;
  adminPasscodeHint: string;
  adminSignInBtn: string;
  adminSignOutBtn: string;
  adminTabNews: string;
  adminTabGallery: string;
  adminTabSiteUpdates: string;
  adminTabApplications: string;
  adminTabOpportunities: string;
  adminTabMembers: string;
  adminAddOpportunity: string;
  adminNoMembers: string;
  adminClearMembers: string;
}

export const TRANSLATIONS: Record<Language, UIStrings> = {
  en: {
    brandName: 'YARI FUTURE INITIATIVE',
    brandDescriptor: 'Education · Innovation · Technology',
    navOpportunities: 'Opportunities',
    navUpdates: 'News & Gallery',
    navFocusAreas: 'Focus Areas',
    navNetwork: 'YFI Network',
    navReach: '19 States',
    navTrack: 'Track Application',
    toggleLangLabel: 'Hausa',
    adminLogin: 'Admin login',
    adminConsole: 'Admin console',
    heroEyebrow: 'NORTHERN NIGERIA · YOUTH OPPORTUNITY PLATFORM',
    heroHeadline: 'Your future starts here.',
    heroDescription:
      'Discover opportunities, develop your skills, showcase your ideas and connect with people who can help you move forward.',
    heroPrimaryCta: 'Create your profile',
    heroSecondaryCta: 'Explore opportunities',
    heroPlateLine1: '19 States.',
    heroPlateLine2: '4 Focus Areas.',
    heroImageCaption: 'Empowering Minds. Inspiring Innovation. Building the Future.',
    stat19Label: 'Northern states in our intended reach',
    stat4Label: 'Focus areas: Education, Innovation, Technology, and Entrepreneurship',
    statRegisteredLabel: 'Registered members on this device',
    statSampleLabel: 'Sample opportunities',
    statTargetedLabel: 'Northern states targeted',
    pillarsEyebrow: 'Four strategic pillars',
    pillarsHeading: 'Built around the pathways that shape modern careers.',
    pillarsSubheading:
      'Every programme highlighted on YFI aligns with four core disciplines designed to equip young people across Northern Nigeria for lasting impact.',
    pillarsFilterCta: 'View programmes',
    statesHeading: 'Serving young people across all 19 Northern states',
    statesSubheading:
      'From Kano and Kaduna to Borno, Sokoto, Plateau, Kwara, and Benue—YFI is designed as an inclusive regional bridge to opportunity.',
    opportunitiesHeading: 'Explore opportunities',
    opportunitiesDescription: 'Find programmes that match your interests and ambitions.',
    sampleDisclaimer:
      'Note: Listings below are clearly labelled sample programmes illustrating how opportunities appear on YFI.',
    searchPlaceholder: 'Search opportunities...',
    searchLabel: 'Search opportunities',
    categoryLabel: 'Filter by category',
    allCategories: 'All categories',
    showingCount: (shown, total) =>
      `Showing ${shown} of ${total} ${total === 1 ? 'opportunity' : 'opportunities'}`,
    sampleTag: 'Sample programme',
    deadlinePrefix: 'Deadline',
    viewOpportunity: 'View & apply',
    applyNow: 'Apply now',
    appliedLabel: 'Applied · Track status',
    statusLabels: {
      Open: 'Open',
      'Closing Soon': 'Closing Soon',
      Upcoming: 'Upcoming',
    },
    emptyTitle: 'No matching opportunities found',
    emptyDescription:
      'Try adjusting your search keywords or switching to another focus area category to see all available sample programmes.',
    resetFilters: 'Reset filters',
    networkHeading: 'Be part of the YFI network',
    networkDescription:
      'Create a profile to receive relevant opportunities and programme updates.',
    networkCardHeadline: 'One profile. More possibilities.',
    networkCardSupport: 'Open to young people across the 19 Northern states.',
    networkBenefits: [
      'Tailored alerts matched to your focus area and state',
      'Direct visibility for ideas, prototypes, and emerging talent',
      'Faster registration for workshops, fellowships, and enterprise clinics',
    ],
    registerNow: 'Register now',
    registeredCountNote: (count) =>
      count === 1
        ? '1 member profile registered on this device'
        : `${count} member profiles registered on this device`,
    newsGalleryEyebrow: 'DISPATCHES · GALLERY · UPDATES',
    newsGalleryHeading: 'News, Gallery & Site Updates',
    newsGallerySubheading:
      'Official announcements, field highlights from Northern Nigerian youth hubs, and live platform notices managed by the YFI editorial team.',
    newsTabHeading: 'Latest News',
    galleryTabHeading: 'YFI Photo Gallery',
    siteUpdatesHeading: 'Site Updates & Notices',
    readStory: 'Read full update',
    trackAppTitle: 'Track Your Application & Profile',
    trackAppSubtitle:
      'Enter your application reference code (e.g., YFI-APP-2026-0001), email address, or profile ID to view live review stages.',
    trackAppPlaceholder: 'Enter Tracking ID, Email, or Profile ID...',
    trackAppButton: 'Track status',
    trackMyAppsHeading: 'Applications submitted on this device',
    trackNoResults: 'No application matched that tracking ID or email address.',
    trackEmptyDevice:
      'You have not submitted an opportunity application yet. Explore opportunities to apply and receive a tracking ID.',
    trackRefLabel: 'Tracking Reference',
    trackProfileBadge: 'Active YFI Profile',
    footerTagline: 'Empowering Minds. Inspiring Innovation. Building the Future.',
    footerPillars: 'Education · Innovation · Technology · Entrepreneurship',
    footerComplementary: 'Complementary to the broader Yari platform.',
    footerNavHeading: 'Platform',
    footerContactHeading: 'Regional Office & Contact',
    footerRights: '© 2026 Yari Future Initiative. All rights reserved.',
    regModalTitle: 'Create your YFI profile',
    regModalSubtitle:
      'Open to young people across all 19 Northern states. Your profile is saved locally on this device and auto-fills applications.',
    fieldFullName: 'Full name',
    fieldEmail: 'Email address',
    fieldPhone: 'Phone number',
    fieldState: 'State (19 Northern States)',
    fieldStatePlaceholder: 'Select your state',
    fieldFocusArea: 'Primary focus area',
    fieldGoal: 'Your ambition or interest (optional)',
    fieldGoalPlaceholder: 'e.g., Building agritech tools or applying for STEM fellowships',
    regSubmit: 'Complete registration',
    regSuccessTitle: 'Welcome to the YFI network',
    regSuccessBody:
      'Your profile has been created on this device. You can now apply for programmes with pre-filled details and track your applications.',
    regMemberIdLabel: 'Profile Reference',
    regDoneButton: 'Explore opportunities',
    oppEligibility: 'Eligibility',
    oppHighlights: 'Programme highlights',
    oppLocation: 'Coverage & format',
    oppSampleBanner: 'Sample Programme Listing — Provided for platform preview.',
    oppConfirmApply: 'Submit application',
    oppAppliedConfirm: 'Your application has been submitted and can be tracked anytime.',
    closeLabel: 'Close',
    adminTitle: 'YFI Admin Management Portal',
    adminLoginSubtitle:
      'Sign in to manage news, photo gallery, site updates, applications, opportunities, and registered profiles.',
    adminPasscodeLabel: 'Admin passcode',
    adminPasscodeHint: 'Demo preview passcode: YFI2026',
    adminSignInBtn: 'Sign in',
    adminSignOutBtn: 'Sign out',
    adminTabNews: 'News',
    adminTabGallery: 'Gallery',
    adminTabSiteUpdates: 'Site Updates',
    adminTabApplications: 'Applications',
    adminTabOpportunities: 'Opportunities',
    adminTabMembers: 'Members',
    adminAddOpportunity: 'Add sample opportunity',
    adminNoMembers: 'No member profiles have been registered on this device yet.',
    adminClearMembers: 'Clear local profiles',
  },
  ha: {
    brandName: 'YARI FUTURE INITIATIVE',
    brandDescriptor: 'Ilimi · Ƙirƙira · Fasaha',
    navOpportunities: 'Damarmaki',
    navUpdates: 'Labarai & Hotuna',
    navFocusAreas: 'Fannoni 4',
    navNetwork: 'Ƙungiyar YFI',
    navReach: 'Jihohi 19',
    navTrack: 'Bi Diddigin Nema',
    toggleLangLabel: 'English',
    adminLogin: 'Shigar Admin',
    adminConsole: 'Shafin Admin',
    heroEyebrow: 'AREWACIN NAJERIYA · DANDALIN DAMAR MATASA',
    heroHeadline: 'Makomarka tana farawa anan.',
    heroDescription:
      'Gano damarmaki, bunƙasa ƙwarewarka, nuna basirarka sannan ka haɗu da mutanen da za su taimaka maka ci gaba.',
    heroPrimaryCta: 'Ƙirƙiri bayananka',
    heroSecondaryCta: 'Binciki damarmaki',
    heroPlateLine1: 'Jihohi 19.',
    heroPlateLine2: 'Fannoni 4.',
    heroImageCaption: 'Ƙarfafa Tunani. Zaburar da Ƙirƙira. Gina Makoma.',
    stat19Label: 'Jihohin Arewa da shirin ke nufi',
    stat4Label: 'Fannoni 4: Ilimi, Ƙirƙira, Fasaha, da Kasuwanci',
    statRegisteredLabel: 'Mambobi da suka yi rajista a wannan na’ura',
    statSampleLabel: 'Damarmakin misali',
    statTargetedLabel: 'Jihohin Arewa da aka nufa',
    pillarsEyebrow: 'Ginshiƙai huɗu',
    pillarsHeading: 'Hanyoyin da ke gina kyakkyawar makomar matasa.',
    pillarsSubheading:
      'Kowane shiri a YFI ya ta’allaka ne kan fannoni huɗu da aka tsara domin bai wa matasan Arewacin Najeriya damar ci gaba.',
    pillarsFilterCta: 'Duba shirye-shirye',
    statesHeading: 'Hidima ga matasa a duka jihohin Arewa 19',
    statesSubheading:
      'Daga Kano da Kaduna har zuwa Borno, Sokoto, Plateau, Kwara, da Benue — YFI gada ce ta dama ga kowane matashi.',
    opportunitiesHeading: 'Binciki damarmaki',
    opportunitiesDescription: 'Nemo shirye-shiryen da suka dace da burinka da ƙwarewarka.',
    sampleDisclaimer:
      'Lura: Shirye-shiryen da ke ƙasa samfuri ne (misali) domin nuna yadda damarmaki suke bayyana a dandalin YFI.',
    searchPlaceholder: 'Nemi damarmaki...',
    searchLabel: 'Nemi damarmaki',
    categoryLabel: 'Tace ta fanni',
    allCategories: 'Duka fannoni',
    showingCount: (shown, total) => `Ana nuna ${shown} cikin damarmaki ${total}`,
    sampleTag: 'Shirin misali',
    deadlinePrefix: 'Ranar ƙarshe',
    viewOpportunity: 'Duba & Nema',
    applyNow: 'Nema yanzu',
    appliedLabel: 'An nema · Bi diddigi',
    statusLabels: {
      Open: 'A Buɗe',
      'Closing Soon': 'Yana Kusa Rufewa',
      Upcoming: 'Mai Zuwa',
    },
    emptyTitle: 'Ba a sami dama da ta dace ba',
    emptyDescription:
      'Gwada canza kalmomin bincike ko zaɓar wani fanni domin ganin duka shirye-shiryen misali.',
    resetFilters: 'Sake saita bincike',
    networkHeading: 'Kasance cikin ƙungiyar YFI',
    networkDescription:
      'Ƙirƙiri bayananka domin samun damarmakin da suka dace da sabbin labaran shirye-shirye.',
    networkCardHeadline: 'Bayani ɗaya. Damarmaki masu yawa.',
    networkCardSupport: 'A buɗe yake ga matasa a duka jihohin Arewa 19.',
    networkBenefits: [
      'Sanarwar damarmaki daidai da fanninka da jiharka',
      'Damar baje kolin sabbin dabaru da ƙwarewa',
      'Sauƙin shiga bita, tallafin karatu, da horon kasuwanci',
    ],
    registerNow: 'Yi rajista yanzu',
    registeredCountNote: (count) => `Mambobi ${count} sun yi rajista a wannan na’ura`,
    newsGalleryEyebrow: 'LABARAI · HOTUNA · SABBIN SANARWA',
    newsGalleryHeading: 'Labarai, Hotuna da Sabbin Sanarwa',
    newsGallerySubheading:
      'Sabbin labaran shirye-shirye, hotunan ayyukan matasa a jihohin Arewa, da sanarwar shafi daga sashen Admin na YFI.',
    newsTabHeading: 'Sabbin Labarai',
    galleryTabHeading: 'Hotunan YFI',
    siteUpdatesHeading: 'Sanarwar Shafi',
    readStory: 'Karanta cikakken labari',
    trackAppTitle: 'Bi Diddigin Nemanka da Bayananka',
    trackAppSubtitle:
      'Shigar da lambar nemanka (misali YFI-APP-2026-0001), adireshin imel, ko lambar shaida domin duba matsayin nemanka.',
    trackAppPlaceholder: 'Shigar da Lambar Nema, Imel, ko Lambar Shaida...',
    trackAppButton: 'Duba matsayi',
    trackMyAppsHeading: 'Nemowar da aka aika a wannan na’ura',
    trackNoResults: 'Ba a sami nema da ya dace da wannan lamba ko imel ba.',
    trackEmptyDevice:
      'Ba ka aika neman kowace dama tukuna ba. Binciki damarmaki domin neman shiri da samun lambar bin diddigi.',
    trackRefLabel: 'Lambar Bin Diddigi',
    trackProfileBadge: 'Bayanin YFI Mai Aiki',
    footerTagline: 'Ƙarfafa Tunani. Zaburar da Ƙirƙira. Gina Makoma.',
    footerPillars: 'Ilimi · Ƙirƙira · Fasaha · Kasuwanci',
    footerComplementary: 'Yana aiki tare da babban dandalin Yari.',
    footerNavHeading: 'Dandali',
    footerContactHeading: 'Tuntuɓa da Ofishi',
    footerRights: '© 2026 Yari Future Initiative. An kiyaye duka haƙƙoƙi.',
    regModalTitle: 'Ƙirƙiri bayananka na YFI',
    regModalSubtitle:
      'A buɗe yake ga matasan jihohin Arewa 19. Za a adana bayananka a wannan na’ura domin sauƙaƙa neman damarmaki.',
    fieldFullName: 'Cikakken suna',
    fieldEmail: 'Adireshin imel',
    fieldPhone: 'Lambar waya',
    fieldState: 'Jiha (Jihohin Arewa 19)',
    fieldStatePlaceholder: 'Zaɓi jiharka',
    fieldFocusArea: 'Babban fannin sha’awa',
    fieldGoal: 'Burinka ko abin da kake sha’awa (na zaɓi)',
    fieldGoalPlaceholder: 'Misali: Gina fasahar noma ko neman tallafin karatu',
    regSubmit: 'Kammala rajista',
    regSuccessTitle: 'Barka da zuwa ƙungiyar YFI',
    regSuccessBody:
      'An ƙirƙiri bayananka a wannan na’ura. Yanzu za ka iya neman shirye-shirye da bin diddigin matsayin nemanka.',
    regMemberIdLabel: 'Lambar Shaida',
    regDoneButton: 'Binciki damarmaki',
    oppEligibility: 'Sharuɗɗan cancanta',
    oppHighlights: 'Abubuwan da shirin ya ƙunsa',
    oppLocation: 'Yankin shiri',
    oppSampleBanner: 'Shirin Misali — An tsara shi domin nuna yadda dandalin ke aiki.',
    oppConfirmApply: 'Aika nema',
    oppAppliedConfirm: 'An karɓi nemanka kuma za ka iya bin diddigin matsayinsa kowane lokaci.',
    closeLabel: 'Rufe',
    adminTitle: 'Shafin Gudanarwa na Admin YFI',
    adminLoginSubtitle:
      'Shiga domin sarrafa labarai, hotuna, sanarwar shafi, nemowar matasa, damarmaki, da mambobi.',
    adminPasscodeLabel: 'Lambar sirri ta Admin',
    adminPasscodeHint: 'Lambar gwaji: YFI2026',
    adminSignInBtn: 'Shiga',
    adminSignOutBtn: 'Fita',
    adminTabNews: 'Labarai',
    adminTabGallery: 'Hotuna',
    adminTabSiteUpdates: 'Sanarwar Shafi',
    adminTabApplications: 'Nemowa',
    adminTabOpportunities: 'Damarmaki',
    adminTabMembers: 'Mambobi',
    adminAddOpportunity: 'Ƙara damar misali',
    adminNoMembers: 'Babu wanda ya yi rajista a wannan na’ura tukuna.',
    adminClearMembers: 'Share rajistar wannan na’ura',
  },
};
