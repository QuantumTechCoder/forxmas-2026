import React, { useState } from 'react';
import type { WeatherMode } from '../audio/cozyAudio';
import { WindowSnowCanvas } from './WindowSnowCanvas';
import { RugFurCanvas } from './RugFurCanvas';

interface CozyCabinSceneProps {
  weather: WeatherMode;
  onCycleWeather: () => void;
  fireOn: boolean;
  onToggleFire: () => void;
  onMugClick: () => void;
  onOrnamentClick: (index: number) => void;
}

const ORNAMENTS = [
  { cx: 560, cy: 396, color: '#ffb347', delay: '0s' },
  { cx: 540, cy: 428, color: '#ff6b6b', delay: '0.4s' },
  { cx: 578, cy: 434, color: '#7ec8a3', delay: '0.8s' },
  { cx: 526, cy: 464, color: '#ffd166', delay: '0.2s' },
  { cx: 558, cy: 460, color: '#d96b43', delay: '1.1s' },
  { cx: 590, cy: 468, color: '#ffb347', delay: '0.6s' },
  { cx: 544, cy: 492, color: '#ff8fa3', delay: '0.9s' },
];

const WEATHER_LABELS: Record<WeatherMode, string> = {
  flurries: '❄️ Gentle Flurries',
  blizzard: '🌨️ Heavy Blizzard',
  clear: '✨ Clear Starry Night',
};

// Perspective keyboard keycap rows on the desk facing the window
const KEYBOARD_ROWS = [
  { y: 538, cols: 11, xStart: 279, w: 10.5, gap: 1.8, accentFirst: true },
  { y: 546, cols: 11, xStart: 277, w: 10.8, gap: 1.8, accentLast: true },
  { y: 554, cols: 10, xStart: 275, w: 11.8, gap: 2.0 },
];

export const CozyCabinScene: React.FC<CozyCabinSceneProps> = ({
  weather,
  onCycleWeather,
  fireOn,
  onToggleFire,
  onMugClick,
  onOrnamentClick,
}) => {
  const [steamBoostKey, setSteamBoostKey] = useState(0);
  const [poppedOrnament, setPoppedOrnament] = useState<number | null>(null);
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const [blindClosed, setBlindClosed] = useState(false);

  const handleWindowWheel = (e: React.WheelEvent) => {
    if (e.deltaY > 0) {
      setBlindClosed(true);
    } else if (e.deltaY < 0) {
      setBlindClosed(false);
    }
  };

  const handleMugPress = () => {
    setSteamBoostKey((k) => k + 1);
    onMugClick();
  };

  const handleOrnamentPress = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setPoppedOrnament(idx);
    onOrnamentClick(idx);
    window.setTimeout(() => {
      setPoppedOrnament((curr) => (curr === idx ? null : curr));
    }, 520);
  };

  return (
    <div className="cabin-stage">
      <svg
        className="cabin-svg"
        viewBox="0 0 1440 1020"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Forxé Cozy Cabin interactive 3D holiday room"
      >
        <defs>
          {/* Subtle organic surface grain */}
          <filter id="subtleGrain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="mono" />
            <feComponentTransfer in="mono" result="faint">
              <feFuncA type="linear" slope="0.045" />
            </feComponentTransfer>
            <feBlend mode="overlay" in="SourceGraphic" in2="faint" />
          </filter>

          {/* Ambient warm fireplace floor glow */}
          <radialGradient id="fireFloorGlow" cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#ffb347" stopOpacity="0.52" />
            <stop offset="40%" stopColor="#d96b43" stopOpacity="0.25" />
            <stop offset="76%" stopColor="#8a3c20" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#161110" stopOpacity="0" />
          </radialGradient>

          {/* Fireplace inner glow */}
          <radialGradient id="fireboxGlow" cx="50%" cy="72%" r="62%">
            <stop offset="0%" stopColor="#ffe194" stopOpacity="0.98" />
            <stop offset="45%" stopColor="#d96b43" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#170f0c" stopOpacity="0" />
          </radialGradient>

          {/* Room wall & lighting gradients */}
          <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e1614" />
            <stop offset="65%" stopColor="#191210" />
            <stop offset="100%" stopColor="#140e0d" />
          </linearGradient>

          <radialGradient id="wallFireWarmth" cx="65%" cy="55%" r="48%">
            <stop offset="0%" stopColor="#ffb347" stopOpacity="0.16" />
            <stop offset="55%" stopColor="#d96b43" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#161110" stopOpacity="0" />
          </radialGradient>

          {/* Wall-to-wall plush cat-fur rug gradient */}
          <linearGradient id="catFurRugGrad" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor="#cbb6a0" />
            <stop offset="45%" stopColor="#dfd0be" />
            <stop offset="100%" stopColor="#bfa890" />
          </linearGradient>

          {/* Subtle knit stitch texture pattern */}
          <pattern id="knitPattern" width="14" height="11" patternUnits="userSpaceOnUse">
            <path d="M1,2 L7,8 L13,2" fill="none" stroke="#a68e75" strokeWidth="1.2" opacity="0.4" />
            <path d="M1,8 L7,14 L13,8" fill="none" stroke="#f7ece0" strokeWidth="1" opacity="0.32" />
          </pattern>

          {/* Cozy cat-fur chair gradient */}
          <linearGradient id="catChairFur" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#f5e9db" />
            <stop offset="55%" stopColor="#e3d2bf" />
            <stop offset="100%" stopColor="#c4af99" />
          </linearGradient>

          {/* Window moonlight spill */}
          <linearGradient id="windowMoonSpill" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stopColor="#9ec2f5" stopOpacity="0.15" />
            <stop offset="65%" stopColor="#7ba4de" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#7ba4de" stopOpacity="0" />
          </linearGradient>

          {/* 3D Desk wood gradients */}
          <linearGradient id="deskTopGrad" x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor="#6f4635" />
            <stop offset="48%" stopColor="#5b382a" />
            <stop offset="100%" stopColor="#472b20" />
          </linearGradient>

          <linearGradient id="deskFrontGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f3023" />
            <stop offset="100%" stopColor="#321e16" />
          </linearGradient>

          {/* 3D CRT Monitor gradients */}
          <linearGradient id="crtRearGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b3a494" />
            <stop offset="100%" stopColor="#85786a" />
          </linearGradient>

          <linearGradient id="crtFaceGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#dfd3c5" />
            <stop offset="100%" stopColor="#b8a998" />
          </linearGradient>

          {/* 3D Mug shading */}
          <linearGradient id="mugGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e8825a" />
            <stop offset="45%" stopColor="#d96b43" />
            <stop offset="100%" stopColor="#964225" />
          </linearGradient>

          {/* 3D Stone shading */}
          <linearGradient id="stoneGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4e3d38" />
            <stop offset="100%" stopColor="#322623" />
          </linearGradient>

          <linearGradient id="hearthTopGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4d3c37" />
            <stop offset="100%" stopColor="#614c46" />
          </linearGradient>

          {/* Window clip path */}
          <clipPath id="windowPaneClip">
            <rect x="211" y="92" width="278" height="274" rx="8" />
          </clipPath>

          {/* Wall-to-wall floor rug clip path */}
          <clipPath id="floorRugClip">
            <polygon points="44,610 1440,610 1440,1020 0,1020 0,665" />
          </clipPath>

          {/* Soft glow filter */}
          <filter id="warmGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#090605" floodOpacity="0.65" />
          </filter>
        </defs>

        {/* ================= 3D ROOM ARCHITECTURE (TALLER HEIGHT) ================= */}
        {/* Back wall */}
        <rect x="0" y="0" width="1440" height="610" fill="url(#wallGrad)" />

        {/* Subtle warm ambient bounce on wall when fire is on */}
        {fireOn && <rect x="420" y="60" width="950" height="550" fill="url(#wallFireWarmth)" pointerEvents="none" />}

        {/* Left corner return wall for 3D cabin depth */}
        <polygon points="0,0 44,26 44,610 0,665" fill="#17110f" />
        <line x1="44" y1="26" x2="44" y2="610" stroke="#2c1f1b" strokeWidth="2.5" />

        {/* Subtle vertical timber wall planks */}
        <g stroke="#251a17" strokeWidth="2" opacity="0.55">
          <line x1="160" y1="26" x2="160" y2="610" />
          <line x1="560" y1="26" x2="560" y2="610" />
          <line x1="740" y1="26" x2="740" y2="610" />
          <line x1="1140" y1="26" x2="1140" y2="610" />
          <line x1="1300" y1="26" x2="1300" y2="610" />
        </g>

        {/* 3D Ceiling beam with underside bevel */}
        <rect x="0" y="0" width="1440" height="28" fill="#261a16" />
        <polygon points="0,28 1440,28 1440,42 0,42" fill="#1b120f" />
        <line x1="0" y1="28" x2="1440" y2="28" stroke="#3b2922" strokeWidth="1.5" />

        {/* Cozy wainscoting & 3D baseboard */}
        <rect x="44" y="530" width="1396" height="80" fill="#1f1512" />
        <line x1="44" y1="530" x2="1440" y2="530" stroke="#382721" strokeWidth="3" />
        <rect x="44" y="598" width="1396" height="12" fill="#2b1d18" />
        <line x1="44" y1="610" x2="1440" y2="610" stroke="#110b09" strokeWidth="3" />

        {/* ================= WALL-TO-WALL FULL-FLOOR CAT-FUR & KNIT RUG ================= */}
        <g aria-label="Wall-to-wall realistic fluffy cat-fur rug with hand-knit cat motifs">
          {/* Realistic silky long-pile fluffy cat-fur canvas */}
          <g clipPath="url(#floorRugClip)">
            <foreignObject x="0" y="610" width="1440" height="410">
              <RugFurCanvas weather={weather} />
            </foreignObject>
          </g>

          {/* Subtle room perimeter pine-green & terracotta hand-knit border */}
          <polyline
            points="16,1004 54,622 1424,622 1424,1004 16,1004"
            fill="none"
            stroke="#2d4a3e"
            strokeWidth="10"
            opacity="0.72"
          />
          <polyline
            points="28,994 64,630 1412,630 1412,994 28,994"
            fill="none"
            stroke="#d96b43"
            strokeWidth="3"
            strokeDasharray="10 7"
            opacity="0.75"
          />
        </g>

        {/* ================= AMBIENT LIGHTS ON WALL-TO-WALL RUG ================= */}
        <polygon
          points="211,374 489,374 620,820 80,820"
          fill="url(#windowMoonSpill)"
          opacity={blindClosed ? 0.15 : 1}
          style={{ transition: 'opacity 0.7s ease' }}
          pointerEvents="none"
        />

        <g
          className={`fire-floor-glow ${fireOn ? 'is-on' : 'is-off'}`}
          pointerEvents="none"
        >
          <ellipse cx="930" cy="760" rx="410" ry="175" fill="url(#fireFloorGlow)" />
        </g>

        {/* ================= 1. RAISED PANED CABIN WINDOW (ABOVE DESK) ================= */}
        <g
          className="interactive-zone"
          onClick={onCycleWeather}
          onWheel={handleWindowWheel}
          onMouseEnter={() => setHoveredZone('window')}
          onMouseLeave={() => setHoveredZone(null)}
          role="button"
          tabIndex={0}
          aria-label={`Cabin window, current weather: ${WEATHER_LABELS[weather]}, blind ${blindClosed ? 'closed' : 'open'}. Click to cycle weather or scroll to toggle blind.`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onCycleWeather();
            }
          }}
        >
          {/* Outer casing shadow */}
          <rect x="189" y="76" width="326" height="310" rx="12" fill="#0b0706" opacity="0.65" />

          {/* Outer wooden window casing */}
          <rect x="195" y="78" width="310" height="298" rx="10" fill="#4f3327" stroke="#362219" strokeWidth="2" />
          {/* 3D recessed inner jambs */}
          <polygon points="203,86 211,92 211,366 203,372" fill="#2d1c15" />
          <polygon points="497,86 489,92 489,366 497,372" fill="#5e3e30" />
          <polygon points="203,86 497,86 489,92 211,92" fill="#251610" />

          {/* Animated Canvas Snow & Starry Sky */}
          <g clipPath="url(#windowPaneClip)">
            <foreignObject x="211" y="92" width="278" height="274">
              <WindowSnowCanvas weather={weather} />
            </foreignObject>
            <polygon
              points="211,92 315,92 242,366 211,366"
              fill="#ffffff"
              opacity="0.045"
              pointerEvents="none"
            />
          </g>

          {/* 3D Window mullions / panes */}
          <line x1="350" y1="92" x2="350" y2="366" stroke="#4a3025" strokeWidth="9" />
          <line x1="211" y1="229" x2="489" y2="229" stroke="#4a3025" strokeWidth="9" />
          <line x1="352" y1="92" x2="352" y2="366" stroke="#694637" strokeWidth="2" opacity="0.65" />
          <line x1="211" y1="226" x2="489" y2="226" stroke="#694637" strokeWidth="2" opacity="0.65" />

          {/* Snow resting on outer sill corners */}
          <path
            d="M213,361 Q250,353 288,361 Q318,365 345,361 L345,366 L213,366 Z"
            fill="#dce7f5"
            opacity="0.88"
          />
          <path
            d="M355,361 Q390,352 428,360 Q458,365 487,361 L487,366 L355,366 Z"
            fill="#dce7f5"
            opacity="0.88"
          />

          {/* Animated Cozy Window Blind Banner (scroll down to close, scroll up to open) */}
          <g clipPath="url(#windowPaneClip)" pointerEvents="none">
            <g className={`window-blind ${blindClosed ? 'is-closed' : 'is-open'}`}>
              {/* Woven linen fabric banner */}
              <rect x="211" y="92" width="278" height="274" fill="#d9c6b0" />
              {/* Subtle fabric weave horizontal pleats */}
              <g stroke="#bfa990" strokeWidth="1.2" opacity="0.55">
                <line x1="211" y1="122" x2="489" y2="122" />
                <line x1="211" y1="152" x2="489" y2="152" />
                <line x1="211" y1="182" x2="489" y2="182" />
                <line x1="211" y1="212" x2="489" y2="212" />
                <line x1="211" y1="242" x2="489" y2="242" />
                <line x1="211" y1="272" x2="489" y2="272" />
                <line x1="211" y1="302" x2="489" y2="302" />
              </g>
              {/* Cozy holiday pine-green & terracotta trim near bottom hem */}
              <rect x="211" y="330" width="278" height="14" fill="#2d4a3e" opacity="0.9" />
              <line
                x1="211"
                y1="337"
                x2="489"
                y2="337"
                stroke="#d96b43"
                strokeWidth="3"
                strokeDasharray="8 6"
                opacity="0.88"
              />
              {/* Bottom wooden batten / slat */}
              <rect x="211" y="356" width="278" height="10" rx="2" fill="#5c392b" />
              <line x1="211" y1="356" x2="489" y2="356" stroke="#784d3b" strokeWidth="1.5" />
            </g>
          </g>

          {/* Top roller valance bar */}
          <rect x="208" y="88" width="284" height="10" rx="4" fill="#543427" />

          {/* Blind pull cord (sways 0.5cm at 2x rug-fur speed in Heavy Blizzard) */}
          <g
            className={`blind-cord ${weather === 'blizzard' ? 'is-swaying' : ''}`}
            pointerEvents="none"
          >
            <line x1="478" y1="96" x2="478" y2="242" stroke="#e8d2b8" strokeWidth="2.2" strokeLinecap="round" />
            {/* Cute wooden pull tassel */}
            <ellipse cx="478" cy="247" rx="4.5" ry="6.5" fill="#6b4432" stroke="#3b2319" strokeWidth="1" />
            <circle cx="478" cy="241" r="2.2" fill="#d96b43" />
          </g>

          {/* 3D Protruding Window Sill */}
          <polygon points="184,368 516,368 526,384 174,384" fill="#6b4738" />
          <rect x="174" y="384" width="352" height="14" rx="4" fill="#4b3024" />
          <polygon points="178,398 522,398 516,408 184,408" fill="#0d0807" opacity="0.55" />

          {/* Cute pine garland over window */}
          <path
            d="M190,80 Q270,104 350,78 Q430,104 510,80"
            fill="none"
            stroke="#243d33"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <path
            d="M190,80 Q270,104 350,78 Q430,104 510,80"
            fill="none"
            stroke="#375c4d"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="6 10"
          />
          <circle cx="234" cy="88" r="4" fill="#ffb347" className="twinkle-slow" />
          <circle cx="294" cy="90" r="4" fill="#d96b43" />
          <circle cx="350" cy="78" r="5" fill="#ffb347" className="twinkle-fast" />
          <circle cx="406" cy="90" r="4" fill="#d96b43" />
          <circle cx="466" cy="88" r="4" fill="#ffb347" className="twinkle-slow" />

          {/* Show weather status badge ONLY when hovering over the window */}
          {hoveredZone === 'window' && (
            <g className="zone-pill" transform="translate(350, 56)">
              <rect x="-82" y="-14" width="164" height="26" rx="13" fill="#161110" fillOpacity="0.88" stroke="#ffb347" strokeOpacity="0.45" />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fill="#f5e6d3"
                fontSize="12"
                fontWeight="600"
                fontFamily="system-ui, sans-serif"
              >
                {WEATHER_LABELS[weather]}
              </text>
            </g>
          )}
        </g>

        {/* ================= 2. 3D WOODEN CODER DESK (FACING THE WINDOW) ================= */}
        <g>
          {/* Under-desk shadow on cat-fur rug */}
          <polygon points="118,708 618,708 654,764 84,764" fill="#0a0605" opacity="0.48" />

          {/* Back legs */}
          <rect x="144" y="544" width="16" height="172" rx="3" fill="#241510" />
          <rect x="578" y="544" width="16" height="172" rx="3" fill="#241510" />

          {/* Under-desk apron & drawer */}
          <polygon points="94,616 638,616 632,658 100,658" fill="#352018" />
          <rect x="134" y="624" width="150" height="24" rx="4" fill="#42281e" stroke="#241510" strokeWidth="2" />
          <circle cx="209" cy="636" r="4" fill="#ffb347" opacity="0.85" />

          {/* Front legs */}
          <rect x="100" y="616" width="22" height="148" rx="4" fill="#462b20" />
          <rect x="612" y="616" width="22" height="148" rx="4" fill="#462b20" />

          {/* 3D Perspective Desktop Surface */}
          <polygon
            points="122,494 616,494 646,598 88,598"
            fill="url(#deskTopGrad)"
            filter="url(#subtleGrain)"
          />
          <g stroke="#3d241a" strokeWidth="1.2" opacity="0.35">
            <line x1="188" y1="494" x2="166" y2="598" />
            <line x1="288" y1="494" x2="280" y2="598" />
            <line x1="398" y1="494" x2="406" y2="598" />
            <line x1="513" y1="494" x2="536" y2="598" />
          </g>

          {/* Front beveled tabletop thickness */}
          <rect x="88" y="598" width="558" height="18" rx="4" fill="url(#deskFrontGrad)" />
          <line x1="88" y1="598" x2="646" y2="598" stroke="#855642" strokeWidth="2" />
        </g>

        {/* Perspective Desk Mat (Pine Green) */}
        <polygon
          points="248,530 472,530 482,586 238,586"
          fill="#264036"
          stroke="#36594b"
          strokeWidth="1.5"
        />

        {/* ================= PLACEHOLDER ZONE: FIXED 3D RETRO CRT MONITOR ================= */}
        <g aria-label="Turned-off retro computer monitor on the desk">
          {/* Monitor shadow on desk */}
          <ellipse cx="356" cy="518" rx="64" ry="10" fill="#1b100c" opacity="0.55" />
          {/* Swivel base & neck */}
          <ellipse cx="356" cy="514" rx="34" ry="8" fill="#7a6d61" />
          <rect x="340" y="495" width="32" height="19" fill="#63584e" />

          {/* Unified tapered 3D rear cathode housing (no corner mismatch!) */}
          <path
            d="M288,396 Q298,380 318,380 L402,380 Q416,380 426,392 L438,408 L438,480 L414,496 L288,496 Z"
            fill="url(#crtRearGrad)"
          />
          {/* Subtle side cooling vents on CRT rear */}
          <g stroke="#5e5348" strokeWidth="2" opacity="0.6">
            <line x1="426" y1="418" x2="434" y2="414" />
            <line x1="426" y1="426" x2="434" y2="422" />
            <line x1="426" y1="434" x2="434" y2="430" />
            <line x1="426" y1="442" x2="434" y2="438" />
          </g>

          {/* Clean rounded 3D CRT front bezel */}
          <rect x="278" y="392" width="148" height="106" rx="11" fill="url(#crtFaceGrad)" stroke="#a39585" strokeWidth="1.5" />
          {/* Inner recessed bezel */}
          <rect x="288" y="402" width="128" height="84" rx="8" fill="#8f8172" />
          {/* Dark turned-off glass screen */}
          <rect x="292" y="406" width="120" height="76" rx="6" fill="#13100f" />
          {/* Curved glass highlight */}
          <path
            d="M298,412 Q326,410 358,412 L310,476 Q298,476 298,464 Z"
            fill="#ffffff"
            opacity="0.055"
          />
          {/* Unlit power LED */}
          <circle cx="408" cy="492" r="2.6" fill="#3a312c" />
        </g>

        {/* ================= CLEARLY VISIBLE 3D MECHANICAL KEYBOARD & MOUSE ================= */}
        <g aria-label="Mechanical keyboard and mouse on the desk">
          <polygon points="268,538 424,538 430,580 262,580" fill="#13211c" opacity="0.65" />
          <polygon points="270,535 420,535 426,572 264,572" fill="#d9cebf" />
          <rect x="264" y="572" width="162" height="6" rx="2" fill="#9c8f80" />
          <polygon points="275,538 415,538 420,569 270,569" fill="#2c221e" />

          {KEYBOARD_ROWS.map((row, rIdx) =>
            Array.from({ length: row.cols }).map((_, cIdx) => {
              const x = row.xStart + cIdx * (row.w + row.gap);
              const isAccent =
                (row.accentFirst && cIdx === 0) || (row.accentLast && cIdx === row.cols - 1);
              return (
                <g key={`${rIdx}-${cIdx}`}>
                  <rect
                    x={x}
                    y={row.y + 1.5}
                    width={row.w}
                    height="5.5"
                    rx="1.2"
                    fill={isAccent ? '#9e4526' : '#a89c8e'}
                  />
                  <rect
                    x={x}
                    y={row.y}
                    width={row.w}
                    height="4.5"
                    rx="1.2"
                    fill={isAccent ? '#d96b43' : '#f2e8da'}
                  />
                </g>
              );
            })
          )}
          <rect x="273" y="563" width="16" height="5" rx="1.2" fill="#d96b43" />
          <rect x="292" y="563" width="16" height="5" rx="1.2" fill="#f2e8da" />
          <rect x="311" y="563" width="64" height="5" rx="1.2" fill="#f2e8da" />
          <rect x="378" y="563" width="16" height="5" rx="1.2" fill="#f2e8da" />
          <rect x="397" y="563" width="19" height="5" rx="1.2" fill="#d96b43" />

          {/* 3D Mouse */}
          <ellipse cx="449" cy="560" rx="12" ry="15" fill="#13211c" opacity="0.55" />
          <rect x="437" y="543" width="22" height="30" rx="10" fill="#e8ddd0" />
          <rect x="446" y="548" width="4" height="7" rx="2" fill="#d96b43" />
        </g>

        {/* ================= STEAMING CERAMIC MUG (3D & CLICKABLE) ================= */}
        <g
          className="interactive-zone"
          onClick={handleMugPress}
          onMouseEnter={() => setHoveredZone('mug')}
          onMouseLeave={() => setHoveredZone(null)}
          role="button"
          tabIndex={0}
          aria-label="Steaming ceramic mug. Click to refill steam and hear a ceramic clink."
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleMugPress();
            }
          }}
        >
          <ellipse cx="180" cy="566" rx="25" ry="8" fill="#1e110c" opacity="0.6" />

          <g key={steamBoostKey} className="mug-steam-group" pointerEvents="none">
            <path
              className="steam-path steam-1"
              d="M166,516 C160,502 174,492 166,476 C160,464 172,454 166,442"
              fill="none"
              stroke="#f5e6d3"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              className="steam-path steam-2"
              d="M178,514 C184,500 170,488 180,472 C186,460 174,448 180,434"
              fill="none"
              stroke="#f5e6d3"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              className="steam-path steam-3"
              d="M188,516 C184,504 194,494 188,480"
              fill="none"
              stroke="#ffb347"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.75"
            />
          </g>

          <path
            d="M195,534 C209,534 209,556 195,556"
            fill="none"
            stroke="#c45934"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M156,526 L156,558 Q156,568 176,568 Q196,568 196,558 L196,526 Z"
            fill="url(#mugGrad)"
          />
          <ellipse cx="176" cy="526" rx="20" ry="6.5" fill="#f5e6d3" />
          <ellipse cx="176" cy="527" rx="16" ry="4.5" fill="#4a281a" />
          <ellipse cx="173" cy="526" rx="7" ry="1.8" fill="#70422d" opacity="0.6" />
          <path
            d="M176,553 C176,553 169,548 169,544 C169,541.5 172.5,540.5 176,543.5 C179.5,540.5 183,541.5 183,544 C183,548 176,553 176,553 Z"
            fill="#f5e6d3"
            opacity="0.92"
          />

          {hoveredZone === 'mug' && (
            <g transform="translate(176, 502)">
              <rect x="-54" y="-12" width="108" height="22" rx="11" fill="#161110" fillOpacity="0.88" stroke="#d96b43" strokeOpacity="0.6" />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fill="#f5e6d3"
                fontSize="11"
                fontWeight="600"
                fontFamily="system-ui, sans-serif"
              >
                ☕ Refill Steam
              </text>
            </g>
          )}
        </g>

        {/* ================= SMALL DESK CHRISTMAS TREE (3D & CLICKABLE ORNAMENTS) ================= */}
        <g
          onMouseEnter={() => setHoveredZone('tree')}
          onMouseLeave={() => setHoveredZone(null)}
        >
          <ellipse cx="564" cy="542" rx="44" ry="11" fill="#1e110c" opacity="0.55" />

          <path
            d="M537,512 L543,540 Q560,545 577,540 L583,512 Z"
            fill="url(#mugGrad)"
          />
          <ellipse cx="560" cy="512" rx="25" ry="6.5" fill="#e67e55" />
          <ellipse cx="560" cy="512" rx="20" ry="4.5" fill="#2b1b15" />

          <path d="M560,442 L502,506 Q560,518 618,506 Z" fill="#21382e" />
          <path d="M560,406 L512,474 Q560,484 608,474 Z" fill="#2a473b" />
          <path d="M560,372 L523,436 Q560,444 597,436 Z" fill="#35594a" />
          <path d="M560,372 L523,436 L540,438 Z" fill="#467360" opacity="0.45" />

          <g transform="translate(560, 366)" filter="url(#warmGlow)">
            <polygon
              points="0,-13 3.5,-4 13,-4 5.5,2 8.5,11 0,5.5 -8.5,11 -5.5,2 -13,-4 -3.5,-4"
              fill="#ffb347"
              className="twinkle-slow"
            />
          </g>

          {ORNAMENTS.map((orn, idx) => {
            const isPopped = poppedOrnament === idx;
            return (
              <g
                key={idx}
                className="ornament-btn"
                onClick={(e) => handleOrnamentPress(idx, e)}
                role="button"
                tabIndex={0}
                aria-label={`Christmas tree ornament ${idx + 1}. Click to play chime.`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPoppedOrnament(idx);
                    onOrnamentClick(idx);
                    window.setTimeout(() => setPoppedOrnament(null), 520);
                  }
                }}
              >
                <circle cx={orn.cx} cy={orn.cy} r="13" fill="transparent" />
                <circle
                  cx={orn.cx}
                  cy={orn.cy}
                  r={isPopped ? 12 : 7}
                  fill={orn.color}
                  opacity={isPopped ? 0.58 : 0.25}
                  style={{ transition: 'r 0.2s ease, opacity 0.2s ease' }}
                />
                <circle
                  cx={orn.cx}
                  cy={orn.cy}
                  r={isPopped ? 6.5 : 4.5}
                  fill={orn.color}
                  className="ornament-twinkle"
                  style={{ animationDelay: orn.delay, transition: 'r 0.2s ease' }}
                />
              </g>
            );
          })}

          {hoveredZone === 'tree' && (
            <g transform="translate(560, 340)">
              <rect x="-66" y="-12" width="132" height="22" rx="11" fill="#161110" fillOpacity="0.88" stroke="#ffb347" strokeOpacity="0.5" />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fill="#f5e6d3"
                fontSize="11"
                fontWeight="600"
                fontFamily="system-ui, sans-serif"
              >
                🎄 Click Ornaments
              </text>
            </g>
          )}
        </g>

        {/* ================= REALISTIC 3D WOODEN CHAIR FACING THE PC ================= */}
        <g aria-label="Realistic wooden cabin chair facing the computer desk with plush cat-fur seat cushion">
          {/* Chair floor shadow */}
          <ellipse cx="362" cy="836" rx="86" ry="22" fill="#0d0807" opacity="0.45" />

          {/* Far wooden legs (closer to the desk, facing the PC) */}
          <rect x="308" y="692" width="12" height="106" rx="3" fill="#361f16" />
          <rect x="404" y="692" width="12" height="106" rx="3" fill="#361f16" />
          <line x1="314" y1="762" x2="410" y2="762" stroke="#301b13" strokeWidth="5.5" strokeLinecap="round" />

          {/* Solid wooden seat frame (receding toward the desk!) */}
          <polygon points="300,678 424,678 438,712 286,712" fill="#593729" />
          <rect x="286" y="712" width="152" height="11" rx="3" fill="#3e251b" />

          {/* Plush Fluffy Cat-Fur Seat Cushion (resting on the wooden seat facing the PC) */}
          <g>
            <ellipse cx="362" cy="696" rx="66" ry="18" fill="#a89179" />
            <ellipse cx="362" cy="689" rx="66" ry="17" fill="url(#catChairFur)" />
            <g strokeLinecap="round" fill="none">
              <path d="M298,690 Q294,682 302,677" stroke="#f7ede0" strokeWidth="3" />
              <path d="M312,684 Q314,675 322,672" stroke="#ead8c3" strokeWidth="2.8" />
              <path d="M332,680 Q336,671 344,669" stroke="#f7ede0" strokeWidth="3" />
              <path d="M354,679 Q359,670 366,669" stroke="#d9c4aa" strokeWidth="2.8" />
              <path d="M376,680 Q381,671 388,670" stroke="#f7ede0" strokeWidth="3" />
              <path d="M398,684 Q403,675 409,673" stroke="#ead8c3" strokeWidth="2.8" />
              <path d="M416,690 Q422,682 426,678" stroke="#f7ede0" strokeWidth="3" />
            </g>
            <g stroke="#b8a188" strokeWidth="1.5" strokeLinecap="round" opacity="0.65">
              <path d="M324,688 Q334,683 344,688" />
              <path d="M352,685 Q364,680 376,685" />
              <path d="M384,689 Q394,684 404,689" />
            </g>
          </g>

          {/* Near wooden legs & stretchers (viewer side) */}
          <rect x="292" y="718" width="13" height="114" rx="3" fill="#4f3124" />
          <rect x="419" y="718" width="13" height="114" rx="3" fill="#4f3124" />
          <line x1="298" y1="786" x2="314" y2="762" stroke="#452a1f" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="425" y1="786" x2="410" y2="762" stroke="#452a1f" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="298" y1="794" x2="426" y2="794" stroke="#482c20" strokeWidth="6" strokeLinecap="round" />

          {/* Wooden Spindle Backrest on the VIEWER side (so the chair faces the PC!) */}
          <g filter="url(#softShadow)">
            {/* Left & right wooden stiles rising from the near edge of the seat */}
            <rect x="292" y="630" width="12" height="88" rx="4" fill="#4c2f22" />
            <rect x="420" y="630" width="12" height="88" rx="4" fill="#4c2f22" />
            {/* Vertical wooden spindles (cushion peeks naturally behind them!) */}
            <rect x="319" y="637" width="6.5" height="77" rx="3" fill="#5e3b2b" />
            <rect x="339" y="635" width="6.5" height="79" rx="3" fill="#5e3b2b" />
            <rect x="358.5" y="634" width="6.5" height="80" rx="3" fill="#5e3b2b" />
            <rect x="378" y="635" width="6.5" height="79" rx="3" fill="#5e3b2b" />
            <rect x="398" y="637" width="6.5" height="77" rx="3" fill="#5e3b2b" />
            {/* Curved wooden crest rail (below desk edge so keyboard stays 100% visible) */}
            <path
              d="M286,632 Q362,620 438,632 L436,645 Q362,634 288,645 Z"
              fill="#694332"
              stroke="#3b2319"
              strokeWidth="1.5"
            />
            <path d="M288,632 Q362,621 436,632" fill="none" stroke="#855642" strokeWidth="1.8" opacity="0.7" />
          </g>
        </g>

        {/* ================= 3. 3D BRICK/STONE FIREPLACE (CENTER-RIGHT) ================= */}
        <g
          className="interactive-zone"
          onClick={onToggleFire}
          onMouseEnter={() => setHoveredZone('fireplace')}
          onMouseLeave={() => setHoveredZone(null)}
          role="button"
          tabIndex={0}
          aria-label={`Stone fireplace, fire is ${fireOn ? 'on' : 'off'}. Click to toggle fire.`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onToggleFire();
            }
          }}
        >
          {/* Ambient shadow behind fireplace */}
          <rect x="765" y="348" width="338" height="270" rx="8" fill="#0b0706" opacity="0.55" />

          {/* Chimney breast */}
          <rect x="819" y="42" width="222" height="294" fill="#2a201d" />
          <g stroke="#1b1412" strokeWidth="2">
            <rect x="827" y="54" width="66" height="32" rx="5" fill="url(#stoneGrad)" />
            <rect x="899" y="54" width="76" height="32" rx="5" fill="url(#stoneGrad)" />
            <rect x="981" y="54" width="52" height="32" rx="5" fill="url(#stoneGrad)" />
            <rect x="827" y="92" width="90" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="923" y="92" width="54" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="983" y="92" width="50" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="827" y="132" width="56" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="889" y="132" width="84" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="979" y="132" width="54" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="827" y="172" width="78" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="911" y="172" width="64" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="981" y="172" width="52" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="827" y="212" width="62" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="895" y="212" width="82" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="983" y="212" width="50" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="827" y="252" width="86" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="919" y="252" width="114" height="34" rx="5" fill="url(#stoneGrad)" />
            <rect x="827" y="292" width="102" height="32" rx="5" fill="url(#stoneGrad)" />
            <rect x="935" y="292" width="98" height="32" rx="5" fill="url(#stoneGrad)" />
          </g>

          {/* Main fireplace stone body */}
          <rect x="773" y="356" width="314" height="256" rx="6" fill="#2c211e" filter="url(#softShadow)" />

          {/* Stone surround bricks */}
          <g stroke="#1c1412" strokeWidth="2">
            <rect x="783" y="376" width="60" height="42" rx="6" fill="url(#stoneGrad)" />
            <rect x="783" y="424" width="60" height="44" rx="6" fill="url(#stoneGrad)" />
            <rect x="783" y="474" width="60" height="42" rx="6" fill="url(#stoneGrad)" />
            <rect x="783" y="522" width="60" height="42" rx="6" fill="url(#stoneGrad)" />
            <rect x="783" y="570" width="60" height="38" rx="6" fill="url(#stoneGrad)" />
            <rect x="1017" y="376" width="60" height="42" rx="6" fill="url(#stoneGrad)" />
            <rect x="1017" y="424" width="60" height="44" rx="6" fill="url(#stoneGrad)" />
            <rect x="1017" y="474" width="60" height="42" rx="6" fill="url(#stoneGrad)" />
            <rect x="1017" y="522" width="60" height="42" rx="6" fill="url(#stoneGrad)" />
            <rect x="1017" y="570" width="60" height="38" rx="6" fill="url(#stoneGrad)" />
            <rect x="849" y="376" width="52" height="40" rx="6" fill="url(#stoneGrad)" />
            <rect x="905" y="376" width="50" height="40" rx="6" fill="url(#stoneGrad)" />
            <rect x="959" y="376" width="52" height="40" rx="6" fill="url(#stoneGrad)" />
          </g>

          {/* 3D Recessed Firebox */}
          <path
            d="M849,610 L849,446 Q849,424 873,424 L987,424 Q1011,424 1011,446 L1011,610 Z"
            fill="#110b09"
          />
          <polygon points="849,446 871,458 871,584 849,610" fill="#1e1411" />
          <polygon points="1011,446 989,458 989,584 1011,610" fill="#1e1411" />
          <rect x="871" y="438" width="118" height="146" fill="#170f0d" />
          <g stroke="#291c18" strokeWidth="1.5" opacity="0.65">
            <line x1="871" y1="470" x2="989" y2="470" />
            <line x1="871" y1="504" x2="989" y2="504" />
            <line x1="871" y1="538" x2="989" y2="538" />
            <line x1="871" y1="572" x2="989" y2="572" />
          </g>
          <polygon points="871,584 989,584 1011,610 849,610" fill="#221714" />

          {fireOn && (
            <ellipse cx="930" cy="554" rx="82" ry="68" fill="url(#fireboxGlow)" className="fire-pulse" />
          )}

          {/* 3D Firewood logs */}
          <g>
            <rect x="879" y="574" width="106" height="20" rx="9" fill="#3a2219" transform="rotate(-4 932 584)" />
            <rect x="871" y="584" width="114" height="21" rx="9" fill="#523224" transform="rotate(4 928 594)" />
            <ellipse cx="877" cy="590" rx="8" ry="10" fill="#78503c" />
            <ellipse cx="877" cy="590" rx="4" ry="5.5" fill="#5e3c2c" />
            <ellipse cx="983" cy="581" rx="7" ry="9" fill="#704a37" />
            {fireOn && (
              <g className="fire-pulse">
                <ellipse cx="930" cy="602" rx="48" ry="7" fill="#d96b43" opacity="0.88" />
                <ellipse cx="925" cy="601" rx="28" ry="4" fill="#ffb347" opacity="0.95" />
              </g>
            )}
          </g>

          {/* Animated SVG Flames */}
          {fireOn && (
            <g className="flames-group" filter="url(#warmGlow)">
              <path
                className="flame-outer"
                d="M890,594 C884,554 906,526 918,490 C928,518 944,506 946,480 C962,514 978,548 968,594 Z"
                fill="#d96b43"
              />
              <path
                className="flame-mid"
                d="M900,594 C898,562 914,536 928,504 C938,532 956,546 958,594 Z"
                fill="#ffb347"
              />
              <path
                className="flame-inner"
                d="M912,594 C912,572 922,554 930,534 C940,556 946,572 944,594 Z"
                fill="#ffe599"
              />
              <circle cx="914" cy="514" r="2.5" fill="#ffb347" className="ember-1" />
              <circle cx="942" cy="526" r="2" fill="#ffe599" className="ember-2" />
              <circle cx="928" cy="498" r="2.2" fill="#d96b43" className="ember-3" />
            </g>
          )}

          {/* 3D Raised Hearth Stone Slab */}
          <polygon points="739,658 1121,658 1129,668 731,668" fill="#090605" opacity="0.58" />
          <polygon points="757,608 1103,608 1125,640 735,640" fill="url(#hearthTopGrad)" />
          <rect x="735" y="640" width="390" height="18" rx="4" fill="#3a2c28" />
          <line x1="735" y1="640" x2="1125" y2="640" stroke="#6c564f" strokeWidth="2" />

          {/* 3D Wooden Mantelpiece */}
          <polygon points="767,326 1093,326 1107,346 753,346" fill="#6b4637" />
          <rect x="753" y="346" width="354" height="18" rx="4" fill="#472d22" filter="url(#softShadow)" />
          <line x1="753" y1="346" x2="1107" y2="346" stroke="#7c5241" strokeWidth="1.5" />

          {/* Mantel Christmas Garland & Stockings */}
          <path
            d="M771,366 Q851,392 930,366 Q1009,392 1089,366"
            fill="none"
            stroke="#243d33"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <circle cx="813" cy="376" r="4" fill="#ffb347" className="twinkle-fast" />
          <circle cx="875" cy="376" r="4" fill="#d96b43" />
          <circle cx="930" cy="366" r="4.5" fill="#ffb347" className="twinkle-slow" />
          <circle cx="985" cy="376" r="4" fill="#d96b43" />
          <circle cx="1047" cy="376" r="4" fill="#ffb347" className="twinkle-fast" />

          <g transform="translate(801, 368)">
            <path d="M0,0 L18,0 L18,28 Q18,38 28,38 Q34,38 34,44 Q34,50 24,50 L6,50 Q0,50 0,42 Z" fill="#d96b43" />
            <rect x="-2" y="-2" width="22" height="9" rx="4" fill="#f5e6d3" />
          </g>
          <g transform="translate(1039, 368)">
            <path d="M0,0 L18,0 L18,28 Q18,38 28,38 Q34,38 34,44 Q34,50 24,50 L6,50 Q0,50 0,42 Z" fill="#2d4a3e" />
            <rect x="-2" y="-2" width="22" height="9" rx="4" fill="#f5e6d3" />
          </g>

          {/* Cozy candles on mantel */}
          <ellipse cx="801" cy="336" rx="10" ry="3.5" fill="#1c110d" opacity="0.4" />
          <rect x="793" y="304" width="16" height="32" rx="3" fill="#f5e6d3" />
          <ellipse cx="801" cy="304" rx="8" ry="2.5" fill="#fff6e8" />
          <ellipse cx="801" cy="297" rx="3.5" ry="6" fill="#ffb347" className="twinkle-fast" />

          <ellipse cx="1059" cy="336" rx="9" ry="3" fill="#1c110d" opacity="0.4" />
          <rect x="1052" y="310" width="14" height="26" rx="3" fill="#e8d2b8" />
          <ellipse cx="1059" cy="310" rx="7" ry="2.2" fill="#f5e6d3" />
          <ellipse cx="1059" cy="304" rx="3" ry="5.5" fill="#ffb347" className="twinkle-slow" />

          {hoveredZone === 'fireplace' && (
            <g transform="translate(930, 284)">
              <rect x="-72" y="-14" width="144" height="26" rx="13" fill="#161110" fillOpacity="0.88" stroke="#ffb347" strokeOpacity="0.4" />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fill="#f5e6d3"
                fontSize="12"
                fontWeight="600"
                fontFamily="system-ui, sans-serif"
              >
                {fireOn ? '🔥 Click to Extinguish' : '🪵 Click to Light Fire'}
              </text>
            </g>
          )}
        </g>

        {/* ================= PLACEHOLDER ZONES (RIGHT WALL & RIGHT RUG) ================= */}
        <g aria-label="Empty wall space on right for future wall calendar" />
        <g aria-label="Open rug space on right for future gift box" />
      </svg>
    </div>
  );
};
