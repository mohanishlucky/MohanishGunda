import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface PageLoaderProps {
  onComplete?: () => void;
}

const BALLS = [0, 1, 2, 3, 4];

export const PageLoader: React.FC<PageLoaderProps> = ({ onComplete }) => {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(!reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(false);
      onComplete?.();
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 1350);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        window.clearTimeout(timer);
        setVisible(false);
        onComplete?.();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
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
          aria-label="Loading"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -18,
            transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
          }}
          onClick={() => {
            setVisible(false);
            onComplete?.();
          }}
          className="blueprint-grid fixed inset-0 z-50 flex items-center justify-center select-none cursor-pointer"
        >
          <div className="relative flex flex-col items-center">
            {/* Gooey Liquid-Elastic Stretching & Bouncing Balls */}
            <svg
              width="240"
              height="120"
              viewBox="0 0 240 120"
              aria-hidden="true"
              className="overflow-visible"
            >
              <defs>
                <filter id="elastic-goo">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blur" />
                  <feColorMatrix
                    in="blur"
                    mode="matrix"
                    values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
                    result="goo"
                  />
                  <feBlend in="SourceGraphic" in2="goo" />
                </filter>
              </defs>

              <g filter="url(#elastic-goo)">
                {BALLS.map((i) => {
                  const baseX = 48 + i * 36;
                  const delay = i * 0.11;
                  const isCenter = i === 2;

                  return (
                    <motion.g
                      key={i}
                      style={{ transformOrigin: `${baseX}px 86px` }}
                      animate={{
                        x: isCenter
                          ? [0, 0, 0, 0, 0]
                          : i < 2
                          ? [0, 8, 0, -6, 0]
                          : [0, -8, 0, 6, 0],
                        y: [0, 4, -44, 2, 0],
                        scaleX: [1.45, 0.68, 0.86, 1.52, 1.45],
                        scaleY: [0.58, 1.44, 1.16, 0.54, 0.58],
                      }}
                      transition={{
                        duration: 0.92,
                        repeat: Infinity,
                        times: [0, 0.18, 0.52, 0.86, 1],
                        ease: 'easeInOut',
                        delay,
                      }}
                    >
                      <circle
                        cx={baseX}
                        cy={84}
                        r={isCenter ? 10.5 : 9}
                        className={
                          isCenter
                            ? 'fill-emerald-400'
                            : 'fill-neutral-900 dark:fill-neutral-100'
                        }
                      />
                    </motion.g>
                  );
                })}
              </g>

              {/* Elastic Floor Impact Ripples */}
              {BALLS.map((i) => {
                const baseX = 48 + i * 36;
                const delay = i * 0.11;
                return (
                  <motion.ellipse
                    key={`shadow-${i}`}
                    cx={baseX}
                    cy={99}
                    rx={10}
                    ry={2.2}
                    className="fill-black/20 dark:fill-white/20"
                    animate={{
                      rx: [12, 7, 4, 13, 12],
                      opacity: [0.55, 0.3, 0.1, 0.6, 0.55],
                    }}
                    transition={{
                      duration: 0.92,
                      repeat: Infinity,
                      times: [0, 0.18, 0.52, 0.86, 1],
                      ease: 'easeInOut',
                      delay,
                    }}
                  />
                );
              })}
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
