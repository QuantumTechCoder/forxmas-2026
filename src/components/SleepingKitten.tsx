import React, { useEffect, useRef, useState } from 'react';
import { cozyAudio } from '../audio/cozyAudio';

import kittenBodyUrl from '../assets/kitten-body.png';
import kittenTailUrl from '../assets/kitten-tail.png';

interface SleepingKittenProps {
  fireOn: boolean;
  onPet?: () => void;
}

export const SleepingKitten: React.FC<SleepingKittenProps> = ({ fireOn, onPet }) => {
  const [awake, setAwake] = useState(false);
  const [meowTick, setMeowTick] = useState(0);
  const awakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (awakeTimerRef.current !== null) {
        window.clearTimeout(awakeTimerRef.current);
      }
    };
  }, []);

  const triggerMeow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAwake(true);
    setMeowTick((t) => t + 1);
    onPet?.();
    cozyAudio.playKittenMeow().catch(() => {});

    if (awakeTimerRef.current !== null) {
      window.clearTimeout(awakeTimerRef.current);
    }
    awakeTimerRef.current = window.setTimeout(() => {
      setAwake(false);
      awakeTimerRef.current = null;
    }, 2400);
  };

  return (
    <g
      transform="translate(678, 662)"
      className="interactive-zone"
      onClick={triggerMeow}
      onContextMenu={triggerMeow}
      role="button"
      tabIndex={0}
      aria-label="Sleeping ginger kitten on the rug. Click or right-click to pet and hear it meow."
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerMeow(e as unknown as React.MouseEvent);
        }
      }}
    >
      <defs>
        <radialGradient id="kittenOpenEyeIris" cx="45%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#a3c96e" />
          <stop offset="55%" stopColor="#6c9442" />
          <stop offset="100%" stopColor="#2f471d" />
        </radialGradient>
      </defs>

      {/* Soft natural contact shadow on the cat-fur rug */}
      <ellipse cx="62" cy="69" rx="56" ry="12" fill="#120a07" opacity="0.5" />
      <ellipse cx="60" cy="67" rx="44" ry="8.5" fill="#090504" opacity="0.36" />

      {/* Warm firelight bounce on the rug beside the kitten */}
      {fireOn && (
        <ellipse cx="78" cy="68" rx="48" ry="11" fill="#ffb347" opacity="0.18" />
      )}

      {/* Code-generated-harmonized photorealistic kitten + segmented waving tail */}
      <foreignObject x="0" y="0" width="124" height="77">
        <div
          className="kitten-breathe"
          style={{
            position: 'relative',
            width: '124px',
            height: '77px',
            filter: fireOn
              ? 'brightness(0.94) drop-shadow(0 2px 3px rgba(15, 8, 5, 0.48))'
              : 'brightness(0.8) drop-shadow(0 2px 3px rgba(10, 6, 4, 0.48))',
          }}
        >
          <img
            src={kittenTailUrl}
            alt=""
            draggable={false}
            className={`kitten-tail-sprite ${awake ? 'is-happy' : ''}`}
          />
          <img
            src={kittenBodyUrl}
            alt="Sleeping ginger tabby kitten"
            draggable={false}
            className="kitten-body-sprite"
          />
          {fireOn && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'radial-gradient(circle at 82% 38%, rgba(255, 179, 71, 0.16), transparent 58%)',
                mixBlendMode: 'screen',
                pointerEvents: 'none',
              }}
            />
          )}
          {/* Open realistic emerald-amber kitten eyes when petted / meowing (inside .kitten-breathe so they stay locked to eyelids) */}
          {awake && (
            <svg
              viewBox="0 0 124 77"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
              }}
              className="kitten-open-eyes"
            >
              {/* Left eye (angled with kitten's tilted head, centered over closed eyelid) */}
              <g transform="translate(27.0, 40.2) rotate(-20)">
                <ellipse cx="0" cy="0" rx="4.2" ry="2.8" fill="#2a160c" />
                <ellipse cx="0" cy="0" rx="3.5" ry="2.3" fill="url(#kittenOpenEyeIris)" />
                <ellipse cx="0.2" cy="0.1" rx="1.4" ry="2.0" fill="#120b08" />
                <circle cx="-1.1" cy="-0.8" r="0.9" fill="#ffffff" opacity="0.95" />
                <circle cx="1.1" cy="0.7" r="0.45" fill="#ffffff" opacity="0.6" />
              </g>
              {/* Right eye */}
              <g transform="translate(44.2, 35.8) rotate(-20)">
                <ellipse cx="0" cy="0" rx="3.9" ry="2.7" fill="#2a160c" />
                <ellipse cx="0" cy="0" rx="3.2" ry="2.2" fill="url(#kittenOpenEyeIris)" />
                <ellipse cx="0.1" cy="0.1" rx="1.3" ry="1.9" fill="#120b08" />
                <circle cx="-1.0" cy="-0.8" r="0.85" fill="#ffffff" opacity="0.95" />
                <circle cx="1.0" cy="0.7" r="0.4" fill="#ffffff" opacity="0.6" />
              </g>
            </svg>
          )}
        </div>
      </foreignObject>

      {/* Heart SVG + "Meow" bubble when awake, otherwise peaceful floating Zzz */}
      {awake ? (
        <g key={meowTick} pointerEvents="none">
          {/* Cozy "Meow" speech pill */}
          <g transform="translate(6, -18)" className="kitten-meow-bubble">
            <rect
              x="0"
              y="0"
              width="42"
              height="16"
              rx="8"
              fill="rgba(28, 20, 18, 0.88)"
              stroke="#ffb347"
              strokeWidth="0.9"
            />
            <polygon points="18,16 23,16 20,21" fill="rgba(28, 20, 18, 0.88)" />
            <text
              x="21"
              y="10.8"
              textAnchor="middle"
              fill="#ffe4b8"
              fontSize="7.8"
              fontWeight="700"
              fontFamily="system-ui, sans-serif"
            >
              Meow
            </text>
          </g>

          {/* Floating Heart SVG instead of Zzz */}
          <path
            d="M52,-4 C52,-7.5 47,-9.5 44.5,-6.5 C42,-9.5 37,-7.5 37,-4 C37,0 44.5,5 44.5,5 C44.5,5 52,0 52,-4 Z"
            fill="#e65353"
            stroke="#ffd4c4"
            strokeWidth="0.6"
            className="kitten-heart-float"
          />
        </g>
      ) : (
        <g pointerEvents="none" fill="#ffe4b8" fontFamily="system-ui, sans-serif" fontWeight="700">
          <text x="38" y="15" fontSize="6.5" className="kitten-zzz kitten-zzz-1">
            z
          </text>
          <text x="45" y="8" fontSize="7.8" className="kitten-zzz kitten-zzz-2">
            z
          </text>
          <text x="53" y="0" fontSize="9" className="kitten-zzz kitten-zzz-3">
            Z
          </text>
        </g>
      )}
    </g>
  );
};
