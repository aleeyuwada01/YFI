import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  Home,
  MapPin,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  FOCUS_AREAS,
  NORTHERN_STATES_DIRECTORY,
  YFI_LOGO_PATH,
  type UIStrings,
} from '../data/yfiData';
import { triggerHaptic } from '../utils/haptics';
import { getMemberInitials } from '../utils/profileOnboarding';
import type { FocusAreaId, Language, MemberProfile } from '../utils/yfiLogic';
import { ApplicationSparkBurst } from './ApplicationSparkBurst';

interface ProfileCompletionStageProps {
  member: MemberProfile;
  t: UIStrings;
  lang: Language;
  onOpenProfilePortal: () => void;
  onExploreMatchingOpportunities: (focusArea: FocusAreaId) => void;
  onReturnHome: () => void;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function ProfileCompletionStage({
  member,
  t,
  lang,
  onOpenProfilePortal,
  onExploreMatchingOpportunities,
  onReturnHome,
}: ProfileCompletionStageProps) {
  const [copiedId, setCopiedId] = useState(false);

  const stateMeta = NORTHERN_STATES_DIRECTORY.find(
    (entry) => entry.name === member.state
  );
  const focusMeta = FOCUS_AREAS.find((area) => area.id === member.focusArea);
  const focusLabel = focusMeta
    ? lang === 'ha'
      ? focusMeta.ha.name
      : focusMeta.en.name
    : member.focusArea;

  const formattedIssueDate = new Intl.DateTimeFormat(
    lang === 'ha' ? 'en-NG' : 'en-GB',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }
  ).format(new Date(member.createdAt));

  const handleCopyMemberId = async () => {
    triggerHaptic('tap');
    try {
      await navigator.clipboard.writeText(member.id);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 2400);
    } catch {
      setCopiedId(false);
    }
  };

  return (
    <section
      data-testid="registration-success"
      aria-live="polite"
      className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-8 sm:px-6 sm:py-12 lg:py-14"
    >
      {/* Celebratory Animated Seal + Radial Spark Burst */}
      <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
        <motion.div
          initial={{ scale: 0.45, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#0B1B34] via-[#132A4F] to-[#071224] shadow-[0_18px_40px_rgba(7,18,36,0.32)] ring-4 ring-[#DFB44A]/75 sm:h-24 sm:w-24"
        >
          <svg
            width="44"
            height="44"
            viewBox="0 0 44 44"
            fill="none"
            aria-hidden="true"
            className="h-10 w-10 sm:h-11 sm:w-11"
          >
            <motion.circle
              cx="22"
              cy="22"
              r="18"
              stroke="#DFB44A"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.2 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: EASE_OUT }}
            />
            <motion.path
              d="M14 22.5L19.5 28L30.5 16.5"
              stroke="#34D399"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.48, delay: 0.28, ease: EASE_OUT }}
            />
          </svg>
        </motion.div>
        <ApplicationSparkBurst burstKey={member.id} variant="stage" />
      </div>

      {/* Headline & Editorial Subcopy */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.16, ease: EASE_OUT }}
        className="mt-6 max-w-2xl text-center"
      >
        <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#996D0F]">
          {lang === 'ha'
            ? 'An Kammala Rajistar Mamba · Jihohin Arewa 19'
            : 'Profile Activated · 19 Northern States Network'}
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#071224] text-balance sm:text-4xl lg:text-[42px]">
          {lang === 'ha'
            ? `Barka da Zuwa YFI, ${member.fullName.split(' ')[0]}!`
            : `Welcome to YFI, ${member.fullName.split(' ')[0]}.`}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-[17px]">
          {t.regSuccessBody}
        </p>
      </motion.div>

      {/* Newly Minted Digital YFI Member Credential Pass with Gold Foil Sweep */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, delay: 0.24, ease: EASE_OUT }}
        className="relative mt-8 w-full max-w-xl overflow-hidden rounded-3xl border border-[#DFB44A]/45 bg-gradient-to-br from-[#071224] via-[#0D2142] to-[#071224] p-6 text-white shadow-[0_24px_60px_rgba(7,18,36,0.28)] sm:p-8"
      >
        {/* Subtle Gold Foil Sweep Animation */}
        <motion.div
          aria-hidden="true"
          initial={{ x: '-120%', opacity: 0 }}
          animate={{ x: '220%', opacity: [0, 0.35, 0] }}
          transition={{ duration: 1.35, delay: 0.42, ease: EASE_OUT }}
          className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#F5D072]/45 to-transparent"
        />

        {/* Top Gold Hairline */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#C89524] via-[#F5D072] to-emerald-400"
        />

        <div className="relative z-10 flex items-center justify-between gap-4 border-b border-white/12 pb-5">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full p-[1.5px] ring-1 ring-[#DFB44A]/80">
              <img
                src={YFI_LOGO_PATH}
                alt="Yari Future Initiative official crest"
                className="h-full w-full rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <p className="font-display text-sm font-extrabold tracking-[0.06em] text-white">
                YARI FUTURE INITIATIVE
              </p>
              <p className="font-mono text-[11px] text-[#DFB44A]">
                {lang === 'ha' ? 'Katin Mamba na Hukuma' : 'Official Youth Member Pass'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{lang === 'ha' ? 'Ingantacce' : 'Active'}</span>
          </div>
        </div>

        {/* Member Identity Block */}
        <div className="relative z-10 mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E5BC56] to-[#C89524] font-display text-xl font-extrabold text-[#071224] shadow-md">
              {getMemberInitials(member.fullName)}
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-xl font-extrabold text-white">
                {member.fullName}
              </p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#DFB44A]" aria-hidden="true" />
                  {member.state}
                </span>
                {stateMeta && (
                  <>
                    <span aria-hidden="true" className="text-slate-500">
                      ·
                    </span>
                    <span>{stateMeta.zone}</span>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Credential Metadata Grid */}
        <div className="relative z-10 mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-white/12 bg-white/[0.05] p-4 sm:grid-cols-[1.35fr_1fr_0.9fr]">
          <div>
            <p className="font-mono text-[11px] text-slate-400">
              {t.regMemberIdLabel}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span
                data-testid="minted-member-id"
                className="font-mono text-base font-extrabold whitespace-nowrap text-[#F5D072] tabular-nums"
              >
                {member.id}
              </span>
              <button
                type="button"
                onClick={handleCopyMemberId}
                aria-label={
                  lang === 'ha' ? 'Kwafi lambar mamba' : 'Copy Member ID'
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-slate-200 transition-colors hover:bg-white/20 hover:text-white active:scale-90"
              >
                {copiedId ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
            {copiedId && (
              <p className="mt-0.5 text-[11px] font-medium text-emerald-300">
                {lang === 'ha' ? 'An kwafi lamba' : 'Copied'}
              </p>
            )}
          </div>

          <div>
            <p className="font-mono text-[11px] text-slate-400">
              {t.fieldFocusArea}
            </p>
            <p className="mt-1 font-display text-sm font-bold text-white">
              {focusLabel}
            </p>
          </div>

          <div>
            <p className="font-mono text-[11px] text-slate-400">
              {lang === 'ha' ? 'Ranar Rajista' : 'Issued On'}
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-200 tabular-nums">
              {formattedIssueDate}
            </p>
          </div>
        </div>

        {member.goal && (
          <p className="relative z-10 mt-4 text-xs leading-relaxed text-slate-300/90">
            <span className="font-semibold text-[#DFB44A]">
              {lang === 'ha' ? 'Manufa: ' : 'Goal: '}
            </span>
            {member.goal}
          </p>
        )}
      </motion.div>

      {/* Clear Next-Step Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4, ease: EASE_OUT }}
        className="mt-8 flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-center"
      >
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            onOpenProfilePortal();
          }}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#E5BC56] to-[#C89524] px-6 py-3 font-display text-sm font-bold whitespace-nowrap text-[#071224] shadow-lg shadow-[#C89524]/25 transition-all hover:brightness-105 active:scale-[0.98]"
        >
          <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{lang === 'ha' ? 'Buɗe Shafin Mamba' : 'Open Profile Portal'}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            onExploreMatchingOpportunities(member.focusArea);
          }}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#071224] px-6 py-3 font-display text-sm font-bold whitespace-nowrap text-white transition-colors hover:bg-[#132A4F] active:scale-[0.98]"
        >
          <Compass className="h-4 w-4 shrink-0 text-[#DFB44A]" aria-hidden="true" />
          <span>
            {lang === 'ha'
              ? `Duba Damar ${focusLabel}`
              : `Explore ${focusLabel}`}
          </span>
        </button>
      </motion.div>

      <motion.button
        type="button"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.52 }}
        onClick={() => {
          triggerHaptic('tap');
          onReturnHome();
        }}
        className="mt-4 inline-flex min-h-[44px] items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-[#071224]"
      >
        <Home className="h-4 w-4" aria-hidden="true" />
        <span>{lang === 'ha' ? 'Koma Babban Shafi' : 'Return to Home'}</span>
      </motion.button>
    </section>
  );
}
