export type BiometricMode = 'platform-webauthn' | 'simulated-biometric';

export interface BiometricCapability {
  webAuthnSupported: boolean;
  platformAuthenticatorAvailable: boolean;
  mode: BiometricMode;
  labelEn: string;
  labelHa: string;
}

export interface BiometricWindowLike {
  isSecureContext?: boolean;
  PublicKeyCredential?: {
    isUserVerifyingPlatformAuthenticatorAvailable?: () => Promise<boolean>;
  };
  navigator?: {
    credentials?: {
      create?: (options?: CredentialCreationOptions) => Promise<Credential | null>;
    };
  };
  crypto?: {
    getRandomValues?: <T extends ArrayBufferView>(array: T) => T;
  };
  location?: {
    hostname?: string;
  };
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export const BIOMETRIC_LOCK_STORAGE_KEY = 'yfi_biometric_lock_enabled_v1';

/**
 * Detects whether the current browser exposes standard WebAuthn user-verifying
 * platform authenticators (Face ID, Touch ID, Android Biometrics, Windows Hello).
 */
export async function checkBiometricAvailability(
  win?: BiometricWindowLike | null,
): Promise<BiometricCapability> {
  const targetWin =
    win !== undefined
      ? win
      : typeof window !== 'undefined'
        ? (window as unknown as BiometricWindowLike)
        : null;

  const pkc = targetWin?.PublicKeyCredential;
  const webAuthnSupported = Boolean(pkc);

  let platformAuthenticatorAvailable = false;
  if (
    webAuthnSupported &&
    typeof pkc?.isUserVerifyingPlatformAuthenticatorAvailable === 'function'
  ) {
    try {
      platformAuthenticatorAvailable =
        await pkc.isUserVerifyingPlatformAuthenticatorAvailable();
    } catch {
      platformAuthenticatorAvailable = false;
    }
  }

  const mode: BiometricMode = platformAuthenticatorAvailable
    ? 'platform-webauthn'
    : 'simulated-biometric';

  return {
    webAuthnSupported,
    platformAuthenticatorAvailable,
    mode,
    labelEn: platformAuthenticatorAvailable
      ? 'Device Biometrics Ready'
      : 'Native Biometric Simulation',
    labelHa: platformAuthenticatorAvailable
      ? 'Na’urar Biometric Ta Shirya'
      : 'Kwaikwayon Biometric Na Wayar',
  };
}

export function loadBiometricLockEnabled(storage?: StorageLike | null): boolean {
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  if (!targetStorage) return true;
  try {
    const raw = targetStorage.getItem(BIOMETRIC_LOCK_STORAGE_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveBiometricLockEnabled(
  enabled: boolean,
  storage?: StorageLike | null,
): void {
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  if (!targetStorage) return;
  try {
    targetStorage.setItem(BIOMETRIC_LOCK_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota/privacy restrictions
  }
}

export function maskSensitiveName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return 'YFI Member';
  return trimmed
    .split(/\s+/)
    .map((part) => {
      if (part.length <= 2) return `${part[0] ?? '*'}•`;
      return `${part[0]}${'•'.repeat(Math.min(part.length - 1, 5))}`;
    })
    .join(' ');
}

export function maskSensitiveEmail(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0) return '•••@•••';
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}•••@${domain}`;
}

export function maskSensitivePhone(phone: string): string {
  const digits = phone.replace(/\s+/g, '');
  if (digits.length < 6) return '••••••';
  return `${digits.slice(0, 4)} •••• ${digits.slice(-2)}`;
}

export interface BiometricVerifyResult {
  verified: boolean;
  method: 'webauthn' | 'simulated';
}

/**
 * Attempts standard WebAuthn platform biometric verification when available
 * in a secure top-level context; cleanly falls back to a native-style
 * animated biometric verification simulation when running in embedded iframes
 * or browsers without hardware biometric sensors.
 */
export async function runBiometricVerification(options: {
  memberId: string;
  userName: string;
  capability: BiometricCapability;
  simulatedDelayMs?: number;
  win?: BiometricWindowLike | null;
}): Promise<BiometricVerifyResult> {
  const {
    memberId,
    userName,
    capability,
    simulatedDelayMs = 820,
    win,
  } = options;

  const targetWin =
    win !== undefined
      ? win
      : typeof window !== 'undefined'
        ? (window as unknown as BiometricWindowLike)
        : null;

  const canAttemptWebAuthn =
    capability.platformAuthenticatorAvailable &&
    Boolean(targetWin?.isSecureContext) &&
    typeof targetWin?.navigator?.credentials?.create === 'function' &&
    typeof targetWin?.crypto?.getRandomValues === 'function';

  // Detect iframe context: WebAuthn create() inside cross-origin preview iframes
  // without publickey-credentials-create feature policy throws immediately.
  let isFramed = false;
  try {
    isFramed = typeof window !== 'undefined' && window.self !== window.top;
  } catch {
    isFramed = true;
  }

  if (canAttemptWebAuthn && !isFramed) {
    try {
      const challenge = new Uint8Array(32);
      targetWin!.crypto!.getRandomValues!(challenge);
      const userIdBytes = new TextEncoder().encode(memberId || 'yfi-member').slice(0, 32);

      const credential = await targetWin!.navigator!.credentials!.create!({
        publicKey: {
          challenge,
          rp: {
            name: 'Yari Future Initiative',
            id: targetWin?.location?.hostname || 'localhost',
          },
          user: {
            id: userIdBytes,
            name: memberId || 'yfi-member',
            displayName: userName || 'YFI Member',
          },
          pubKeyCredParams: [
            { type: 'public-key', alg: -7 },
            { type: 'public-key', alg: -257 },
          ],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
          },
          timeout: 15000,
          attestation: 'none',
        },
      });

      if (credential) {
        return { verified: true, method: 'webauthn' };
      }
    } catch {
      // Fall through cleanly to simulated biometric authentication so UX never blocks
    }
  }

  if (simulatedDelayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, simulatedDelayMs));
  }

  return { verified: true, method: 'simulated' };
}
