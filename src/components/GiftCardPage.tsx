import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCopy,
  faCheck,
  faHouse,
  faPenToSquare,
  faGift,
  faTree,
  faMugHot,
  faSnowflake,
  faStar,
  faWandMagicSparkles,
  faPalette,
  faFont,
  faCertificate,
} from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { cozyAudio } from '../audio/cozyAudio';

export type CardArtId = 'tree' | 'reindeer' | 'cocoa' | 'snowflake';
export type CardThemeId = 'cocoa' | 'crimson' | 'midnight' | 'ivory';
export type GlobeSkyId = 'midnight' | 'aurora' | 'hearth';
export type SnowModeId = 'gentle' | 'blizzard' | 'sparkle';
export type CardFontId = 'editorial' | 'modern' | 'script';
export type CardSealId = 'wax' | 'gold' | 'pine';

export interface HolidayCardParams {
  to: string;
  from: string;
  msg: string;
  title: string;
  art: CardArtId;
  theme: CardThemeId;
  sky: GlobeSkyId;
  snow: SnowModeId;
  font: CardFontId;
  seal: CardSealId;
  date?: string;
}

const MAX_MESSAGE_LEN = 220;

const DEFAULT_CARD: HolidayCardParams = {
  to: '',
  from: '',
  msg: '',
  title: 'Merry Christmas',
  art: 'tree',
  theme: 'cocoa',
  sky: 'midnight',
  snow: 'gentle',
  font: 'editorial',
  seal: 'wax',
};

const ART_META: Record<CardArtId, { label: string; icon: IconDefinition }> = {
  tree: { label: 'Pine Tree', icon: faTree },
  reindeer: { label: 'Reindeer', icon: faStar },
  cocoa: { label: 'Cocoa Mug', icon: faMugHot },
  snowflake: { label: 'Snowflake', icon: faSnowflake },
};

const THEME_META: Record<CardThemeId, { label: string; swatch: string }> = {
  cocoa: { label: 'Spruce & Amber', swatch: '#2d4a3e' },
  crimson: { label: 'Velvet Crimson', swatch: '#8f2424' },
  midnight: { label: 'Starry Midnight', swatch: '#1b2b4b' },
  ivory: { label: 'Warm Parchment', swatch: '#f3e5d0' },
};

const SKY_META: Record<GlobeSkyId, string> = {
  midnight: 'Starry Night',
  aurora: 'Northern Aurora',
  hearth: 'Fireside Glow',
};

const SNOW_META: Record<SnowModeId, string> = {
  gentle: 'Gentle Flurries',
  blizzard: 'Snowstorm',
  sparkle: 'Golden Stardust',
};

const FONT_META: Record<CardFontId, string> = {
  editorial: 'Classic Serif',
  modern: 'Sleek Sans',
  script: 'Cozy Italic',
};

const SEAL_META: Record<CardSealId, string> = {
  wax: 'Crimson Wax',
  gold: 'Gold Foil',
  pine: 'Evergreen Crest',
};

const TITLE_PRESETS = [
  'Merry Christmas',
  'Warmest Winter Wishes',
  'Cozy Cabin Cheer',
  "Season's Greetings",
];

function validEnum<T extends string>(val: string | null, allowed: readonly T[], fallback: T): T {
  return val && (allowed as readonly string[]).includes(val) ? (val as T) : fallback;
}

function parseSafeIsoDate(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return undefined;
  const parsed = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().slice(0, 10) === trimmed ? trimmed : undefined;
}

export function resolveVerifiedCardDate(
  cardDate: string | undefined,
  serverIsoDate: string
): string {
  if (!serverIsoDate) return '';
  if (cardDate && parseSafeIsoDate(cardDate) && cardDate <= serverIsoDate) {
    return cardDate;
  }
  return serverIsoDate;
}

export function parseCardParamsFromUrl(search: string): HolidayCardParams | null {
  const params = new URLSearchParams(search);
  const to = params.get('to');
  const from = params.get('from');
  const msg = params.get('msg');
  const art = params.get('art');
  const title = params.get('title');
  const theme = params.get('theme');
  if (!to && !from && !msg && !art && !title && !theme) return null;

  return {
    to: (to ?? '').slice(0, 40),
    from: (from ?? '').slice(0, 40),
    msg: (msg ?? '').slice(0, MAX_MESSAGE_LEN),
    title: (title ?? 'Merry Christmas').slice(0, 48),
    art: validEnum(art, ['tree', 'reindeer', 'cocoa', 'snowflake'], 'tree'),
    theme: validEnum(theme, ['cocoa', 'crimson', 'midnight', 'ivory'], 'cocoa'),
    sky: validEnum(params.get('sky'), ['midnight', 'aurora', 'hearth'], 'midnight'),
    snow: validEnum(params.get('snow'), ['gentle', 'blizzard', 'sparkle'], 'gentle'),
    font: validEnum(params.get('font'), ['editorial', 'modern', 'script'], 'editorial'),
    seal: validEnum(params.get('seal'), ['wax', 'gold', 'pine'], 'wax'),
    date: parseSafeIsoDate(params.get('date')),
  };
}

interface GlobeFlake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  gold: boolean;
}

const SnowglobeCanvasOverlay: React.FC<{ snow: SnowModeId; shakeTick: number }> = ({
  snow,
  shakeTick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const swirlRef = useRef(0);

  useEffect(() => {
    if (shakeTick > 0) {
      swirlRef.current = 1;
    }
  }, [shakeTick]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 250;
    const cx = size / 2;
    const cy = size / 2;
    const radius = 112;
    const count = snow === 'blizzard' ? 95 : 54;

    const flakes: GlobeFlake[] = Array.from({ length: count }, (_, i) => ({
      x: cx + (Math.random() * 2 - 1) * radius,
      y: cy + (Math.random() * 2 - 1) * radius,
      r: (snow === 'blizzard' ? 1.1 : 1.0) + (i % 3) * 0.75,
      vy: (snow === 'blizzard' ? 0.72 : 0.36) + (i % 4) * 0.16,
      vx: (Math.random() - 0.5) * (snow === 'blizzard' ? 0.9 : 0.25),
      alpha: 0.45 + (i % 5) * 0.11,
      phase: i * 0.6,
      gold: snow === 'sparkle' && i % 2 === 0,
    }));

    const settledDots: Array<{ x: number; y: number; r: number; a: number }> = Array.from(
      { length: 40 },
      (_, i) => {
        const dx = -84 + (i / 39) * 168;
        const baseY = 200 + Math.pow(dx / 88, 2) * 11 + (Math.random() * 5 - 2);
        return { x: cx + dx, y: baseY, r: 1.1 + (i % 3) * 0.6, a: 0.55 + (i % 4) * 0.1 };
      }
    );

    let rafId = 0;
    let t = 0;

    const render = () => {
      t += 0.03;
      const swirl = swirlRef.current;
      if (swirl > 0.005) {
        swirlRef.current *= 0.965;
      } else {
        swirlRef.current = 0;
      }

      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      for (const dot of settledDots) {
        ctx.fillStyle =
          snow === 'sparkle'
            ? `rgba(255, 224, 148, ${dot.a})`
            : `rgba(255, 248, 236, ${dot.a})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const f of flakes) {
        const swirlPush = swirl * Math.cos(t * 3 + f.phase) * 2.4;
        const swirlLift = swirl * -1.4;
        f.y += f.vy + swirlLift;
        f.x += f.vx + Math.sin(t + f.phase) * 0.25 + swirlPush;

        if (f.y > 210) {
          f.y = 20 + Math.random() * 14;
          f.x = cx + (Math.random() * 2 - 1) * 90;
        }
        if (f.y < 14) {
          f.y = 200;
        }
        if (f.x < cx - radius) f.x = cx + radius;
        if (f.x > cx + radius) f.x = cx - radius;

        ctx.fillStyle = f.gold
          ? `rgba(255, 206, 102, ${f.alpha})`
          : `rgba(255, 250, 240, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [snow]);

  return (
    <canvas
      ref={canvasRef}
      width={250}
      height={250}
      className="gift-snowglobe-canvas"
      aria-hidden="true"
    />
  );
};

const SnowglobeArtwork: React.FC<{ art: CardArtId }> = ({ art }) => {
  switch (art) {
    case 'tree':
      return (
        <g transform="translate(15, 16)">
          <ellipse cx="110" cy="178" rx="38" ry="8" fill="#ffb347" opacity="0.24" />
          <rect x="103" y="158" width="14" height="19" rx="2" fill="#6b3e26" />
          <polygon points="110,80 68,162 152,162" fill="#1d4435" />
          <polygon points="110,64 76,136 144,136" fill="#255442" />
          <polygon points="110,50 84,112 136,112" fill="#2f6651" />
          <polygon points="110,36 93,86 127,86" fill="#3a7a61" />
          <polygon
            points="110,25 113.5,33.5 122,33.5 115.5,39 118,47.5 110,42 102,47.5 104.5,39 98,33.5 106.5,33.5"
            fill="#ffd166"
          />
          <circle cx="101" cy="82" r="3.5" fill="#ffbe55" className="twinkle-fast" />
          <circle cx="121" cy="92" r="3.2" fill="#d9483b" />
          <circle cx="93" cy="116" r="3.6" fill="#8ce0b3" className="twinkle-slow" />
          <circle cx="117" cy="122" r="3.4" fill="#ffbe55" />
          <circle cx="129" cy="145" r="3.6" fill="#d9483b" className="twinkle-fast" />
          <circle cx="89" cy="147" r="3.5" fill="#ffd166" />
          <rect x="76" y="162" width="16" height="12" rx="2" fill="#c94032" />
          <line x1="84" y1="162" x2="84" y2="174" stroke="#ffd166" strokeWidth="2.2" />
          <rect x="126" y="164" width="14" height="10" rx="2" fill="#2d6a4f" />
          <line x1="133" y1="164" x2="133" y2="174" stroke="#ffbe55" strokeWidth="2.2" />
        </g>
      );

    case 'reindeer':
      return (
        <g transform="translate(15, 16)">
          <ellipse cx="110" cy="176" rx="34" ry="7" fill="#0d0807" opacity="0.35" />
          <g stroke="#b88456" strokeWidth="3.2" strokeLinecap="round" fill="none">
            <path d="M95,84 Q82,62 74,52 M85,68 L74,70 M89,74 L93,60" />
            <path d="M125,84 Q138,62 146,52 M135,68 L146,70 M131,74 L127,60" />
          </g>
          <ellipse cx="85" cy="94" rx="9.5" ry="4.5" transform="rotate(-22 85 94)" fill="#8c5434" />
          <ellipse cx="135" cy="94" rx="9.5" ry="4.5" transform="rotate(22 135 94)" fill="#8c5434" />
          <rect x="91" y="128" width="38" height="32" rx="15" fill="#9c613e" />
          <rect x="96" y="152" width="7.5" height="22" rx="3" fill="#7c4b2e" />
          <rect x="116.5" y="152" width="7.5" height="22" rx="3" fill="#7c4b2e" />
          <rect x="90" y="121" width="40" height="10.5" rx="4.5" fill="#c94032" />
          <path d="M120,129 L127,151 L117,153 L112,130 Z" fill="#b03326" />
          <line x1="93" y1="126" x2="127" y2="126" stroke="#f5e6d3" strokeWidth="1.6" strokeDasharray="3 3" />
          <ellipse cx="110" cy="102" rx="23" ry="21" fill="#a86a46" />
          <ellipse cx="110" cy="110" rx="14.5" ry="10.5" fill="#e6cbb1" />
          <circle cx="101" cy="97" r="2.9" fill="#1e1410" />
          <circle cx="119" cy="97" r="2.9" fill="#1e1410" />
          <circle cx="102" cy="96" r="1" fill="#ffffff" />
          <circle cx="120" cy="96" r="1" fill="#ffffff" />
          <circle cx="110" cy="107" r="5.2" fill="#e63946" className="twinkle-fast" />
          <circle cx="108.5" cy="105.5" r="1.5" fill="#ffb3c1" />
        </g>
      );

    case 'cocoa':
      return (
        <g transform="translate(15, 16)">
          <g stroke="#fff2de" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.74">
            <path d="M98,96 Q92,84 100,72 Q106,62 98,52" className="steam-path steam-1" />
            <path d="M112,94 Q118,80 110,68 Q104,56 112,46" className="steam-path steam-2" />
            <path d="M123,98 Q128,86 121,75" className="steam-path steam-3" />
          </g>
          <path
            d="M120,108 L133,74 Q138,63 146,69 Q151,73 147,81"
            fill="none"
            stroke="#f5e6d3"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M120,108 L133,74 Q138,63 146,69 Q151,73 147,81"
            fill="none"
            stroke="#c94032"
            strokeWidth="6.5"
            strokeDasharray="5 6"
            strokeLinecap="round"
          />
          <path
            d="M136,116 C154,116 154,150 136,150"
            fill="none"
            stroke="#c94032"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M78,108 L78,156 Q78,170 108,170 Q138,170 138,156 L138,108 Z"
            fill="#d95843"
          />
          <rect x="78" y="129" width="60" height="15" fill="#f5e6d3" opacity="0.93" />
          <path
            d="M84,136 L92,131 L100,136 L108,131 L116,136 L124,131 L132,136"
            fill="none"
            stroke="#2d4a3e"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <ellipse cx="108" cy="108" rx="30" ry="8.5" fill="#4f2918" />
          <rect x="93" y="102" width="11" height="7.5" rx="2.5" fill="#fff7eb" />
          <rect x="108" y="104" width="11" height="7.5" rx="2.5" fill="#fff7eb" />
        </g>
      );

    case 'snowflake':
      return (
        <g transform="translate(15, 16)">
          <circle cx="110" cy="110" r="50" fill="#8ce0b3" opacity="0.1" />
          <g stroke="#e6f7ff" strokeWidth="3.4" strokeLinecap="round">
            {[0, 60, 120].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 110 110)`}>
                <line x1="110" y1="58" x2="110" y2="162" />
                <path d="M99,74 L110,84 L121,74" fill="none" />
                <path d="M99,146 L110,136 L121,146" fill="none" />
                <path d="M102,91 L110,98 L118,91" fill="none" stroke="#ffbe55" strokeWidth="2.4" />
                <path d="M102,129 L110,122 L118,129" fill="none" stroke="#ffbe55" strokeWidth="2.4" />
              </g>
            ))}
          </g>
          <circle cx="110" cy="110" r="7.5" fill="#ffbe55" className="twinkle-slow" />
          <circle cx="110" cy="110" r="3.2" fill="#fff9e6" />
        </g>
      );
  }
};

const GiftCardShowcase: React.FC<{
  card: HolidayCardParams;
  serverIsoDate: string;
  shakeTick: number;
  onShake: () => void;
}> = ({ card, serverIsoDate, shakeTick, onShake }) => {
  const verifiedSealDate = resolveVerifiedCardDate(card.date, serverIsoDate);

  return (
    <article
      className={`gift-card-showcase theme-${card.theme} font-${card.font}`}
      aria-label="Christmas Holiday Card Preview"
    >
      {/* Top Seal & Crest Row */}
      <div className="gift-card-top">
        <span className="gift-card-brand">
          <FontAwesomeIcon icon={faGift} />
          <span>Forxé Cozy Cabin</span>
        </span>
        <span className={`gift-card-seal seal-${card.seal}`}>
          <FontAwesomeIcon icon={faCertificate} />
          <span>{verifiedSealDate || 'Verifying...'}</span>
        </span>
      </div>

      {/* Headline */}
      <h2 className="gift-card-headline">{card.title.trim() || 'Merry Christmas'}</h2>

      {/* Interactive Glass Snowglobe */}
      <div className="gift-snowglobe-wrap">
        <svg viewBox="0 0 250 282" className="gift-snowglobe-svg" aria-hidden="true">
          <defs>
            <radialGradient id="giftSkyMidnight" cx="50%" cy="35%" r="68%">
              <stop offset="0%" stopColor="#1e3846" />
              <stop offset="65%" stopColor="#102029" />
              <stop offset="100%" stopColor="#081117" />
            </radialGradient>
            <radialGradient id="giftSkyAurora" cx="45%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#1e5948" />
              <stop offset="52%" stopColor="#1d2b4f" />
              <stop offset="100%" stopColor="#0a1220" />
            </radialGradient>
            <radialGradient id="giftSkyHearth" cx="50%" cy="40%" r="68%">
              <stop offset="0%" stopColor="#5c3322" />
              <stop offset="62%" stopColor="#2e1812" />
              <stop offset="100%" stopColor="#140b09" />
            </radialGradient>
            <linearGradient id="giftBrassGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8c6223" />
              <stop offset="35%" stopColor="#ffd166" />
              <stop offset="70%" stopColor="#c48f36" />
              <stop offset="100%" stopColor="#7a531b" />
            </linearGradient>
            <clipPath id="giftGlobeClip">
              <circle cx="125" cy="125" r="112" />
            </clipPath>
          </defs>

          {/* Outer warm glow */}
          <circle cx="125" cy="125" r="118" fill="#ffbe55" opacity="0.09" />

          <g clipPath="url(#giftGlobeClip)">
            <circle
              cx="125"
              cy="125"
              r="112"
              fill={
                card.sky === 'aurora'
                  ? 'url(#giftSkyAurora)'
                  : card.sky === 'hearth'
                    ? 'url(#giftSkyHearth)'
                    : 'url(#giftSkyMidnight)'
              }
            />
            {card.sky === 'aurora' && (
              <path
                d="M10,74 Q70,38 125,68 T240,54 L240,94 Q170,110 125,84 T10,98 Z"
                fill="#5eead4"
                opacity="0.18"
              />
            )}
            <circle cx="52" cy="64" r="1.5" fill="#ffe8b3" className="twinkle-slow" />
            <circle cx="188" cy="58" r="1.8" fill="#ffe8b3" className="twinkle-fast" />
            <circle cx="164" cy="42" r="1.3" fill="#8ce0b3" />
            <circle cx="84" cy="44" r="1.4" fill="#ffe8b3" />
            <circle cx="204" cy="108" r="1.4" fill="#ffe8b3" className="twinkle-slow" />

            {/* Snowy hills */}
            <path d="M10,200 Q72,186 125,195 Q182,184 240,200 L240,248 L10,248 Z" fill="#ecf2f6" />
            <path d="M10,210 Q125,196 240,210 L240,248 L10,248 Z" fill="#d4e0e8" />

            <SnowglobeArtwork art={card.art} />
          </g>

          <circle
            cx="125"
            cy="125"
            r="112"
            fill="none"
            stroke="rgba(255, 240, 215, 0.42)"
            strokeWidth="2.8"
          />
          <path
            d="M46,82 A90,90 0 0,1 130,26"
            fill="none"
            stroke="rgba(255, 255, 255, 0.34)"
            strokeWidth="5.5"
            strokeLinecap="round"
          />

          {/* Brass collar & walnut pedestal */}
          <rect x="52" y="224" width="146" height="13" rx="5.5" fill="url(#giftBrassGrad)" />
          <path
            d="M40,237 L210,237 L222,272 Q222,278 213,278 L37,278 Q28,278 28,272 Z"
            fill="#4f3122"
            stroke="#291710"
            strokeWidth="2"
          />
          <rect x="84" y="246" width="82" height="19" rx="4.5" fill="url(#giftBrassGrad)" />
          <text
            x="125"
            y="259"
            textAnchor="middle"
            fill="#2b190e"
            fontSize="8.5"
            fontWeight="800"
            letterSpacing="0.9"
            fontFamily="system-ui, sans-serif"
          >
            FORXE 2026
          </text>
        </svg>

        <SnowglobeCanvasOverlay snow={card.snow} shakeTick={shakeTick} />
      </div>

      <button type="button" className="gift-shake-btn" onClick={onShake}>
        <FontAwesomeIcon icon={faWandMagicSparkles} />
        <span>Shake Snowglobe</span>
      </button>

      {/* Card Copy */}
      <div className="gift-card-copy">
        <div className="gift-card-to">
          Dearest <span>{card.to.trim() || 'Cozy Coder'}</span>,
        </div>
        <p className="gift-card-msg">
          “{card.msg.trim() || 'Wishing you warm cocoa, crisp builds, and peaceful snowy nights by the fire.'}”
        </p>
        <div className="gift-card-from">
          Warmly, <span>{card.from.trim() || 'Forxé Cabin'}</span>
        </div>
      </div>
    </article>
  );
};

interface GiftCardPageProps {
  serverIsoDate: string;
  initialReceivedCard: HolidayCardParams | null;
  onBackToCabin: () => void;
  onClearReceivedCard: () => void;
}

export const GiftCardPage: React.FC<GiftCardPageProps> = ({
  serverIsoDate,
  initialReceivedCard,
  onBackToCabin,
  onClearReceivedCard,
}) => {
  const [mode, setMode] = useState<'builder' | 'received'>(
    initialReceivedCard ? 'received' : 'builder'
  );
  const [card, setCard] = useState<HolidayCardParams>(initialReceivedCard ?? DEFAULT_CARD);
  const [copied, setCopied] = useState(false);
  const [shakeTick, setShakeTick] = useState(0);

  useEffect(() => {
    if (initialReceivedCard) {
      setMode('received');
      setCard(initialReceivedCard);
    }
  }, [initialReceivedCard]);

  const updateCard = (patch: Partial<HolidayCardParams>) => {
    setCard((prev) => ({ ...prev, ...patch }));
  };

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams();
    if (card.to.trim()) params.set('to', card.to.trim());
    if (card.from.trim()) params.set('from', card.from.trim());
    if (card.msg.trim()) params.set('msg', card.msg.trim());
    if (card.title.trim() && card.title.trim() !== 'Merry Christmas') {
      params.set('title', card.title.trim());
    }
    params.set('art', card.art);
    params.set('theme', card.theme);
    params.set('sky', card.sky);
    params.set('snow', card.snow);
    params.set('font', card.font);
    params.set('seal', card.seal);
    const sealDate = resolveVerifiedCardDate(card.date, serverIsoDate);
    if (sealDate) {
      params.set('date', sealDate);
    }
    return `${window.location.origin}/gift?${params.toString()}`;
  }, [card, serverIsoDate]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleShake = () => {
    setShakeTick((n) => n + 1);
    cozyAudio.playOrnamentChime(Math.floor(Math.random() * 5)).catch(() => {});
  };

  const handleCreateOwn = () => {
    onClearReceivedCard();
    setMode('builder');
    setCard(DEFAULT_CARD);
  };

  return (
    <main className="gift-page">
      {/* Top Bar */}
      <header className="gift-topbar">
        <div className="gift-topbar-left">
          <span className="gift-topbar-badge">
            <FontAwesomeIcon icon={faGift} />
            <span>Forxé Gift Studio</span>
          </span>
          <span className="gift-topbar-date">
            {serverIsoDate ? `Verified Date: ${serverIsoDate}` : 'Verifying edge date...'}
          </span>
        </div>

        <div className="gift-topbar-actions">
          {mode === 'received' && (
            <button type="button" className="term-btn-primary" onClick={handleCreateOwn}>
              <FontAwesomeIcon icon={faPenToSquare} />
              <span>Create Your Own Card</span>
            </button>
          )}
          <button type="button" className="term-btn-secondary" onClick={onBackToCabin}>
            <FontAwesomeIcon icon={faHouse} />
            <span>Back to Cabin</span>
          </button>
        </div>
      </header>

      {mode === 'received' ? (
        <section className="gift-received-stage">
          <GiftCardShowcase
            card={card}
            serverIsoDate={serverIsoDate}
            shakeTick={shakeTick}
            onShake={handleShake}
          />
          <div className="gift-received-actions">
            <button type="button" className="term-btn-primary" onClick={handleCreateOwn}>
              <FontAwesomeIcon icon={faPenToSquare} />
              <span>Create Your Own Card</span>
            </button>
            <button type="button" className="term-btn-secondary" onClick={onBackToCabin}>
              <FontAwesomeIcon icon={faHouse} />
              <span>Back to Cabin</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="gift-studio-grid">
          {/* Left: Ultra-Flexible Customizer */}
          <div className="gift-customizer-panel">
            <div className="gift-panel-header">
              <h1>Craft a Cozy Christmas Card</h1>
              <p>Customize every detail, shake the snowglobe, and share a personal `/gift` link.</p>
            </div>

            <div className="gift-two-col">
              <div className="term-field-row">
                <label className="hol-label" htmlFor="gift-to">
                  To
                </label>
                <input
                  id="gift-to"
                  type="text"
                  maxLength={40}
                  value={card.to}
                  onChange={(e) => updateCard({ to: e.target.value })}
                  placeholder="Cozy Coder"
                  className="hol-input"
                />
              </div>

              <div className="term-field-row">
                <label className="hol-label" htmlFor="gift-from">
                  From
                </label>
                <input
                  id="gift-from"
                  type="text"
                  maxLength={40}
                  value={card.from}
                  onChange={(e) => updateCard({ from: e.target.value })}
                  placeholder="Your Name"
                  className="hol-input"
                />
              </div>
            </div>

            <div className="term-field-row">
              <label className="hol-label" htmlFor="gift-title">
                Card Headline
              </label>
              <input
                id="gift-title"
                type="text"
                maxLength={48}
                value={card.title}
                onChange={(e) => updateCard({ title: e.target.value })}
                placeholder="Merry Christmas"
                className="hol-input"
              />
              <div className="gift-chip-row">
                {TITLE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`gift-mini-chip ${card.title === preset ? 'is-active' : ''}`}
                    onClick={() => updateCard({ title: preset })}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="term-field-row">
              <div className="term-label-between">
                <label className="hol-label" htmlFor="gift-msg">
                  Christmas Message
                </label>
                <span className="hol-char-count">
                  {card.msg.length}/{MAX_MESSAGE_LEN}
                </span>
              </div>
              <textarea
                id="gift-msg"
                rows={3}
                maxLength={MAX_MESSAGE_LEN}
                value={card.msg}
                onChange={(e) => updateCard({ msg: e.target.value })}
                placeholder="Wishing you warm cocoa, crisp builds, and peaceful snowy nights by the fire."
                className="hol-textarea"
              />
            </div>

            {/* Snowglobe Centerpiece */}
            <div className="term-field-row">
              <span className="hol-label">Snowglobe Centerpiece</span>
              <div className="gift-four-grid">
                {(Object.keys(ART_META) as CardArtId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={`hol-art-btn ${card.art === id ? 'is-active' : ''}`}
                    onClick={() => updateCard({ art: id })}
                  >
                    <FontAwesomeIcon icon={ART_META[id].icon} />
                    <span>{ART_META[id].label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Card Theme */}
            <div className="term-field-row">
              <span className="hol-label">
                <FontAwesomeIcon icon={faPalette} /> Card Palette
              </span>
              <div className="gift-four-grid">
                {(Object.keys(THEME_META) as CardThemeId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={`hol-art-btn ${card.theme === id ? 'is-active' : ''}`}
                    onClick={() => updateCard({ theme: id })}
                  >
                    <span
                      className="gift-swatch"
                      style={{ background: THEME_META[id].swatch }}
                    />
                    <span>{THEME_META[id].label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sky, Snow & Typography */}
            <div className="gift-two-col">
              <div className="term-field-row">
                <span className="hol-label">Globe Sky</span>
                <div className="gift-chip-row">
                  {(Object.keys(SKY_META) as GlobeSkyId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={`gift-mini-chip ${card.sky === id ? 'is-active' : ''}`}
                      onClick={() => updateCard({ sky: id })}
                    >
                      {SKY_META[id]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="term-field-row">
                <span className="hol-label">Snowfall</span>
                <div className="gift-chip-row">
                  {(Object.keys(SNOW_META) as SnowModeId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={`gift-mini-chip ${card.snow === id ? 'is-active' : ''}`}
                      onClick={() => updateCard({ snow: id })}
                    >
                      {SNOW_META[id]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="gift-two-col">
              <div className="term-field-row">
                <span className="hol-label">
                  <FontAwesomeIcon icon={faFont} /> Typography
                </span>
                <div className="gift-chip-row">
                  {(Object.keys(FONT_META) as CardFontId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={`gift-mini-chip ${card.font === id ? 'is-active' : ''}`}
                      onClick={() => updateCard({ font: id })}
                    >
                      {FONT_META[id]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="term-field-row">
                <span className="hol-label">
                  <FontAwesomeIcon icon={faCertificate} /> Date Seal
                </span>
                <div className="gift-chip-row">
                  {(Object.keys(SEAL_META) as CardSealId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={`gift-mini-chip ${card.seal === id ? 'is-active' : ''}`}
                      onClick={() => updateCard({ seal: id })}
                    >
                      {SEAL_META[id]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Shareable /gift URL */}
            <div className="term-share-row">
              <input
                type="text"
                readOnly
                value={shareUrl}
                aria-label="Shareable Christmas card URL"
                className="hol-share-input"
                onFocus={(e) => e.target.select()}
              />
              <button type="button" className="term-btn-primary" onClick={handleCopyLink}>
                <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          {/* Right: Live Card Showcase */}
          <div className="gift-preview-stage">
            <GiftCardShowcase
              card={card}
              serverIsoDate={serverIsoDate}
              shakeTick={shakeTick}
              onShake={handleShake}
            />
          </div>
        </section>
      )}
    </main>
  );
};
