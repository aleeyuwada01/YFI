import { useState } from 'react';
import { ArrowRight, ArrowUpRight, FileSearch, Megaphone } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_IMAGE_PATH, YFI_LOGO_PATH, type UIStrings } from '../data/yfiData';
import type { SiteSettings } from '../utils/yfiLogic';

interface HeroSectionProps {
  t: UIStrings;
  siteSettings: SiteSettings;
  applicationsCount: number;
  onOpenRegister: () => void;
  onOpenTracker: () => void;
  onOpenOpportunities: () => void;
  onOpenUpdates: () => void;
}

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

export function HeroSection({
  t,
  siteSettings,
  applicationsCount,
  onOpenRegister,
  onOpenTracker,
  onOpenOpportunities,
  onOpenUpdates,
}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#071224] text-white"
    >
      {/* Live Admin-Managed Site Update Banner */}
      {siteSettings.bannerEnabled && siteSettings.bannerMessage.trim() && (
        <div
          data-testid="site-update-banner"
          className="relative z-10 border-b border-[#DFB44A]/30 bg-[#040B17]/95"
        >
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3.5 py-2 sm:px-6 sm:py-2.5 lg:px-8">
            <div className="flex min-w-0 items-center gap-2 text-xs sm:gap-2.5 sm:text-[13px]">
              <Megaphone
                className="h-3.5 w-3.5 shrink-0 text-[#E5BC56]"
                aria-hidden="true"
              />
              <span className="hidden shrink-0 font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#E5BC56] uppercase sm:inline">
                {siteSettings.bannerTag || 'SITE UPDATE'}
              </span>
              <span className="hidden text-white/30 sm:inline" aria-hidden="true">
                /
              </span>
              <p className="truncate font-medium text-slate-100">
                {siteSettings.bannerMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenUpdates}
              className="shrink-0 font-mono text-[10.5px] font-bold tracking-[0.08em] text-[#E5BC56] uppercase transition-colors hover:text-white sm:text-[11px]"
            >
              <span className="sm:hidden">View →</span>
              <span className="hidden sm:inline">{t.navUpdates} →</span>
            </button>
          </div>
        </div>
      )}

      {/* Full-bleed background editorial photography with subtle luxury settle */}
      <motion.div
        initial={{ scale: 1.05, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.15, ease: EASE_LUXURY }}
        className="absolute inset-0"
      >
        {!heroImgFailed ? (
          <img
            src={HERO_IMAGE_PATH}
            alt="Northern Nigerian youth innovators collaborating in a modern hub"
            onError={() => setHeroImgFailed(true)}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center opacity-52"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#071224] via-[#0F2447] to-[#17386B]" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#061021]/88 via-[#071224]/56 to-[#061021]/95"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#061021]/92 via-[#071224]/42 to-[#061021]/62"
        />
        {/* Subtle warm-gold atmospheric highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-[8%] h-96 w-96 rounded-full bg-[#C89524]/18 blur-3xl"
        />
      </motion.div>

      {/* Exposed Swiss 4-column architectural hairline guides */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mx-auto hidden max-w-[1440px] grid-cols-4 px-8 lg:grid"
      >
        <div className="border-x border-white/12" />
        <div className="border-r border-white/12" />
        <div className="border-r border-white/12" />
        <div className="border-r border-white/12" />
      </div>

      <div className="relative mx-auto flex min-h-[480px] max-w-[1440px] flex-col justify-between px-4 pt-5 pb-8 sm:min-h-[580px] sm:px-6 sm:pt-10 sm:pb-12 lg:min-h-[540px] lg:justify-center lg:px-8 lg:pt-8 lg:pb-12 xl:min-h-[560px]">
        {/* Top Row on Desktop; Supporting Gold Plate moves cleanly below CTAs on Mobile */}
        <div className="order-2 mt-5 grid grid-cols-1 items-start gap-4 lg:order-1 lg:mt-0 lg:grid-cols-12 lg:gap-7 lg:border-b lg:border-white/15 lg:pb-6">
          {/* High-Prominence Platform Identity & Mission Statement */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE_LUXURY }}
            className="hidden lg:col-span-7 lg:block"
          >
            <div className="relative overflow-hidden rounded-xl border border-[#E5BC56]/40 bg-[#061022]/82 p-5 shadow-2xl shadow-black/40 backdrop-blur-md sm:p-6">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#E5BC56] via-[#DFB44A]/60 to-transparent"
              />
              <div>
                <p className="font-mono text-xs font-bold tracking-[0.16em] text-[#F5D072] uppercase sm:text-sm">
                  {t.heroEyebrow}
                </p>
                <p className="mt-3 max-w-2xl font-display text-lg leading-[1.4] font-semibold tracking-[-0.015em] text-white sm:text-[20px] lg:text-[22px]">
                  {t.heroDescription}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Inset Warm Gold Feature Plate — Compact Native Highlight Card on Mobile, Architectural Plate on Desktop */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: EASE_LUXURY }}
            className="lg:col-span-5"
          >
            <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#DFB44A] via-[#C89524] to-[#B68216] p-4 text-[#071224] shadow-2xl shadow-black/45 ring-1 ring-inset ring-white/30 transition-transform duration-300 hover:-translate-y-0.5 sm:rounded-xl sm:p-5 lg:p-6">
              <div className="flex items-center justify-between gap-3 sm:items-start sm:gap-4">
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#071224]/75 uppercase sm:text-[11px]">
                    YFI / EST. 2026
                  </p>
                  <p className="mt-1 font-display text-lg leading-[1.06] font-extrabold tracking-tight text-[#071224] sm:mt-1.5 sm:text-2xl lg:text-[26px]">
                    {t.heroPlateLine1}{' '}
                    <br className="hidden sm:inline" />
                    {t.heroPlateLine2}
                  </p>
                </div>

                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-[#071224] p-0.5 shadow-md ring-2 ring-[#071224]/15 sm:h-13 sm:w-13">
                  <img
                    src={YFI_LOGO_PATH}
                    alt="Yari Future Initiative crest"
                    className="h-full w-full rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-[#071224]/20 pt-3 sm:mt-4 sm:items-end sm:pt-3.5">
                <p className="max-w-[240px] text-xs leading-snug font-semibold text-[#071224]/90 text-balance">
                  {t.heroImageCaption}
                </p>

                <button
                  type="button"
                  onClick={onOpenRegister}
                  aria-label={t.heroPrimaryCta}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#071224] text-white shadow-md transition-all duration-200 hover:scale-105 hover:bg-[#132A4F] active:scale-90 sm:h-12 sm:w-12"
                >
                  <ArrowUpRight
                    className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Native Mobile First-Fold Hero + Desktop Monumental Display Row */}
        <div
          data-testid="hero-primary-cta-row"
          className="order-1 grid grid-cols-1 items-end gap-5 lg:order-2 lg:mt-7 lg:grid-cols-12 lg:items-center lg:gap-8"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE_LUXURY }}
            className="lg:col-span-7"
          >
            {/* Mobile-only prominent Eyebrow + Mission Statement directly paired with Headline */}
            <div className="mb-4 rounded-2xl border border-[#E5BC56]/35 bg-[#061022]/78 p-4 shadow-xl shadow-black/35 backdrop-blur-md lg:hidden">
              <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#F5D072] uppercase">
                {t.heroEyebrow}
              </p>
              <h1
                className="mt-2.5 font-display font-extrabold tracking-[-0.04em] text-white text-balance"
                style={{
                  fontSize: 'clamp(2.35rem, 9.5vw, 3.35rem)',
                  lineHeight: 0.96,
                }}
              >
                {t.heroHeadline}
              </h1>
              <p className="mt-3 text-[15px] leading-[1.45] font-medium text-slate-100">
                {t.heroDescription}
              </p>
            </div>

            {/* Desktop Monumental Swiss Display Headline */}
            <h1
              className="hidden font-display font-extrabold tracking-[-0.045em] text-white text-balance lg:block"
              style={{
                fontSize: 'clamp(2.85rem, 5.4vw, 5.15rem)',
                lineHeight: 0.95,
              }}
            >
              {t.heroHeadline}
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: EASE_LUXURY }}
            className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap lg:col-span-5 lg:justify-end"
          >
            <div className="grid grid-cols-2 gap-2.5 sm:contents">
              <button
                type="button"
                onClick={onOpenRegister}
                className="group inline-flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-b from-[#E5BC56] to-[#C89524] px-4 py-3 font-display text-[13px] font-extrabold whitespace-nowrap text-[#071224] shadow-lg shadow-[#C89524]/30 transition-all duration-150 hover:brightness-105 active:scale-[0.96] sm:min-h-[48px] sm:rounded-full sm:px-6 sm:text-sm"
              >
                <span>{t.heroPrimaryCta}</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={onOpenOpportunities}
                className="inline-flex min-h-[50px] items-center justify-center rounded-2xl border border-white/35 bg-white/[0.1] px-4 py-3 font-display text-[13px] font-bold whitespace-nowrap text-white backdrop-blur-md transition-all duration-150 hover:border-white hover:bg-white hover:text-[#071224] active:scale-[0.96] sm:min-h-[48px] sm:rounded-full sm:bg-[#071224]/55 sm:px-6 sm:text-sm"
              >
                {t.heroSecondaryCta}
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenTracker}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#DFB44A]/45 bg-[#071224]/75 px-5 py-2.5 font-display text-xs font-bold whitespace-nowrap text-[#F5D072] backdrop-blur-md transition-all duration-150 hover:border-[#F5D072] hover:bg-[#DFB44A]/15 hover:text-white active:scale-[0.97] sm:min-h-[48px] sm:w-auto sm:rounded-full sm:text-sm"
            >
              <FileSearch className="h-4 w-4" aria-hidden="true" />
              <span>
                {t.navTrack}
                {applicationsCount > 0 ? ` (${applicationsCount})` : ''}
              </span>
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
