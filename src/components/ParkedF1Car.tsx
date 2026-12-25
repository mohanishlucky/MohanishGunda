import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Square } from 'lucide-react';

const CAR_SRC = '/assets/aistudio/image_573fc414.png';

interface ParkedF1CarProps {
  flipped: boolean;
  reducedMotion: boolean;
}

interface EngineAudioNodes {
  ctx: AudioContext;
  masterGain: GainNode;
  oscMain: OscillatorNode;
  oscHarm: OscillatorNode;
  oscSub: OscillatorNode;
  lfo: OscillatorNode;
  lfoGain: GainNode;
  filter: BiquadFilterNode;
  noiseGain: GainNode;
  noiseFilter: BiquadFilterNode;
  noiseSource: AudioBufferSourceNode;
}

interface SmokePuff {
  id: number;
  xEnd: number;
  yEnd: number;
  scaleStart: number;
  scaleEnd: number;
  duration: number;
  size: number;
  delay: number;
  opacity: number;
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

function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

const AMBIENT_SMOKE_PUFFS = [
  { id: 'a1', size: 78, xStart: 28, xEnd: 170, yStart: -6, yEnd: -64, duration: 2.8, delay: 0 },
  { id: 'a2', size: 96, xStart: 22, xEnd: 215, yStart: 0, yEnd: -88, duration: 3.3, delay: 0.55 },
  { id: 'a3', size: 68, xStart: 12, xEnd: 140, yStart: -12, yEnd: -48, duration: 2.4, delay: 1.05 },
  { id: 'a4', size: 110, xStart: 18, xEnd: 195, yStart: 4, yEnd: -102, duration: 3.8, delay: 1.55 },
  { id: 'a5', size: 84, xStart: 30, xEnd: 235, yStart: -2, yEnd: -58, duration: 3.0, delay: 2.05 },
  { id: 'a6', size: 102, xStart: 10, xEnd: 155, yStart: -8, yEnd: -78, duration: 3.5, delay: 2.5 },
];

export const ParkedF1Car: React.FC<ParkedF1CarProps> = ({
  flipped,
  reducedMotion,
}) => {
  const [spriteUrl, setSpriteUrl] = useState<string>(CAR_SRC);
  const [cutoutReady, setCutoutReady] = useState(false);
  const [engineOn, setEngineOn] = useState(false);
  const [revving, setRevving] = useState(false);
  const [revKey, setRevKey] = useState(0);
  const [burstPuffs, setBurstPuffs] = useState<SmokePuff[]>([]);

  const audioRef = useRef<EngineAudioNodes | null>(null);
  const revTimerRef = useRef<number | null>(null);
  const puffTimerRef = useRef<number | null>(null);
  const puffIdRef = useRef(1);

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

  const teardownAudio = useCallback(() => {
    const nodes = audioRef.current;
    if (!nodes) return;
    audioRef.current = null;
    try {
      const now = nodes.ctx.currentTime;
      nodes.masterGain.gain.cancelScheduledValues(now);
      nodes.masterGain.gain.setValueAtTime(
        Math.max(0.0001, nodes.masterGain.gain.value),
        now
      );
      nodes.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      window.setTimeout(() => {
        try {
          nodes.oscMain.stop();
          nodes.oscHarm.stop();
          nodes.oscSub.stop();
          nodes.lfo.stop();
          nodes.noiseSource.stop();
          void nodes.ctx.close();
        } catch {
          // ignore already-stopped nodes
        }
      }, 320);
    } catch {
      try {
        void nodes.ctx.close();
      } catch {
        // ignore
      }
    }
  }, []);

  const spawnBurstSmoke = useCallback(
    (intensity: 'start' | 'rev') => {
      if (reducedMotion) return;
      const count = intensity === 'start' ? 7 : 6;
      const next: SmokePuff[] = Array.from({ length: count }, (_, idx) => {
        const spread = idx / Math.max(1, count - 1);
        return {
          id: puffIdRef.current++,
          size: (intensity === 'start' ? 70 : 62) + Math.random() * 52,
          xEnd: 55 + spread * 145 + Math.random() * 55,
          yEnd: -20 - Math.random() * 88,
          scaleStart: 0.42 + Math.random() * 0.25,
          scaleEnd: 2.0 + Math.random() * 1.15,
          duration: (intensity === 'start' ? 1.55 : 1.35) + Math.random() * 0.75,
          delay: idx * 0.055,
          opacity: intensity === 'start' ? 0.68 : 0.62,
        };
      });
      setBurstPuffs((prev) => [...prev.slice(-14), ...next]);
      if (puffTimerRef.current) window.clearTimeout(puffTimerRef.current);
      puffTimerRef.current = window.setTimeout(() => {
        setBurstPuffs([]);
      }, 2800);
    },
    [reducedMotion]
  );

  const scheduleRevEnvelope = useCallback(
    (nodes: EngineAudioNodes, kind: 'start' | 'rev') => {
      const { ctx, oscMain, oscHarm, oscSub, lfo, filter, noiseGain, noiseFilter, masterGain } =
        nodes;
      const now = ctx.currentTime;

      oscMain.frequency.cancelScheduledValues(now);
      oscHarm.frequency.cancelScheduledValues(now);
      oscSub.frequency.cancelScheduledValues(now);
      lfo.frequency.cancelScheduledValues(now);
      filter.frequency.cancelScheduledValues(now);
      noiseGain.gain.cancelScheduledValues(now);
      noiseFilter.frequency.cancelScheduledValues(now);
      masterGain.gain.cancelScheduledValues(now);

      if (kind === 'start') {
        // Starter crank → bark ignition → high blip → settle to idle rumble
        masterGain.gain.setValueAtTime(0.0001, now);
        masterGain.gain.linearRampToValueAtTime(0.14, now + 0.06);
        masterGain.gain.linearRampToValueAtTime(0.24, now + 0.34);
        masterGain.gain.exponentialRampToValueAtTime(0.095, now + 1.05);

        oscMain.frequency.setValueAtTime(28, now);
        oscMain.frequency.linearRampToValueAtTime(42, now + 0.22);
        oscMain.frequency.exponentialRampToValueAtTime(195, now + 0.42);
        oscMain.frequency.exponentialRampToValueAtTime(140, now + 0.62);
        oscMain.frequency.exponentialRampToValueAtTime(64, now + 1.05);

        oscHarm.frequency.setValueAtTime(56, now);
        oscHarm.frequency.linearRampToValueAtTime(84, now + 0.22);
        oscHarm.frequency.exponentialRampToValueAtTime(392, now + 0.42);
        oscHarm.frequency.exponentialRampToValueAtTime(282, now + 0.62);
        oscHarm.frequency.exponentialRampToValueAtTime(129, now + 1.05);

        oscSub.frequency.setValueAtTime(16, now);
        oscSub.frequency.exponentialRampToValueAtTime(98, now + 0.42);
        oscSub.frequency.exponentialRampToValueAtTime(32, now + 1.05);

        lfo.frequency.setValueAtTime(11, now);
        lfo.frequency.linearRampToValueAtTime(32, now + 0.42);
        lfo.frequency.linearRampToValueAtTime(18, now + 1.05);

        filter.frequency.setValueAtTime(260, now);
        filter.frequency.exponentialRampToValueAtTime(2400, now + 0.42);
        filter.frequency.exponentialRampToValueAtTime(460, now + 1.05);

        noiseGain.gain.setValueAtTime(0.08, now);
        noiseGain.gain.linearRampToValueAtTime(0.26, now + 0.4);
        noiseGain.gain.linearRampToValueAtTime(0.065, now + 1.05);

        noiseFilter.frequency.setValueAtTime(600, now);
        noiseFilter.frequency.exponentialRampToValueAtTime(2600, now + 0.42);
        noiseFilter.frequency.exponentialRampToValueAtTime(820, now + 1.05);
      } else {
        // Sharp throttle blip rev while engine is running
        const peakFreq = 260 + Math.random() * 60;
        masterGain.gain.setValueAtTime(Math.max(0.09, masterGain.gain.value), now);
        masterGain.gain.linearRampToValueAtTime(0.26, now + 0.22);
        masterGain.gain.exponentialRampToValueAtTime(0.095, now + 0.92);

        oscMain.frequency.setValueAtTime(64, now);
        oscMain.frequency.exponentialRampToValueAtTime(peakFreq, now + 0.24);
        oscMain.frequency.exponentialRampToValueAtTime(peakFreq * 0.72, now + 0.42);
        oscMain.frequency.exponentialRampToValueAtTime(64, now + 0.92);

        oscHarm.frequency.setValueAtTime(129, now);
        oscHarm.frequency.exponentialRampToValueAtTime(peakFreq * 2.01, now + 0.24);
        oscHarm.frequency.exponentialRampToValueAtTime(peakFreq * 1.44, now + 0.42);
        oscHarm.frequency.exponentialRampToValueAtTime(129, now + 0.92);

        oscSub.frequency.setValueAtTime(32, now);
        oscSub.frequency.exponentialRampToValueAtTime(peakFreq * 0.5, now + 0.24);
        oscSub.frequency.exponentialRampToValueAtTime(32, now + 0.92);

        lfo.frequency.setValueAtTime(18, now);
        lfo.frequency.linearRampToValueAtTime(38, now + 0.24);
        lfo.frequency.linearRampToValueAtTime(18, now + 0.92);

        filter.frequency.setValueAtTime(460, now);
        filter.frequency.exponentialRampToValueAtTime(3200, now + 0.24);
        filter.frequency.exponentialRampToValueAtTime(460, now + 0.92);

        noiseGain.gain.setValueAtTime(0.065, now);
        noiseGain.gain.linearRampToValueAtTime(0.3, now + 0.22);
        noiseGain.gain.linearRampToValueAtTime(0.065, now + 0.92);

        noiseFilter.frequency.setValueAtTime(820, now);
        noiseFilter.frequency.exponentialRampToValueAtTime(3400, now + 0.24);
        noiseFilter.frequency.exponentialRampToValueAtTime(820, now + 0.92);
      }
    },
    []
  );

  const startEngine = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;
      masterGain.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.Q.value = 3.2;
      filter.connect(masterGain);

      const oscMain = ctx.createOscillator();
      oscMain.type = 'sawtooth';
      oscMain.frequency.value = 64;
      const gainMain = ctx.createGain();
      gainMain.gain.value = 0.52;
      oscMain.connect(gainMain).connect(filter);

      const oscHarm = ctx.createOscillator();
      oscHarm.type = 'sawtooth';
      oscHarm.frequency.value = 129;
      oscHarm.detune.value = 7;
      const gainHarm = ctx.createGain();
      gainHarm.gain.value = 0.34;
      oscHarm.connect(gainHarm).connect(filter);

      const oscSub = ctx.createOscillator();
      oscSub.type = 'triangle';
      oscSub.frequency.value = 32;
      const gainSub = ctx.createGain();
      gainSub.gain.value = 0.42;
      oscSub.connect(gainSub).connect(filter);

      // Cylinder-fire flutter LFO
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 18;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 5.5;
      lfo.connect(lfoGain).connect(oscMain.frequency);

      // Exhaust hiss/rasp noise layer
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = createNoiseBuffer(ctx);
      noiseSource.loop = true;
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.value = 820;
      noiseFilter.Q.value = 1.4;
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.065;
      noiseSource.connect(noiseFilter).connect(noiseGain).connect(masterGain);

      oscMain.start();
      oscHarm.start();
      oscSub.start();
      lfo.start();
      noiseSource.start();

      const nodes: EngineAudioNodes = {
        ctx,
        masterGain,
        oscMain,
        oscHarm,
        oscSub,
        lfo,
        lfoGain,
        filter,
        noiseGain,
        noiseFilter,
        noiseSource,
      };
      audioRef.current = nodes;
      scheduleRevEnvelope(nodes, 'start');
    } catch {
      // Visual smoke and vibration still work even if audio context is unavailable
    }
  }, [scheduleRevEnvelope]);

  const stopEngine = useCallback(() => {
    setEngineOn(false);
    setRevving(false);
    if (revTimerRef.current) window.clearTimeout(revTimerRef.current);
    teardownAudio();
  }, [teardownAudio]);

  // Stop engine cleanly if card flips to the back (avoids clashing with Spotify)
  useEffect(() => {
    if (flipped && engineOn) {
      stopEngine();
    }
  }, [flipped, engineOn, stopEngine]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (revTimerRef.current) window.clearTimeout(revTimerRef.current);
      if (puffTimerRef.current) window.clearTimeout(puffTimerRef.current);
      teardownAudio();
    };
  }, [teardownAudio]);

  const handleCarClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setRevKey((k) => k + 1);

    if (!engineOn) {
      setEngineOn(true);
      setRevving(true);
      startEngine();
      spawnBurstSmoke('start');
      if (revTimerRef.current) window.clearTimeout(revTimerRef.current);
      revTimerRef.current = window.setTimeout(() => setRevving(false), 1050);
    } else {
      setRevving(true);
      if (audioRef.current) {
        if (audioRef.current.ctx.state === 'suspended') {
          void audioRef.current.ctx.resume();
        }
        scheduleRevEnvelope(audioRef.current, 'rev');
      } else {
        startEngine();
      }
      spawnBurstSmoke('rev');
      if (revTimerRef.current) window.clearTimeout(revTimerRef.current);
      revTimerRef.current = window.setTimeout(() => setRevving(false), 920);
    }
  };

  return (
    <div className="relative flex shrink-0 flex-col items-center sm:items-end justify-end">
      <div className="relative flex items-end justify-center w-[184px] sm:w-[218px]">
        {/* Continuous rolling background exhaust smoke behind the car while engine runs */}
        <AnimatePresence>
          {engineOn && !reducedMotion && (
            <motion.div
              key="ambient-smoke-layer"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="pointer-events-none absolute -right-14 -left-16 -top-24 bottom-0 z-0 overflow-visible"
            >
              {/* Soft lingering haze directly behind the car silhouette */}
              <motion.div
                animate={{ opacity: [0.35, 0.55, 0.35], scale: [0.96, 1.06, 0.96] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute right-0 bottom-3 h-28 w-44 rounded-full bg-neutral-400/35 dark:bg-white/15 blur-[28px]"
              />
              {AMBIENT_SMOKE_PUFFS.map((puff) => (
                <motion.span
                  key={puff.id}
                  initial={{
                    opacity: 0,
                    x: puff.xStart,
                    y: puff.yStart,
                    scale: 0.5,
                  }}
                  animate={{
                    opacity: [0, 0.52, 0.28, 0],
                    x: puff.xEnd,
                    y: puff.yEnd,
                    scale: [0.55, 1.45, 2.35],
                  }}
                  transition={{
                    duration: puff.duration,
                    delay: puff.delay,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  style={{
                    width: `${puff.size}px`,
                    height: `${puff.size}px`,
                  }}
                  className="absolute right-6 bottom-6 rounded-full bg-neutral-400/55 dark:bg-neutral-300/30 blur-[18px]"
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Burst exhaust smoke plumes triggered on ignition start and throttle rev */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-visible"
        >
          {burstPuffs.map((puff) => (
            <motion.span
              key={puff.id}
              initial={{
                opacity: puff.opacity,
                x: 10,
                y: 0,
                scale: puff.scaleStart,
              }}
              animate={{
                opacity: 0,
                x: puff.xEnd,
                y: puff.yEnd,
                scale: puff.scaleEnd,
              }}
              transition={{
                duration: puff.duration,
                delay: puff.delay,
                ease: 'easeOut',
              }}
              style={{
                width: `${puff.size}px`,
                height: `${puff.size}px`,
              }}
              className="absolute right-3 bottom-7 rounded-full bg-neutral-500/60 dark:bg-neutral-200/45 blur-[14px]"
            />
          ))}
        </div>

        {/* Grounded contact shadow & monochrome track accent line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 left-1/2 z-[1] h-3.5 w-[82%] -translate-x-1/2 rounded-full bg-black/30 dark:bg-black/65 blur-[7px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 inset-x-3 z-[1] h-[2px] rounded-full bg-gradient-to-r from-transparent via-neutral-900/45 dark:via-white/50 to-transparent"
        />

        {/* Subtle outer vibration wrapper for continuous idle hum while engine runs */}
        <motion.div
          animate={
            engineOn && !reducedMotion
              ? {
                  y: [0, -0.7, 0.4, -0.6, 0],
                  x: [0, 0.4, -0.4, 0.25, 0],
                }
              : { y: 0, x: 0 }
          }
          transition={
            engineOn && !reducedMotion
              ? {
                  duration: revving ? 0.08 : 0.16,
                  repeat: Infinity,
                  ease: 'linear',
                }
              : { duration: 0.15 }
          }
          className="relative z-10 w-full"
        >
          <motion.button
            key={revKey}
            type="button"
            tabIndex={flipped ? -1 : 0}
            data-interactive="true"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={handleCarClick}
            initial={
              revKey > 0 && !reducedMotion
                ? { x: 0, rotate: 0 }
                : false
            }
            animate={
              revKey > 0 && !reducedMotion
                ? { x: [0, -3, 3, -2, 1.5, -1, 0], rotate: [0, -1.2, 1, -0.5, 0] }
                : undefined
            }
            transition={{ duration: 0.36 }}
            aria-label={
              engineOn
                ? 'Formula 1 car engine running. Click to rev engine.'
                : 'Parked Formula 1 car. Click to start engine and smoke.'
            }
            title={engineOn ? 'Click to rev engine' : 'Click to start engine'}
            className={`block w-full bg-transparent p-0 border-0 outline-none cursor-pointer transition-opacity duration-300 ${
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
        </motion.div>
      </div>

      {/* Tiny monochrome stop control shown only while engine is running */}
      <AnimatePresence>
        {engineOn && (
          <motion.button
            type="button"
            tabIndex={flipped ? -1 : 0}
            data-interactive="true"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              stopEngine();
            }}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 2 }}
            transition={{ duration: 0.16 }}
            aria-label="Stop F1 engine"
            className="absolute -bottom-5 right-1 z-20 inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.1em] text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-900 dark:bg-white animate-pulse" />
            <span>{revving ? 'revving' : 'idle · tap to rev'}</span>
            <Square className="h-2.5 w-2.5 fill-current opacity-75" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
