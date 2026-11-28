export type HapticKind =
  | 'tap'
  | 'nav'
  | 'toggleSave'
  | 'success'
  | 'error'
  | 'biometricUnlock';

export const HAPTIC_PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 10,
  nav: 12,
  toggleSave: [12, 24, 18],
  success: [16, 36, 22, 36, 32],
  error: [35, 35, 35],
  biometricUnlock: [14, 28, 24],
};

export type VibrateNavigator = {
  vibrate?: (pattern: number | number[]) => boolean;
};

/**
 * Triggers tactile haptic feedback using the standard Web Vibration API.
 * Gracefully degrades to a safe no-op on browsers/devices without vibration support.
 */
export function triggerHaptic(
  kind: HapticKind,
  navigatorObj?: VibrateNavigator | null,
): boolean {
  const targetNav =
    navigatorObj !== undefined
      ? navigatorObj
      : typeof navigator !== 'undefined'
        ? (navigator as VibrateNavigator)
        : null;

  if (!targetNav || typeof targetNav.vibrate !== 'function') {
    return false;
  }

  try {
    const pattern = HAPTIC_PATTERNS[kind];
    const result = targetNav.vibrate(pattern);
    return result !== false;
  } catch {
    return false;
  }
}
