import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Github,
  GripVertical,
  Headphones,
  Linkedin,
  RotateCw,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { ParkedF1Car } from './ParkedF1Car';

interface LanyardIdCardProps {
  onNavigateNotes: () => void;
}

const AVATAR_MOODS = [
  'always building.',
  'curious mind.',
  'hardware + code.',
  'shipping ideas.',
  'open to talk.',
];

// 5-row crisp bitmap font spelling "MOHANISH" inside the glowing back matrix
const GLYPHS: Record<string, string[]> = {
  M: ['10001', '11011', '10101', '10001', '10001'],
  O: ['0110', '1001', '1001', '1001', '0110'],
  H: ['1001', '1001', '1111', '1001', '1001'],
  A: ['0110', '1001', '1111', '1001', '1001'],
  N: ['1001', '1101', '1011', '1001', '1001'],
  I: ['111', '010', '010', '010', '111'],
  S: ['0111', '1000', '0110', '0001', '1110'],
};

const MATRIX_COLS = 43;
const MATRIX_ROWS = 7;

function buildNameMatrix(word: string): (string | null)[][] {
  const grid: (string | null)[][] = Array.from({ length: MATRIX_ROWS }, () =>
    Array.from({ length: MATRIX_COLS }, () => null)
  );
  const letters = word.split('').map((ch) => GLYPHS[ch] ?? []);
  const wordWidth =
    letters.reduce((sum, g) => sum + (g[0]?.length ?? 0), 0) +
    Math.max(0, letters.length - 1);
  let cursorX = Math.floor((MATRIX_COLS - wordWidth) / 2);

  for (const glyph of letters) {
    const gw = glyph[0]?.length ?? 0;
    for (let r = 0; r < glyph.length; r++) {
      for (let c = 0; c < gw; c++) {
        if (glyph[r][c] === '1') {
          const targetR = r + 1;
          const targetC = cursorX + c;
          if (targetR < MATRIX_ROWS && targetC >= 0 && targetC < MATRIX_COLS) {
            const hash = (targetR * 31 + targetC * 17 + targetR * targetC * 7) % 19;
            grid[targetR][targetC] =
              hash === 0 || hash === 11 || hash === 5
                ? '#ef4444'
                : hash === 2 || hash === 7 || hash === 14
                  ? '#fb7185'
                  : hash % 3 === 0
                    ? '#dc2626'
                    : '#f4f4f5';
          }
        }
      }
    }
    cursorX += gw + 1;
  }
  return grid;
}

export const LanyardIdCard: React.FC<LanyardIdCardProps> = ({
  onNavigateNotes,
}) => {
  const reducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const [flipped, setFlipped] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedHandle, setCopiedHandle] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [coverError, setCoverError] = useState(false);
  const [activeCell, setActiveCell] = useState<string | null>(null);

  // Interactive avatar mood bubble state
  const [moodIdx, setMoodIdx] = useState(0);
  const [showMood, setShowMood] = useState(false);
  const moodTimerRef = useRef<number | null>(null);

  const dragState = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    moved: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    moved: 0,
  });

  // Lively, flexible lanyard spring physics
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);

  const springConfig = { stiffness: 96, damping: 8.8, mass: 0.92 };
  const x = useSpring(targetX, springConfig);
  const y = useSpring(targetY, springConfig);
  const velX = useVelocity(x);
  const hoverRx = useSpring(tiltX, { stiffness: 200, damping: 20 });
  const hoverRy = useSpring(tiltY, { stiffness: 200, damping: 20 });

  // Velocity-coupled whip rotation & subtle flex skew
  const whipRotate = useSpring(
    useTransform(velX, [-950, 0, 950], [-12, 0, 12]),
    { stiffness: 150, damping: 14 }
  );
  const flexSkewX = useSpring(
    useTransform(velX, [-950, 0, 950], [4.2, 0, -4.2]),
    { stiffness: 170, damping: 16 }
  );

  // Realistic trading-card prism holographic rainbow sheen tracking tilt & swing
  const holoPos = useTransform([x, hoverRy], ([lx, ry]: number[]) => {
    const pct = 50 + lx * 0.28 + ry * 5.2;
    return `${Math.max(-30, Math.min(130, pct)).toFixed(1)}%`;
  });
  const holoBackground = useTransform(
    holoPos,
    (pos) =>
      `linear-gradient(115deg, transparent calc(${pos} - 34%), rgba(255,255,255,0.12) calc(${pos} - 14%), rgba(251,113,133,0.14) calc(${pos} - 4%), rgba(253,224,71,0.1) calc(${pos} + 5%), rgba(56,189,248,0.12) calc(${pos} + 14%), transparent calc(${pos} + 32%))`
  );

  const pendulumRotate = useTransform(
    [x, whipRotate],
    ([lx, wx]: number[]) => (-lx / 180) * 20 + wx - 1.2
  );

  // Live curved Bezier SVG lanyard straps carrying always-visible MOHANISH GUNDA lettering
  const strapLag = useSpring(
    useTransform(velX, [-850, 0, 850], [38, 0, -38]),
    { stiffness: 120, damping: 12 }
  );
  const leftStrapPath = useTransform([x, y, strapLag], ([lx, ly, lag]: number[]) => {
    const endX = 400 + lx - 8;
    const endY = 66 + ly;
    const ctrlX = (346 + endX) * 0.5 + lag * 0.72;
    const ctrlY = (-44 + endY) * 0.5 + Math.max(0, ly * 0.16);
    return `M 346 -44 Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
  });
  const rightStrapPath = useTransform([x, y, strapLag], ([lx, ly, lag]: number[]) => {
    const startX = 400 + lx + 8;
    const startY = 66 + ly;
    const ctrlX = (454 + startX) * 0.5 + lag * 0.72;
    const ctrlY = (-44 + startY) * 0.5 + Math.max(0, ly * 0.16);
    return `M ${startX.toFixed(1)} ${startY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} 454 -44`;
  });

  const claspX = useTransform(x, (v) => v);
  const claspY = useTransform(y, (v) => v);
  const claspRotate = useTransform(
    [x, whipRotate],
    ([lx, wx]: number[]) => (-lx / 160) * 20 + wx * 0.8
  );

  const matrix = useMemo(() => buildNameMatrix('MOHANISH'), []);

  // Gentle idle sway when not dragging
  useEffect(() => {
    if (reducedMotion || dragging) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (!dragState.current.active) {
        const t = (now - start) / 1000;
        targetX.set(Math.sin(t * 0.72) * 3.5);
        targetY.set(Math.abs(Math.sin(t * 0.72)) * 0.8);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [dragging, reducedMotion, targetX, targetY]);

  useEffect(() => {
    return () => {
      if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    };
  }, []);

  const stopPropagation = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  const handleAvatarTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setMoodIdx((prev) => (prev + 1) % AVATAR_MOODS.length);
    setShowMood(true);
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => setShowMood(false), 2200);
  };

  const handleCopyEmail = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(PORTFOLIO_DATA.profile.email);
      } catch {
        const textarea = document.createElement('textarea');
        textarea.value = PORTFOLIO_DATA.profile.email;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    },
    []
  );

  const handleCopyHandle = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText('@mohanishlucky');
      } catch {
        // ignore
      }
      setCopiedHandle(true);
      window.setTimeout(() => setCopiedHandle(false), 1600);
    },
    []
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button, canvas, [data-interactive="true"]')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: 0,
    };
    setDragging(true);
    tiltX.set(0);
    tiltY.set(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragState.current.active && e.pointerId === dragState.current.pointerId) {
      const rawDx = e.clientX - dragState.current.startX;
      const rawDy = e.clientY - dragState.current.startY;
      dragState.current.moved = Math.max(
        dragState.current.moved,
        Math.hypot(rawDx, rawDy)
      );
      const elastic = (v: number, limit: number) =>
        limit * Math.tanh(v / (limit * 1.15));
      targetX.set(elastic(rawDx, 245));
      targetY.set(elastic(rawDy, 165));
      return;
    }

    if (reducedMotion || e.pointerType !== 'mouse') return;
    // Keep interactive links, buttons, and parked car rock-steady under the cursor
    if ((e.target as HTMLElement).closest('a, button, canvas, [data-interactive="true"]')) {
      tiltX.set(0);
      tiltY.set(0);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    tiltX.set(-ny * 8);
    tiltY.set(nx * 9);
  };

  const finishPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || e.pointerId !== dragState.current.pointerId) {
      return;
    }
    const totalMoved = dragState.current.moved;
    dragState.current.active = false;
    setDragging(false);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    targetX.set(0);
    targetY.set(0);

    if (totalMoved < 7) {
      setFlipped((prev) => !prev);
    }
  };

  const handlePointerLeave = () => {
    if (!dragState.current.active) {
      tiltX.set(0);
      tiltY.set(0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setFlipped((prev) => !prev);
    }
  };

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.stopPropagation();
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full overflow-visible pb-12 pt-1 sm:pb-14 select-none"
    >
      {/* Dynamic SVG Woven Lanyard Straps — MOHANISH GUNDA bends LIVE even while dragging */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 220"
        className="pointer-events-none absolute left-1/2 top-0 z-10 h-[220px] w-[800px] -translate-x-1/2 overflow-visible"
      >
        <defs>
          <linearGradient id="strap-metal-l" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#d4d0c7" />
            <stop offset="50%" stopColor="#faf8f5" />
            <stop offset="100%" stopColor="#cbc6bc" />
          </linearGradient>
          <linearGradient id="strap-metal-r" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#cfcac0" />
            <stop offset="50%" stopColor="#faf8f5" />
            <stop offset="100%" stopColor="#d6d2c9" />
          </linearGradient>
        </defs>

        <motion.path
          d={leftStrapPath}
          fill="none"
          stroke="rgba(0,0,0,0.42)"
          strokeWidth="28"
          strokeLinecap="butt"
        />
        <motion.path
          d={leftStrapPath}
          fill="none"
          stroke="#b91c1c"
          strokeWidth="25"
          strokeLinecap="butt"
        />
        <motion.path
          id="live-lanyard-left"
          d={leftStrapPath}
          fill="none"
          stroke="url(#strap-metal-l)"
          strokeWidth="20"
          strokeLinecap="butt"
        />

        <motion.path
          d={rightStrapPath}
          fill="none"
          stroke="rgba(0,0,0,0.42)"
          strokeWidth="28"
          strokeLinecap="butt"
        />
        <motion.path
          d={rightStrapPath}
          fill="none"
          stroke="#b91c1c"
          strokeWidth="25"
          strokeLinecap="butt"
        />
        <motion.path
          id="live-lanyard-right"
          d={rightStrapPath}
          fill="none"
          stroke="url(#strap-metal-r)"
          strokeWidth="20"
          strokeLinecap="butt"
        />

        <text
          fill="#111113"
          fontFamily="JetBrains Mono, ui-monospace, monospace"
          fontSize="6.8"
          fontWeight="800"
          letterSpacing="0.14em"
          dominantBaseline="central"
        >
          <textPath href="#live-lanyard-left" startOffset="50%" textAnchor="middle">
            MOHANISH GUNDA
          </textPath>
        </text>
        <text
          fill="#111113"
          fontFamily="JetBrains Mono, ui-monospace, monospace"
          fontSize="6.8"
          fontWeight="800"
          letterSpacing="0.14em"
          dominantBaseline="central"
        >
          <textPath href="#live-lanyard-right" startOffset="50%" textAnchor="middle">
            MOHANISH GUNDA
          </textPath>
        </text>
      </svg>

      {/* Suspended Assembly: Brushed Metal Clasp + Holographic Scratch-Off ID Card */}
      <div className="relative z-20 flex flex-col items-center pt-[60px]">
        <motion.div
          aria-hidden="true"
          style={{ x: claspX, y: claspY, rotate: claspRotate }}
          className="pointer-events-none relative z-30 -mb-5 flex flex-col items-center"
        >
          <div className="h-5 w-7 rounded-t-[4px] rounded-b-[5px] border border-neutral-500/80 bg-gradient-to-r from-neutral-500 via-neutral-100 to-neutral-600 shadow-[0_3px_10px_rgba(0,0,0,0.55)]">
            <div className="mt-1 h-[2px] w-full bg-red-600" />
            <div className="mt-1.5 h-px w-full bg-neutral-700/70" />
          </div>
          <div className="h-3.5 w-3.5 border-x border-b border-red-600/80 bg-[#f0ede6]" />
          <div className="-mt-1 h-3 w-3 rounded-full border-2 border-neutral-300 bg-neutral-800 shadow-sm" />
          <div className="-mt-0.5 h-3.5 w-[3px] rounded-b-full bg-gradient-to-b from-neutral-200 to-neutral-500" />
        </motion.div>

        <motion.div
          style={{
            x,
            y,
            rotate: reducedMotion ? 0 : pendulumRotate,
            skewX: reducedMotion ? 0 : flexSkewX,
            transformOrigin: '50% -18px',
            filter: 'drop-shadow(0 28px 46px rgba(0,0,0,0.42))',
          }}
          className="relative w-full max-w-[660px] px-2 sm:px-0"
        >
          <div style={{ perspective: 1400 }}>
            <motion.div
              role="button"
              tabIndex={0}
              aria-label={
                flipped
                  ? 'ID card back side. Press Enter or click to flip back. Drag to swing.'
                  : 'Interactive die-cut ID card featuring a parked red Formula 1 car on the right. Tap the car or avatar, drag to swing, click to flip.'
              }
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishPointer}
              onPointerCancel={finishPointer}
              onPointerLeave={handlePointerLeave}
              onKeyDown={handleKeyDown}
              style={{
                rotateX: hoverRx,
                rotateY: hoverRy,
                transformStyle: 'preserve-3d',
                touchAction: 'none',
              }}
              className={`relative w-full aspect-auto min-h-[420px] sm:aspect-[1.68/1] sm:min-h-0 outline-none focus-visible:ring-2 focus-visible:ring-red-500/80 ${
                dragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {/* 3D Flipper */}
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={
                  reducedMotion
                    ? { duration: 0.01 }
                    : { type: 'spring', stiffness: 150, damping: 18, mass: 0.9 }
                }
                style={{ transformStyle: 'preserve-3d' }}
                className="relative h-full w-full min-h-[420px] sm:min-h-0"
              >
              {/* ============ FRONT FACE: Die-Cut Ticket Pass + Metallic Scratch-Off Strip ============ */}
              <div
                aria-hidden={flipped}
                style={{
                  transform: 'translateZ(1px)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  pointerEvents: flipped ? 'none' : 'auto',
                  zIndex: flipped ? 0 : 2,
                  clipPath:
                    'polygon(0% 0%, calc(100% - 44px) 0%, 100% 44px, 100% 100%, 44px 100%, 0% calc(100% - 44px))',
                  maskImage:
                    'radial-gradient(circle 12px at 0% 50%, transparent 98%, black 100%), radial-gradient(circle 12px at 100% 50%, transparent 98%, black 100%)',
                  WebkitMaskImage:
                    'radial-gradient(circle 12px at 0% 50%, transparent 98%, black 100%), radial-gradient(circle 12px at 100% 50%, transparent 98%, black 100%)',
                  maskComposite: 'intersect',
                  WebkitMaskComposite: 'source-in',
                }}
                className="relative sm:absolute sm:inset-0 flex h-full min-h-[420px] sm:min-h-0 w-full bg-gradient-to-br from-neutral-300 via-red-500/45 to-neutral-500/70 dark:from-white/30 dark:via-red-500/45 dark:to-white/15 p-[2px]"
              >
                <div
                  style={{
                    clipPath:
                      'polygon(0% 0%, calc(100% - 43px) 0%, 100% 43px, 100% 100%, 43px 100%, 0% calc(100% - 43px))',
                    maskImage:
                      'radial-gradient(circle 14px at -2px 50%, transparent 98%, black 100%), radial-gradient(circle 14px at calc(100% + 2px) 50%, transparent 98%, black 100%)',
                    WebkitMaskImage:
                      'radial-gradient(circle 14px at -2px 50%, transparent 98%, black 100%), radial-gradient(circle 14px at calc(100% + 2px) 50%, transparent 98%, black 100%)',
                    maskComposite: 'intersect',
                    WebkitMaskComposite: 'source-in',
                  }}
                  className="relative flex h-full min-h-[416px] sm:min-h-0 w-full flex-col justify-between overflow-hidden bg-[#f7f7f8] dark:bg-[#0f1014] px-7 py-6 sm:px-9 sm:py-7"
                >
                {/* Clean subtle studio dot texture */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-100"
                  style={{
                    backgroundImage:
                      'radial-gradient(rgba(161,161,170,0.14) 1px, transparent 1px)',
                    backgroundSize: '14px 14px',
                  }}
                />

                {/* Diagonal Holographic Prism Foil Shimmer */}
                <motion.div
                  aria-hidden="true"
                  style={{ background: holoBackground }}
                  className="pointer-events-none absolute inset-0"
                />

                {/* Minimal recessed die-cut lanyard slot */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-2.5 z-10 h-2 w-12 -translate-x-1/2 rounded-full border border-black/20 dark:border-white/20 bg-neutral-300 dark:bg-[#050507] shadow-inner"
                />

                {/* Top Header Row */}
                <div className="relative z-30 mt-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-neutral-900 dark:text-white">
                        {PORTFOLIO_DATA.profile.fullName}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {PORTFOLIO_DATA.idCard.statusLabel}
                      </span>
                    </div>
                  </div>

                  {/* Drag Cue + Interactive Illustrated Avatar */}
                  <div className="relative flex shrink-0 items-center gap-2.5">
                    <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10.5px] text-neutral-500">
                      <GripVertical className="h-3 w-3" />
                      drag
                    </span>

                    <AnimatePresence mode="wait">
                      {showMood && (
                        <motion.span
                          key={moodIdx}
                          initial={{ opacity: 0, y: 6, scale: 0.92 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4, scale: 0.94 }}
                          transition={{ duration: 0.18 }}
                          className="pointer-events-none absolute -bottom-7 right-0 z-30 whitespace-nowrap rounded-full border border-red-500/35 bg-neutral-950 px-2.5 py-0.5 font-mono text-[9.5px] font-medium text-white shadow-lg"
                        >
                          {AVATAR_MOODS[moodIdx]}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    <motion.button
                      type="button"
                      tabIndex={flipped ? -1 : 0}
                      data-interactive="true"
                      onPointerDown={stopPropagation}
                      onClick={handleAvatarTap}
                      whileHover={reducedMotion ? undefined : { scale: 1.07, rotate: -3 }}
                      whileTap={reducedMotion ? undefined : { scale: 0.92, rotate: 4 }}
                      title="Tap avatar"
                      aria-label={`Tap Mohanish's avatar (${AVATAR_MOODS[moodIdx]})`}
                      className="relative h-16 w-16 sm:h-[76px] sm:w-[76px] shrink-0 overflow-hidden rounded-2xl border-2 border-red-600/80 dark:border-red-500/75 bg-[#595956] shadow-[0_10px_24px_rgba(0,0,0,0.35)] transition-colors hover:border-red-500 cursor-pointer"
                    >
                      {!avatarError ? (
                        <img
                          src={PORTFOLIO_DATA.profile.avatarUrl}
                          alt={`${PORTFOLIO_DATA.profile.fullName} illustrated avatar`}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          onError={() => setAvatarError(true)}
                          className="h-full w-full object-cover object-left scale-[1.06] origin-left"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-serif text-xl font-semibold text-neutral-200">
                          MG
                        </div>
                      )}
                    </motion.button>
                  </div>
                </div>

                {/* Middle Split: Headline + Summary (Left) & Stable Parked F1 Car (Right) */}
                <div className="relative z-10 my-auto flex flex-col gap-4 py-2 sm:flex-row sm:items-end sm:justify-between">
                  <div className="min-w-0 flex-1 sm:max-w-[335px]">
                    <h1 className="font-sans text-[clamp(1.85rem,4.3vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.035em] text-neutral-950 dark:text-white text-balance">
                      {PORTFOLIO_DATA.idCard.headlineLead}
                      <span className="bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#fb7185] bg-clip-text text-transparent">
                        {PORTFOLIO_DATA.idCard.headlineAccent}
                      </span>
                    </h1>
                    <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-300/85">
                      {PORTFOLIO_DATA.idCard.summary}
                    </p>
                  </div>

                  <ParkedF1Car
                    flipped={flipped}
                    reducedMotion={Boolean(reducedMotion)}
                  />
                </div>

                {/* Clean Bottom Footer */}
                <div className="relative z-30 flex items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    tabIndex={flipped ? -1 : 0}
                    onPointerDown={stopPropagation}
                    onClick={handleCopyHandle}
                    title="Copy handle"
                    className="inline-flex items-center gap-1 font-mono text-[10.5px] text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {copiedHandle ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-500" />
                        copied
                      </>
                    ) : (
                      <>@mohanishlucky · mg</>
                    )}
                  </button>

                  <button
                    type="button"
                    tabIndex={flipped ? -1 : 0}
                    onPointerDown={stopPropagation}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFlipped(true);
                    }}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] text-neutral-600 dark:text-neutral-400 transition-colors hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                  >
                    click card to flip
                    <RotateCw className="h-3 w-3" />
                  </button>
                </div>
                </div>
              </div>

              {/* ============ BACK FACE: Mirrored Die-Cut Ticket Pass (aligns perfectly on flip) ============ */}
              <div
                aria-hidden={!flipped}
                style={{
                  transform: 'rotateY(180deg) translateZ(1px)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  pointerEvents: flipped ? 'auto' : 'none',
                  zIndex: flipped ? 2 : 0,
                  clipPath:
                    'polygon(44px 0%, 100% 0%, 100% calc(100% - 44px), calc(100% - 44px) 100%, 0% 100%, 0% 44px)',
                  maskImage:
                    'radial-gradient(circle 12px at 0% 50%, transparent 98%, black 100%), radial-gradient(circle 12px at 100% 50%, transparent 98%, black 100%)',
                  WebkitMaskImage:
                    'radial-gradient(circle 12px at 0% 50%, transparent 98%, black 100%), radial-gradient(circle 12px at 100% 50%, transparent 98%, black 100%)',
                  maskComposite: 'intersect',
                  WebkitMaskComposite: 'source-in',
                }}
                className="absolute inset-0 flex h-full w-full bg-gradient-to-br from-neutral-300 via-red-500/45 to-neutral-500/70 dark:from-white/30 dark:via-red-500/45 dark:to-white/15 p-[2px]"
              >
                <div
                  style={{
                    clipPath:
                      'polygon(43px 0%, 100% 0%, 100% calc(100% - 43px), calc(100% - 43px) 100%, 0% 100%, 0% 43px)',
                    maskImage:
                      'radial-gradient(circle 14px at -2px 50%, transparent 98%, black 100%), radial-gradient(circle 14px at calc(100% + 2px) 50%, transparent 98%, black 100%)',
                    WebkitMaskImage:
                      'radial-gradient(circle 14px at -2px 50%, transparent 98%, black 100%), radial-gradient(circle 14px at calc(100% + 2px) 50%, transparent 98%, black 100%)',
                    maskComposite: 'intersect',
                    WebkitMaskComposite: 'source-in',
                  }}
                  className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#f7f7f8] dark:bg-[#0f1014] px-7 py-5 sm:px-9 sm:py-6"
                >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-100"
                  style={{
                    backgroundImage:
                      'radial-gradient(rgba(161,161,170,0.14) 1px, transparent 1px)',
                    backgroundSize: '14px 14px',
                  }}
                />

                <motion.div
                  aria-hidden="true"
                  style={{ background: holoBackground }}
                  className="pointer-events-none absolute inset-0"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-2.5 h-2 w-12 -translate-x-1/2 rounded-full border border-black/20 dark:border-white/20 bg-neutral-300 dark:bg-[#050507] shadow-inner"
                />

                {/* Back Top Label Row */}
                <div className="relative z-10 mt-3 flex items-center justify-between gap-2 font-mono text-[10px] sm:text-[10.5px] tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
                  <span className="font-semibold text-red-600 dark:text-red-400">
                    FIND ME
                  </span>
                  <span className="truncate">{PORTFOLIO_DATA.idCard.githubHandle}</span>
                </div>

                {/* Glowing Dot-Matrix Name Grid */}
                <div
                  onMouseLeave={() => setActiveCell(null)}
                  className="relative z-10 mt-2.5 overflow-hidden rounded-xl border border-black/10 dark:border-white/10 bg-neutral-200/80 dark:bg-[#090a0d] p-2 sm:p-2.5"
                >
                  <div
                    className="grid w-full gap-[2px] sm:gap-[3px]"
                    style={{
                      gridTemplateColumns: `repeat(${MATRIX_COLS}, minmax(0, 1fr))`,
                    }}
                  >
                    {matrix.flatMap((row, rIdx) =>
                      row.map((color, cIdx) => {
                        const key = `${rIdx}-${cIdx}`;
                        const isHovered = activeCell === key;
                        return (
                          <span
                            key={key}
                            onMouseEnter={() => setActiveCell(key)}
                            className="aspect-square w-full rounded-[2px] transition-transform duration-150"
                            style={{
                              backgroundColor:
                                color ??
                                (isHovered ? 'rgba(148,163,184,0.45)' : undefined),
                              transform: isHovered ? 'scale(1.22)' : 'scale(1)',
                              boxShadow:
                                color && isHovered ? `0 0 8px ${color}` : undefined,
                            }}
                          >
                            {!color && !isHovered && (
                              <span className="block h-full w-full rounded-[2px] bg-black/[0.06] dark:bg-white/[0.06]" />
                            )}
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Social & Contact Action Row */}
                <div className="relative z-20 mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <a
                    href={PORTFOLIO_DATA.profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={flipped ? 0 : -1}
                    onPointerDown={stopPropagation}
                    onClick={stopPropagation}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/12 dark:border-white/14 bg-white/85 dark:bg-[#16171d] px-2.5 py-1 text-[11px] font-medium text-neutral-800 dark:text-neutral-200 transition-colors hover:border-black/35 dark:hover:border-white/35 hover:text-neutral-950 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Linkedin className="h-3 w-3" />
                    LinkedIn
                    <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </a>
                  <a
                    href={PORTFOLIO_DATA.profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={flipped ? 0 : -1}
                    onPointerDown={stopPropagation}
                    onClick={stopPropagation}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/12 dark:border-white/14 bg-white/85 dark:bg-[#16171d] px-2.5 py-1 text-[11px] font-medium text-neutral-800 dark:text-neutral-200 transition-colors hover:border-black/35 dark:hover:border-white/35 hover:text-neutral-950 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Github className="h-3 w-3" />
                    GitHub
                    <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </a>
                  <a
                    href={PORTFOLIO_DATA.profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={flipped ? 0 : -1}
                    onPointerDown={stopPropagation}
                    onClick={stopPropagation}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/12 dark:border-white/14 bg-white/85 dark:bg-[#16171d] px-2.5 py-1 text-[11px] font-medium text-neutral-800 dark:text-neutral-200 transition-colors hover:border-black/35 dark:hover:border-white/35 hover:text-neutral-950 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="h-3 w-3" />
                    Resume
                    <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </a>
                  <button
                    type="button"
                    tabIndex={flipped ? 0 : -1}
                    onPointerDown={stopPropagation}
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/12 dark:border-white/14 bg-white/85 dark:bg-[#16171d] px-2.5 py-1 text-[11px] font-medium text-neutral-800 dark:text-neutral-200 transition-colors hover:border-black/35 dark:hover:border-white/35 hover:text-neutral-950 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Email
                      </>
                    )}
                  </button>
                </div>

                {/* Bottom Split: Quick Links + Clickable Spotify Track Card */}
                <div className="relative z-20 mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex flex-row flex-wrap gap-x-4 gap-y-1 sm:flex-col sm:gap-1 font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
                    <a
                      href="#projects"
                      tabIndex={flipped ? 0 : -1}
                      onPointerDown={stopPropagation}
                      onClick={(e) => scrollToSection(e, 'projects')}
                      className="inline-flex items-center gap-1.5 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <ArrowRight className="h-3 w-3 opacity-60" />
                      projects
                    </a>
                    <a
                      href="#tech-stack"
                      tabIndex={flipped ? 0 : -1}
                      onPointerDown={stopPropagation}
                      onClick={(e) => scrollToSection(e, 'tech-stack')}
                      className="inline-flex items-center gap-1.5 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <ArrowRight className="h-3 w-3 opacity-60" />
                      tech stack
                    </a>
                    <a
                      href="#experience"
                      tabIndex={flipped ? 0 : -1}
                      onPointerDown={stopPropagation}
                      onClick={(e) => scrollToSection(e, 'experience')}
                      className="inline-flex items-center gap-1.5 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <ArrowRight className="h-3 w-3 opacity-60" />
                      experience
                    </a>
                    <button
                      type="button"
                      tabIndex={flipped ? 0 : -1}
                      onPointerDown={stopPropagation}
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigateNotes();
                      }}
                      className="inline-flex items-center gap-1.5 text-left hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <ArrowRight className="h-3 w-3 opacity-60" />
                      notes
                    </button>
                  </div>

                  {/* Clickable Spotify Track Card */}
                  <a
                    href={PORTFOLIO_DATA.recentlyListening.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={flipped ? 0 : -1}
                    onPointerDown={stopPropagation}
                    onClick={stopPropagation}
                    aria-label={`Open ${PORTFOLIO_DATA.recentlyListening.title} on Spotify`}
                    className="group relative z-20 flex w-full sm:w-[274px] items-center gap-3 rounded-xl border border-black/10 dark:border-white/12 bg-white/90 dark:bg-[#15161c] p-2.5 shadow-sm transition-all duration-150 hover:border-emerald-500/55 hover:shadow-md cursor-pointer"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-black/10 dark:border-white/10 bg-[#2a0608]">
                      {!coverError ? (
                        <img
                          src={PORTFOLIO_DATA.recentlyListening.coverUrl}
                          alt={PORTFOLIO_DATA.recentlyListening.coverAlt}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          onError={() => setCoverError(true)}
                          style={{
                            position: 'absolute',
                            width: '200.287%',
                            maxWidth: 'none',
                            height: 'auto',
                            left: '-48.276%',
                            top: '-3.736%',
                          }}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-red-950 via-red-900 to-black text-red-200">
                          <Headphones className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <p className="truncate font-sans text-sm font-semibold leading-tight text-neutral-950 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          {PORTFOLIO_DATA.recentlyListening.title}
                        </p>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-500" />
                      </div>
                      <p className="mt-0.5 truncate font-sans text-[11px] text-neutral-600 dark:text-neutral-400">
                        {PORTFOLIO_DATA.recentlyListening.artist}
                      </p>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.08em] text-neutral-500 dark:text-neutral-400">
                        <Headphones className="h-2.5 w-2.5 text-emerald-500" />
                        PLAY ON SPOTIFY
                      </p>
                    </div>
                  </a>
                </div>

                {/* Back Bottom Strip */}
                <div className="relative z-20 mt-2.5 flex items-center justify-between gap-2 border-t border-black/10 dark:border-white/10 pt-2.5">
                  <span className="font-mono text-[10px] text-neutral-500">
                    {PORTFOLIO_DATA.profile.email}
                  </span>
                  <button
                    type="button"
                    tabIndex={flipped ? 0 : -1}
                    onPointerDown={stopPropagation}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFlipped(false);
                    }}
                    className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-neutral-600 dark:text-neutral-400 transition-colors hover:text-neutral-950 dark:hover:text-white cursor-pointer"
                  >
                    flip back
                    <RotateCw className="h-3 w-3" />
                  </button>
                </div>
                </div>
              </div>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
