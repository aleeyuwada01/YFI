import { useState } from 'react';
import { ArrowRight, FileSearch, Mail, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { triggerHaptic } from '../utils/haptics';
import type { Language } from '../utils/yfiLogic';

type FaqCategory = 'All' | 'Initiative' | 'Registration' | 'Tracking';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'All'>;
  en: { question: string; answer: string };
  ha: { question: string; answer: string };
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-what-is-yfi',
    category: 'Initiative',
    en: {
      question: 'What is the Yari Future Initiative (YFI)?',
      answer:
        'Yari Future Initiative (YFI) is a Northern Nigerian youth opportunity platform built around four strategic pillars—Education, Innovation, Technology, and Entrepreneurship. It connects ambitious young people across all 19 Northern states to fellowships, skills tracks, idea showcases, and mentorship pathways, operating as a complementary initiative to the broader Yari platform.',
    },
    ha: {
      question: 'Mene ne Yari Future Initiative (YFI)?',
      answer:
        'Yari Future Initiative (YFI) dandamali ne na damarmakin matasan Arewacin Najeriya wanda aka gina kan ginshiƙai huɗu: Ilimi, Ƙirƙira, Fasaha, da Kasuwanci. Yana haɗa matasa masu himma a dukkan jihohin Arewa 19 da tallafin karatu, horon fasaha, da shirye-shiryen jagoranci, tare da tallafawa babban dandalin Yari.',
    },
  },
  {
    id: 'faq-who-eligible',
    category: 'Initiative',
    en: {
      question: 'Who is eligible to join and are YFI programmes free?',
      answer:
        'YFI is open to young people—including secondary school graduates, undergraduates, emerging technologists, artisans, and early-stage founders—residing in or originating from any of the 19 Northern Nigerian states. Creating a YFI profile and submitting applications through the official portal is completely free.',
    },
    ha: {
      question: 'Su waye za su iya shiga kuma shin shirye-shiryen YFI kyauta ne?',
      answer:
        'YFI a buɗe yake ga dukkan matasa—ciki har da waɗanda suka kammala sakandare, ɗaliban jami’a, masu fasaha, da matasa ’yan kasuwa—daga ko’ina cikin jihohin Arewacin Najeriya 19. Ƙirƙirar bayanin mamba da neman damarmaki a shafin YFI kyauta ne.',
    },
  },
  {
    id: 'faq-how-register',
    category: 'Registration',
    en: {
      question: 'How do I create my YFI profile and get a Member ID?',
      answer:
        'Click "Create your profile" anywhere on the website (or select your state directly in the 19 Northern States directory), enter your full name, email, phone number, Northern state, and primary focus area, then submit. Your unique YFI Member ID (e.g., YFI-KAN-0001) is generated immediately and automatically pre-fills future opportunity applications.',
    },
    ha: {
      question: 'Ta yaya zan ƙirƙiri bayanin mamba na YFI kuma in samu lambar mamba?',
      answer:
        'Danna "Ƙirƙiri bayaninka" a shafin (ko zaɓi jiharka kai tsaye a sashen jihohin Arewa 19), ka cika cikakken sunanka, imel, lambar waya, jiha, da fannin da kake sha’awa. Nan take za a samar maka da lambar mamba ta YFI (misali YFI-KAN-0001) wadda za ta riƙa cike fom ɗin neman shiri da kanta.',
    },
  },
  {
    id: 'faq-edit-privacy',
    category: 'Registration',
    en: {
      question: 'Can I update my profile details and protect my personal data?',
      answer:
        'Yes. Open "Profile & Track" from the navigation bar to edit your contact details, Northern state, focus area, or ambition statement anytime. You can also enable Biometric Profile Lock (Face ID, Touch ID, or device verification) inside your Member Portal to protect sensitive personal information on shared devices.',
    },
    ha: {
      question: 'Zan iya sabunta bayanaina kuma in kare bayanan sirrina?',
      answer:
        'E. Buɗe "Bayani & Bincike" don sabunta imel, lambar waya, jiha, ko fannin sha’awarka a kowane lokaci. Haka kuma za ka iya kunna kariyar Biometric (Face ID ko zanen yatsa) a cikin shafin mamba don kare bayanan sirrinka.',
    },
  },
  {
    id: 'faq-how-apply',
    category: 'Tracking',
    en: {
      question: 'How do I apply for an opportunity and receive a tracking code?',
      answer:
        'Browse the Opportunities directory, use search or category filters to find a programme that fits your goals, click "View & apply", complete your statement of interest, and press "Submit application". Upon submission you receive a unique tracking reference code (such as YFI-APP-2026-0001) that you can copy with one tap.',
    },
    ha: {
      question: 'Ta yaya zan nemi dama kuma in samu lambar bibiya?',
      answer:
        'Bincika sashen Damarmaki, yi amfani da bincike ko tace rukunai don samun shirin da ya dace da kai, danna "Duba & nema", ka rubuta dalilin nemanka sannan ka aika. Nan take za ka samu lambar bibiya (kamar YFI-APP-2026-0001) wadda za ka iya kwafa da danna ɗaya.',
    },
  },
  {
    id: 'faq-track-stages',
    category: 'Tracking',
    en: {
      question: 'How does live application tracking work?',
      answer:
        'Visit "Profile & Track" and select "Track by Code" (or click "Track Application" on the homepage), then enter your YFI-APP reference code or registered email address. The tracker displays your live progress across four official review stages—Submitted, Under Review, Shortlisted, and Final Decision—along with any official reviewer notes.',
    },
    ha: {
      question: 'Yaya tsarin bin diddigin neman shiri kai-tsaye yake aiki?',
      answer:
        'Shiga "Bayani & Bincike" ka zaɓi "Bi Diddigin Lamba", sannan ka shigar da lambar YFI-APP ko adireshin imel ɗinka. Tsarin zai nuna maka matsayinka a matakai huɗu: An Aika, Ana Nazari, An Zaɓa, da Sakamako, tare da bayanin mai nazari.',
    },
  },
  {
    id: 'faq-notifications',
    category: 'Tracking',
    en: {
      question: 'Will I be notified when my application status changes or new programmes open?',
      answer:
        'Yes. Inside your Member Portal, open the "Push Notifications & Live Alerts" card to enable browser alerts. You can choose to be notified immediately whenever the YFI review team updates your application stage or publishes new opportunities matching your focus area.',
    },
    ha: {
      question: 'Shin zan samu sanarwa idan matsayin nemana ya sauya ko aka buɗe sabbin shirye-shirye?',
      answer:
        'E. A cikin shafin mamba, kunna "Sanarwar Kai-Tsaye (Push Notifications)" domin samun saƙo nan take duk lokacin da matsayin nemanka ya sauya ko aka wallafa sabbin damarmaki masu dacewa da fanninka.',
    },
  },
  {
    id: 'faq-sample-programmes',
    category: 'Initiative',
    en: {
      question: 'Why are some programmes labelled as "Sample programme"?',
      answer:
        'To maintain full transparency while YFI rolls out regional cohorts, preview listings are explicitly marked as sample programmes illustrating how fellowships, technical tracks, and enterprise clinics appear on the platform. New live opportunities and announcements published by the YFI editorial team appear immediately alongside them.',
    },
    ha: {
      question: 'Me yasa aka rubuta "Shirin misali" a kan wasu damarmaki?',
      answer:
        'Domin tabbatar da gaskiya yayin da YFI ke faɗaɗa shirye-shiryenta, an yi wa shirye-shiryen gwaji alama a sarari don nuna yadda tallafin karatu da horon fasaha suke bayyana. Sabbin shirye-shirye na gaske da admin ya wallafa suna bayyana kai tsaye.',
    },
  },
];

const CATEGORY_LABELS: Record<FaqCategory, { en: string; ha: string }> = {
  All: { en: 'All Questions', ha: 'Dukkan Tambayoyi' },
  Initiative: { en: 'The Initiative', ha: 'Game da YFI' },
  Registration: { en: 'Registration', ha: 'Rajista' },
  Tracking: { en: 'Opportunity Tracking', ha: 'Bibiyar Nema' },
};

interface FaqSectionProps {
  lang: Language;
  contactEmail: string;
  onOpenRegister: () => void;
  onOpenTracker: () => void;
}

export function FaqSection({
  lang,
  contactEmail,
  onOpenRegister,
  onOpenTracker,
}: FaqSectionProps) {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('All');
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const visibleItems =
    activeCategory === 'All'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section
      id="faq"
      data-testid="landing-faq-section"
      aria-labelledby="faq-heading"
      className="scroll-mt-20 border-b border-[#071224]/15 bg-[#FFFFFF] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Editorial Intro Column */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-[#071224]/20 pb-3 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase">
                <span className="text-[#996D0F]">
                  {lang === 'ha'
                    ? 'TAMBAYOYIN DA AKE YAWAN YI'
                    : 'FREQUENTLY ASKED QUESTIONS'}
                </span>
                <span className="text-slate-500 tabular-nums">
                  01 — 0{FAQ_ITEMS.length}
                </span>
              </div>

              <h2
                id="faq-heading"
                className="mt-5 font-display font-extrabold tracking-[-0.04em] text-[#071224]"
                style={{
                  fontSize: 'clamp(2rem, 3.8vw, 3.25rem)',
                  lineHeight: 0.98,
                }}
              >
                {lang === 'ha'
                  ? 'Amsoshin tambayoyi kan YFI, rajista da bibiya.'
                  : 'Clear answers on YFI, registration & tracking.'}
              </h2>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
                {lang === 'ha'
                  ? 'Dukkan abin da kake buƙatar sani game da shiga cibiyar matasan Arewa 19, ƙirƙirar bayanin mamba, da bin diddigin neman damarmaki.'
                  : 'Everything you need to know about joining Northern Nigeria’s youth opportunity platform, building your profile, and tracking every application stage.'}
              </p>

              {/* Category Filter Switcher */}
              <div
                role="group"
                aria-label="Filter FAQ topics"
                className="mt-6 flex flex-wrap gap-2"
              >
                {(Object.keys(CATEGORY_LABELS) as FaqCategory[]).map((cat) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        triggerHaptic('tap');
                        setActiveCategory(cat);
                        const firstForCat =
                          cat === 'All'
                            ? FAQ_ITEMS[0]
                            : FAQ_ITEMS.find((i) => i.category === cat);
                        if (firstForCat) setOpenId(firstForCat.id);
                      }}
                      className={`min-h-[38px] rounded-full px-4 py-1.5 font-display text-xs font-bold transition-all active:scale-95 ${
                        active
                          ? 'bg-[#071224] text-[#F5D072]'
                          : 'border border-[#071224]/18 bg-[#FAF9F6] text-[#071224] hover:border-[#071224]'
                      }`}
                    >
                      {CATEGORY_LABELS[cat][lang]}
                    </button>
                  );
                })}
              </div>

              {/* Support & Quick Action Box */}
              <div className="mt-8 border border-[#071224]/18 bg-[#F3F1EB] p-5">
                <p className="font-mono text-[10.5px] font-bold tracking-[0.12em] text-[#996D0F] uppercase">
                  {lang === 'ha' ? 'BUƘATAR ƘARIN TAIMAKO?' : 'STILL HAVE QUESTIONS?'}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {lang === 'ha'
                    ? 'Tuntuɓi ofishin YFI ko ka fara ƙirƙirar bayaninka kai tsaye.'
                    : 'Reach the YFI regional support desk or start your profile and application tracker directly.'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      onOpenRegister();
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#071224] px-4 py-2 font-display text-xs font-bold text-white transition-colors hover:bg-[#132A4F]"
                  >
                    <span>
                      {lang === 'ha' ? 'Ƙirƙiri Bayani' : 'Create Profile'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      onOpenTracker();
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#071224]/25 bg-white px-4 py-2 font-display text-xs font-bold text-[#071224] transition-colors hover:border-[#071224]"
                  >
                    <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {lang === 'ha' ? 'Bi Diddigin Nema' : 'Track Application'}
                    </span>
                  </button>
                </div>
                <a
                  href={`mailto:${contactEmail}`}
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#071224] underline decoration-[#C89524] underline-offset-4 hover:text-[#996D0F]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#996D0F]" aria-hidden="true" />
                  <span>{contactEmail}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Numbered Hairline Swiss Accordion */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-[#071224]/15 border-y border-[#071224]/20">
              {visibleItems.map((item, idx) => {
                const isOpen = openId === item.id;
                const copy = item[lang];
                const panelId = `${item.id}-panel`;
                const btnId = `${item.id}-button`;

                return (
                  <div
                    key={item.id}
                    className={`transition-colors ${
                      isOpen ? 'bg-[#FAF9F6]' : 'bg-white hover:bg-[#FAF9F6]/60'
                    }`}
                  >
                    <h3>
                      <button
                        id={btnId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => {
                          triggerHaptic('tap');
                          setOpenId(isOpen ? '' : item.id);
                        }}
                        className="flex w-full items-start justify-between gap-4 px-4 py-5 text-left sm:px-6 sm:py-6"
                      >
                        <div className="flex items-start gap-3.5 sm:gap-5">
                          <span className="mt-1 font-mono text-xs font-bold text-[#996D0F] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div>
                            <span className="block font-mono text-[10px] font-bold tracking-[0.12em] text-slate-500 uppercase">
                              {CATEGORY_LABELS[item.category][lang]}
                            </span>
                            <span className="mt-1 block font-display text-base font-extrabold tracking-tight text-[#071224] sm:text-lg">
                              {copy.question}
                            </span>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                            isOpen
                              ? 'rotate-45 border-[#071224] bg-[#071224] text-[#F5D072]'
                              : 'border-[#071224]/20 bg-white text-[#071224]'
                          }`}
                        >
                          <Plus className="h-4 w-4" />
                        </span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={btnId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pr-6 pb-6 pl-11 text-sm leading-relaxed text-slate-700 sm:pr-14 sm:pl-16 sm:text-[15px]">
                            {copy.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
