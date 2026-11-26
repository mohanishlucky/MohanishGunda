import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface HangingComingSoonProps {
  label?: string;
  sublabel?: string;
}

export const HangingComingSoonBoard: React.FC<HangingComingSoonProps> = ({
  label = 'COMING SOON',
  sublabel = 'Building real-world experience — open to software, embedded & startup roles',
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative flex flex-col items-center justify-center py-6">
      <div className="relative flex w-60 justify-between px-6" aria-hidden="true">
        <span className="h-2 w-2 rounded-full border border-black/30 dark:border-white/40 bg-neutral-200 dark:bg-[#1a1a1a]" />
        <span className="h-2 w-2 rounded-full border border-black/30 dark:border-white/40 bg-neutral-200 dark:bg-[#1a1a1a]" />
      </div>

      <motion.div
        style={{ transformOrigin: '50% 0%' }}
        animate={
          reducedMotion
            ? undefined
            : {
                rotate: [-2.2, 2.2, -2.2],
              }
        }
        transition={
          reducedMotion
            ? undefined
            : {
                duration: 4.6,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
        className="flex flex-col items-center"
      >
        <div className="flex w-60 justify-between px-[27px]" aria-hidden="true">
          <div className="h-10 w-px bg-gradient-to-b from-black/35 to-black/15 dark:from-white/45 dark:to-white/20" />
          <div className="h-10 w-px bg-gradient-to-b from-black/35 to-black/15 dark:from-white/45 dark:to-white/20" />
        </div>

        <div className="relative rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-[#121212] px-8 py-5 text-center shadow-[0_14px_36px_rgba(0,0,0,0.12)] dark:shadow-[0_14px_40px_rgba(0,0,0,0.65)]">
          <span
            className="absolute left-3 top-2.5 h-1.5 w-1.5 rounded-full bg-black/20 dark:bg-white/30"
            aria-hidden="true"
          />
          <span
            className="absolute right-3 top-2.5 h-1.5 w-1.5 rounded-full bg-black/20 dark:bg-white/30"
            aria-hidden="true"
          />

          <p className="mx-auto max-w-[340px] text-balance font-mono text-base sm:text-lg font-semibold leading-snug tracking-[0.16em] text-neutral-900 dark:text-white dark:drop-shadow-[0_0_12px_rgba(255,255,255,0.28)]">
            {label}
          </p>
          {sublabel && (
            <p className="mx-auto mt-1.5 max-w-[280px] text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-400">
              {sublabel}
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

interface HangingHireMeProps {
  href: string;
  onOpenContact?: () => void;
}

export const HangingHireMeSign: React.FC<HangingHireMeProps> = ({
  href,
  onOpenContact,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative flex flex-col items-center overflow-hidden border-y border-black/10 dark:border-white/10 bg-neutral-100/80 dark:bg-[#080808] pb-10">
      <motion.div
        style={{ transformOrigin: '50% 0%' }}
        animate={
          reducedMotion
            ? undefined
            : {
                rotate: [-1.8, 1.8, -1.8],
              }
        }
        transition={
          reducedMotion
            ? undefined
            : {
                duration: 4.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
        className="flex flex-col items-center"
      >
        <div className="h-16 sm:h-20 w-px bg-gradient-to-b from-black/40 via-black/25 to-black/15 dark:from-white/50 dark:via-white/35 dark:to-white/25" />

        <a
          href={href}
          onClick={
            onOpenContact
              ? (e) => {
                  e.preventDefault();
                  onOpenContact();
                }
              : undefined
          }
          className="group relative inline-block px-4 py-1 font-sans text-3xl sm:text-4xl font-bold tracking-[0.12em] text-neutral-900 dark:text-white transition-transform duration-200 hover:scale-[1.03] dark:[text-shadow:0_0_12px_rgba(255,255,255,0.95),0_0_28px_rgba(255,255,255,0.55),0_0_48px_rgba(255,255,255,0.25)]"
        >
          HIRE ME
        </a>
      </motion.div>
    </div>
  );
};
