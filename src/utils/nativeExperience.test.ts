import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HAPTIC_PATTERNS, triggerHaptic } from './haptics.ts';
import {
  generateApplicationId,
  generateMemberId,
  getNextApplicationSequence,
  getNextMemberSequence,
} from './yfiLogic.ts';
import {
  BIOMETRIC_LOCK_STORAGE_KEY,
  checkBiometricAvailability,
  loadBiometricLockEnabled,
  maskSensitiveEmail,
  maskSensitiveName,
  maskSensitivePhone,
  runBiometricVerification,
  saveBiometricLockEnabled,
} from './biometricAuth.ts';

describe('Monotonic ID Sequence Generation', () => {
  it('avoids duplicate IDs after earlier applications or members are removed', () => {
    const remainingApps = ['YFI-APP-2026-0002', 'YFI-APP-2026-0005'];
    const nextAppSeq = getNextApplicationSequence(remainingApps);
    assert.equal(nextAppSeq, 6);
    assert.equal(generateApplicationId(nextAppSeq), 'YFI-APP-2026-0006');

    const remainingMembers = ['YFI-KAN-0003'];
    const nextMemSeq = getNextMemberSequence(remainingMembers);
    assert.equal(nextMemSeq, 4);
    assert.equal(generateMemberId('Katsina', nextMemSeq), 'YFI-KAT-0004');

    assert.equal(getNextApplicationSequence([]), 1);
  });
});

describe('Haptic Feedback Utility (Vibration API)', () => {
  it('invokes navigator.vibrate with expected patterns for critical interactions', () => {
    const calls: Array<number | number[]> = [];
    const mockNav = {
      vibrate: (pattern: number | number[]) => {
        calls.push(pattern);
        return true;
      },
    };

    assert.equal(triggerHaptic('nav', mockNav), true);
    assert.equal(triggerHaptic('toggleSave', mockNav), true);
    assert.equal(triggerHaptic('success', mockNav), true);
    assert.equal(triggerHaptic('error', mockNav), true);
    assert.equal(triggerHaptic('biometricUnlock', mockNav), true);

    assert.deepEqual(calls, [
      HAPTIC_PATTERNS.nav,
      HAPTIC_PATTERNS.toggleSave,
      HAPTIC_PATTERNS.success,
      HAPTIC_PATTERNS.error,
      HAPTIC_PATTERNS.biometricUnlock,
    ]);
  });

  it('safely degrades when navigator.vibrate is unavailable or throws', () => {
    assert.equal(triggerHaptic('success', null), false);
    assert.equal(triggerHaptic('toggleSave', {}), false);

    const throwingNav = {
      vibrate: () => {
        throw new Error('Blocked by policy');
      },
    };
    assert.equal(triggerHaptic('nav', throwingNav), false);
  });
});

describe('Biometric Authentication Utility', () => {
  it('detects platform WebAuthn authenticator when supported', async () => {
    const capability = await checkBiometricAvailability({
      PublicKeyCredential: {
        isUserVerifyingPlatformAuthenticatorAvailable: async () => true,
      },
    });
    assert.equal(capability.webAuthnSupported, true);
    assert.equal(capability.platformAuthenticatorAvailable, true);
    assert.equal(capability.mode, 'platform-webauthn');
  });

  it('falls back to simulated biometric mode when PublicKeyCredential is missing or rejects', async () => {
    const noSupport = await checkBiometricAvailability({});
    assert.equal(noSupport.webAuthnSupported, false);
    assert.equal(noSupport.mode, 'simulated-biometric');

    const rejecting = await checkBiometricAvailability({
      PublicKeyCredential: {
        isUserVerifyingPlatformAuthenticatorAvailable: async () => {
          throw new Error('Not available');
        },
      },
    });
    assert.equal(rejecting.webAuthnSupported, true);
    assert.equal(rejecting.platformAuthenticatorAvailable, false);
    assert.equal(rejecting.mode, 'simulated-biometric');
  });

  it('persists biometric lock toggle state with true default', () => {
    const map = new Map<string, string>();
    const storage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };

    assert.equal(loadBiometricLockEnabled(storage), true);
    saveBiometricLockEnabled(false, storage);
    assert.equal(map.get(BIOMETRIC_LOCK_STORAGE_KEY), 'false');
    assert.equal(loadBiometricLockEnabled(storage), false);
    saveBiometricLockEnabled(true, storage);
    assert.equal(loadBiometricLockEnabled(storage), true);
  });

  it('masks sensitive personal data cleanly for the lock gate preview', () => {
    assert.equal(maskSensitiveName('Amina Abdullahi'), 'A•••• A•••••');
    assert.equal(maskSensitiveEmail('amina@yfi.org.ng'), 'am•••@yfi.org.ng');
    assert.equal(maskSensitivePhone('+234 803 123 4567'), '+234 •••• 67');
  });

  it('completes simulated biometric verification smoothly when WebAuthn is unavailable', async () => {
    const capability = await checkBiometricAvailability({});
    const res = await runBiometricVerification({
      memberId: 'YFI-KN-1042',
      userName: 'Amina Abdullahi',
      capability,
      simulatedDelayMs: 5,
      win: {},
    });
    assert.deepEqual(res, { verified: true, method: 'simulated' });
  });
});
