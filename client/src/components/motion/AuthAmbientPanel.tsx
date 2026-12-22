import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Coffee, Moon, Sun, Sunrise } from 'lucide-react';
import { BrandMark } from '../BrandMark';
import { SplitHeadline } from './SplitHeadline';

const PREVIEW_MOMENTS = [
  { key: 'morning', index: '01', name: 'Morning', note: 'Fasting baseline', icon: Sunrise },
  { key: 'breakfast', index: '02', name: 'Breakfast', note: 'Post-morning meal', icon: Coffee },
  { key: 'lunch', index: '03', name: 'Lunch', note: 'Midday check-in', icon: Sun },
  { key: 'dinner', index: '04', name: 'Dinner', note: 'Evening reflection', icon: Moon },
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
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative hidden flex-col justify-between overflow-hidden bg-forest p-12 text-ivory lg:flex">
      {/* Subtle organic breathing concentric rings — whisper quiet, calm depth */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 -right-36 h-[480px] w-[480px] rounded-full border border-ivory/[0.06]"
        animate={{ scale: [1, 1.06, 1], opacity: [0.55, 0.9, 0.55] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-[340px] w-[340px] rounded-full border border-ivory/[0.07]"
        animate={{ scale: [1.04, 0.96, 1.04], opacity: [0.4, 0.85, 0.4] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-24 h-[380px] w-[380px] rounded-full border border-[#C96852]/15"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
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
          <p className="mt-1 text-[11px] tracking-[0.14em] text-[#A9C0B0] uppercase">
            Journal
          </p>
        </div>
      </motion.div>

      {/* Editorial headline + living Four Moments rhythm preview */}
      <div className="relative z-10 max-w-lg">
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="text-xs font-semibold tracking-[0.18em] text-[#E6A391] uppercase"
        >
          {eyebrow}
        </motion.p>

        <SplitHeadline
          text={headline}
          delay={0.14}
          className="font-display mt-4 text-[2.65rem] leading-[1.12] font-normal tracking-tight text-ivory"
        />

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.36 }}
          className="mt-5 max-w-md text-sm leading-relaxed text-[#C8D8CD]"
        >
          {description}
        </motion.p>

        {/* Interactive auto-cycling Four Moments preview */}
        <div className="mt-10 grid grid-cols-4 gap-2.5 border-t border-ivory/15 pt-7">
          {PREVIEW_MOMENTS.map((moment, idx) => {
            const Icon = moment.icon;
            const isActive = idx === activeIndex;
            return (
              <button
                key={moment.key}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="relative rounded-xl px-3 py-3.5 text-left transition-colors"
              >
                {isActive && (
                  <motion.div
                    layoutId="auth-moment-highlight"
                    className="absolute inset-0 rounded-xl border border-ivory/20 bg-ivory/[0.11]"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  />
                )}
                {!isActive && (
                  <div className="absolute inset-0 rounded-xl border border-ivory/[0.06] bg-ivory/[0.03]" />
                )}
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[#A9C0B0] tabular-nums">
                      {moment.index}
                    </span>
                    <Icon
                      className={`h-3.5 w-3.5 transition-colors ${
                        isActive ? 'text-[#E6A391]' : 'text-[#A9C0B0]/70'
                      }`}
                    />
                  </div>
                  <p className="mt-2.5 text-xs font-semibold text-ivory">{moment.name}</p>
                  <p className="mt-0.5 text-[10px] leading-tight text-[#B5C9BB]">
                    {moment.note}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <p className="relative z-10 text-xs text-[#8FA897]">
        Personal glucose tracking journal · Not intended for medical advice or diagnosis.
      </p>
    </div>
  );
}
