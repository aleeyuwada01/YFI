import { NORTHERN_STATES } from '../data/yfiData';
import {
  generateMemberId,
  validateProfileForm,
  VALID_FOCUS_AREAS,
  type FocusAreaId,
  type Language,
  type ProfileFormInput,
  type ValidationResult,
} from './yfiLogic';

export type OnboardingStep = 1 | 2 | 3;

export interface OnboardingProgress {
  completedFields: number;
  totalRequiredFields: number;
  percent: number;
}

export const GOAL_STARTER_PROMPTS: Record<
  Language,
  readonly { id: string; label: string; text: string }[]
> = {
  en: [
    {
      id: 'fellowship',
      label: 'Win a STEM scholarship',
      text: 'Secure a merit scholarship or research fellowship to advance my academic work in Northern Nigeria.',
    },
    {
      id: 'software',
      label: 'Build software & tech skills',
      text: 'Complete structured software engineering and product design training to launch a technology career.',
    },
    {
      id: 'venture',
      label: 'Grow a youth business',
      text: 'Access mentorship, venture coaching, and enterprise grants to scale my community business.',
    },
    {
      id: 'impact',
      label: 'Solve local community challenges',
      text: 'Collaborate with peers across the 19 Northern states to build practical innovations in agriculture and clean energy.',
    },
  ],
  ha: [
    {
      id: 'fellowship',
      label: 'Samun tallafin karatu',
      text: 'Samun tallafin karatu ko shirin bincike domin ci gaba da karatuna a Arewacin Najeriya.',
    },
    {
      id: 'software',
      label: 'Koyon fasahar zamani',
      text: 'Shiga horo kan ƙera manhajoji da fasahar zamani domin gina ingantacciyar sana’a.',
    },
    {
      id: 'venture',
      label: 'Bunƙasa ƙaramin kasuwanci',
      text: 'Samun jagoranci da tallafin bunƙasa kasuwanci domin faɗaɗa sana’ata a al’umma.',
    },
    {
      id: 'impact',
      label: 'Magance matsalolin al’umma',
      text: 'Haɗa kai da matasa a jihohin Arewa 19 don ƙirƙiro sabbin hanyoyin ci gaban noma da makamashi.',
    },
  ],
};

export function validateOnboardingStep(
  step: OnboardingStep,
  input: ProfileFormInput,
  lang: Language = 'en'
): ValidationResult {
  const fullValidation = validateProfileForm(input, lang);

  if (step === 1) {
    const errors: Record<string, string> = {};
    if (fullValidation.errors.fullName) errors.fullName = fullValidation.errors.fullName;
    if (fullValidation.errors.email) errors.email = fullValidation.errors.email;
    if (fullValidation.errors.phone) errors.phone = fullValidation.errors.phone;
    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  }

  if (step === 2) {
    const errors: Record<string, string> = {};
    if (fullValidation.errors.state) errors.state = fullValidation.errors.state;
    if (fullValidation.errors.focusArea) errors.focusArea = fullValidation.errors.focusArea;
    return {
      valid: Object.keys(errors).length === 0,
      errors,
    };
  }

  return fullValidation;
}

export function computeOnboardingProgress(
  input: ProfileFormInput
): OnboardingProgress {
  const totalRequiredFields = 5;
  let completedFields = 0;

  if (input.fullName.trim().length >= 2) completedFields += 1;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email.trim())) completedFields += 1;
  const digits = input.phone.replace(/\D/g, '');
  if (digits.length >= 10 && digits.length <= 15) completedFields += 1;
  if (NORTHERN_STATES.includes(input.state as (typeof NORTHERN_STATES)[number])) {
    completedFields += 1;
  }
  if (VALID_FOCUS_AREAS.includes(input.focusArea as FocusAreaId)) {
    completedFields += 1;
  }

  const basePercent = Math.round((completedFields / totalRequiredFields) * 90);
  const goalBonus = input.goal.trim().length >= 10 ? 10 : 0;
  const percent = completedFields === totalRequiredFields ? 100 : Math.min(95, basePercent + goalBonus);

  return {
    completedFields,
    totalRequiredFields,
    percent,
  };
}

export function getPreviewMemberId(state: string, nextSequence: number): string {
  const safeSeq = Math.max(1, Math.floor(nextSequence));
  if (NORTHERN_STATES.includes(state as (typeof NORTHERN_STATES)[number])) {
    return generateMemberId(state, safeSeq);
  }
  const padded = String(safeSeq).padStart(4, '0');
  return `YFI-NTH-${padded}`;
}

export function getMemberInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'YF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getPreviousOnboardingStep(
  step: OnboardingStep
): OnboardingStep | null {
  if (step === 3) return 2;
  if (step === 2) return 1;
  return null;
}

export function getNextOnboardingStep(
  step: OnboardingStep
): OnboardingStep | null {
  if (step === 1) return 2;
  if (step === 2) return 3;
  return null;
}

export function getOnboardingStepTitle(
  step: OnboardingStep,
  lang: Language = 'en'
): string {
  if (step === 1) {
    return lang === 'ha' ? 'Bayanan Kai' : 'Identity';
  }
  if (step === 2) {
    return lang === 'ha' ? 'Jiha da Fanni' : 'State & Track';
  }
  return lang === 'ha' ? 'Manufa da Duba' : 'Goals & Review';
}

export interface StepBackMeta {
  targetStep: OnboardingStep | null;
  buttonLabel: string;
  shortLabel: string;
  ariaLabel: string;
}

export function getStepBackMeta(
  step: OnboardingStep,
  lang: Language = 'en'
): StepBackMeta {
  const targetStep = getPreviousOnboardingStep(step);
  if (!targetStep) {
    return {
      targetStep: null,
      buttonLabel: lang === 'ha' ? 'Koma Gida' : 'Back to Home',
      shortLabel: lang === 'ha' ? 'Gida' : 'Home',
      ariaLabel: lang === 'ha' ? 'Koma Babban Shafi' : 'Back to Home',
    };
  }

  const prevTitle = getOnboardingStepTitle(targetStep, lang);
  const stepCode = `0${targetStep}`;
  return {
    targetStep,
    buttonLabel:
      lang === 'ha'
        ? `Koma ${stepCode} · ${prevTitle}`
        : `Back to ${stepCode} · ${prevTitle}`,
    shortLabel: lang === 'ha' ? 'Baya' : 'Previous',
    ariaLabel:
      lang === 'ha'
        ? `Koma mataki na ${targetStep}: ${prevTitle}`
        : `Return to step ${targetStep}: ${prevTitle}`,
  };
}

