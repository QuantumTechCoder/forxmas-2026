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
      {/* Soft natural contact shadow on the cat-fur rug */}
      <ellipse cx="62" cy="69" rx="56" ry="12" fill="#120a07" opacity="0.5" />
      <ellipse cx="60" cy="67" rx="44" ry="8.5" fill="#090504" opacity="0.36" />

      {/* Warm firelight bounce on the rug beside the kitten */}
      {fireOn && (
        <ellipse cx="78" cy="68" rx="48" ry="11" fill="#ffb347" opacity="0.18" />
      )}

      {/* Slightly stylized & cabin-color-graded photorealistic kitten + segmented waving tail */}
      <foreignObject x="0" y="0" width="124" height="77">
        <div
          className="kitten-breathe"
          style={{
            position: 'relative',
            width: '124px',
            height: '77px',
            filter: fireOn
              ? 'contrast(0.95) saturate(0.92) sepia(0.16) brightness(0.93) drop-shadow(0 2px 3px rgba(15, 8, 5, 0.48))'
              : 'contrast(0.94) saturate(0.82) sepia(0.1) brightness(0.8) drop-shadow(0 2px 3px rgba(10, 6, 4, 0.48))',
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
          {/* Subtle warm firelight rim overlay so the fur catches the cabin hearth */}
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
