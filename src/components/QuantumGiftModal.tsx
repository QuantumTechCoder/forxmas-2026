import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGift,
  faTimes,
  faRotateLeft,
  faDownload,
  faMusic,
  faWandMagicSparkles,
  faSnowflake,
  faEye,
  faAward,
} from '@fortawesome/free-solid-svg-icons';
import { cozyAudio } from '../audio/cozyAudio';

type GiftOutcome = 'catchGame' | 'badge' | 'fortune' | 'fireworks';

const OUTCOMES: GiftOutcome[] = ['catchGame', 'badge', 'fortune', 'fireworks'];

const DEV_FORTUNES = [
  'May your production deploys be as silent and peaceful as a snowy cabin night.',
  'A clean refactor before Christmas saves three debugging sessions in January.',
  'Your next TypeScript type error will resolve on the very first hover.',
  'Warm cocoa + small commits: the secret to shipping joyful side projects.',
  'Every edge case you handle today is a gift to your future self.',
  'Good architecture, like a cozy hearth, keeps everything warm without burning down.',
];

/* ================= 1. CATCH-THE-SNOWFLAKES MINI-GAME (20s) ================= */
const SnowflakeCatchGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mugXRef = useRef(180);
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [gameKey, setGameKey] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') keysRef.current.left = true;
      if (e.key === 'ArrowRight') keysRef.current.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') keysRef.current.left = false;
      if (e.key === 'ArrowRight') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    setScore(0);
    setTimeLeft(20);
    mugXRef.current = 180;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 360;
    const H = 220;
    const startMs = performance.now();
    let localScore = 0;

    interface FallingItem {
      x: number;
      y: number;
      vy: number;
      kind: 'flake' | 'marshmallow';
    }

    const items: FallingItem[] = Array.from({ length: 7 }, (_, i) => ({
      x: 24 + Math.random() * (W - 48),
      y: -i * 38,
      vy: 1.5 + Math.random() * 1.1,
      kind: i % 4 === 0 ? 'marshmallow' : 'flake',
    }));

    let rafId = 0;
    const loop = (now: number) => {
      const elapsed = (now - startMs) / 1000;
      const remaining = Math.max(0, Math.ceil(20 - elapsed));
      setTimeLeft(remaining);

      if (keysRef.current.left) mugXRef.current = Math.max(28, mugXRef.current - 5.2);
      if (keysRef.current.right) mugXRef.current = Math.min(W - 28, mugXRef.current + 5.2);

      ctx.clearRect(0, 0, W, H);

      // Night sky inside mini-game
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0e1726');
      bg.addColorStop(1, '#1a2836');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      if (remaining > 0) {
        for (const it of items) {
          it.y += it.vy;
          // Catch collision with cocoa mug rim
          if (it.y >= H - 44 && it.y <= H - 18 && Math.abs(it.x - mugXRef.current) < 25) {
            localScore += it.kind === 'marshmallow' ? 3 : 1;
            setScore(localScore);
            cozyAudio.playCarolNote(it.kind === 'marshmallow' ? 880 : 659.25).catch(() => {});
            it.y = -12;
            it.x = 24 + Math.random() * (W - 48);
            it.kind = Math.random() < 0.25 ? 'marshmallow' : 'flake';
          } else if (it.y > H + 10) {
            it.y = -12;
            it.x = 24 + Math.random() * (W - 48);
          }

          if (it.kind === 'marshmallow') {
            ctx.fillStyle = '#fff5e4';
            ctx.beginPath();
            ctx.roundRect(it.x - 6, it.y - 5, 12, 10, 3);
            ctx.fill();
          } else {
            ctx.strokeStyle = '#cce7ff';
            ctx.lineWidth = 1.6;
            for (let a = 0; a < 3; a++) {
              const ang = (a * Math.PI) / 3;
              ctx.beginPath();
              ctx.moveTo(it.x - Math.cos(ang) * 6, it.y - Math.sin(ang) * 6);
              ctx.lineTo(it.x + Math.cos(ang) * 6, it.y + Math.sin(ang) * 6);
              ctx.stroke();
            }
          }
        }
      }

      // Draw SVG-style cocoa mug catcher
      const mx = mugXRef.current;
      const my = H - 34;
      ctx.strokeStyle = '#c45934';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(mx + 18, my + 12, 7, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();

      ctx.fillStyle = '#d96b43';
      ctx.beginPath();
      ctx.roundRect(mx - 18, my, 36, 26, [4, 4, 10, 10]);
      ctx.fill();

      ctx.fillStyle = '#f5e6d3';
      ctx.beginPath();
      ctx.ellipse(mx, my, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a281a';
      ctx.beginPath();
      ctx.ellipse(mx, my + 0.5, 14, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      if (remaining > 0) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        ctx.fillStyle = 'rgba(15, 11, 10, 0.72)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#ffbe55';
        ctx.font = '700 18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Time's Up! Score: ${localScore}`, W / 2, H / 2);
      }
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [gameKey]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 360;
    mugXRef.current = Math.max(28, Math.min(332, x));
  };

  return (
    <div className="qgift-toy-box">
      <div className="qgift-game-hud">
        <span>
          <FontAwesomeIcon icon={faSnowflake} /> Score: <strong>{score}</strong>
        </span>
        <span>
          Time: <strong>{timeLeft}s</strong>
        </span>
        {timeLeft === 0 && (
          <button
            type="button"
            className="term-btn-secondary"
            onClick={() => setGameKey((k) => k + 1)}
          >
            Play Again
          </button>
        )}
      </div>
      <canvas
        ref={canvasRef}
        width={360}
        height={220}
        onPointerMove={handlePointerMove}
        className="qgift-game-canvas"
      />
      <p className="qgift-hint">Move pointer or use Left / Right arrow keys to catch snowflakes (+1) &amp; marshmallows (+3).</p>
    </div>
  );
};

/* ================= 2. COLLECTIBLE SVG HOLIDAY BADGE ================= */
const CollectibleBadgeGift: React.FC<{ serverIsoDate: string }> = ({ serverIsoDate }) => {
  const [name, setName] = useState('Cozy Coder');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const displayName = name.trim().slice(0, 26) || 'Cozy Coder';
  const dateLabel = serverIsoDate || '2026-12-25';

  const downloadSvg = () => {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantum-cozy-coder-2026.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPng = () => {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, 640, 400);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `quantum-cozy-coder-2026.png`;
        a.click();
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="qgift-toy-box">
      <div className="qgift-badge-input-row">
        <label htmlFor="badge-name-input" className="hol-label">
          Badge Name
        </label>
        <input
          id="badge-name-input"
          type="text"
          maxLength={26}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Cozy Coder"
          className="hol-input"
        />
      </div>

      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 320 200"
        className="qgift-badge-svg"
        role="img"
        aria-label="Quantum Cozy Coder 2026 Collectible Badge"
      >
        <defs>
          <linearGradient id="badgeBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e1513" />
            <stop offset="50%" stopColor="#263f35" />
            <stop offset="100%" stopColor="#171110" />
          </linearGradient>
          <linearGradient id="badgeGold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#c48f36" />
            <stop offset="50%" stopColor="#ffd166" />
            <stop offset="100%" stopColor="#c48f36" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="312" height="192" rx="18" fill="url(#badgeBg)" stroke="url(#badgeGold)" strokeWidth="3" />
        <rect x="12" y="12" width="296" height="176" rx="13" fill="none" stroke="rgba(255, 209, 102, 0.35)" strokeWidth="1.2" />
        <polygon points="160,24 164,34 175,34 166,41 169,51 160,45 151,51 154,41 145,34 156,34" fill="#ffd166" />
        <text x="160" y="74" textAnchor="middle" fill="#8ce0b3" fontSize="11" fontWeight="700" letterSpacing="1.6" fontFamily="system-ui, sans-serif">
          FORXÉ COZY CABIN
        </text>
        <text x="160" y="99" textAnchor="middle" fill="#ffbe55" fontSize="17" fontWeight="800" fontFamily="Georgia, serif">
          Quantum Cozy Coder 2026
        </text>
        <line x1="62" y1="112" x2="258" y2="112" stroke="rgba(255, 190, 85, 0.35)" strokeWidth="1" />
        <text x="160" y="138" textAnchor="middle" fill="#fbf2e6" fontSize="16" fontWeight="700" fontFamily="system-ui, sans-serif">
          {displayName}
        </text>
        <text x="160" y="166" textAnchor="middle" fill="#d9c6b0" fontSize="10" fontFamily="ui-monospace, monospace">
          VERIFIED DATE: {dateLabel}
        </text>
      </svg>

      <div className="qgift-download-row">
        <button type="button" className="term-btn-primary" onClick={downloadSvg}>
          <FontAwesomeIcon icon={faDownload} />
          <span>Download .SVG</span>
        </button>
        <button type="button" className="term-btn-secondary" onClick={downloadPng}>
          <FontAwesomeIcon icon={faDownload} />
          <span>Download .PNG</span>
        </button>
      </div>
    </div>
  );
};

/* ================= MAIN QUANTUM GIFT MODAL ================= */
interface QuantumGiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  serverIsoDate: string;
  fireworksLeftSec: number;
  onTriggerFireworks: () => void;
}

export const QuantumGiftModal: React.FC<QuantumGiftModalProps> = ({
  isOpen,
  onClose,
  serverIsoDate,
  fireworksLeftSec,
  onTriggerFireworks,
}) => {
  const [phase, setPhase] = useState<'wrapped' | 'revealed'>('wrapped');
  const [outcome, setOutcome] = useState<GiftOutcome>('catchGame');
  const [fortuneIdx, setFortuneIdx] = useState(0);
  const [pullY, setPullY] = useState(0);
  const [holdProgress, setHoldProgress] = useState(0);
  const [burstActive, setBurstActive] = useState(false);

  const draggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const holdTimerRef = useRef<number | null>(null);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearHoldTimer();
  }, [clearHoldTimer]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const collapseWaveFunction = useCallback(() => {
    clearHoldTimer();
    draggingRef.current = false;
    setPullY(0);
    setHoldProgress(0);
    setBurstActive(true);
    window.setTimeout(() => setBurstActive(false), 1100);

    const chosen = OUTCOMES[Math.floor(Math.random() * OUTCOMES.length)];
    setOutcome(chosen);
    setPhase('revealed');
    cozyAudio.playGiftUnwrapBurst().catch(() => {});

    if (chosen === 'fortune') {
      setFortuneIdx(Math.floor(Math.random() * DEV_FORTUNES.length));
      window.setTimeout(() => {
        cozyAudio.playCozyChordProgression().catch(() => {});
      }, 280);
    } else if (chosen === 'fireworks') {
      onTriggerFireworks();
    }
  }, [clearHoldTimer, onTriggerFireworks]);

  const startHold = () => {
    clearHoldTimer();
    const start = performance.now();
    holdTimerRef.current = window.setInterval(() => {
      const pct = Math.min(100, ((performance.now() - start) / 850) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        collapseWaveFunction();
      }
    }, 30);
  };

  const stopHold = () => {
    clearHoldTimer();
    setHoldProgress(0);
  };

  const handleBowPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    dragStartYRef.current = e.clientY;
  };

  const handleBowPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dy = Math.max(0, Math.min(54, e.clientY - dragStartYRef.current));
    setPullY(dy);
    setHoldProgress((dy / 44) * 100);
    if (dy >= 44) {
      collapseWaveFunction();
    }
  };

  const handleBowPointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setPullY(0);
    setHoldProgress(0);
  };

  const handleRewrap = () => {
    setPhase('wrapped');
    setPullY(0);
    setHoldProgress(0);
  };

  const burstParticles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const ang = (i / 16) * Math.PI * 2;
        return {
          tx: Math.cos(ang) * (58 + (i % 3) * 18),
          ty: Math.sin(ang) * (46 + (i % 3) * 16),
          color: i % 3 === 0 ? '#ffbe55' : i % 3 === 1 ? '#8ce0b3' : '#e65353',
        };
      }),
    []
  );

  if (!isOpen) return null;

  return (
    <div
      className="advent-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Schrödinger's Secret Santa Quantum Gift Box"
    >
      <div className="advent-modal qgift-modal" onClick={(e) => e.stopPropagation()}>
        <div className="advent-header">
          <div className="advent-title-row">
            <FontAwesomeIcon icon={faGift} className="advent-header-icon" />
            <div>
              <h2>Schrödinger&apos;s Secret Santa</h2>
              <p className="advent-sub">
                {serverIsoDate
                  ? `Cabin Edge Date: ${serverIsoDate}`
                  : 'Verifying edge date...'}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="mixer-collapse-btn"
            onClick={onClose}
            aria-label="Close Secret Santa modal"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        {/* Burst particles on unwrap */}
        {burstActive && (
          <div className="qgift-burst-layer" aria-hidden="true">
            {burstParticles.map((p, idx) => (
              <span
                key={idx}
                className="qgift-burst-dot"
                style={
                  {
                    background: p.color,
                    '--tx': `${p.tx}px`,
                    '--ty': `${p.ty}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {phase === 'wrapped' ? (
          <div className="qgift-wrapped-stage">
            <p className="qgift-superposition-note">
              Inside this box is a superposition of 4 Christmas surprises. Drag the ribbon bow down or hold to observe!
            </p>

            <svg viewBox="0 0 220 180" className="qgift-box-svg">
              {/* Soft shadow */}
              <ellipse cx="110" cy="158" rx="64" ry="11" fill="#0d0705" opacity="0.55" />
              {/* Box base */}
              <rect x="54" y="72" width="112" height="82" rx="8" fill="#1e4637" stroke="#132c22" strokeWidth="2" />
              {/* Vertical gold ribbon */}
              <rect x="101" y="72" width="18" height="82" fill="#e6a844" />
              {/* Box lid */}
              <rect
                x="48"
                y={54 - pullY * 0.22}
                width="124"
                height="24"
                rx="6"
                fill="#285c48"
                stroke="#153226"
                strokeWidth="2"
              />
              <rect x="101" y={54 - pullY * 0.22} width="18" height="24" fill="#ffb84d" />

              {/* Draggable SVG Ribbon Bow */}
              <g
                transform={`translate(110, ${54 + pullY * 0.45})`}
                className="qgift-draggable-bow"
                onPointerDown={handleBowPointerDown}
                onPointerMove={handleBowPointerMove}
                onPointerUp={handleBowPointerUp}
                onPointerCancel={handleBowPointerUp}
              >
                <circle cx="0" cy="-4" r="32" fill="transparent" />
                <path d="M0,0 Q-28,-26 -30,-4 Q-28,12 0,4 Z" fill="#d9483b" stroke="#942b22" strokeWidth="1.5" />
                <path d="M0,0 Q28,-26 30,-4 Q28,12 0,4 Z" fill="#d9483b" stroke="#942b22" strokeWidth="1.5" />
                <path d="M-4,4 L-16,28 L-6,24 L0,6 Z" fill="#b8382c" />
                <path d="M4,4 L16,28 L6,24 L0,6 Z" fill="#b8382c" />
                <circle cx="0" cy="2" r="7" fill="#ffb347" stroke="#942b22" strokeWidth="1.5" />
              </g>
            </svg>

            <div className="qgift-progress-track">
              <div className="qgift-progress-fill" style={{ width: `${holdProgress}%` }} />
            </div>

            <button
              type="button"
              className="term-btn-primary qgift-observe-btn"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  collapseWaveFunction();
                }
              }}
            >
              <FontAwesomeIcon icon={faEye} />
              <span>Hold to Observe &amp; Unwrap</span>
            </button>
          </div>
        ) : (
          <div className="qgift-revealed-stage">
            <div className="qgift-keepsake-card">
              {outcome === 'catchGame' && (
                <>
                  <h3 className="qgift-outcome-title">
                    <FontAwesomeIcon icon={faSnowflake} /> Catch-the-Snowflakes Mini-Game
                  </h3>
                  <SnowflakeCatchGame />
                </>
              )}

              {outcome === 'badge' && (
                <>
                  <h3 className="qgift-outcome-title">
                    <FontAwesomeIcon icon={faAward} /> Collectible Christmas Badge
                  </h3>
                  <CollectibleBadgeGift serverIsoDate={serverIsoDate} />
                </>
              )}

              {outcome === 'fortune' && (
                <>
                  <h3 className="qgift-outcome-title">
                    <FontAwesomeIcon icon={faMusic} /> Cozy Lo-Fi Chord &amp; Dev Fortune
                  </h3>
                  <div className="qgift-fortune-card">
                    <p className="qgift-fortune-quote">“{DEV_FORTUNES[fortuneIdx]}”</p>
                    <p className="qgift-fortune-meta">
                      Verified Cabin Date: {serverIsoDate || 'Dec 2026'}
                    </p>
                    <button
                      type="button"
                      className="term-btn-secondary"
                      onClick={() => cozyAudio.playCozyChordProgression().catch(() => {})}
                    >
                      <FontAwesomeIcon icon={faMusic} />
                      <span>Replay Warm Chords</span>
                    </button>
                  </div>
                </>
              )}

              {outcome === 'fireworks' && (
                <>
                  <h3 className="qgift-outcome-title">
                    <FontAwesomeIcon icon={faWandMagicSparkles} /> Window Fireworks Display
                  </h3>
                  <div className="qgift-fortune-card">
                    <p className="qgift-fortune-quote">
                      Fireworks are bursting outside your cabin window alongside the falling snow!
                    </p>
                    <p className="qgift-fortune-meta">
                      {fireworksLeftSec > 0
                        ? `Active outside for ${fireworksLeftSec}s`
                        : 'Display finished — replay or re-wrap!'}
                    </p>
                    <div className="qgift-download-row">
                      <button type="button" className="term-btn-primary" onClick={onTriggerFireworks}>
                        <FontAwesomeIcon icon={faWandMagicSparkles} />
                        <span>Launch 15s Burst</span>
                      </button>
                      <button type="button" className="term-btn-secondary" onClick={onClose}>
                        <span>Watch Cabin Window</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button type="button" className="term-btn-secondary" onClick={handleRewrap}>
              <FontAwesomeIcon icon={faRotateLeft} />
              <span>Re-Wrap Box</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
