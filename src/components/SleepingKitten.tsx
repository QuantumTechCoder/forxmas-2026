import React, { useState } from 'react';
import kittenBodyUrl from '../assets/kitten-body.png';
import kittenTailUrl from '../assets/kitten-tail.png';

interface SleepingKittenProps {
  fireOn: boolean;
}

export const SleepingKitten: React.FC<SleepingKittenProps> = ({ fireOn }) => {
  const [petted, setPetted] = useState(false);

  const handlePet = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPetted(true);
    window.setTimeout(() => setPetted(false), 1800);
  };

  return (
    <g
      transform="translate(678, 662)"
      className="interactive-zone"
      onClick={handlePet}
      aria-label="Photorealistic sleeping kitten curled up on the rug near the fireplace and desk"
    >
      <defs>
        {/* Subtle painterly/procedural shader pass so the kitten matches the code-generated cabin */}
        <filter id="kittenCodeGenReal" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.45" result="softened" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="furNoise" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.9  0 0 0 0 0.65  0 0 0 0 0.42  0 0 0 0.12 0"
            in="furNoise"
            result="warmGrain"
          />
          <feComposite in="warmGrain" in2="softened" operator="atop" result="grained" />
          <feBlend mode="soft-light" in="softened" in2="grained" result="blended" />
          <feComponentTransfer in="blended">
            <feFuncR type="discrete" tableValues="0 0.06 0.13 0.21 0.29 0.37 0.46 0.55 0.64 0.73 0.82 0.91 1" />
            <feFuncG type="discrete" tableValues="0 0.06 0.13 0.21 0.29 0.37 0.46 0.55 0.64 0.73 0.82 0.91 1" />
            <feFuncB type="discrete" tableValues="0 0.06 0.13 0.21 0.29 0.37 0.46 0.55 0.64 0.73 0.82 0.91 1" />
          </feComponentTransfer>
        </filter>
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
              ? 'url(#kittenCodeGenReal) contrast(0.95) saturate(0.9) sepia(0.18) brightness(0.92) drop-shadow(0 2px 3px rgba(15, 8, 5, 0.48))'
              : 'url(#kittenCodeGenReal) contrast(0.94) saturate(0.8) sepia(0.12) brightness(0.8) drop-shadow(0 2px 3px rgba(10, 6, 4, 0.48))',
          }}
        >
          <img
            src={kittenTailUrl}
            alt=""
            draggable={false}
            className={`kitten-tail-sprite ${petted ? 'is-happy' : ''}`}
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
        </div>
      </foreignObject>

      {/* Subtle peaceful floating Zzz */}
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
    </g>
  );
};
