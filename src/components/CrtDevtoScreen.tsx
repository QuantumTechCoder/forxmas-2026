import React, { useState } from 'react';

export type CrtPowerState = 'off' | 'booting' | 'on';

interface CrtDevtoScreenProps {
  powerState: CrtPowerState;
}

export const CrtDevtoScreen: React.FC<CrtDevtoScreenProps> = ({ powerState }) => {
  const [cursorInside, setCursorInside] = useState(false);

  if (powerState === 'off') return null;

  return (
    <div
      className={`crt-viewport ${cursorInside ? 'is-hovered' : ''}`}
      onMouseEnter={() => setCursorInside(true)}
      onMouseLeave={() => setCursorInside(false)}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <iframe
        src="/api/devto?path=/"
        title="DEV Community (dev.to) on XMasOS"
        className="crt-iframe"
        sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
        style={{
          pointerEvents: powerState === 'on' && cursorInside ? 'auto' : 'none',
          opacity: powerState === 'on' ? 1 : 0,
        }}
      />

      {powerState === 'booting' && (
        <div className="xmasos-boot">
          <svg viewBox="0 0 64 64" className="xmasos-logo-svg" aria-hidden="true">
            <polygon points="32,6 35,14 43,14 37,19 39,27 32,22 25,27 27,19 21,14 29,14" fill="#ffb347" />
            <polygon
              points="32,18 46,35 39,35 49,49 15,49 25,35 18,35"
              fill="#2d6a4f"
              stroke="#6ee7b7"
              strokeWidth="1.4"
            />
            <rect x="28" y="49" width="8" height="8" rx="1.5" fill="#8c583a" />
          </svg>
          <div className="xmasos-wordmark">XMasOS</div>
          <div className="xmasos-sub">v12.25 • Connecting to dev.to...</div>
          <div className="xmasos-progress-track">
            <div className="xmasos-progress-fill" />
          </div>
        </div>
      )}

      <div className="crt-scanlines" aria-hidden="true" />
    </div>
  );
};
