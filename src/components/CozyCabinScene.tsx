import React, { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSnowflake,
  faCloudShowersHeavy,
  faMoon,
  faMugHot,
  faTree,
  faFire,
  faHeart,
} from '@fortawesome/free-solid-svg-icons';
import { FirewoodLogIcon } from './CustomIcons';
import type { WeatherMode } from '../audio/cozyAudio';
import type {
  AdventCabinEffects,
  CabinCustomization,
  TreePaletteTheme,
} from '../types/cabinThemes';
import { WindowSnowCanvas } from './WindowSnowCanvas';
import { RugFurCanvas } from './RugFurCanvas';
import { SpruceWallCanvas } from './SpruceWallCanvas';
import { FireCanvas } from './FireCanvas';
import { FireplaceStoneCanvas } from './FireplaceStoneCanvas';
import { TreeCanvas } from './TreeCanvas';
import { CrtDevtoScreen, type CrtPowerState } from './CrtDevtoScreen';
import { SleepingKitten } from './SleepingKitten';

interface CozyCabinSceneProps {
  customization: CabinCustomization;
  adventEffects: AdventCabinEffects;
  unlockedDays: number[];
  openedDays: number[];
  fireOn: boolean;
  blindClosed: boolean;
  onSetBlindClosed: (closed: boolean) => void;
  onCycleWeather: () => void;
  onToggleFire: () => void;
  onMugClick: () => void;
  onOrnamentClick: (index: number) => void;
  onOpenAdventCalendar: () => void;
  audioStarted: boolean;
  masterMuted: boolean;
  musicPlaying: boolean;
  onOpenMixer: () => void;
  chairView: boolean;
  onSetChairView: (sitting: boolean) => void;
  fireworksActive?: boolean;
  onOpenQuantumGift: () => void;
  onWallReady?: () => void;
  onRugReady?: () => void;
}

const ORNAMENT_POSITIONS = [
  { cx: 560, cy: 396, delay: '0s' },
  { cx: 540, cy: 428, delay: '0.4s' },
  { cx: 578, cy: 434, delay: '0.8s' },
  { cx: 526, cy: 464, delay: '0.2s' },
  { cx: 558, cy: 460, delay: '1.1s' },
  { cx: 590, cy: 468, delay: '0.6s' },
  { cx: 544, cy: 492, delay: '0.9s' },
];

const ORNAMENT_PALETTES: Record<TreePaletteTheme, string[]> = {
  classic: ['#ffb347', '#d9483b', '#5bb88a', '#ffd166', '#d96b43', '#ffb347', '#e85d75'],
  candlelight: ['#ffe28a', '#ffb347', '#fff2c2', '#ffd166', '#ffb347', '#ffe28a', '#ffd166'],
  sugarplum: ['#9fd3ff', '#f2a7cf', '#e0f2ff', '#c9a7ff', '#f2a7cf', '#9fd3ff', '#ffd6eb'],
};

const WEATHER_LABELS: Record<WeatherMode, string> = {
  flurries: 'Gentle Flurries',
  blizzard: 'Heavy Blizzard',
  clear: 'Clear Starry Night',
};

// Perspective keyboard keycap rows on the desk facing the window
const KEYBOARD_ROWS = [
  { y: 538, cols: 11, xStart: 279, w: 10.5, gap: 1.8, accentFirst: true },
  { y: 546, cols: 11, xStart: 277, w: 10.8, gap: 1.8, accentLast: true },
  { y: 554, cols: 10, xStart: 275, w: 11.8, gap: 2.0 },
];

export const CozyCabinScene: React.FC<CozyCabinSceneProps> = ({
  customization,
  adventEffects,
  unlockedDays,
  openedDays,
  fireOn,
  blindClosed,
  onSetBlindClosed,
  onCycleWeather,
  onToggleFire,
  onMugClick,
  onOrnamentClick,
  onOpenAdventCalendar,
  audioStarted,
  masterMuted,
  musicPlaying,
  onOpenMixer,
  chairView,
  onSetChairView,
  fireworksActive = false,
  onOpenQuantumGift,
  onWallReady,
  onRugReady,
}) => {
  const { weather, wall, rug, windowScene, timeOfDay, treePalette } = customization;
  const [steamBoostKey, setSteamBoostKey] = useState(0);
  const [poppedOrnament, setPoppedOrnament] = useState<number | null>(null);
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const [calendarHint, setCalendarHint] = useState(false);
  const [radioHint, setRadioHint] = useState(false);
  const [chairHint, setChairHint] = useState(false);
  const [crtPower, setCrtPower] = useState<CrtPowerState>('off');
  const bootTimerRef = useRef<number | null>(null);
  const crtBezelRef = useRef<SVGRectElement | null>(null);
  const [chairTransform, setChairTransform] = useState<string>('none');
  const [petCount, setPetCount] = useState(0);
  const [easterEggToast, setEasterEggToast] = useState(false);
  const ultraRealEasterEgg = petCount >= 15;

  const handleKittenPet = () => {
    setPetCount((prev) => {
      const next = prev + 1;
      if (next === 15) {
        setEasterEggToast(true);
        window.setTimeout(() => setEasterEggToast(false), 4800);
      }
      return next;
    });
  };

  useEffect(() => {
    if (!chairView) {
      setChairTransform('none');
      return;
    }
    const bezel = crtBezelRef.current;
    if (!bezel) return;

    const rect = bezel.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const vpW = window.innerWidth;
    const vpH = window.innerHeight;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const zoom = Math.min((vpW * 0.72) / rect.width, (vpH * 0.78) / rect.height);
    const tx = vpW / 2 - zoom * cx;
    const ty = vpH / 2 - zoom * cy;
    setChairTransform(`translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${zoom.toFixed(4)})`);
  }, [chairView]);

  useEffect(() => {
    return () => {
      if (bootTimerRef.current !== null) {
        window.clearTimeout(bootTimerRef.current);
      }
    };
  }, []);

  const handleToggleCrtPower = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    if (bootTimerRef.current !== null) {
      window.clearTimeout(bootTimerRef.current);
      bootTimerRef.current = null;
    }
    if (crtPower === 'off') {
      setCrtPower('booting');
      bootTimerRef.current = window.setTimeout(() => {
        setCrtPower('on');
        bootTimerRef.current = null;
      }, 1650);
    } else {
      setCrtPower('off');
    }
  };

  const handleCalendarLeftClick = () => {
    setCalendarHint(true);
    window.setTimeout(() => setCalendarHint(false), 2600);
  };

  const handleCalendarRightClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setCalendarHint(false);
    onOpenAdventCalendar();
  };

  const handleRadioLeftClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRadioHint(true);
    window.setTimeout(() => setRadioHint(false), 2600);
  };

  const handleRadioRightClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setRadioHint(false);
    onOpenMixer();
  };

  const handleChairLeftClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setChairHint(true);
    window.setTimeout(() => setChairHint(false), 2600);
  };

  const handleChairRightClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setChairHint(false);
    onSetChairView(!chairView);
  };

  const handleWindowWheel = (e: React.WheelEvent) => {
    if (e.deltaY > 0) {
      onSetBlindClosed(true);
    } else if (e.deltaY < 0) {
      onSetBlindClosed(false);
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
        className={`cabin-svg ${chairView ? 'is-chair-view' : ''}`}
        style={{ transform: chairView ? chairTransform : 'none' }}
        viewBox="0 0 1800 1020"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Forxé Cozy Cabin interactive 3D Christmas room"
      >
        <defs>
          {/* Procedural hardwood grain filter for desk, mantel & window sill */}
          <filter id="woodGrainRealistic" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.025 0.26" numOctaves="4" seed="11" result="woodNoise" />
            <feColorMatrix
              type="matrix"
              values="0.22 0 0 0 0.08  0.14 0 0 0 0.04  0.10 0 0 0 0.02  0 0 0 0.28 0"
              in="woodNoise"
              result="woodTone"
            />
            <feComposite in="woodTone" in2="SourceGraphic" operator="atop" result="grained" />
            <feBlend mode="multiply" in="SourceGraphic" in2="grained" />
          </filter>

          {/* 10x Hyper-realistic cathedral walnut grain unlocked by 15-pet Easter egg */}
          <filter id="ultraWoodGrain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.015 0.34" numOctaves="5" seed="29" result="fineGrain" />
            <feColorMatrix
              type="matrix"
              values="0.30 0 0 0 0.05  0.19 0 0 0 0.025  0.12 0 0 0 0.01  0 0 0 0.45 0"
              in="fineGrain"
              result="grainTone"
            />
            <feComposite in="grainTone" in2="SourceGraphic" operator="atop" result="masked" />
            <feBlend mode="multiply" in="SourceGraphic" in2="masked" />
          </filter>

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

          {/* 3D Desk wood gradients (satin walnut catching moonlight & firelight) */}
          <linearGradient id="deskTopGrad" x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor="#6a4231" />
            <stop offset="38%" stopColor="#754a37" />
            <stop offset="76%" stopColor="#5d392a" />
            <stop offset="100%" stopColor="#462a1e" />
          </linearGradient>

          <linearGradient id="deskFrontGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#543325" />
            <stop offset="100%" stopColor="#2e1a13" />
          </linearGradient>

          {/* 3D CRT Monitor gradients */}
          <linearGradient id="crtRearGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#bfb0a0" />
            <stop offset="65%" stopColor="#948678" />
            <stop offset="100%" stopColor="#6b6055" />
          </linearGradient>

          <linearGradient id="crtFaceGrad" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#ebe0d3" />
            <stop offset="55%" stopColor="#d4c6b6" />
            <stop offset="100%" stopColor="#ad9e8d" />
          </linearGradient>

          {/* 3D Mug shading (glossy ceramic glaze) */}
          <linearGradient id="mugGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f09169" />
            <stop offset="28%" stopColor="#df7249" />
            <stop offset="72%" stopColor="#bd522e" />
            <stop offset="100%" stopColor="#85371e" />
          </linearGradient>

          {/* Vertical glossy ceramic shine */}
          <linearGradient id="mugGlossGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          {/* Cylindrical 3D chair spindle & leg wood shading */}
          <linearGradient id="chairSpindleGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3b2218" />
            <stop offset="35%" stopColor="#704735" />
            <stop offset="75%" stopColor="#583628" />
            <stop offset="100%" stopColor="#2e1a12" />
          </linearGradient>

          {/* Subtle cinematic room vignette */}
          <radialGradient id="roomVignetteGrad" cx="50%" cy="48%" r="64%">
            <stop offset="55%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#080504" stopOpacity="0.34" />
          </radialGradient>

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
            <polygon points="44,610 1800,610 1800,1020 0,1020 0,665" />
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

        {/* ================= 3D ROOM ARCHITECTURE (FULL-WIDTH 16:9 WALLS) ================= */}
        <rect x="0" y="0" width="1800" height="610" fill="url(#wallGrad)" />

        {/* Procedural realistic plank wall */}
        <foreignObject x="44" y="26" width="1756" height="504">
          <SpruceWallCanvas theme={wall} onReady={onWallReady} />
        </foreignObject>

        {/* Subtle warm ambient firelight bounce across the planks */}
        {fireOn && <rect x="600" y="60" width="950" height="550" fill="url(#wallFireWarmth)" pointerEvents="none" />}

        {/* Left corner return wall with matching perspective plank seams */}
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
        <rect x="0" y="0" width="1800" height="28" fill="#261a16" />
        <polygon points="0,28 1800,28 1800,42 0,42" fill="#1b120f" />
        <line x1="0" y1="28" x2="1800" y2="28" stroke="#3b2922" strokeWidth="1.5" />

        {/* Cozy wainscoting & 3D baseboard */}
        <rect x="44" y="530" width="1756" height="80" fill="#1f1512" />
        <line x1="44" y1="530" x2="1800" y2="530" stroke="#382721" strokeWidth="3" />
        <rect x="44" y="598" width="1756" height="12" fill="#2b1d18" />
        <line x1="44" y1="610" x2="1800" y2="610" stroke="#110b09" strokeWidth="3" />

        {/* ================= WALL-TO-WALL FULL-FLOOR CAT-FUR & KNIT RUG ================= */}
        <g aria-label="Wall-to-wall realistic fluffy cat-fur rug with colored-fur cat motifs">
          <g clipPath="url(#floorRugClip)">
            <foreignObject x="0" y="610" width="1800" height="410">
              <RugFurCanvas
                weather={weather}
                rugTheme={rug}
                hyperRealistic={ultraRealEasterEgg}
                onReady={onRugReady}
              />
            </foreignObject>
          </g>

          {/* Subtle room perimeter pine-green & terracotta hand-knit border */}
          <polyline
            points="16,1004 54,622 1784,622 1784,1004 16,1004"
            fill="none"
            stroke="#2d4a3e"
            strokeWidth="10"
            opacity="0.72"
          />
          <polyline
            points="28,994 64,630 1772,630 1772,994 28,994"
            fill="none"
            stroke="#d96b43"
            strokeWidth="3"
            strokeDasharray="10 7"
            opacity="0.75"
          />
        </g>

        {/* ================= CENTERED CABIN SCENE (1440px core inside 1800px) ================= */}
        <g transform="translate(180, 0)">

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
              <WindowSnowCanvas
                weather={weather}
                windowScene={windowScene}
                timeOfDay={timeOfDay}
                shootingStarTick={adventEffects.shootingStarTick}
                fireworksActive={fireworksActive}
              />
            </foreignObject>
            {/* Pinned 6-fold SVG snowflake from Dec 17 Snowflake Cutter */}
            {adventEffects.pinnedSnowflakePath && (
              <g transform="translate(268, 154) scale(0.55)" opacity="0.92" pointerEvents="none">
                <path
                  d={adventEffects.pinnedSnowflakePath}
                  fill="#eef6ff"
                  stroke="#cfe2f7"
                  strokeWidth="1.5"
                  filter="url(#warmGlow)"
                />
              </g>
            )}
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
          <polygon points="184,368 516,368 526,384 174,384" fill="#6b4738" filter="url(#woodGrainRealistic)" />
          <rect x="174" y="384" width="352" height="14" rx="4" fill="#4b3024" filter="url(#woodGrainRealistic)" />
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
            <foreignObject x="260" y="40" width="180" height="32" pointerEvents="none">
              <div className="svg-hover-pill">
                <FontAwesomeIcon
                  icon={
                    weather === 'flurries'
                      ? faSnowflake
                      : weather === 'blizzard'
                        ? faCloudShowersHeavy
                        : faMoon
                  }
                />
                <span>{WEATHER_LABELS[weather]}</span>
              </div>
            </foreignObject>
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

          {/* 3D Perspective Desktop Surface with Procedural Hardwood Grain */}
          <polygon
            points="122,494 616,494 646,598 88,598"
            fill="url(#deskTopGrad)"
            filter={ultraRealEasterEgg ? 'url(#ultraWoodGrain)' : 'url(#woodGrainRealistic)'}
          />
          {ultraRealEasterEgg && (
            <g stroke="#29160e" fill="none" opacity="0.34" pointerEvents="none">
              <path d="M126,510 Q280,502 440,514 T620,512" strokeWidth="1.2" />
              <path d="M114,536 Q260,546 430,532 T632,542" strokeWidth="1.1" />
              <path d="M102,566 Q290,554 470,570 T640,564" strokeWidth="1.2" />
              <path d="M96,584 Q240,578 390,588 T644,584" strokeWidth="1.0" />
            </g>
          )}
          {/* Subtle satin varnish specular highlight on desktop */}
          <polygon
            points="142,498 596,498 624,565 112,565"
            fill="#ffffff"
            opacity="0.035"
            pointerEvents="none"
          />
          {fireOn && (
            <polygon
              points="440,494 616,494 646,598 460,598"
              fill="#ffb347"
              opacity="0.07"
              pointerEvents="none"
            />
          )}
          <g stroke="#3d241a" strokeWidth="1.2" opacity="0.35">
            <line x1="188" y1="494" x2="166" y2="598" />
            <line x1="288" y1="494" x2="280" y2="598" />
            <line x1="398" y1="494" x2="406" y2="598" />
            <line x1="513" y1="494" x2="536" y2="598" />
          </g>

          {/* Front beveled tabletop thickness */}
          <rect x="88" y="598" width="558" height="18" rx="4" fill="url(#deskFrontGrad)" filter="url(#woodGrainRealistic)" />
          <line x1="88" y1="598" x2="646" y2="598" stroke="#9c6852" strokeWidth="2" />
        </g>

        {/* Perspective Desk Mat (Pine Green) */}
        <polygon
          points="248,530 472,530 482,586 238,586"
          fill="#264036"
          stroke="#36594b"
          strokeWidth="1.5"
        />

        {/* ================= RETRO CRT MONITOR (XMasOS & LIVE DEV.TO) ================= */}
        <g aria-label="Retro CRT computer monitor on the desk">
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
          <rect ref={crtBezelRef} x="278" y="392" width="148" height="106" rx="11" fill="url(#crtFaceGrad)" stroke="#a39585" strokeWidth="1.5" />
          {/* Top molded-plastic specular highlight & right-edge firelight bounce */}
          <path d="M289,393.5 L415,393.5" stroke="#fff8ef" strokeWidth="1.4" opacity="0.55" strokeLinecap="round" />
          {fireOn && (
            <path d="M424.5,404 L424.5,486" stroke="#ffb347" strokeWidth="1.6" opacity="0.22" strokeLinecap="round" />
          )}
          {/* Inner recessed bezel with top shadow lip */}
          <rect x="288" y="402" width="128" height="84" rx="8" fill="#857769" stroke="#61554a" strokeWidth="1.2" />
          <path d="M292,404 L412,404" stroke="#3b332c" strokeWidth="2.2" opacity="0.45" />
          {/* Dark 16:9 sharp-edged glass screen */}
          <rect x="292" y="410" width="120" height="67.5" rx="0" fill="#13100f" />

          {/* Interactive XMasOS & Live dev.to Viewport */}
          {crtPower !== 'off' && (
            <foreignObject x="292" y="410" width="120" height="67.5">
              <CrtDevtoScreen powerState={crtPower} />
            </foreignObject>
          )}

          {/* Subtle glass highlight */}
          <path
            d="M292,410 L358,410 L306,477.5 L292,477.5 Z"
            fill="#ffffff"
            opacity="0.045"
            pointerEvents="none"
          />

          {/* Clickable small round black power button on bottom-right bezel */}
          <g
            className={`interactive-zone ${crtPower === 'off' ? 'crt-power-glow' : ''}`}
            onClick={handleToggleCrtPower}
            onMouseEnter={() => setHoveredZone('crtPower')}
            onMouseLeave={() => setHoveredZone(null)}
            role="button"
            tabIndex={0}
            aria-label={crtPower === 'off' ? 'Turn on computer monitor (XMasOS)' : 'Turn off computer monitor'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleToggleCrtPower(e);
              }
            }}
          >
            <circle cx="408" cy="492" r="8" fill="transparent" />
            <circle
              cx="408"
              cy="492"
              r="3"
              fill={crtPower === 'on' ? '#6ee7b7' : crtPower === 'booting' ? '#ffb347' : '#1f1a18'}
              stroke="#4a403a"
              strokeWidth="0.9"
            />
          </g>

          {hoveredZone === 'crtPower' && (
            <foreignObject x="330" y="501" width="142" height="28" pointerEvents="none">
              <div className="svg-hover-pill">
                <span>{crtPower === 'off' ? 'Power On XMasOS' : 'Power Off CRT'}</span>
              </div>
            </foreignObject>
          )}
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

        {/* ================= VINTAGE CHRISTMAS TRANSISTOR RADIO (ON DESK BEHIND COFFEE MUG) ================= */}
        <g
          transform="translate(-780, 182)"
          className="interactive-zone"
          onClick={handleRadioLeftClick}
          onContextMenu={handleRadioRightClick}
          onMouseEnter={() => setHoveredZone('radio')}
          onMouseLeave={() => setHoveredZone(null)}
          role="button"
          tabIndex={0}
          aria-label="Cozy Transistor Radio. Right-click to open sound mixer."
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              onOpenMixer();
            }
          }}
        >
          {/* Desk shadow under radio */}
          <ellipse cx="961" cy="334" rx="34" ry="4.5" fill="#1b100c" opacity="0.56" />

          {/* Telescopic chrome & brass antenna */}
          <line x1="984" y1="289" x2="999" y2="256" stroke="#c8beb2" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="999" cy="256" r="2.2" fill="#d4a243" />

          {/* Radio walnut wood cabinet */}
          <rect x="926" y="288" width="68" height="45" rx="6" fill="#4e2e20" stroke="#291710" strokeWidth="1.6" />
          {/* Top wood bevel highlight */}
          <polygon points="928,288 992,288 989,284 931,284" fill="#6b412e" />
          {/* Inner cream-brass faceplate */}
          <rect x="931" y="293" width="58" height="35" rx="3.5" fill="#2c1a13" stroke="#b88b4a" strokeWidth="1" />

          {/* Left Speaker Grille (warm linen cloth + brass slots) */}
          <rect x="934" y="296" width="26" height="29" rx="2" fill="#d9c6b0" />
          <g stroke="#593828" strokeWidth="1.1" opacity="0.7">
            <line x1="937" y1="300" x2="957" y2="300" />
            <line x1="937" y1="304" x2="957" y2="304" />
            <line x1="937" y1="308" x2="957" y2="308" />
            <line x1="937" y1="312" x2="957" y2="312" />
            <line x1="937" y1="316" x2="957" y2="316" />
            <line x1="937" y1="320" x2="957" y2="320" />
          </g>

          {/* Backlit Amber Tuning Dial */}
          <rect x="963" y="296" width="23" height="12" rx="1.8" fill="#ffb347" opacity={masterMuted ? 0.35 : 0.88} />
          <line x1="965" y1="302" x2="984" y2="302" stroke="#4a2b1d" strokeWidth="0.9" strokeDasharray="1.5 1.5" />
          <line x1="974" y1="297" x2="974" y2="307" stroke="#c94032" strokeWidth="1.4" />

          {/* Brass Tuning & Volume Knobs */}
          <circle cx="969" cy="318" r="4.2" fill="#d4a243" stroke="#5c4114" strokeWidth="0.9" />
          <circle cx="980" cy="318" r="4.2" fill="#d4a243" stroke="#5c4114" strokeWidth="0.9" />
          <line x1="969" y1="318" x2="971" y2="315" stroke="#3b2319" strokeWidth="1" />
          <line x1="980" y1="318" x2="982" y2="315" stroke="#3b2319" strokeWidth="1" />

          {/* Live Power / Mute Indicator LED */}
          <circle
            cx="963"
            cy="312"
            r="2"
            fill={masterMuted ? '#d96b43' : audioStarted ? '#6ee7b7' : '#8c755e'}
          />

          {/* Floating SVG Musical Notes above radio when Lo-Fi Music Box is playing */}
          {musicPlaying && (
            <g pointerEvents="none" aria-hidden="true">
              {/* Note 1: Single eighth note */}
              <g transform="translate(943, 278)">
                <g className="radio-note radio-note-1">
                  <ellipse cx="0" cy="4" rx="2.6" ry="1.9" transform="rotate(-20 0 4)" fill="#ffb347" />
                  <line x1="2.1" y1="3.5" x2="2.1" y2="-4.5" stroke="#ffb347" strokeWidth="1.3" strokeLinecap="round" />
                  <path d="M2.1,-4.5 Q6,-3 5.2,0.5" fill="none" stroke="#ffb347" strokeWidth="1.3" strokeLinecap="round" />
                </g>
              </g>
              {/* Note 2: Beamed double eighth notes */}
              <g transform="translate(960, 274)">
                <g className="radio-note radio-note-2">
                  <ellipse cx="0" cy="4.5" rx="2.3" ry="1.7" transform="rotate(-20 0 4.5)" fill="#ffe494" />
                  <ellipse cx="7" cy="3.2" rx="2.3" ry="1.7" transform="rotate(-20 7 3.2)" fill="#ffe494" />
                  <line x1="1.8" y1="4" x2="1.8" y2="-4" stroke="#ffe494" strokeWidth="1.2" />
                  <line x1="8.8" y1="2.7" x2="8.8" y2="-5.2" stroke="#ffe494" strokeWidth="1.2" />
                  <line x1="1.8" y1="-4" x2="8.8" y2="-5.2" stroke="#ffe494" strokeWidth="2" strokeLinecap="round" />
                </g>
              </g>
              {/* Note 3: Single eighth note */}
              <g transform="translate(976, 279)">
                <g className="radio-note radio-note-3">
                  <ellipse cx="0" cy="4" rx="2.4" ry="1.8" transform="rotate(-20 0 4)" fill="#8fd9b6" />
                  <line x1="1.9" y1="3.5" x2="1.9" y2="-4" stroke="#8fd9b6" strokeWidth="1.2" strokeLinecap="round" />
                  <path d="M1.9,-4 Q5.5,-2.5 4.8,0.8" fill="none" stroke="#8fd9b6" strokeWidth="1.2" strokeLinecap="round" />
                </g>
              </g>
            </g>
          )}

          {/* Left-click callout or hover Open button */}
          {(radioHint || hoveredZone === 'radio') && (
            <foreignObject x="868" y="242" width="196" height="36">
              <div className="calendar-callout">
                <span>{radioHint ? 'Right-click to open mixer' : 'Cozy Radio'}</span>
                <button
                  type="button"
                  className="calendar-open-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenMixer();
                  }}
                >
                  Open
                </button>
              </div>
            </foreignObject>
          )}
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
              stroke={adventEffects.cocoaSteamColor}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              className="steam-path steam-2"
              d="M178,514 C184,500 170,488 180,472 C186,460 174,448 180,434"
              fill="none"
              stroke={adventEffects.cocoaSteamColor}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              className="steam-path steam-3"
              d="M188,516 C184,504 194,494 188,480"
              fill="none"
              stroke={adventEffects.cocoaSteamColor}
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
          <rect x="162" y="530" width="8" height="33" rx="3" fill="url(#mugGlossGrad)" pointerEvents="none" />
          <ellipse cx="176" cy="526" rx="20" ry="6.5" fill="#f5e6d3" />
          <ellipse cx="176" cy="527" rx="16" ry="4.5" fill="#4a281a" />
          <ellipse cx="173" cy="526" rx="7" ry="1.8" fill="#70422d" opacity="0.6" />
          <path
            d="M176,553 C176,553 169,548 169,544 C169,541.5 172.5,540.5 176,543.5 C179.5,540.5 183,541.5 183,544 C183,548 176,553 176,553 Z"
            fill="#f5e6d3"
            opacity="0.92"
          />

          {hoveredZone === 'mug' && (
            <foreignObject x="116" y="488" width="120" height="28" pointerEvents="none">
              <div className="svg-hover-pill">
                <FontAwesomeIcon icon={faMugHot} />
                <span>Refill Steam</span>
              </div>
            </foreignObject>
          )}
        </g>

        {/* ================= REALISTIC DESK CHRISTMAS TREE (PROCEDURAL PINE NEEDLES) ================= */}
        <g
          onMouseEnter={() => setHoveredZone('tree')}
          onMouseLeave={() => setHoveredZone(null)}
        >
          <foreignObject x="475" y="330" width="170" height="230" pointerEvents="none">
            <TreeCanvas palette={treePalette} />
          </foreignObject>

          {/* Golden star topper (glows extra bright when Dec 25 Christmas Day Gold is unlocked) */}
          <g transform="translate(560, 356)" filter="url(#warmGlow)">
            <polygon
              points="0,-13 3.5,-4 13,-4 5.5,2 8.5,11 0,5.5 -8.5,11 -5.5,2 -13,-4 -3.5,-4"
              fill={adventEffects.christmasGold ? '#fff0a8' : '#ffd166'}
              transform={adventEffects.christmasGold ? 'scale(1.18)' : undefined}
              className="twinkle-slow"
            />
          </g>

          {/* Clickable glossy glass ornaments */}
          {ORNAMENT_POSITIONS.map((orn, idx) => {
            const isPopped = poppedOrnament === idx;
            const color = ORNAMENT_PALETTES[treePalette][idx];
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
                  fill={color}
                  opacity={isPopped ? 0.58 : 0.25}
                  style={{ transition: 'r 0.2s ease, opacity 0.2s ease' }}
                />
                <circle
                  cx={orn.cx}
                  cy={orn.cy}
                  r={isPopped ? 6.5 : 4.5}
                  fill={color}
                  className="ornament-twinkle"
                  style={{ animationDelay: orn.delay, transition: 'r 0.2s ease' }}
                />
                {/* Glossy specular dot */}
                <circle cx={orn.cx - 1.5} cy={orn.cy - 1.5} r="1.2" fill="#ffffff" opacity="0.7" />
              </g>
            );
          })}

          {hoveredZone === 'tree' && (
            <foreignObject x="488" y="322" width="144" height="28" pointerEvents="none">
              <div className="svg-hover-pill">
                <FontAwesomeIcon icon={faTree} />
                <span>Click Ornaments</span>
              </div>
            </foreignObject>
          )}
        </g>

        {/* ================= REALISTIC 3D WOODEN CHAIR FACING THE PC ================= */}
        <g
          className={`interactive-zone ${!chairView ? 'chair-sittable-glow' : ''}`}
          onClick={handleChairLeftClick}
          onContextMenu={handleChairRightClick}
          onMouseEnter={() => setHoveredZone('chair')}
          onMouseLeave={() => setHoveredZone(null)}
          role="button"
          tabIndex={0}
          aria-label="Wooden cabin chair facing the computer. Right-click to sit at desk."
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSetChairView(!chairView);
            }
          }}
        >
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
          <rect x="292" y="718" width="13" height="114" rx="3" fill="url(#chairSpindleGrad)" />
          <rect x="419" y="718" width="13" height="114" rx="3" fill="url(#chairSpindleGrad)" />
          <line x1="298" y1="786" x2="314" y2="762" stroke="#452a1f" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="425" y1="786" x2="410" y2="762" stroke="#452a1f" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="298" y1="794" x2="426" y2="794" stroke="#482c20" strokeWidth="6" strokeLinecap="round" />

          {/* Higher Wooden Spindle Backrest on the VIEWER side (facing the PC!) */}
          <g filter="url(#softShadow)">
            {/* Left & right tall wooden stiles rising from the near edge of the seat */}
            <rect x="292" y="586" width="12" height="132" rx="4" fill="url(#chairSpindleGrad)" />
            <rect x="420" y="586" width="12" height="132" rx="4" fill="url(#chairSpindleGrad)" />
            {/* Vertical wooden spindles */}
            <rect x="319" y="593" width="6.5" height="121" rx="3" fill="url(#chairSpindleGrad)" />
            <rect x="339" y="591" width="6.5" height="123" rx="3" fill="url(#chairSpindleGrad)" />
            <rect x="358.5" y="590" width="6.5" height="124" rx="3" fill="url(#chairSpindleGrad)" />
            <rect x="378" y="591" width="6.5" height="123" rx="3" fill="url(#chairSpindleGrad)" />
            <rect x="398" y="593" width="6.5" height="121" rx="3" fill="url(#chairSpindleGrad)" />
            {/* Curved wooden crest rail */}
            <path
              d="M286,588 Q362,574 438,588 L436,602 Q362,589 288,602 Z"
              fill="#694332"
              stroke="#3b2319"
              strokeWidth="1.5"
              filter="url(#woodGrainRealistic)"
            />
            <path d="M288,588 Q362,575 436,588" fill="none" stroke="#855642" strokeWidth="1.8" opacity="0.7" />
          </g>

          {!chairView && (chairHint || hoveredZone === 'chair') && (
            <foreignObject x="262" y="544" width="200" height="36">
              <div className="calendar-callout">
                <span>{chairHint ? 'Right-click to sit at desk' : 'Desk Chair'}</span>
                <button
                  type="button"
                  className="calendar-open-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setChairHint(false);
                    onSetChairView(true);
                  }}
                >
                  Sit
                </button>
              </div>
            </foreignObject>
          )}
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

          {/* 3D Recessed Arched Firebox (sits behind the FireplaceStoneCanvas arch cutout) */}
          <path
            d="M844,610 L844,450 Q844,410 930,410 Q1016,410 1016,450 L1016,610 Z"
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

          {/* Procedural 3D River-Stone Masonry & Voussoir Arch Canvas */}
          <g filter="url(#softShadow)">
            <foreignObject x="768" y="42" width="324" height="570">
              <FireplaceStoneCanvas />
            </foreignObject>
          </g>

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

          {/* Real-Time Volumetric Blackbody Fire Canvas (behind the iron grate) */}
          <g pointerEvents="none">
            <foreignObject x="855" y="422" width="150" height="186">
              <FireCanvas fireOn={fireOn} />
            </foreignObject>
          </g>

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
          <polygon points="764,324 1096,324 1110,344 750,344" fill="#6b4637" filter="url(#woodGrainRealistic)" />
          <rect x="750" y="344" width="360" height="20" rx="4" fill="#472d22" filter="url(#woodGrainRealistic)" />
          <line x1="750" y1="344" x2="1110" y2="344" stroke="#7c5241" strokeWidth="1.5" />

          {/* Lush Pine Garland with Twinkling Fairy Lights on Mantel */}
          <path
            d="M766,364 Q848,392 930,364 Q1012,392 1094,364"
            fill="none"
            stroke={adventEffects.christmasGold ? '#6b4f1d' : '#1a3026'}
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M766,364 Q848,392 930,364 Q1012,392 1094,364"
            fill="none"
            stroke={adventEffects.christmasGold ? '#d4a243' : '#2d4f3f'}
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

          {/* Three Realistic Chunky Woolen Cable-Knit Christmas Stockings */}
          {/* Stocking 1 (Berry Red Wool with Cream Ribbed Cuff & Toe/Heel) */}
          <g transform="translate(794, 368)">
            <path d="M2,-5 Q4,-10 7,-4" fill="none" stroke="#d9c6b0" strokeWidth="1.6" />
            <path d="M0,0 L20,0 L20,30 Q20,40 31,40 Q38,40 38,47 Q38,54 26,54 L6,54 Q0,54 0,46 Z" fill="#a83b2c" />
            {/* Knit heel & toe patches */}
            <path d="M0,33 Q8,36 7,44 L0,44 Z" fill="#e6d4bc" opacity="0.88" />
            <path d="M30,40 Q38,40 38,47 Q38,54 29,54 Z" fill="#e6d4bc" opacity="0.88" />
            {/* Cable-knit vertical ribbing & Nordic band */}
            <g stroke="#852a1e" strokeWidth="1.4" strokeDasharray="3 2" opacity="0.65">
              <line x1="6" y1="10" x2="6" y2="38" />
              <line x1="11" y1="10" x2="11" y2="42" />
              <line x1="16" y1="10" x2="16" y2="38" />
            </g>
            <line x1="1" y1="20" x2="19" y2="20" stroke="#f5e6d3" strokeWidth="2.8" strokeDasharray="3 2" />
            {/* Chunky ribbed wool cuff */}
            <rect x="-2.5" y="-2" width="25" height="11" rx="4" fill="#efe2d3" stroke="#cbb6a0" strokeWidth="0.8" />
            <g stroke="#cbb6a0" strokeWidth="1.2" opacity="0.75">
              <line x1="2" y1="-1" x2="2" y2="8" />
              <line x1="7" y1="-1" x2="7" y2="8" />
              <line x1="12" y1="-1" x2="12" y2="8" />
              <line x1="17" y1="-1" x2="17" y2="8" />
            </g>
          </g>

          {/* Stocking 2 (Oatmeal Wool with Terracotta Fair-Isle Pattern) */}
          <g transform="translate(866, 376)">
            <path d="M2,-5 Q4,-10 7,-4" fill="none" stroke="#b84332" strokeWidth="1.6" />
            <path d="M0,0 L19,0 L19,27 Q19,36 28,36 Q35,36 35,43 Q35,50 24,50 L6,50 Q0,50 0,42 Z" fill="#dfd0be" />
            <path d="M0,30 Q7,33 6,41 L0,41 Z" fill="#b84332" opacity="0.85" />
            <path d="M27,36 Q35,36 35,43 Q35,50 26,50 Z" fill="#b84332" opacity="0.85" />
            <g stroke="#bfa990" strokeWidth="1.3" strokeDasharray="3 2" opacity="0.7">
              <line x1="5" y1="10" x2="5" y2="35" />
              <line x1="10" y1="10" x2="10" y2="38" />
              <line x1="15" y1="10" x2="15" y2="35" />
            </g>
            <line x1="1" y1="17" x2="18" y2="17" stroke="#2d4a3e" strokeWidth="2.4" strokeDasharray="2 2" />
            <line x1="1" y1="22" x2="18" y2="22" stroke="#d96b43" strokeWidth="2.4" strokeDasharray="3 2" />
            <rect x="-2.5" y="-2" width="24" height="10" rx="4" fill="#a83b2c" stroke="#7d271b" strokeWidth="0.8" />
            <g stroke="#7d271b" strokeWidth="1.2" opacity="0.65">
              <line x1="2" y1="-1" x2="2" y2="7" />
              <line x1="7" y1="-1" x2="7" y2="7" />
              <line x1="12" y1="-1" x2="12" y2="7" />
              <line x1="17" y1="-1" x2="17" y2="7" />
            </g>
          </g>

          {/* Stocking 3 (Pine Green Wool with Gold & Cream Knit) */}
          <g transform="translate(1038, 368)">
            <path d="M2,-5 Q4,-10 7,-4" fill="none" stroke="#d9c6b0" strokeWidth="1.6" />
            <path d="M0,0 L20,0 L20,30 Q20,40 31,40 Q38,40 38,47 Q38,54 26,54 L6,54 Q0,54 0,46 Z" fill="#274237" />
            <path d="M0,33 Q8,36 7,44 L0,44 Z" fill="#e6d4bc" opacity="0.88" />
            <path d="M30,40 Q38,40 38,47 Q38,54 29,54 Z" fill="#e6d4bc" opacity="0.88" />
            <g stroke="#1a2e26" strokeWidth="1.4" strokeDasharray="3 2" opacity="0.68">
              <line x1="6" y1="10" x2="6" y2="38" />
              <line x1="11" y1="10" x2="11" y2="42" />
              <line x1="16" y1="10" x2="16" y2="38" />
            </g>
            <line x1="1" y1="20" x2="19" y2="20" stroke="#ffb347" strokeWidth="2.8" strokeDasharray="3 2" />
            <rect x="-2.5" y="-2" width="25" height="11" rx="4" fill="#efe2d3" stroke="#cbb6a0" strokeWidth="0.8" />
            <g stroke="#cbb6a0" strokeWidth="1.2" opacity="0.75">
              <line x1="2" y1="-1" x2="2" y2="8" />
              <line x1="7" y1="-1" x2="7" y2="8" />
              <line x1="12" y1="-1" x2="12" y2="8" />
              <line x1="17" y1="-1" x2="17" y2="8" />
            </g>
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
            <foreignObject x="850" y="268" width="160" height="30" pointerEvents="none">
              <div className="svg-hover-pill">
                {fireOn ? <FontAwesomeIcon icon={faFire} /> : <FirewoodLogIcon />}
                <span>{fireOn ? 'Click to Extinguish' : 'Click to Light Fire'}</span>
              </div>
            </foreignObject>
          )}
        </g>

        {/* ================= INTERACTIVE WOODEN-AND-LINEN 10-DAY WALL ADVENT CALENDAR (RIGHT SPRUCE WALL) ================= */}
        <g
          className="interactive-zone"
          onClick={handleCalendarLeftClick}
          onContextMenu={handleCalendarRightClick}
          onMouseEnter={() => setHoveredZone('calendar')}
          onMouseLeave={() => setHoveredZone(null)}
          role="button"
          tabIndex={0}
          aria-label="10-Day Christmas Advent Calendar (Dec 16 to Dec 25). Right-click to open calendar."
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenAdventCalendar();
            }
          }}
        >
          {/* Brass nail & twine hanger */}
          <circle cx="1262" cy="126" r="4" fill="#d4a243" stroke="#5c4114" strokeWidth="1" />
          <path d="M1200,154 L1262,126 L1324,154" fill="none" stroke="#c9b296" strokeWidth="2.2" strokeLinecap="round" />

          {/* Cast shadow on spruce wall */}
          <rect x="1156" y="152" width="216" height="218" rx="8" fill="#080504" opacity="0.55" />

          {/* Wooden header & frame */}
          <rect x="1152" y="148" width="220" height="218" rx="8" fill="#4f3123" stroke="#2d1a12" strokeWidth="2" />
          {/* Wood grain on top header */}
          <rect x="1156" y="152" width="212" height="34" rx="5" fill="#633e2c" />
          <line x1="1166" y1="162" x2="1244" y2="162" stroke="#45291c" strokeWidth="1.2" opacity="0.5" />
          <line x1="1272" y1="172" x2="1352" y2="172" stroke="#45291c" strokeWidth="1.2" opacity="0.5" />

          {/* Tiny pine sprig & red berries on top-left corner */}
          <g transform="translate(1162, 152)">
            <path d="M0,12 Q-6,4 -12,10 M2,10 Q0,0 -6,-4 M4,11 Q10,2 16,6" fill="none" stroke="#2d4a3e" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="-1" cy="7" r="2.5" fill="#c94032" />
            <circle cx="5" cy="9" r="2.3" fill="#d9483b" />
          </g>

          {/* Header title */}
          <text
            x="1262"
            y="174"
            textAnchor="middle"
            fill="#f5e6d3"
            fontSize="12"
            fontWeight="700"
            letterSpacing="1"
            fontFamily="system-ui, sans-serif"
          >
            DEC 16 – 25
          </text>

          {/* Warm fairy-light bulbs reacting to cabin lighting */}
          <g filter="url(#warmGlow)" opacity={fireOn || adventEffects.solsticeAmber ? 1 : 0.45}>
            <circle cx="1186" cy="186" r="2.8" fill={adventEffects.christmasGold ? '#fff0a8' : '#ffb347'} className="twinkle-fast" />
            <circle cx="1224" cy="186" r="2.8" fill="#ffe494" className="twinkle-slow" />
            <circle cx="1262" cy="186" r="2.8" fill={adventEffects.christmasGold ? '#fff0a8' : '#ffb347'} className="twinkle-fast" />
            <circle cx="1300" cy="186" r="2.8" fill="#ffe494" className="twinkle-slow" />
            <circle cx="1338" cy="186" r="2.8" fill={adventEffects.christmasGold ? '#fff0a8' : '#ffb347'} className="twinkle-fast" />
          </g>

          {/* Woven linen backing board */}
          <rect x="1162" y="192" width="200" height="162" rx="5" fill="#d8c6b0" stroke="#9e876e" strokeWidth="1.5" />

          {/* 10 Advent Doors (5 columns x 2 rows) */}
          {Array.from({ length: 10 }, (_, idx) => {
            const d = 16 + idx;
            const col = idx % 5;
            const row = Math.floor(idx / 5);
            const dx = 1170 + col * 37.5;
            const dy = 202 + row * 56;
            const isUnlocked = unlockedDays.includes(d);
            const isOpened = openedDays.includes(d);
            return (
              <g key={d} transform={`translate(${dx}, ${dy})`}>
                <rect
                  x="0"
                  y="0"
                  width="32"
                  height="44"
                  rx="4"
                  fill={isOpened ? '#2d4a3e' : isUnlocked ? '#c9623b' : '#b8a38b'}
                  stroke={isUnlocked ? '#ffb347' : '#8c755e'}
                  strokeWidth={isUnlocked ? '1.5' : '1'}
                />
                <text
                  x="16"
                  y="27"
                  textAnchor="middle"
                  fill={isUnlocked || isOpened ? '#f5e6d3' : '#524034'}
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="system-ui, sans-serif"
                >
                  {d}
                </text>
              </g>
            );
          })}

          {/* Optional Dec 23 8x8 pixel stamp placed onto the calendar board */}
          {adventEffects.calendarStamp && (
            <g transform="translate(1322, 318)">
              <rect x="-2" y="-2" width="28" height="28" rx="3" fill="#f5e6d3" stroke="#8c755e" strokeWidth="1" />
              {adventEffects.calendarStamp.map((rowArr, r) =>
                rowArr.map((on, c) =>
                  on ? <rect key={`${r}-${c}`} x={c * 3} y={r * 3} width="2.8" height="2.8" fill="#c94032" /> : null
                )
              )}
            </g>
          )}

          {/* Left-click callout or hover Open button for touch/trackpad users */}
          {(calendarHint || hoveredZone === 'calendar') && (
            <foreignObject x="1152" y="372" width="220" height="36">
              <div className="calendar-callout">
                <span>{calendarHint ? 'Right-click to open calendar' : 'Advent Calendar'}</span>
                <button
                  type="button"
                  className="calendar-open-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenAdventCalendar();
                  }}
                >
                  Open
                </button>
              </div>
            </foreignObject>
          )}
        </g>

        {/* ================= SLEEPING KITTEN ON RUG NEAR FIREPLACE & TABLE ================= */}
        <SleepingKitten fireOn={fireOn} onPet={handleKittenPet} />

        {easterEggToast && (
          <foreignObject x="550" y="592" width="340" height="38" pointerEvents="none">
            <div className="easter-egg-toast">
              <FontAwesomeIcon icon={faHeart} />
              <span>15 Pets! Ultra-Realistic Desk &amp; Carpet Unlocked</span>
            </div>
          </foreignObject>
        )}

        {/* ================= SCHRÖDINGER'S SECRET SANTA QUANTUM GIFT BOX (IN FRONT OF FIREPLACE) ================= */}
        <g
          transform="translate(886, 676)"
          className="interactive-zone"
          onClick={(e) => {
            e.stopPropagation();
            onOpenQuantumGift();
          }}
          onMouseEnter={() => setHoveredZone('quantumGift')}
          onMouseLeave={() => setHoveredZone(null)}
          role="button"
          tabIndex={0}
          aria-label="Schrödinger's Secret Santa wrapped gift box on the rug in front of the fireplace. Click to unwrap."
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenQuantumGift();
            }
          }}
        >
          <g transform="scale(2)">
            {/* Contact shadow on rug */}
            <ellipse cx="32" cy="52" rx="33" ry="8" fill="#0d0705" opacity="0.52" />

            {/* 3D Wrapped Gift Box (Evergreen & Gold Ribbon + Crimson Bow) */}
            <rect x="6" y="16" width="52" height="36" rx="4" fill="#1e4637" stroke="#10291f" strokeWidth="1.4" />
            {/* Side depth shading */}
            <rect x="44" y="16" width="14" height="36" rx="2" fill="#153226" opacity="0.7" />
            {/* Vertical gold ribbon */}
            <rect x="27" y="16" width="10" height="36" fill="#e6a844" />
            {/* Lid */}
            <rect x="3" y="8" width="58" height="11" rx="3" fill="#285c48" stroke="#122d22" strokeWidth="1.4" />
            <rect x="27" y="8" width="10" height="11" fill="#ffb84d" />

            {/* Crisp SVG Crimson Ribbon Bow */}
            <path d="M32,8 Q18,-5 17,6 Q18,13 32,10 Z" fill="#d9483b" stroke="#8f281f" strokeWidth="1" />
            <path d="M32,8 Q46,-5 47,6 Q46,13 32,10 Z" fill="#d9483b" stroke="#8f281f" strokeWidth="1" />
            <circle cx="32" cy="9" r="3.5" fill="#ffb347" stroke="#8f281f" strokeWidth="0.9" />

            {/* Subtle floating SVG quantum sparkle glyphs (ψ, ✦, ❄) */}
            <g pointerEvents="none" fontFamily="system-ui, sans-serif" fontWeight="700">
              <text x="-4" y="12" fontSize="9.5" fill="#8ce0b3" className="quantum-sparkle quantum-sparkle-1">
                ψ
              </text>
              <text x="58" y="4" fontSize="9" fill="#ffbe55" className="quantum-sparkle quantum-sparkle-2">
                ✦
              </text>
              <text x="29" y="-8" fontSize="9" fill="#cce7ff" className="quantum-sparkle quantum-sparkle-3">
                ❄
              </text>
            </g>
          </g>

          {hoveredZone === 'quantumGift' && (
            <foreignObject x="-12" y="-36" width="152" height="28" pointerEvents="none">
              <div className="svg-hover-pill">
                <span>Secret Santa Box</span>
              </div>
            </foreignObject>
          )}
        </g>

        {/* ================= PLACEHOLDER ZONES (RIGHT RUG) ================= */}
        <g aria-label="Open rug space on right for future gift box" />
        </g>

        {/* Solstice Amber lighting overlay when Dec 21 Solstice Candle Ritual is completed */}
        {adventEffects.solsticeAmber && (
          <rect
            x="0"
            y="0"
            width="1800"
            height="1020"
            fill="#ffb347"
            opacity="0.09"
            pointerEvents="none"
          />
        )}
        {/* Subtle cinematic camera vignette across the cabin */}
        <rect x="0" y="0" width="1800" height="1020" fill="url(#roomVignetteGrad)" pointerEvents="none" />
      </svg>
    </div>
  );
};
