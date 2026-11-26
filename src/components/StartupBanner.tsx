import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import cartoonCityImg from '../assets/images/cartoon_mnc_startup_city_1795702744616.jpg';

export const StartupBanner: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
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
        {!imageFailed ? (
          <img
            src={cartoonCityImg}
            alt="Cartoon illustration of multinational corporate skyscrapers and startup hub buildings at night"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-center"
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
