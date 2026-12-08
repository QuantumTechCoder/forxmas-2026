import React, { useState } from 'react';
import type { WeatherMode } from '../audio/cozyAudio';
import { WindowSnowCanvas } from './WindowSnowCanvas';
import { RugFurCanvas } from './RugFurCanvas';
import { SpruceWallCanvas } from './SpruceWallCanvas';

interface CozyCabinSceneProps {
  weather: WeatherMode;
  onCycleWeather: () => void;
  fireOn: boolean;
  onToggleFire: () => void;
  onMugClick: () => void;
  onOrnamentClick: (index: number) => void;
  onWallReady?: () => void;
  onRugReady?: () => void;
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
  onWallReady,
  onRugReady,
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

        {/* ================= 3D ROOM ARCHITECTURE (DARK SPRUCE PLANK WALLS) ================= */}
        {/* Back wall base */}
        <rect x="0" y="0" width="1440" height="610" fill="url(#wallGrad)" />

        {/* Procedural realistic dark spruce plank wall */}
        <foreignObject x="44" y="26" width="1396" height="504">
          <SpruceWallCanvas onReady={onWallReady} />
        </foreignObject>

        {/* Subtle warm ambient firelight bounce across the dark spruce planks */}
        {fireOn && <rect x="420" y="60" width="950" height="550" fill="url(#wallFireWarmth)" pointerEvents="none" />}

        {/* Left corner return wall with matching perspective dark spruce plank seams */}
        <polygon points="0,0 44,26 44,610 0,665" fill="#17100d" />
        <g stroke="#0b0705" strokeWidth="2" opacity="0.85">
          <line x1="0" y1="54" x2="44" y2="72" />
          <line x1="0" y1="102" x2="44" y2="118" />
          <line x1="0" y1="150" x2="44" y2="164" />
          <line x1="0" y1="198" x2="44" y2="210" />
          <line x1="0" y1="246" x2="44" y2="255" />
          <line x1="0" y1="294" x2="44" y2="301" />
          <line x1="0" y1="342" x2="44" y2="347" />
          <line x1="0" y1="390" x2="44" y2="393" />
          <line x1="0" y1="438" x2="44" y2="439" />
          <line x1="0" y1="486" x2="44" y2="485" />
          <line x1="0" y1="534" x2="44" y2="530" />
        </g>
        <line x1="44" y1="26" x2="44" y2="610" stroke="#2c1f1b" strokeWidth="2.5" />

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
              <RugFurCanvas weather={weather} onReady={onRugReady} />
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
          {/* Subtle warm reflection of fireplace flames on the dark CRT glass */}
          {fireOn && (
            <g opacity="0.24" className="fire-pulse" pointerEvents="none">
              <path
                d="M362,480 C360,462 370,450 376,436 C382,450 390,444 392,432 C398,448 404,462 400,480 Z"
                fill="#d96b43"
                filter="url(#warmGlow)"
              />
              <path
                d="M370,480 C370,468 376,458 382,448 C388,460 393,468 391,480 Z"
                fill="#ffb347"
              />
            </g>
          )}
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

        {/* ================= REALISTIC DESK CHRISTMAS TREE (LAYERED BOUGHS & FAIRY LIGHTS) ================= */}
        <g
          onMouseEnter={() => setHoveredZone('tree')}
          onMouseLeave={() => setHoveredZone(null)}
        >
          {/* Soft cast shadow on desk */}
          <ellipse cx="564" cy="544" rx="46" ry="11" fill="#1b0f0b" opacity="0.58" />

          {/* Turned wooden pot / pedestal base */}
          <path d="M542,516 L547,540 Q560,545 573,540 L578,516 Z" fill="#5e3927" />
          <ellipse cx="560" cy="516" rx="20" ry="5.5" fill="#784b34" />
          <rect x="556" y="498" width="8" height="19" fill="#3d2418" />

          {/* Layered organic pine boughs (back shadow layer -> mid pine -> warm fireplace-lit tips) */}
          {/* Tier 1 (Bottom bough) */}
          <path
            d="M560,448 L540,474 L526,472 L512,494 L496,506 L516,512 L528,504 L542,516 L556,508 L568,517 L584,507 L598,514 L618,505 L604,492 L590,472 L576,475 Z"
            fill="#162b20"
          />
          <path
            d="M560,444 L544,468 L530,466 L516,488 L502,500 L520,505 L534,498 L546,508 L560,502 L574,509 L588,499 L602,506 L614,498 L600,484 L586,466 L574,469 Z"
            fill="#234232"
          />

          {/* Tier 2 (Lower-mid bough) */}
          <path
            d="M560,418 L544,442 L532,440 L518,462 L506,474 L524,478 L536,470 L550,480 L562,472 L574,480 L588,470 L602,477 L612,468 L598,454 L584,438 L572,441 Z"
            fill="#193024"
          />
          <path
            d="M560,414 L546,438 L534,436 L522,456 L512,468 L528,472 L540,464 L552,473 L564,466 L576,473 L590,464 L604,469 L594,452 L582,436 L570,438 Z"
            fill="#294c3a"
          />

          {/* Tier 3 (Upper-mid bough) */}
          <path
            d="M560,390 L546,412 L536,411 L524,432 L516,442 L532,446 L544,438 L556,446 L568,438 L580,445 L594,438 L604,440 L592,424 L580,410 L570,412 Z"
            fill="#1f3b2c"
          />
          <path
            d="M560,386 L548,408 L538,407 L528,426 L522,436 L536,440 L548,432 L558,440 L570,432 L582,439 L598,434 L588,420 L578,406 L568,408 Z"
            fill="#315944"
          />

          {/* Tier 4 (Top crown bough) */}
          <path
            d="M560,352 L550,374 L542,375 L534,394 L528,406 L542,410 L552,403 L562,410 L574,403 L588,407 L582,390 L574,374 L566,375 Z"
            fill="#39664e"
          />
          {/* Warm amber fireplace-lit needle tips on right side */}
          <g fill="#5b7a4c" opacity="0.55" pointerEvents="none">
            <polygon points="572,374 584,394 574,398" />
            <polygon points="578,406 596,428 582,432" />
            <polygon points="584,438 604,462 588,465" />
            <polygon points="588,470 612,494 594,498" />
          </g>

          {/* Delicate draped warm fairy-light wire */}
          <path
            d="M548,384 Q560,394 574,388 M538,410 Q560,422 584,414 M528,440 Q560,454 594,444 M516,472 Q560,488 604,476 M508,500 Q560,514 612,500"
            fill="none"
            stroke="#3d2c1e"
            strokeWidth="1.2"
            opacity="0.7"
          />

          {/* Warm glowing fairy lights woven along the boughs */}
          <g filter="url(#warmGlow)" pointerEvents="none">
            <circle cx="554" cy="388" r="2.2" fill="#ffe494" className="twinkle-fast" />
            <circle cx="569" cy="389" r="2.2" fill="#ffb347" className="twinkle-slow" />
            <circle cx="545" cy="415" r="2.3" fill="#ffe494" className="twinkle-slow" />
            <circle cx="562" cy="418" r="2.4" fill="#ffd166" className="twinkle-fast" />
            <circle cx="578" cy="415" r="2.2" fill="#ffe494" className="twinkle-slow" />
            <circle cx="534" cy="445" r="2.4" fill="#ffb347" className="twinkle-fast" />
            <circle cx="554" cy="449" r="2.3" fill="#ffe494" className="twinkle-slow" />
            <circle cx="574" cy="448" r="2.5" fill="#ffd166" className="twinkle-fast" />
            <circle cx="589" cy="444" r="2.2" fill="#ffe494" className="twinkle-slow" />
            <circle cx="522" cy="476" r="2.5" fill="#ffe494" className="twinkle-slow" />
            <circle cx="546" cy="482" r="2.4" fill="#ffb347" className="twinkle-fast" />
            <circle cx="570" cy="483" r="2.4" fill="#ffe494" className="twinkle-slow" />
            <circle cx="596" cy="477" r="2.5" fill="#ffd166" className="twinkle-fast" />
            <circle cx="535" cy="506" r="2.4" fill="#ffe494" className="twinkle-fast" />
            <circle cx="564" cy="508" r="2.5" fill="#ffb347" className="twinkle-slow" />
            <circle cx="592" cy="504" r="2.4" fill="#ffe494" className="twinkle-fast" />
          </g>

          {/* Golden star topper */}
          <g transform="translate(560, 346)" filter="url(#warmGlow)">
            <polygon
              points="0,-13 3.5,-4 13,-4 5.5,2 8.5,11 0,5.5 -8.5,11 -5.5,2 -13,-4 -3.5,-4"
              fill="#ffd166"
              className="twinkle-slow"
            />
          </g>

          {/* Clickable glossy glass ornaments */}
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
                {/* Glossy specular dot */}
                <circle cx={orn.cx - 1.5} cy={orn.cy - 1.5} r="1.2" fill="#ffffff" opacity="0.7" />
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

        {/* ================= 3. REALISTIC RIVER-STONE FIREPLACE (CENTER-RIGHT) ================= */}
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
          <rect x="762" y="346" width="342" height="274" rx="8" fill="#0b0706" opacity="0.6" />

          {/* Chimney breast mortar bed */}
          <rect x="816" y="42" width="228" height="294" fill="#1e1512" />
          {/* Irregular natural river-stone chimney masonry */}
          <g stroke="#140e0c" strokeWidth="2.2" strokeLinejoin="round">
            <polygon points="822,48 886,46 894,76 820,80" fill="#463730" />
            <polygon points="898,46 972,48 968,82 896,78" fill="#3a2d27" />
            <polygon points="976,48 1038,46 1038,84 972,82" fill="#4f3e36" />

            <polygon points="820,84 868,82 874,116 820,120" fill="#382b26" />
            <polygon points="878,82 946,84 954,122 876,118" fill="#514038" />
            <polygon points="958,84 1038,86 1036,124 956,122" fill="#41332c" />

            <polygon points="820,124 904,122 908,162 820,160" fill="#4c3c34" />
            <polygon points="912,124 982,126 976,164 910,162" fill="#392c27" />
            <polygon points="986,126 1038,128 1038,166 980,164" fill="#524139" />

            <polygon points="820,164 872,166 878,204 820,206" fill="#3c2f29" />
            <polygon points="882,166 958,166 952,208 880,204" fill="#493932" />
            <polygon points="962,168 1038,168 1038,208 956,208" fill="#372b25" />

            <polygon points="820,210 912,208 908,248 820,250" fill="#524138" />
            <polygon points="916,210 988,212 982,252 912,248" fill="#41322c" />
            <polygon points="992,212 1038,212 1038,252 986,252" fill="#4b3b34" />

            <polygon points="820,254 886,252 892,292 820,294" fill="#3c2f29" />
            <polygon points="896,254 970,254 964,294 894,292" fill="#4f3e36" />
            <polygon points="974,256 1038,256 1038,294 968,294" fill="#382c26" />

            <polygon points="820,298 928,296 924,332 820,332" fill="#473831" />
            <polygon points="932,298 1038,298 1038,332 928,332" fill="#3d302a" />
          </g>

          {/* Main fireplace stone body mortar */}
          <rect x="770" y="354" width="320" height="258" rx="6" fill="#1b1310" filter="url(#softShadow)" />

          {/* Irregular River-Stone Pillars & Arched Surround */}
          <g stroke="#120c0a" strokeWidth="2.2" strokeLinejoin="round">
            {/* Left river-stone column */}
            <polygon points="776,368 838,370 842,410 774,412" fill="#4a3a33" />
            <polygon points="774,416 844,414 840,458 776,462" fill="#3a2e28" />
            <polygon points="776,466 842,462 846,508 774,510" fill="#524038" />
            <polygon points="774,514 844,512 840,560 776,562" fill="#41332c" />
            <polygon points="776,566 844,564 846,608 774,608" fill="#382b26" />

            {/* Right river-stone column */}
            <polygon points="1022,370 1084,368 1086,412 1018,410" fill="#483932" />
            <polygon points="1016,414 1086,416 1084,462 1020,458" fill="#3d302a" />
            <polygon points="1018,462 1084,466 1086,510 1014,508" fill="#514038" />
            <polygon points="1016,512 1086,514 1084,562 1020,560" fill="#3f312b" />
            <polygon points="1016,564 1084,566 1086,608 1014,608" fill="#362a25" />

            {/* Upper corner stones */}
            <polygon points="842,370 896,368 892,406 844,412" fill="#3e312b" />
            <polygon points="964,368 1018,370 1016,412 968,406" fill="#4c3c34" />

            {/* Arched voussoir stones + keystone over firebox */}
            <polygon points="844,414 876,396 888,426 854,442" fill="#54423a" />
            <polygon points="878,394 912,384 916,418 890,424" fill="#463730" />
            <polygon points="914,382 946,382 944,418 916,418" fill="#5b473e" />
            <polygon points="948,384 982,394 970,424 944,418" fill="#463730" />
            <polygon points="984,396 1016,414 1006,442 972,426" fill="#524038" />
          </g>

          {/* 3D Recessed Arched Firebox */}
          <path
            d="M848,608 L848,452 Q848,414 930,414 Q1012,414 1012,452 L1012,608 Z"
            fill="#0e0908"
          />
          {/* Inner recessed brick/stone walls */}
          <polygon points="848,452 872,462 872,584 848,608" fill="#1d1310" />
          <polygon points="1012,452 988,462 988,584 1012,608" fill="#1d1310" />
          <rect x="872" y="432" width="116" height="152" fill="#140d0b" />
          <g stroke="#291b17" strokeWidth="1.5" opacity="0.65">
            <line x1="872" y1="466" x2="988" y2="466" />
            <line x1="872" y1="502" x2="988" y2="502" />
            <line x1="872" y1="538" x2="988" y2="538" />
            <line x1="872" y1="572" x2="988" y2="572" />
          </g>
          {/* Firebox ash floor */}
          <polygon points="872,584 988,584 1012,608 848,608" fill="#211613" />

          {/* Warm firelight glow inside firebox & rim-lit arch stones */}
          {fireOn && (
            <>
              <ellipse cx="930" cy="548" rx="84" ry="74" fill="url(#fireboxGlow)" className="fire-pulse" />
              <path
                d="M846,608 L846,452 Q846,414 930,414 Q1014,414 1014,452 L1014,608"
                fill="none"
                stroke="#ffb347"
                strokeWidth="3.5"
                opacity="0.32"
                filter="url(#warmGlow)"
                pointerEvents="none"
              />
            </>
          )}

          {/* 3D Firewood logs */}
          <g>
            <rect x="880" y="566" width="102" height="18" rx="8" fill="#3a2219" transform="rotate(-5 930 575)" />
            <rect x="874" y="576" width="110" height="19" rx="8" fill="#523224" transform="rotate(4 930 585)" />
            <ellipse cx="880" cy="582" rx="7.5" ry="9.5" fill="#78503c" />
            <ellipse cx="880" cy="582" rx="3.8" ry="5" fill="#5e3c2c" />
            <ellipse cx="980" cy="573" rx="6.5" ry="8.5" fill="#704a37" />
            {fireOn && (
              <g className="fire-pulse">
                <ellipse cx="930" cy="598" rx="50" ry="7" fill="#d96b43" opacity="0.9" />
                <ellipse cx="926" cy="597" rx="30" ry="4" fill="#ffb347" opacity="0.95" />
              </g>
            )}
          </g>

          {/* Realistic Multi-Tongue Animated SVG Flames */}
          {fireOn && (
            <g className="flames-group" filter="url(#warmGlow)">
              <path
                className="flame-outer"
                d="M884,592 C878,554 894,524 904,492 C912,516 920,488 928,464 C938,492 946,512 954,484 C966,516 980,548 972,592 Z"
                fill="#d44d28"
              />
              <path
                className="flame-mid"
                d="M896,592 C894,560 908,532 920,498 C928,522 938,504 944,486 C954,520 964,548 960,592 Z"
                fill="#ff9e3d"
              />
              <path
                className="flame-inner"
                d="M910,592 C908,568 918,546 928,520 C938,546 950,566 946,592 Z"
                fill="#ffe9a6"
              />
              <circle cx="912" cy="508" r="2.4" fill="#ffb347" className="ember-1" />
              <circle cx="944" cy="518" r="2" fill="#ffe599" className="ember-2" />
              <circle cx="928" cy="488" r="2.2" fill="#d96b43" className="ember-3" />
            </g>
          )}

          {/* Wrought-Iron Fireplace Grate */}
          <g stroke="#1c1817" strokeWidth="3" strokeLinecap="round">
            <line x1="874" y1="596" x2="986" y2="596" />
            <line x1="882" y1="596" x2="878" y2="608" />
            <line x1="978" y1="596" x2="982" y2="608" />
            <line x1="888" y1="576" x2="888" y2="596" />
            <line x1="905" y1="576" x2="905" y2="596" />
            <line x1="922" y1="576" x2="922" y2="596" />
            <line x1="939" y1="576" x2="939" y2="596" />
            <line x1="956" y1="576" x2="956" y2="596" />
            <line x1="973" y1="576" x2="973" y2="596" />
          </g>

          {/* 3D Raised Stone Hearth Slab */}
          <polygon points="736,658 1124,658 1132,668 728,668" fill="#090605" opacity="0.6" />
          <polygon points="754,608 1106,608 1128,640 732,640" fill="url(#hearthTopGrad)" />
          <rect x="732" y="640" width="396" height="18" rx="4" fill="#382a26" />
          <line x1="732" y1="640" x2="1128" y2="640" stroke="#6e5851" strokeWidth="2" />
          {/* Natural stone hearth seam lines */}
          <line x1="850" y1="608" x2="844" y2="640" stroke="#2c211e" strokeWidth="2" opacity="0.7" />
          <line x1="1010" y1="608" x2="1016" y2="640" stroke="#2c211e" strokeWidth="2" opacity="0.7" />

          {/* Wrought-Iron Fireplace Tool Set on left of hearth */}
          <g stroke="#221d1c" strokeWidth="2.5" strokeLinecap="round">
            <line x1="762" y1="538" x2="762" y2="626" />
            <ellipse cx="762" cy="628" rx="12" ry="3.5" fill="#221d1c" stroke="none" />
            <line x1="752" y1="544" x2="772" y2="544" />
            <line x1="754" y1="544" x2="754" y2="618" strokeWidth="1.8" />
            <line x1="770" y1="544" x2="770" y2="618" strokeWidth="1.8" />
            <circle cx="762" cy="536" r="3" fill="#3a312f" stroke="none" />
          </g>

          {/* 3D Heavy Timber Mantelpiece */}
          <polygon points="764,324 1096,324 1110,344 750,344" fill="#6b4637" />
          <rect x="750" y="344" width="360" height="20" rx="4" fill="#472d22" filter="url(#softShadow)" />
          <line x1="750" y1="344" x2="1110" y2="344" stroke="#7c5241" strokeWidth="1.5" />

          {/* Lush Pine Garland with Twinkling Fairy Lights on Mantel */}
          <path
            d="M766,364 Q848,392 930,364 Q1012,392 1094,364"
            fill="none"
            stroke="#1a3026"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M766,364 Q848,392 930,364 Q1012,392 1094,364"
            fill="none"
            stroke="#2d4f3f"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="5 7"
          />
          <g filter="url(#warmGlow)">
            <circle cx="792" cy="370" r="3" fill="#ffe494" className="twinkle-fast" />
            <circle cx="834" cy="378" r="3" fill="#ffb347" className="twinkle-slow" />
            <circle cx="880" cy="376" r="3" fill="#ffe494" className="twinkle-fast" />
            <circle cx="930" cy="364" r="3.5" fill="#ffb347" className="twinkle-slow" />
            <circle cx="980" cy="376" r="3" fill="#ffe494" className="twinkle-fast" />
            <circle cx="1026" cy="378" r="3" fill="#ffb347" className="twinkle-slow" />
            <circle cx="1068" cy="370" r="3" fill="#ffe494" className="twinkle-fast" />
          </g>

          {/* Three Detailed Knitted Christmas Stockings */}
          {/* Stocking 1 (Berry Red & Cream Knit) */}
          <g transform="translate(794, 368)">
            <path d="M0,0 L19,0 L19,30 Q19,40 30,40 Q36,40 36,46 Q36,52 25,52 L6,52 Q0,52 0,44 Z" fill="#b84332" />
            <line x1="2" y1="22" x2="17" y2="22" stroke="#f5e6d3" strokeWidth="2.5" strokeDasharray="3 2" />
            <rect x="-2" y="-2" width="23" height="10" rx="4" fill="#f5e6d3" />
          </g>
          {/* Stocking 2 (Cream & Terracotta Fair-Isle) */}
          <g transform="translate(866, 376)">
            <path d="M0,0 L18,0 L18,27 Q18,36 27,36 Q33,36 33,42 Q33,48 23,48 L6,48 Q0,48 0,40 Z" fill="#e6d4bc" />
            <line x1="2" y1="18" x2="16" y2="18" stroke="#d96b43" strokeWidth="3" />
            <rect x="-2" y="-2" width="22" height="9" rx="4" fill="#b84332" />
          </g>
          {/* Stocking 3 (Pine Green & Gold Knit) */}
          <g transform="translate(1038, 368)">
            <path d="M0,0 L19,0 L19,30 Q19,40 30,40 Q36,40 36,46 Q36,52 25,52 L6,52 Q0,52 0,44 Z" fill="#2d4a3e" />
            <line x1="2" y1="22" x2="17" y2="22" stroke="#ffb347" strokeWidth="2.5" strokeDasharray="3 2" />
            <rect x="-2" y="-2" width="23" height="10" rx="4" fill="#f5e6d3" />
          </g>

          {/* Detailed Dripping Candles & Cozy Mantel Decor */}
          {/* Left Pillar Candles */}
          <ellipse cx="798" cy="334" rx="12" ry="3.5" fill="#1c110d" opacity="0.45" />
          <rect x="789" y="296" width="18" height="38" rx="3" fill="#f5e6d3" />
          <path d="M792,296 L792,310 Q794,313 796,309 L796,296 Z" fill="#fff9f0" />
          <ellipse cx="798" cy="296" rx="9" ry="2.5" fill="#fff6e8" />
          <ellipse cx="798" cy="288" rx="4" ry="7" fill="#ffb347" filter="url(#warmGlow)" className="twinkle-fast" />

          <rect x="814" y="310" width="13" height="24" rx="2.5" fill="#e8d2b8" />
          <ellipse cx="820.5" cy="303" rx="3" ry="5.5" fill="#ffb347" filter="url(#warmGlow)" className="twinkle-slow" />

          {/* Right Candle + Tiny Wooden Reindeer Figurine */}
          <ellipse cx="1044" cy="334" rx="10" ry="3" fill="#1c110d" opacity="0.45" />
          <rect x="1037" y="304" width="14" height="30" rx="3" fill="#f5e6d3" />
          <ellipse cx="1044" cy="297" rx="3.5" ry="6" fill="#ffb347" filter="url(#warmGlow)" className="twinkle-slow" />

          {/* Tiny wooden reindeer silhouette on right mantel */}
          <g transform="translate(1072, 316)" fill="#8c583a">
            <rect x="0" y="8" width="16" height="7" rx="3" />
            <line x1="2" y1="14" x2="2" y2="20" stroke="#8c583a" strokeWidth="2" />
            <line x1="14" y1="14" x2="14" y2="20" stroke="#8c583a" strokeWidth="2" />
            <path d="M13,9 L17,1 L21,2 L18,9 Z" />
            <path d="M17,1 L15,-5 M17,1 L20,-4" stroke="#a66e4e" strokeWidth="1.2" />
          </g>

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
