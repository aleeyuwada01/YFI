import { Mail, MapPin } from 'lucide-react';
import { YFI_LOGO_PATH, type UIStrings } from '../data/yfiData';
import type { AppViewRoute, Language } from '../utils/yfiLogic';
import { LanguageSwitch } from './LanguageSwitch';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  t: UIStrings;
  lang: Language;
  contactEmail: string;
  onSelectLanguage: (lang: Language) => void;
  onNavigate: (route: AppViewRoute) => void;
  onOpenRegister: () => void;
  onOpenTracker: () => void;
  onOpenAdmin: () => void;
}

export function Footer({
  t,
  lang,
  contactEmail,
  onSelectLanguage,
  onNavigate,
  onOpenRegister,
  onOpenTracker,
  onOpenAdmin,
}: FooterProps) {
  return (
    <footer className="bg-[#071224] pb-20 text-white md:pb-0">
      {/* Swiss Closing Statement Band */}
      <div className="border-y border-[#071224]/15 bg-[#F3F1EB] text-[#071224]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-end lg:px-8 lg:py-16">
          <p
            className="font-display font-extrabold tracking-[-0.04em] text-[#071224] text-balance"
            style={{
              fontSize: 'clamp(2rem, 4.2vw, 3.5rem)',
              lineHeight: 0.98,
            }}
          >
            {t.heroHeadline}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenRegister}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#071224] px-6 py-2.5 font-display text-sm font-bold whitespace-nowrap text-white shadow-sm transition-all duration-200 hover:bg-[#132A4F] active:scale-[0.98]"
            >
              {t.heroPrimaryCta}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#071224]/30 bg-white px-6 py-2.5 font-display text-sm font-bold whitespace-nowrap text-[#071224] transition-colors hover:border-[#071224] active:scale-[0.98]"
            >
              {t.heroSecondaryCta}
            </button>
          </div>
        </div>
      </div>

      {/* Deep Navy Institutional Footer */}
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-6">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[#C89524] ring-1 ring-[#DFB44A]/70">
                <img
                  src={YFI_LOGO_PATH}
                  alt="Yari Future Initiative crest"
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <p className="font-display text-base font-extrabold tracking-[0.08em] text-white sm:text-lg">
                  {t.brandName}
                </p>
                <p className="mt-0.5 font-mono text-xs font-medium text-[#DFB44A]">
                  EST. 2026 · Northern Nigeria
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-md text-base leading-relaxed text-slate-200">
              {t.footerTagline}
            </p>

            <p className="mt-4 font-mono text-xs font-semibold tracking-[0.04em] text-[#DFB44A]">
              {t.footerPillars}
            </p>

            <p className="mt-2 text-sm text-slate-400">
              {t.footerComplementary}
            </p>

            <div className="mt-5">
              <PWAInstallButton lang={lang} variant="footer" />
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
              {t.footerNavHeading}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="transition-colors hover:text-[#DFB44A]"
                >
                  {lang === 'ha' ? 'Babban Shafi' : 'Home'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('opportunities')}
                  className="transition-colors hover:text-[#DFB44A]"
                >
                  {t.navOpportunities}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('states')}
                  className="transition-colors hover:text-[#DFB44A]"
                >
                  {t.navReach}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('updates')}
                  className="transition-colors hover:text-[#DFB44A]"
                >
                  {t.navUpdates}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTracker}
                  className="transition-colors hover:text-[#DFB44A]"
                >
                  {t.navTrack}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="transition-colors hover:text-[#DFB44A]"
                >
                  {t.heroPrimaryCta}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="transition-colors hover:text-[#DFB44A]"
                >
                  {t.adminLogin}
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Language Column */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
              {t.footerContactHeading}
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#DFB44A]"
                  aria-hidden="true"
                />
                <span>19 Northern States · Nigeria</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#DFB44A]"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${contactEmail}`}
                  className="break-all transition-colors hover:text-[#DFB44A]"
                >
                  {contactEmail}
                </a>
              </li>
            </ul>

            <div className="mt-6">
              <LanguageSwitch
                lang={lang}
                onSelectLanguage={onSelectLanguage}
                layoutGroupId="footer-lang-pill"
                size="full"
              />
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 font-mono text-[11px] text-slate-400 sm:flex-row sm:items-center">
          <p>{t.footerRights}</p>
          <p>{t.footerComplementary}</p>
        </div>
      </div>
    </footer>
  );
}
