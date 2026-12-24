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
      transform="translate(664, 646)"
      className="interactive-zone"
      onClick={handlePet}
      aria-label="Photorealistic sleeping kitten curled up on the rug near the fireplace and desk"
    >
      {/* Soft natural contact shadow on the cat-fur rug */}
      <ellipse cx="74" cy="84" rx="68" ry="15" fill="#120a07" opacity="0.48" />
      <ellipse cx="72" cy="82" rx="54" ry="10" fill="#090504" opacity="0.34" />

      {/* Warm firelight bounce on the rug beside the kitten */}
      {fireOn && (
        <ellipse cx="96" cy="83" rx="58" ry="13" fill="#ffb347" opacity="0.16" />
      )}

      {/* Photorealistic Kitten Body + Segmented Waving Tail */}
      <foreignObject x="0" y="0" width="152" height="94">
        <div
          className="kitten-breathe"
          style={{
            position: 'relative',
            width: '152px',
            height: '94px',
            filter: fireOn
              ? 'brightness(0.96) saturate(1.06) drop-shadow(0 2px 4px rgba(15, 8, 5, 0.45))'
              : 'brightness(0.84) saturate(0.92) drop-shadow(0 2px 4px rgba(10, 6, 4, 0.45))',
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
        </div>
      </foreignObject>

      {/* Subtle peaceful floating Zzz */}
      <g pointerEvents="none" fill="#ffe4b8" fontFamily="system-ui, sans-serif" fontWeight="700">
        <text x="48" y="18" fontSize="7" className="kitten-zzz kitten-zzz-1">
          z
        </text>
        <text x="56" y="10" fontSize="8.5" className="kitten-zzz kitten-zzz-2">
          z
        </text>
        <text x="65" y="1" fontSize="10" className="kitten-zzz kitten-zzz-3">
          Z
        </text>
      </g>
    </g>
  );
};
