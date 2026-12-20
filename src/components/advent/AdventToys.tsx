import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMusic,
  faSnowflake,
  faFire,
  faStar,
  faMugHot,
  faKey,
  faSatelliteDish,
  faStamp,
  faRotate,
} from '@fortawesome/free-solid-svg-icons';
import { cozyAudio } from '../../audio/cozyAudio';
import type { AdventCabinEffects } from '../../types/cabinThemes';

export interface ToyProps {
  effects: AdventCabinEffects;
  onUpdateEffects: (patch: Partial<AdventCabinEffects>) => void;
}

/* ---------------- DEC 16: POCKET CHIME & CAROL SYNTH ---------------- */
const CHIME_BARS = [
  { key: 'A', note: 'C5', freq: 523.25, color: '#d96b43', h: 120 },
  { key: 'S', note: 'D5', freq: 587.33, color: '#e08045', h: 112 },
  { key: 'D', note: 'E5', freq: 659.25, color: '#ffb347', h: 104 },
  { key: 'F', note: 'F5', freq: 698.46, color: '#e6c253', h: 96 },
  { key: 'G', note: 'G5', freq: 783.99, color: '#6ba382', h: 88 },
  { key: 'H', note: 'A5', freq: 880.0, color: '#4c8c71', h: 80 },
  { key: 'J', note: 'B5', freq: 987.77, color: '#39735d', h: 72 },
  { key: 'K', note: 'C6', freq: 1046.5, color: '#2d5a49', h: 64 },
];

const CAROLS: Record<string, string[]> = {
  'Jingle Bells': ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'G', 'A', 'S', 'D'],
  'Silent Night': ['G', 'H', 'G', 'D', 'G', 'H', 'G', 'D'],
};

export const PocketChimeSynth: React.FC = () => {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [carol, setCarol] = useState<'Jingle Bells' | 'Silent Night'>('Jingle Bells');
  const [step, setStep] = useState(0);

  const triggerBar = (bar: (typeof CHIME_BARS)[number]) => {
    cozyAudio.playCarolNote(bar.freq);
    setActiveKey(bar.key);
    window.setTimeout(() => setActiveKey((curr) => (curr === bar.key ? null : curr)), 220);
    const notes = CAROLS[carol];
    if (notes[step] === bar.key) {
      setStep((s) => (s + 1) % notes.length);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const k = e.key.toUpperCase();
      const found = CHIME_BARS.find((b) => b.key === k);
      if (found) triggerBar(found);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const notes = CAROLS[carol];

  return (
    <div className="toy-panel">
      <div className="toy-toolbar">
        <span className="toy-hint">
          <FontAwesomeIcon icon={faMusic} /> Keys A–K or click bars
        </span>
        <div className="toy-tabs">
          {(['Jingle Bells', 'Silent Night'] as const).map((name) => (
            <button
              key={name}
              type="button"
              className={`cust-chip ${carol === name ? 'is-active' : ''}`}
              onClick={() => {
                setCarol(name);
                setStep(0);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="carol-sheet">
        {notes.map((k, idx) => (
          <span
            key={idx}
            className={`sheet-step ${idx === step ? 'is-current' : idx < step ? 'is-done' : ''}`}
          >
            {k}
          </span>
        ))}
      </div>

      <svg viewBox="0 0 360 150" className="toy-svg">
        <rect x="14" y="18" width="332" height="12" rx="4" fill="#4f3123" />
        {CHIME_BARS.map((bar, i) => {
          const x = 22 + i * 40;
          const isLit = activeKey === bar.key || notes[step] === bar.key;
          return (
            <g
              key={bar.key}
              onClick={() => triggerBar(bar)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={x}
                y="24"
                width="32"
                height={bar.h}
                rx="6"
                fill={bar.color}
                stroke={isLit ? '#fff3d1' : '#261812'}
                strokeWidth={isLit ? '2.5' : '1.5'}
                opacity={activeKey === bar.key ? 1 : 0.88}
              />
              <text x={x + 16} y="48" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
                {bar.note}
              </text>
              <text x={x + 16} y={bar.h + 14} textAnchor="middle" fill="#f5e6d3" fontSize="10" fontWeight="600">
                {bar.key}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ---------------- DEC 17: SVG SNOWFLAKE CUTTER ---------------- */
export const SnowflakeCutter: React.FC<ToyProps> = ({ onUpdateEffects }) => {
  const [cuts, setCuts] = useState<Array<[number, number]>>([
    [18, 42],
    [32, 65],
    [12, 86],
  ]);
  const [unfoldedPath, setUnfoldedPath] = useState<string | null>(null);

  const handleWedgeClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 140;
    const y = ((e.clientY - rect.top) / rect.height) * 140;
    setCuts((prev) => [...prev.slice(-7), [Math.round(x), Math.round(y)]]);
  };

  const buildSnowflakePath = () => {
    const segs: string[] = [];
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const pts = cuts.map(([cx, cy]) => {
        const dx = (cx - 70) * 0.65;
        const dy = (cy - 125) * 0.65;
        const rx = dx * cos - dy * sin;
        const ry = dx * sin + dy * cos;
        return `${rx.toFixed(1)},${ry.toFixed(1)}`;
      });
      segs.push(`M0,0 L${pts.join(' L')} Z`);
    }
    const path = segs.join(' ');
    setUnfoldedPath(path);
    onUpdateEffects({ pinnedSnowflakePath: path });
  };

  return (
    <div className="toy-panel">
      <div className="toy-toolbar">
        <span className="toy-hint">
          <FontAwesomeIcon icon={faSnowflake} /> Click paper wedge to snip, then Unfold
        </span>
        <div className="toy-tabs">
          <button type="button" className="cust-chip" onClick={() => setCuts([])}>
            Clear
          </button>
          <button type="button" className="cust-chip is-active" onClick={buildSnowflakePath}>
            Unfold & Pin to Window
          </button>
        </div>
      </div>
      <div className="toy-split">
        <svg viewBox="0 0 140 140" className="toy-svg-sm" onClick={handleWedgeClick} style={{ cursor: 'crosshair' }}>
          <polygon points="70,125 26,18 114,18" fill="#e8f1fa" stroke="#8fb3d9" strokeWidth="2" />
          {cuts.map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="5.5" fill="#1c1513" />
          ))}
        </svg>
        <svg viewBox="-80 -80 160 160" className="toy-svg-sm">
          <rect x="-80" y="-80" width="160" height="160" rx="10" fill="#131d36" />
          {unfoldedPath ? (
            <path d={unfoldedPath} fill="#eef6ff" stroke="#b3d4f5" strokeWidth="1.2" />
          ) : (
            <text x="0" y="4" textAnchor="middle" fill="#a8bed6" fontSize="10">
              Click Unfold
            </text>
          )}
        </svg>
      </div>
    </div>
  );
};

/* ---------------- DEC 18: FIREPLACE MARSHMALLOW ROASTER ---------------- */
export const MarshmallowRoaster: React.FC = () => {
  const [roasting, setRoasting] = useState(false);
  const [doneness, setDoneness] = useState(12); // 0..100

  useEffect(() => {
    if (!roasting) return;
    const id = window.setInterval(() => {
      setDoneness((d) => Math.min(100, d + 2.2));
    }, 60);
    return () => clearInterval(id);
  }, [roasting]);

  const status =
    doneness < 35 ? 'Raw & Pillowy' : doneness < 78 ? 'Golden-Brown Perfection!' : 'Toasty Burnt!';
  const mallowColor =
    doneness < 35 ? '#fff8f0' : doneness < 78 ? '#e2a35c' : '#3d2419';

  return (
    <div className="toy-panel">
      <div className="toy-toolbar">
        <span className="toy-hint">
          <FontAwesomeIcon icon={faFire} /> Hold button to roast: <strong>{status}</strong>
        </span>
        <button type="button" className="cust-chip" onClick={() => setDoneness(0)}>
          <FontAwesomeIcon icon={faRotate} /> Fresh Marshmallow
        </button>
      </div>
      <svg viewBox="0 0 320 140" className="toy-svg">
        <rect x="20" y="106" width="280" height="22" rx="8" fill="#2a1610" />
        <ellipse cx="160" cy="112" rx="90" ry="12" fill="#d95328" opacity="0.65" />
        <ellipse cx="160" cy="112" rx="52" ry="7" fill="#ffb347" opacity="0.9" />
        {/* Skewer & Marshmallow */}
        <g transform={`translate(0, ${roasting ? 22 : 0})`} style={{ transition: 'transform 0.2s ease' }}>
          <line x1="20" y1="54" x2="178" y2="66" stroke="#b8a898" strokeWidth="3" strokeLinecap="round" />
          <rect x="164" y="52" width="28" height="24" rx="7" fill={mallowColor} stroke="#a68060" strokeWidth="1.2" />
        </g>
      </svg>
      <div className="roast-controls">
        <div className="roast-meter">
          <div className="roast-fill" style={{ width: `${doneness}%` }} />
        </div>
        <button
          type="button"
          className="cust-chip is-active"
          onPointerDown={() => setRoasting(true)}
          onPointerUp={() => setRoasting(false)}
          onPointerLeave={() => setRoasting(false)}
        >
          Hold Over Embers
        </button>
      </div>
    </div>
  );
};

/* ---------------- DEC 19: QUANTUM QUBIT DREIDEL ---------------- */
const DREIDEL_SIDES = [
  { letter: 'נ', name: 'Nun', tip: 'Keep functions pure and predictable.' },
  { letter: 'ג', name: 'Gimel', tip: 'Cache expensive canvas textures offscreen!' },
  { letter: 'ה', name: 'Hay', tip: 'Verify edge timestamps on the server, never client clocks.' },
  { letter: 'ש', name: 'Shin', tip: 'Small accessible affordances beat hidden gestures.' },
];

export const QuantumDreidel: React.FC = () => {
  const [angle, setAngle] = useState(0);
  const [result, setResult] = useState(DREIDEL_SIDES[1]);
  const [spinning, setSpinning] = useState(false);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    const idx = Math.floor(Math.random() * 4);
    setAngle((a) => a + 1080 + idx * 90);
    window.setTimeout(() => {
      setResult(DREIDEL_SIDES[idx]);
      setSpinning(false);
    }, 900);
  };

  return (
    <div className="toy-panel">
      <div className="toy-toolbar">
        <span className="toy-hint">
          State: <strong>{result.name} ({result.letter})</strong>
        </span>
        <button type="button" className="cust-chip is-active" onClick={spin}>
          Spin Dreidel
        </button>
      </div>
      <svg viewBox="0 0 240 130" className="toy-svg">
        <g
          transform={`translate(120, 65) rotate(${angle})`}
          style={{ transition: 'transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1)' }}
        >
          <rect x="-5" y="-44" width="10" height="18" rx="3" fill="#d4a243" />
          <rect x="-24" y="-26" width="48" height="44" rx="6" fill="#5c392b" stroke="#d4a243" strokeWidth="2.5" />
          <polygon points="-24,18 24,18 0,46" fill="#d4a243" />
          <text x="0" y="6" textAnchor="middle" fill="#ffe599" fontSize="22" fontWeight="700">
            {result.letter}
          </text>
        </g>
      </svg>
      <p className="toy-tip">Cozy Tip: {result.tip}</p>
    </div>
  );
};

/* ---------------- DEC 20: CONSTELLATION STARGAZER ---------------- */
const STARS = [
  { x: 60, y: 40 },
  { x: 110, y: 28 },
  { x: 160, y: 55 },
  { x: 215, y: 42 },
  { x: 265, y: 74 },
  { x: 185, y: 98 },
];

export const ConstellationStargazer: React.FC<ToyProps> = ({ effects, onUpdateEffects }) => {
  const [connected, setConnected] = useState<number[]>([0]);

  const clickStar = (idx: number) => {
    setConnected((prev) => {
      if (prev.includes(idx)) return prev;
      const next = [...prev, idx];
      if (next.length >= STARS.length) {
        onUpdateEffects({ shootingStarTick: effects.shootingStarTick + 1 });
      }
      return next;
    });
  };

  return (
    <div className="toy-panel">
      <div className="toy-toolbar">
        <span className="toy-hint">
          <FontAwesomeIcon icon={faStar} /> Connect all {STARS.length} stars to launch a shooting star!
        </span>
        <button type="button" className="cust-chip" onClick={() => setConnected([0])}>
          Reset
        </button>
      </div>
      <svg viewBox="0 0 320 130" className="toy-svg" style={{ background: '#090d1a', borderRadius: 10 }}>
        {connected.length > 1 && (
          <polyline
            points={connected.map((i) => `${STARS[i].x},${STARS[i].y}`).join(' ')}
            fill="none"
            stroke="#ffb347"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
        )}
        {STARS.map((s, idx) => (
          <circle
            key={idx}
            cx={s.x}
            cy={s.y}
            r={connected.includes(idx) ? 6 : 4.5}
            fill={connected.includes(idx) ? '#ffe494' : '#8fb3d9'}
            onClick={() => clickStar(idx)}
            style={{ cursor: 'pointer' }}
          />
        ))}
      </svg>
    </div>
  );
};

/* ---------------- DEC 21: SOLSTICE CANDLE RITUAL ---------------- */
export const SolsticeCandleRitual: React.FC<ToyProps> = ({ onUpdateEffects }) => {
  const [lit, setLit] = useState<boolean[]>([true, false, false, false, false]);

  const toggleCandle = (idx: number) => {
    setLit((prev) => {
      const next = prev.map((v, i) => (i === idx ? !v : v));
      onUpdateEffects({ solsticeAmber: next.every(Boolean) });
      return next;
    });
  };

  return (
    <div className="toy-panel">
      <div className="toy-toolbar">
        <span className="toy-hint">
          <FontAwesomeIcon icon={faFire} /> Light all 5 beeswax candles for Solstice Amber tint
        </span>
      </div>
      <svg viewBox="0 0 320 130" className="toy-svg">
        {lit.map((isLit, i) => {
          const x = 44 + i * 58;
          const h = 44 + (i % 2) * 14;
          return (
            <g key={i} onClick={() => toggleCandle(i)} style={{ cursor: 'pointer' }}>
              <rect x={x - 10} y={110 - h} width="20" height={h} rx="3" fill="#e6c88a" />
              <line x1={x} y1={110 - h} x2={x} y2={104 - h} stroke="#2c1d16" strokeWidth="1.8" />
              {isLit && (
                <ellipse cx={x} cy={97 - h} rx="5" ry="9" fill="#ffb347" />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ---------------- DEC 22: SECRET COCOA RECIPE MIXER ---------------- */
export const SecretCocoaMixer: React.FC<ToyProps> = ({ onUpdateEffects }) => {
  const [cocoa, setCocoa] = useState(45);
  const [peppermint, setPeppermint] = useState(20);
  const [cinnamon, setCinnamon] = useState(15);

  useEffect(() => {
    const color =
      peppermint > 35 ? '#f7b7c3' : cinnamon > 30 ? '#ffd18a' : '#f5e6d3';
    onUpdateEffects({ cocoaSteamColor: color });
  }, [cocoa, peppermint, cinnamon, onUpdateEffects]);

  const milk = Math.max(10, 100 - Math.round((cocoa + peppermint + cinnamon) / 3));

  return (
    <div className="toy-panel">
      <div className="toy-toolbar">
        <span className="toy-hint">
          <FontAwesomeIcon icon={faMugHot} /> Ratio: {cocoa}% Cocoa · {peppermint}% Mint · {cinnamon}% Cinnamon · {milk}% Milk
        </span>
      </div>
      <div className="cocoa-sliders">
        <label>
          Dark Chocolate ({cocoa}%)
          <input type="range" min={10} max={80} value={cocoa} onChange={(e) => setCocoa(+e.target.value)} className="cozy-slider" />
        </label>
        <label>
          Peppermint ({peppermint}%)
          <input type="range" min={0} max={60} value={peppermint} onChange={(e) => setPeppermint(+e.target.value)} className="cozy-slider" />
        </label>
        <label>
          Cinnamon ({cinnamon}%)
          <input type="range" min={0} max={50} value={cinnamon} onChange={(e) => setCinnamon(+e.target.value)} className="cozy-slider" />
        </label>
      </div>
    </div>
  );
};

/* ---------------- DEC 23: PIXEL & SVG STAMP MAKER ---------------- */
export const PixelStampMaker: React.FC<ToyProps> = ({ onUpdateEffects }) => {
  const [grid, setGrid] = useState<boolean[][]>(() =>
    Array.from({ length: 8 }, (_, r) =>
      Array.from({ length: 8 }, (_, c) => r === c || r + c === 7)
    )
  );

  const toggleCell = (r: number, c: number) => {
    setGrid((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? !v : v)) : row))
    );
  };

  return (
    <div className="toy-panel">
      <div className="toy-toolbar">
        <span className="toy-hint">
          <FontAwesomeIcon icon={faStamp} /> 8×8 Stamp Editor
        </span>
        <button
          type="button"
          className="cust-chip is-active"
          onClick={() => onUpdateEffects({ calendarStamp: grid })}
        >
          Stamp onto Wall Calendar
        </button>
      </div>
      <div className="stamp-grid">
        {grid.map((row, r) =>
          row.map((on, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              className={`stamp-cell ${on ? 'is-on' : ''}`}
              onClick={() => toggleCell(r, c)}
              aria-label={`Row ${r + 1} Col ${c + 1}`}
            />
          ))
        )}
      </div>
    </div>
  );
};

/* ---------------- DEC 24: SANTA RADAR & SLEIGH TRACKER ---------------- */
export const SantaRadarTracker: React.FC = () => {
  const [sweep, setSweep] = useState(0);
  const [bearing, setBearing] = useState(42);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSweep((s) => (s + 4) % 360);
      setBearing((b) => (b + 1) % 360);
    }, 50);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="toy-panel">
      <div className="toy-toolbar">
        <span className="toy-hint">
          <FontAwesomeIcon icon={faSatelliteDish} /> Bearing {bearing}° · Alt 34,000 ft · Dist 182 km
        </span>
        <button
          type="button"
          className="cust-chip is-active"
          onClick={() => cozyAudio.playSleighBells()}
        >
          Chime Sleigh Bells
        </button>
      </div>
      <svg viewBox="0 0 240 130" className="toy-svg">
        <circle cx="120" cy="65" r="52" fill="#13241c" stroke="#3b6e56" strokeWidth="1.5" />
        <circle cx="120" cy="65" r="34" fill="none" stroke="#2d5442" strokeWidth="1" />
        <circle cx="120" cy="65" r="16" fill="none" stroke="#2d5442" strokeWidth="1" />
        <line
          x1="120"
          y1="65"
          x2={120 + Math.cos((sweep * Math.PI) / 180) * 52}
          y2={65 + Math.sin((sweep * Math.PI) / 180) * 52}
          stroke="#6ee7b7"
          strokeWidth="2"
        />
        <circle cx="144" cy="46" r="4" fill="#ffb347" />
      </svg>
    </div>
  );
};

/* ---------------- DEC 25: GOLDEN FIREPLACE KEY ---------------- */
export const GoldenFireplaceKey: React.FC<ToyProps> = ({ effects, onUpdateEffects }) => {
  return (
    <div className="toy-panel">
      <div className="toy-toolbar">
        <span className="toy-hint">
          <FontAwesomeIcon icon={faKey} /> Christmas Day Gold
        </span>
        <button
          type="button"
          className="cust-chip is-active"
          onClick={() => onUpdateEffects({ christmasGold: !effects.christmasGold })}
        >
          {effects.christmasGold ? 'Gold Unlocked!' : 'Turn Golden Key'}
        </button>
      </div>
      <svg viewBox="0 0 260 110" className="toy-svg">
        <circle cx="72" cy="55" r="24" fill="none" stroke="#ffd166" strokeWidth="7" />
        <rect x="94" y="50" width="110" height="10" rx="4" fill="#ffd166" />
        <rect x="172" y="60" width="10" height="18" rx="2" fill="#ffb347" />
        <rect x="190" y="60" width="10" height="14" rx="2" fill="#ffb347" />
      </svg>
    </div>
  );
};
