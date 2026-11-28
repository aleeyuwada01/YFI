import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { NETWORK_IMAGE_PATH, YFI_LOGO_PATH, type UIStrings } from '../data/yfiData';

interface NetworkSectionProps {
  t: UIStrings;
  registeredCount: number;
  onOpenRegister: () => void;
}

export function NetworkSection({
  t,
  registeredCount,
  onOpenRegister,
}: NetworkSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="network"
      className="scroll-mt-20 bg-[#F3F1EB] px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Deep Navy Swiss Poster Block — Inspired by Reference Plate 1 & Plate 3 */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden rounded-2xl bg-[#071224] text-white shadow-2xl shadow-[#071224]/20 ring-1 ring-white/10"
        >
          {/* Monumental Split Poster Headline Row */}
          <div className="border-b border-white/15 px-6 pt-10 pb-8 sm:px-10 sm:pt-12 lg:px-12 lg:pt-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2
                className="font-display font-extrabold tracking-[-0.04em] text-white uppercase"
                style={{
                  fontSize: 'clamp(2rem, 4.8vw, 4.25rem)',
                  lineHeight: 0.96,
                }}
              >
                {t.networkHeading}
              </h2>

              <button
                type="button"
                onClick={onOpenRegister}
                aria-label={t.registerNow}
                className="group flex h-13 w-13 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/5 text-[#DFB44A] transition-all duration-200 hover:border-[#C89524] hover:bg-[#C89524] hover:text-[#071224] active:scale-95"
              >
                <ArrowUpRight
                  className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <p className="font-display text-xl font-bold tracking-[-0.02em] text-[#DFB44A] sm:text-2xl lg:text-3xl">
                / {t.networkCardHeadline}
              </p>
              <p className="max-w-md text-sm leading-relaxed text-slate-300">
                {t.networkDescription}
              </p>
            </div>
          </div>

          {/* Lower Asymmetric Editorial Content + Visual + Geometric Motif */}
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6 lg:border-r lg:border-white/15 lg:p-12">
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.12em] text-[#DFB44A] uppercase">
                  {t.networkCardSupport}
                </p>

                <ul className="mt-7 divide-y divide-white/10">
                  {t.networkBenefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-3 py-3.5 text-sm leading-relaxed text-slate-200 first:pt-0 sm:text-[15px]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#DFB44A]"
                        aria-hidden="true"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#E5BC56] to-[#C89524] px-7 py-3.5 font-display text-sm font-bold whitespace-nowrap text-[#071224] shadow-lg shadow-[#C89524]/25 transition-all duration-200 hover:brightness-105 active:scale-[0.98] sm:text-base"
                >
                  <span>{t.registerNow}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>

                {/* Signature Swiss Warm-Gold Ring + Twin Semicircles Motif (Ref Plate 3) */}
                <div className="hidden items-center sm:flex" aria-hidden="true">
                  <svg width="132" height="44" viewBox="0 0 132 44" fill="none">
                    <circle cx="22" cy="22" r="21" stroke="#C89524" strokeWidth="1.25" />
                    <path d="M88 1 A21 21 0 0 0 88 43 Z" fill="#C89524" />
                    <path d="M131 1 A21 21 0 0 0 131 43 Z" fill="#C89524" />
                  </svg>
                </div>
              </div>

              {registeredCount > 0 && (
                <p className="mt-4 font-mono text-xs text-slate-400 tabular-nums">
                  {t.registeredCountNote(registeredCount)}
                </p>
              )}
            </div>

            <div className="group relative min-h-[260px] overflow-hidden lg:col-span-6 lg:min-h-full">
              {!imgFailed ? (
                <img
                  src={NETWORK_IMAGE_PATH}
                  alt="Northern Nigerian youth participating in a modern entrepreneurship and digital skills seminar"
                  onError={() => setImgFailed(true)}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full min-h-[260px] items-center justify-center bg-[#0B1B34] p-8">
                  <img
                    src={YFI_LOGO_PATH}
                    alt="Yari Future Initiative crest"
                    className="h-24 w-24 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071224]/55 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#071224]/45 lg:via-transparent lg:to-transparent"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
