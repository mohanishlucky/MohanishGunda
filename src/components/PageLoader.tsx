import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface PageLoaderProps {
  onComplete?: () => void;
}

export const PageLoader: React.FC<PageLoaderProps> = ({ onComplete }) => {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(!reducedMotion);
  const [fontReady, setFontReady] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(false);
      onComplete?.();
      return;
    }

    let cancelled = false;
    const waitFont = async () => {
      try {
        await Promise.race([
          document.fonts?.load('400 72px "Great Vibes"') ?? Promise.resolve(),
          new Promise((r) => setTimeout(r, 250)),
        ]);
      } catch {
        // Ignore font load errors and proceed with cursive fallback
      }
      if (!cancelled) setFontReady(true);
    };

    waitFont();

    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 2450);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        window.clearTimeout(timer);
        setVisible(false);
        onComplete?.();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [reducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Mohanish Gunda loading"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -16,
            transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
          }}
          onClick={() => {
            setVisible(false);
            onComplete?.();
          }}
          className="blueprint-grid fixed inset-0 z-50 flex items-center justify-center px-4 select-none cursor-pointer"
        >
          <div className="relative flex w-full max-w-[560px] flex-col items-center">
            {fontReady && (
              <svg
                viewBox="0 0 600 165"
                className="w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  {/* Soft feathered writing edge for Word 1: Mohanish */}
                  <linearGradient id="feather-mohanish" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="white" stopOpacity="1" />
                    <stop offset="86%" stopColor="white" stopOpacity="1" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                  </linearGradient>

                  <mask id="write-mohanish">
                    <motion.rect
                      x="25"
                      y="0"
                      height="140"
                      fill="url(#feather-mohanish)"
                      initial={{ width: 0 }}
                      animate={{ width: 295 }}
                      transition={{ duration: 0.92, ease: [0.32, 0.08, 0.24, 1] }}
                    />
                  </mask>

                  {/* Soft feathered writing edge for Word 2: Gunda */}
                  <mask id="write-gunda">
                    <motion.rect
                      x="305"
                      y="0"
                      height="140"
                      fill="url(#feather-mohanish)"
                      initial={{ width: 0 }}
                      animate={{ width: 270 }}
                      transition={{
                        delay: 0.98,
                        duration: 0.72,
                        ease: [0.32, 0.08, 0.24, 1],
                      }}
                    />
                  </mask>
                </defs>

                {/* Faint blueprint baseline guide */}
                <motion.line
                  x1="70"
                  y1="106"
                  x2="530"
                  y2="106"
                  className="stroke-black/10 dark:stroke-white/10"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25 }}
                />

                {/* Word 1: "Mohanish" written continuously left-to-right */}
                <g mask="url(#write-mohanish)">
                  <text
                    x="182"
                    y="92"
                    textAnchor="middle"
                    fontFamily="'Great Vibes', 'Brush Script MT', cursive"
                    fontSize="72"
                    className="fill-neutral-950 dark:fill-white"
                  >
                    Mohanish
                  </text>
                </g>

                {/* Word 2: "Gunda" written continuously after brief pen lift */}
                <g mask="url(#write-gunda)">
                  <text
                    x="418"
                    y="92"
                    textAnchor="middle"
                    fontFamily="'Great Vibes', 'Brush Script MT', cursive"
                    fontSize="72"
                    className="fill-neutral-950 dark:fill-white"
                  >
                    Gunda
                  </text>
                </g>

                {/* Glowing ink pen-tip nib gliding across Mohanish -> Gunda */}
                <motion.circle
                  r="3.2"
                  className="fill-emerald-400"
                  initial={{ cx: 52, cy: 86, opacity: 0 }}
                  animate={{
                    cx: [52, 115, 195, 290, 326, 395, 495],
                    cy: [86, 68, 84, 82, 74, 86, 84],
                    opacity: [0, 1, 1, 0.35, 1, 1, 0],
                  }}
                  transition={{
                    duration: 1.7,
                    times: [0, 0.16, 0.35, 0.54, 0.59, 0.82, 1],
                    ease: 'easeInOut',
                  }}
                />

                {/* Calligraphic signature underline flourish */}
                <motion.path
                  d="M 88 122 C 190 112, 340 110, 508 118 C 446 124, 295 130, 224 136"
                  fill="none"
                  className="stroke-neutral-800 dark:stroke-neutral-200"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeDasharray="620"
                  initial={{ strokeDashoffset: 620, opacity: 0 }}
                  animate={{ strokeDashoffset: 0, opacity: 0.92 }}
                  transition={{
                    strokeDashoffset: {
                      delay: 1.62,
                      duration: 0.58,
                      ease: [0.22, 1, 0.36, 1],
                    },
                    opacity: { delay: 1.62, duration: 0.12 },
                  }}
                />
              </svg>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
