import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface MagneticTextProps {
  text: string;
  className?: string;
  radius?: number;
  maxLift?: number;
}

interface CharState {
  x: number;
  y: number;
  rot: number;
}

export const MagneticText: React.FC<MagneticTextProps> = ({
  text,
  className = '',
  radius = 84,
  maxLift = 11,
}) => {
  const reducedMotion = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);

  const containerRef = useRef<HTMLSpanElement>(null);
  const anchorRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const glyphRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const statesRef = useRef<CharState[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const rafRef = useRef<number>(0);
  const runningRef = useRef(false);

  const words = useMemo(() => text.split(' '), [text]);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setFinePointer(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setFinePointer(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || !finePointer) return;

    const totalChars = anchorRefs.current.length;
    statesRef.current = Array.from({ length: totalChars }, () => ({ x: 0, y: 0, rot: 0 }));

    const step = () => {
      let anyMoving = false;
      const { x: mx, y: my, active } = pointerRef.current;

      for (let i = 0; i < anchorRefs.current.length; i++) {
        const anchor = anchorRefs.current[i];
        const glyph = glyphRefs.current[i];
        if (!anchor || !glyph) continue;

        let targetX = 0;
        let targetY = 0;
        let targetRot = 0;

        if (active) {
          const rect = anchor.getBoundingClientRect();
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dx = cx - mx;
          const dy = cy - my;
          const dist = Math.hypot(dx, dy);

          if (dist < radius) {
            const norm = dist / radius;
            const influence = Math.pow(Math.cos(norm * (Math.PI / 2)), 1.45);
            targetY = -influence * maxLift;
            targetX = (dx / (dist + 1)) * influence * 2.4;
            targetRot = (dx / radius) * influence * 14;
          }
        }

        const st = statesRef.current[i] ?? { x: 0, y: 0, rot: 0 };
        st.x += (targetX - st.x) * 0.24;
        st.y += (targetY - st.y) * 0.24;
        st.rot += (targetRot - st.rot) * 0.24;

        if (
          Math.abs(st.x) > 0.04 ||
          Math.abs(st.y) > 0.04 ||
          Math.abs(st.rot) > 0.05 ||
          Math.abs(targetY) > 0.04
        ) {
          anyMoving = true;
          glyph.style.transform = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0) rotate(${st.rot.toFixed(2)}deg)`;
        } else if (st.x !== 0 || st.y !== 0 || st.rot !== 0) {
          st.x = 0;
          st.y = 0;
          st.rot = 0;
          glyph.style.transform = '';
        }

        statesRef.current[i] = st;
      }

      if (anyMoving || active) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        runningRef.current = false;
      }
    };

    const startLoop = () => {
      if (!runningRef.current) {
        runningRef.current = true;
        rafRef.current = requestAnimationFrame(step);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const box = container.getBoundingClientRect();
      const insideProximity =
        e.clientX >= box.left - radius &&
        e.clientX <= box.right + radius &&
        e.clientY >= box.top - radius &&
        e.clientY <= box.bottom + radius;

      if (insideProximity) {
        pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
        startLoop();
      } else if (pointerRef.current.active) {
        pointerRef.current.active = false;
        startLoop();
      }
    };

    const onMouseLeaveDoc = () => {
      if (pointerRef.current.active) {
        pointerRef.current.active = false;
        startLoop();
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeaveDoc);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeaveDoc);
      cancelAnimationFrame(rafRef.current);
      runningRef.current = false;
    };
  }, [reducedMotion, finePointer, radius, maxLift, text]);

  if (reducedMotion || !finePointer) {
    return <span className={className}>{text}</span>;
  }

  let charCounter = 0;
  anchorRefs.current = [];
  glyphRefs.current = [];

  return (
    <span ref={containerRef} aria-label={text} className={className}>
      {words.map((word, wIdx) => (
        <React.Fragment key={`${wIdx}-${word}`}>
          <span aria-hidden="true" className="inline-block whitespace-nowrap">
            {Array.from(word).map((ch, cIdx) => {
              const idx = charCounter++;
              return (
                <span
                  key={cIdx}
                  ref={(el) => {
                    anchorRefs.current[idx] = el;
                  }}
                  className="inline-block"
                >
                  <span
                    ref={(el) => {
                      glyphRefs.current[idx] = el;
                    }}
                    className="inline-block will-change-transform"
                  >
                    {ch}
                  </span>
                </span>
              );
            })}
          </span>
          {wIdx < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </span>
  );
};
