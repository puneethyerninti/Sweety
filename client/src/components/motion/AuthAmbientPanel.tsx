import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Coffee, Moon, Sun, Sunrise } from 'lucide-react';
import { BrandMark } from '../BrandMark';
import { SplitHeadline } from './SplitHeadline';

const PREVIEW_MOMENTS = [
  { key: 'morning', index: '01', name: 'Morning (fasting)', sample: '92', icon: Sunrise, recorded: true },
  { key: 'breakfast', index: '02', name: 'After breakfast', sample: '128', icon: Coffee, recorded: true },
  { key: 'lunch', index: '03', name: 'After lunch', sample: '134', icon: Sun, recorded: true },
  { key: 'dinner', index: '04', name: 'After dinner', sample: '—', icon: Moon, recorded: false },
] as const;

interface AuthAmbientPanelProps {
  eyebrow: string;
  headline: string;
  description: string;
}

export function AuthAmbientPanel({ eyebrow, headline, description }: AuthAmbientPanelProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PREVIEW_MOMENTS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative hidden flex-col justify-between overflow-hidden bg-forest p-12 text-ivory lg:flex">
      {/* Subtle organic breathing concentric rings */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full border border-ivory/[0.06]"
        animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.85, 0.5] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-28 h-[420px] w-[420px] rounded-full border border-[#C85F47]/15"
        animate={{ scale: [1.03, 0.97, 1.03] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Brand */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 flex items-center gap-3"
      >
        <BrandMark size={38} className="rounded-[11px] ring-1 ring-ivory/20" />
        <div>
          <p className="font-display text-xl leading-none font-medium">Sweety</p>
          <p className="mt-1 font-mono-meta text-[10px] tracking-[0.18em] text-[#A9C0B0] uppercase">
            Journal
          </p>
        </div>
      </motion.div>

      {/* Editorial headline + miniature tactile Journal preview */}
      <div className="relative z-10 max-w-lg">
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="font-mono-meta text-[11px] font-medium tracking-[0.16em] text-[#E6A391] uppercase"
        >
          {eyebrow}
        </motion.p>

        <SplitHeadline
          text={headline}
          delay={0.14}
          className="font-display mt-4 text-[2.7rem] leading-[1.1] font-normal tracking-tight text-ivory"
        />

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.34 }}
          className="mt-5 max-w-md text-sm leading-relaxed text-[#C8D8CD]"
        >
          {description}
        </motion.p>

        {/* Tactile Mini Journal Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.42 }}
          className="mt-9 rounded-2xl border border-ivory/15 bg-ivory/[0.06] p-5 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between border-b border-ivory/10 pb-3.5">
            <div>
              <p className="font-mono-meta text-[10px] tracking-[0.14em] text-[#A9C0B0] uppercase">
                Four Moments Preview
              </p>
              <p className="mt-0.5 text-sm font-medium text-ivory">
                Structured daily rhythm
              </p>
            </div>
            <span className="rounded-full bg-ivory/12 px-2.5 py-1 font-mono-meta text-[11px] text-[#E6A391]">
              3 / 4 logged
            </span>
          </div>

          <div className="mt-3.5 space-y-2">
            {PREVIEW_MOMENTS.map((moment, idx) => {
              const Icon = moment.icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={moment.key}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className="relative flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors"
                >
                  {isActive && (
                    <motion.div
                      layoutId="auth-preview-row"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl border border-ivory/20 bg-ivory/[0.11]"
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-3">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                        moment.recorded
                          ? 'border-ivory/25 bg-ivory/15 text-ivory'
                          : 'border-dashed border-ivory/20 text-[#A9C0B0]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-ivory">{moment.name}</p>
                    </div>
                  </div>
                  <div className="relative z-10 flex items-center gap-2">
                    <span className="font-display text-base font-medium text-ivory tabular-nums">
                      {moment.sample}
                    </span>
                    {moment.recorded ? (
                      <Check className="h-3.5 w-3.5 text-[#9EC4AB]" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-[#E6A391]" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>

      <p className="relative z-10 text-xs text-[#8FA897]">
        Personal glucose tracking journal · Not intended for medical advice or diagnosis.
      </p>
    </div>
  );
}
