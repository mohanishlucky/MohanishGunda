import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import cartoonCityImg from '../assets/images/cartoon_mnc_startup_city_1795702744616.jpg';

export const StartupBanner: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => setIsVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-xl border border-black/15 dark:border-white/15 bg-[#080b12] select-none"
    >
      {/* Top Scrolling Startup & MNC Ticker Strip */}
      <div className="relative z-20 flex h-7 w-full items-center overflow-hidden border-b border-amber-400/70 bg-[#0d1528]">
        <motion.div
          className="flex shrink-0 items-center whitespace-nowrap font-mono text-[10.5px] font-semibold tracking-wider text-slate-200"
          animate={reducedMotion || !isVisible ? undefined : { x: ['0%', '-50%'] }}
          transition={{ duration: 22, ease: 'linear', repeat: Infinity }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="inline-flex items-center">
              <span className="px-4">{PORTFOLIO_DATA.startupBanner.adBoardText}</span>
              <span className="h-3 w-px bg-blue-800" aria-hidden="true" />
            </span>
          ))}
        </motion.div>
      </div>

      {/* Single Standard Cartoon MNC & Startup Buildings Banner (No Slideshow) */}
      <div className="relative aspect-[16/8.2] w-full overflow-hidden bg-[#080b12]">
        {!imageLoaded && !imageFailed && (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center gap-2 bg-[#0d111a]"
          >
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="h-2 w-2 rounded-full bg-white/75"
                animate={reducedMotion ? undefined : { y: [0, -8, 0], opacity: [0.45, 1, 0.45] }}
                transition={{
                  duration: 0.65,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.12,
                }}
              />
            ))}
          </div>
        )}
        {!imageFailed ? (
          <img
            src={cartoonCityImg}
            alt="Cartoon illustration of multinational corporate skyscrapers and startup hub buildings at night"
            referrerPolicy="no-referrer"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageFailed(true)}
            className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0f172a] via-[#090d16] to-[#111827] font-mono text-xs text-neutral-400">
            MNC &amp; Startup Ecosystem
          </div>
        )}
      </div>
    </div>
  );
};
