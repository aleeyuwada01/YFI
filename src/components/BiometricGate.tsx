import { useState } from 'react';
import {
  CheckCircle2,
  Fingerprint,
  KeyRound,
  Lock,
  ScanFace,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  maskSensitiveEmail,
  maskSensitiveName,
  maskSensitivePhone,
  runBiometricVerification,
  type BiometricCapability,
} from '../utils/biometricAuth';
import { triggerHaptic } from '../utils/haptics';
import type { Language, MemberProfile } from '../utils/yfiLogic';

interface BiometricGateProps {
  lang: Language;
  member: MemberProfile;
  capability: BiometricCapability;
  onUnlocked: (method: 'webauthn' | 'simulated' | 'passcode') => void;
}

type ScanStatus = 'locked' | 'scanning' | 'verified';

export function BiometricGate({
  lang,
  member,
  capability,
  onUnlocked,
}: BiometricGateProps) {
  const [status, setStatus] = useState<ScanStatus>('locked');
  const [statusNote, setStatusNote] = useState('');

  const handleBiometricVerify = async () => {
    if (status !== 'locked') return;
    triggerHaptic('tap');
    setStatus('scanning');
    setStatusNote(
      lang === 'ha'
        ? 'Ana tabbatar da shaidar biometric...'
        : capability.platformAuthenticatorAvailable
          ? 'Verifying device biometric sensor...'
          : 'Scanning biometric signature...',
    );

    const result = await runBiometricVerification({
      memberId: member.id,
      userName: member.fullName,
      capability,
    });

    if (result.verified) {
      triggerHaptic('biometricUnlock');
      setStatus('verified');
      setStatusNote(
        lang === 'ha'
          ? 'An tabbatar — ana buɗe bayanan sirri'
          : result.method === 'webauthn'
            ? 'Device biometric verified'
            : 'Biometric identity verified',
      );
      window.setTimeout(() => {
        onUnlocked(result.method);
      }, 420);
    } else {
      triggerHaptic('error');
      setStatus('locked');
      setStatusNote(
        lang === 'ha'
          ? 'Ba a kammala tabbatarwa ba. Sake gwadawa.'
          : 'Verification did not complete. Please try again.',
      );
    }
  };

  const handlePasscodeFallback = () => {
    if (status === 'scanning') return;
    triggerHaptic('biometricUnlock');
    setStatus('verified');
    setStatusNote(
      lang === 'ha'
        ? 'An buɗe ta hanyar lambar tsaro'
        : 'Unlocked with device passcode',
    );
    window.setTimeout(() => {
      onUnlocked('passcode');
    }, 280);
  };

  const isScanning = status === 'scanning';
  const isVerified = status === 'verified';

  return (
    <motion.section
      data-testid="biometric-gate"
      aria-label={
        lang === 'ha'
          ? 'Kariyar Biometric ta Shafin Mamba'
          : 'Biometric Member Profile Protection'
      }
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto mt-2 max-w-lg overflow-hidden rounded-3xl border border-[#071224]/20 bg-[#071224] text-white shadow-[0_24px_54px_rgba(7,18,36,0.28)] sm:mt-8"
    >
      {/* Top Gold Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#C89524] via-[#F5D072] to-[#C89524]" />

      <div className="p-5 sm:p-8">
        {/* Header Badge */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DFB44A]/35 bg-[#DFB44A]/12 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.1em] whitespace-nowrap text-[#F5D072] uppercase">
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>{lang === 'ha' ? 'Kariyar Sirri' : 'Biometric Lock'}</span>
          </span>
          <span className="truncate text-right font-mono text-[10px] font-semibold text-slate-400">
            {lang === 'ha' ? capability.labelHa : capability.labelEn}
          </span>
        </div>

        {/* Center Biometric Sensor Ring */}
        <div className="mt-5 flex flex-col items-center text-center sm:mt-7">
          <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
            {/* Concentric scanning ripples */}
            {isScanning && (
              <>
                <motion.span
                  initial={{ scale: 0.8, opacity: 0.75 }}
                  animate={{ scale: 1.55, opacity: 0 }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-full border border-[#DFB44A]"
                />
                <motion.span
                  initial={{ scale: 0.8, opacity: 0.6 }}
                  animate={{ scale: 1.32, opacity: 0 }}
                  transition={{
                    duration: 1.1,
                    delay: 0.35,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  className="absolute inset-0 rounded-full border border-[#F5D072]"
                />
              </>
            )}

            <motion.div
              animate={
                isScanning
                  ? { scale: [1, 1.05, 1] }
                  : isVerified
                    ? { scale: [0.92, 1.08, 1] }
                    : { scale: 1 }
              }
              transition={{
                duration: isScanning ? 0.9 : 0.35,
                repeat: isScanning ? Infinity : 0,
              }}
              className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 transition-colors sm:h-24 sm:w-24 ${
                isVerified
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300 shadow-[0_0_28px_rgba(16,185,129,0.45)]'
                  : isScanning
                    ? 'border-[#F5D072] bg-[#DFB44A]/20 text-[#F5D072] shadow-[0_0_28px_rgba(223,180,74,0.4)]'
                    : 'border-[#DFB44A]/55 bg-white/[0.05] text-[#F5D072]'
              }`}
            >
              {isVerified ? (
                <CheckCircle2 className="h-9 w-9 sm:h-11 sm:w-11" aria-hidden="true" />
              ) : capability.platformAuthenticatorAvailable ? (
                <ScanFace className="h-9 w-9 sm:h-11 sm:w-11" aria-hidden="true" />
              ) : (
                <Fingerprint className="h-9 w-9 sm:h-11 sm:w-11" aria-hidden="true" />
              )}

              {/* Animated horizontal scan line when verifying */}
              {isScanning && (
                <motion.span
                  initial={{ y: -22, opacity: 0.2 }}
                  animate={{ y: 22, opacity: [0.3, 1, 0.3] }}
                  transition={{
                    duration: 0.85,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    ease: 'easeInOut',
                  }}
                  className="absolute inset-x-3.5 h-0.5 rounded-full bg-[#F5D072] shadow-[0_0_10px_#F5D072]"
                />
              )}
            </motion.div>
          </div>

          <h2 className="mt-4 font-display text-xl font-extrabold tracking-tight text-white sm:mt-5 sm:text-2xl">
            {isVerified
              ? lang === 'ha'
                ? 'An Buɗe Shafin Mamba'
                : 'Identity Verified'
              : lang === 'ha'
                ? 'Tabbatar da Shaidarka'
                : 'Unlock Sensitive Profile'}
          </h2>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-300 sm:text-sm">
            {statusNote ||
              (lang === 'ha'
                ? 'Ana kare bayananka na sirri da takardun neman shiri. Yi amfani da biometric don ci gaba.'
                : 'Your member pass, contact details, and application history are protected on this device.')}
          </p>
        </div>

        {/* Masked Member Data Preview */}
        <div className="mt-4 rounded-2xl border border-white/12 bg-white/[0.04] p-3.5 sm:mt-6 sm:p-4">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2.5">
            <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#DFB44A] uppercase tabular-nums">
              {member.id}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-[#DFB44A]" aria-hidden="true" />
              <span>{member.state}</span>
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            <div>
              <span className="block font-mono text-[9.5px] tracking-wider text-slate-400 uppercase">
                {lang === 'ha' ? 'Suna' : 'Member'}
              </span>
              <span className="font-display font-bold text-white">
                {maskSensitiveName(member.fullName)}
              </span>
            </div>
            <div>
              <span className="block font-mono text-[9.5px] tracking-wider text-slate-400 uppercase">
                {lang === 'ha' ? 'Lambar Tuntuɓa' : 'Protected Contact'}
              </span>
              <span className="font-mono text-[11px] text-slate-300">
                {maskSensitiveEmail(member.email)} · {maskSensitivePhone(member.phone)}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 space-y-2.5 sm:mt-6">
          <button
            type="button"
            data-testid="biometric-verify-btn"
            disabled={isScanning || isVerified}
            onClick={handleBiometricVerify}
            className="flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-b from-[#E5BC56] to-[#C89524] px-5 py-3 font-display text-sm font-extrabold text-[#071224] shadow-[0_10px_24px_rgba(200,149,36,0.35)] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-80"
          >
            {capability.platformAuthenticatorAvailable ? (
              <ScanFace className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Fingerprint className="h-5 w-5" aria-hidden="true" />
            )}
            <span>
              {isScanning
                ? lang === 'ha'
                  ? 'Ana Tabbatarwa...'
                  : 'Verifying Biometrics...'
                : isVerified
                  ? lang === 'ha'
                    ? 'An Tabbatar'
                    : 'Unlocked'
                  : lang === 'ha'
                    ? 'Buɗe da Biometric'
                    : 'Verify with Biometrics'}
            </span>
          </button>

          <button
            type="button"
            data-testid="biometric-passcode-btn"
            disabled={isScanning || isVerified}
            onClick={handlePasscodeFallback}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-white/18 bg-white/[0.04] px-5 py-2.5 font-display text-xs font-bold text-slate-200 transition-colors hover:border-white/35 hover:bg-white/[0.08] active:scale-[0.98] disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4 text-[#DFB44A]" aria-hidden="true" />
            <span>
              {lang === 'ha'
                ? 'Ci gaba da Lambar Tsaro ta Waya'
                : 'Continue with Device Passcode'}
            </span>
          </button>
        </div>
      </div>
    </motion.section>
  );
}
