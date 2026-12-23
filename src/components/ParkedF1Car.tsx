import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

const CAR_SRC = '/assets/aistudio/image_573fc414.png';

interface ParkedF1CarProps {
  flipped: boolean;
  reducedMotion: boolean;
}

// Cleanly removes the flat grey background, circular halo, dark side borders,
// and stray speed streaks from the attached F1 PNG, cropping tightly to the car.
function buildTransparentCarSprite(img: HTMLImageElement): string | null {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return null;

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;

  const borderMargin = Math.round(w * 0.047);
  const bg = new Uint8Array(w * h);
  const q = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < borderMargin; x++) bg[y * w + x] = 1;
    for (let x = w - borderMargin; x < w; x++) bg[y * w + x] = 1;
  }

  const isNeutralBg = (idx: number) => {
    const i = idx * 4;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const sat = mx - mn;
    const lum = (r + g + b) / 3;
    return sat <= 26 && lum >= 92 && lum <= 178;
  };

  const push = (idx: number) => {
    if (!bg[idx] && isNeutralBg(idx)) {
      bg[idx] = 1;
      q[tail++] = idx;
    }
  };

  for (let x = borderMargin; x < w - borderMargin; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w + borderMargin);
    push(y * w + (w - borderMargin - 1));
  }

  while (head < tail) {
    const cur = q[head++];
    const x = cur % w;
    const y = (cur - x) / w;
    if (x > borderMargin) push(cur - 1);
    if (x < w - borderMargin - 1) push(cur + 1);
    if (y > 0) push(cur - w);
    if (y < h - 1) push(cur + w);
  }

  // Keep only the largest connected component (the car itself)
  const seen = new Int32Array(w * h);
  let bestLabel = 0;
  let bestSize = 0;
  let label = 0;

  for (let i = 0; i < w * h; i++) {
    if (bg[i] || seen[i]) continue;
    label += 1;
    let size = 0;
    let qh = 0;
    let qt = 0;
    q[qt++] = i;
    seen[i] = label;

    while (qh < qt) {
      const cur = q[qh++];
      const x = cur % w;
      const y = (cur - x) / w;
      size += 1;
      if (x > 0 && !bg[cur - 1] && !seen[cur - 1]) {
        seen[cur - 1] = label;
        q[qt++] = cur - 1;
      }
      if (x < w - 1 && !bg[cur + 1] && !seen[cur + 1]) {
        seen[cur + 1] = label;
        q[qt++] = cur + 1;
      }
      if (y > 0 && !bg[cur - w] && !seen[cur - w]) {
        seen[cur - w] = label;
        q[qt++] = cur - w;
      }
      if (y < h - 1 && !bg[cur + w] && !seen[cur + w]) {
        seen[cur + w] = label;
        q[qt++] = cur + w;
      }
    }

    if (size > bestSize) {
      bestSize = size;
      bestLabel = label;
    }
  }

  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;

  for (let i = 0; i < w * h; i++) {
    if (seen[i] !== bestLabel) {
      d[i * 4 + 3] = 0;
    } else {
      const x = i % w;
      const y = (i - x) / w;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX <= minX || maxY <= minY) return null;

  ctx.putImageData(imageData, 0, 0);

  const pad = 3;
  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
  const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);

  const crop = document.createElement('canvas');
  crop.width = sw;
  crop.height = sh;
  const cCtx = crop.getContext('2d');
  if (!cCtx) return null;
  cCtx.drawImage(off, sx, sy, sw, sh, 0, 0, sw, sh);

  return crop.toDataURL('image/png');
}

export const ParkedF1Car: React.FC<ParkedF1CarProps> = ({
  flipped,
  reducedMotion,
}) => {
  const [spriteUrl, setSpriteUrl] = useState<string>(CAR_SRC);
  const [cutoutReady, setCutoutReady] = useState(false);
  const [revKey, setRevKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const cleaned = buildTransparentCarSprite(img);
        if (cleaned) {
          setSpriteUrl(cleaned);
          setCutoutReady(true);
        }
      } catch {
        // Fallback keeps original asset if canvas extraction fails
      }
    };
    img.src = CAR_SRC;
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRev = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setRevKey((k) => k + 1);
  };

  return (
    <div className="relative flex shrink-0 flex-col items-center sm:items-end justify-end">
      {/* Subtle grounded contact shadow & crisp red curb accent line */}
      <div className="relative flex items-end justify-center w-[184px] sm:w-[218px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 left-1/2 h-3.5 w-[82%] -translate-x-1/2 rounded-full bg-black/30 dark:bg-black/65 blur-[7px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 inset-x-3 h-[2px] rounded-full bg-gradient-to-r from-transparent via-red-500/45 to-transparent"
        />

        {/* Subtle exhaust puff behind rear wing on tap */}
        {revKey > 0 && !reducedMotion && (
          <motion.span
            key={revKey}
            initial={{ opacity: 0.75, x: 0, y: 0, scale: 0.6 }}
            animate={{ opacity: 0, x: 24, y: -8, scale: 1.9 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="pointer-events-none absolute right-2 bottom-9 h-3.5 w-3.5 rounded-full bg-neutral-200/80 dark:bg-neutral-300/60 blur-[2px]"
          />
        )}

        <motion.button
          key={revKey}
          type="button"
          tabIndex={flipped ? -1 : 0}
          data-interactive="true"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={handleRev}
          initial={
            revKey > 0 && !reducedMotion
              ? { x: 0, rotate: 0 }
              : false
          }
          animate={
            revKey > 0 && !reducedMotion
              ? { x: [0, -2, 2, -1, 0], rotate: [0, -1, 0.8, 0] }
              : undefined
          }
          transition={{ duration: 0.28 }}
          aria-label="Red Formula 1 car parked on card. Click for a subtle rev."
          title="Click to rev"
          className={`relative z-10 block w-full bg-transparent p-0 border-0 outline-none cursor-pointer transition-opacity duration-300 ${
            cutoutReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <img
            src={spriteUrl}
            alt="Red Formula 1 #1 racing car"
            draggable={false}
            style={{ filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.28))' }}
            className="block h-auto w-full object-contain select-none"
          />
        </motion.button>
      </div>
    </div>
  );
};
