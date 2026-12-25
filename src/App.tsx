import { useState, useCallback, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFire, faHeart, faArrowLeft, faGift } from '@fortawesome/free-solid-svg-icons';
import { CozyCabinScene } from './components/CozyCabinScene';
import { SoundMixerModal, type ChannelState } from './components/SoundMixerModal';
import { CustomizePill } from './components/CustomizePill';
import { AdventCalendarModal } from './components/AdventCalendarModal';
import { QuantumGiftModal } from './components/QuantumGiftModal';
import {
  GiftCardPage,
  parseCardParamsFromUrl,
  type HolidayCardParams,
} from './components/GiftCardPage';
import { cozyAudio, type SoundChannelId, type WeatherMode } from './audio/cozyAudio';
import {
  DEFAULT_ADVENT_EFFECTS,
  DEFAULT_CUSTOMIZATION,
  type AdventCabinEffects,
  type CabinCustomization,
} from './types/cabinThemes';
import type { DoorPayload } from './shared/calendarGate';
import './App.css';

const WEATHER_ORDER: WeatherMode[] = ['flurries', 'blizzard', 'clear'];
const OPENED_STORAGE_KEY = 'forxe_advent_opened_v1';

const isGiftRoute = (pathname: string, search: string) =>
  pathname === '/gift' ||
  pathname.startsWith('/gift/') ||
  parseCardParamsFromUrl(search) !== null;

export function App() {
  const [customization, setCustomization] = useState<CabinCustomization>(DEFAULT_CUSTOMIZATION);
  const [adventEffects, setAdventEffects] = useState<AdventCabinEffects>(DEFAULT_ADVENT_EFFECTS);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [quantumGiftOpen, setQuantumGiftOpen] = useState(false);
  const [fireworksLeftSec, setFireworksLeftSec] = useState(0);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [masterMuted, setMasterMuted] = useState(false);
  const [chairView, setChairView] = useState(false);
  const [receivedCard, setReceivedCard] = useState<HolidayCardParams | null>(() =>
    typeof window !== 'undefined' ? parseCardParamsFromUrl(window.location.search) : null
  );
  const [onGiftPage, setOnGiftPage] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? isGiftRoute(window.location.pathname, window.location.search)
      : false
  );
  const [serverIsoDate, setServerIsoDate] = useState('');
  const [unlockedDays, setUnlockedDays] = useState<number[]>([]);
  const [doors, setDoors] = useState<DoorPayload[]>(() =>
    Array.from({ length: 10 }, (_, i) => ({
      day: 16 + i,
      unlocked: false as const,
      title: `Unlocks Dec ${16 + i}`,
    }))
  );
  const [openedDays, setOpenedDays] = useState<number[]>([]);
  const [fireOn, setFireOn] = useState(true);
  const [blindClosed, setBlindClosed] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const [wallReady, setWallReady] = useState(false);
  const [rugReady, setRugReady] = useState(false);
  const [loadingHidden, setLoadingHidden] = useState(false);

  const cabinReady = wallReady && rugReady;

  const handleClearReceivedCard = useCallback(() => {
    setReceivedCard(null);
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState({}, '', '/gift');
    }
  }, []);

  const handleOpenGiftPage = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/gift');
    }
    setOnGiftPage(true);
  }, []);

  const handleBackToCabin = useCallback(() => {
    setReceivedCard(null);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
    }
    setOnGiftPage(false);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const nextCard = parseCardParamsFromUrl(window.location.search);
      setReceivedCard(nextCard);
      setOnGiftPage(isGiftRoute(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (fireworksLeftSec <= 0) return;
    const t = window.setTimeout(() => {
      setFireworksLeftSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(t);
  }, [fireworksLeftSec]);

  useEffect(() => {
    if (!chairView) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !calendarOpen && !mixerOpen && !quantumGiftOpen && !onGiftPage) {
        setChairView(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [chairView, calendarOpen, mixerOpen, quantumGiftOpen, onGiftPage]);

  useEffect(() => {
    const fallback = window.setTimeout(() => {
      setWallReady(true);
      setRugReady(true);
    }, 1800);
    return () => clearTimeout(fallback);
  }, []);

  useEffect(() => {
    let active = true;
    const tzOffset = new Date().getTimezoneOffset();
    fetch(`/api/calendar-day?tzOffset=${encodeURIComponent(String(tzOffset))}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const serverUnlocked: number[] = Array.isArray(data.unlockedDays) ? data.unlockedDays : [];
        setServerIsoDate(typeof data.isoDate === 'string' ? data.isoDate : '');
        setUnlockedDays(serverUnlocked);
        if (Array.isArray(data.doors)) {
          setDoors(data.doors);
        }
        try {
          const raw = localStorage.getItem(OPENED_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              setOpenedDays(parsed.filter((d) => serverUnlocked.includes(d)));
            }
          }
        } catch {
          // Ignore malformed localStorage
        }
      })
      .catch(() => {
        // Keep all doors locked if server date cannot be verified
      });
    return () => {
      active = false;
    };
  }, []);

  const handleMarkOpened = useCallback(
    (day: number) => {
      if (!unlockedDays.includes(day)) return;
      setOpenedDays((prev) => {
        if (prev.includes(day)) return prev;
        const next = [...prev, day];
        try {
          localStorage.setItem(OPENED_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    },
    [unlockedDays]
  );

  const handleUpdateEffects = useCallback((patch: Partial<AdventCabinEffects>) => {
    setAdventEffects((prev) => ({ ...prev, ...patch }));
  }, []);

  useEffect(() => {
    if (!cabinReady) return;
    const t = window.setTimeout(() => setLoadingHidden(true), 460);
    return () => clearTimeout(t);
  }, [cabinReady]);

  const [channels, setChannels] = useState<Record<SoundChannelId, ChannelState>>({
    fireplace: { volume: 0.2, muted: false },
    wind: { volume: 0.75, muted: false },
    musicBox: { volume: 0.55, muted: false },
    keycaps: { volume: 0.25, muted: false },
  });

  const ensureAudio = useCallback(async () => {
    try {
      await cozyAudio.ensureContext();
      if (cozyAudio.isStarted()) {
        setAudioStarted(true);
      }
    } catch {
      // Browser autoplay policy may require a user gesture
    }
  }, []);

  useEffect(() => {
    // Try starting audio immediately; if suspended by browser policy, unlock on first gesture
    ensureAudio();
    const unlock = () => {
      ensureAudio();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [ensureAudio]);

  const handleCycleWeather = useCallback(async () => {
    await ensureAudio();
    setCustomization((prev) => {
      const next = WEATHER_ORDER[(WEATHER_ORDER.indexOf(prev.weather) + 1) % WEATHER_ORDER.length];
      cozyAudio.setWeatherMode(next);
      return { ...prev, weather: next };
    });
  }, [ensureAudio]);

  const handleCustomizationChange = useCallback(
    async (patch: Partial<CabinCustomization>) => {
      await ensureAudio();
      setCustomization((prev) => {
        const next = { ...prev, ...patch };
        if (patch.weather) {
          cozyAudio.setWeatherMode(patch.weather);
        }
        return next;
      });
    },
    [ensureAudio]
  );

  const handleToggleFire = useCallback(async () => {
    await ensureAudio();
    setFireOn((prev) => {
      const next = !prev;
      cozyAudio.setFireOn(next);
      return next;
    });
  }, [ensureAudio]);

  const handleMugClick = useCallback(async () => {
    await cozyAudio.playCeramicClink();
    setAudioStarted(true);
  }, []);

  const handleOrnamentClick = useCallback(async (index: number) => {
    await cozyAudio.playOrnamentChime(index);
    setAudioStarted(true);
  }, []);

  const handleVolumeChange = useCallback(
    async (id: SoundChannelId, value: number) => {
      await ensureAudio();
      const unmute = value > 0;
      setChannels((prev) => ({
        ...prev,
        [id]: { volume: value, muted: !unmute },
      }));
      cozyAudio.setVolume(id, value);
      cozyAudio.setMuted(id, !unmute);
    },
    [ensureAudio]
  );

  const handleToggleMute = useCallback(
    async (id: SoundChannelId) => {
      await ensureAudio();
      setChannels((prev) => {
        const nextMuted = !prev[id].muted;
        cozyAudio.setMuted(id, nextMuted);
        return {
          ...prev,
          [id]: { ...prev[id], muted: nextMuted },
        };
      });
    },
    [ensureAudio]
  );

  const handleToggleMasterMute = useCallback(async () => {
    await ensureAudio();
    setMasterMuted((prev) => {
      const next = !prev;
      cozyAudio.setMasterMuted(next);
      return next;
    });
  }, [ensureAudio]);

  if (onGiftPage) {
    return (
      <GiftCardPage
        serverIsoDate={serverIsoDate}
        initialReceivedCard={receivedCard}
        onBackToCabin={handleBackToCabin}
        onClearReceivedCard={handleClearReceivedCard}
      />
    );
  }

  return (
    <main className="cabin-app" onContextMenu={(e) => e.preventDefault()}>
      {/* Subtle Top-Left Cabin Title + Customize Pill */}
      <div className="top-left-hud">
        <header className="cabin-brand" aria-label="Forxé Cozy Cabin">
          <span className="brand-dot" aria-hidden="true" />
          <h1 className="brand-title">Forxé Cozy Cabin</h1>
        </header>

        <CustomizePill
          value={customization}
          fireOn={fireOn}
          blindClosed={blindClosed}
          onChange={handleCustomizationChange}
          onToggleFire={handleToggleFire}
          onToggleBlind={() => setBlindClosed((v) => !v)}
        />

        <button
          type="button"
          className="gift-nav-pill"
          onClick={handleOpenGiftPage}
          aria-label="Open Christmas Gift Card Studio"
        >
          <FontAwesomeIcon icon={faGift} />
          <span>Gift Card</span>
        </button>

        {chairView && (
          <button
            type="button"
            className="stand-up-pill"
            onClick={() => setChairView(false)}
            aria-label="Stand up from chair and return to full cabin view"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Stand Up</span>
          </button>
        )}
      </div>

      {/* Centerpiece Layered SVG Room */}
      <CozyCabinScene
        customization={customization}
        adventEffects={adventEffects}
        unlockedDays={unlockedDays}
        openedDays={openedDays}
        fireOn={fireOn}
        blindClosed={blindClosed}
        onSetBlindClosed={setBlindClosed}
        onCycleWeather={handleCycleWeather}
        onToggleFire={handleToggleFire}
        onMugClick={handleMugClick}
        onOrnamentClick={handleOrnamentClick}
        onOpenAdventCalendar={() => setCalendarOpen(true)}
        audioStarted={audioStarted}
        masterMuted={masterMuted}
        musicPlaying={audioStarted && !masterMuted && !channels.musicBox.muted && channels.musicBox.volume > 0}
        onOpenMixer={() => setMixerOpen(true)}
        chairView={chairView}
        onSetChairView={setChairView}
        fireworksActive={fireworksLeftSec > 0}
        onOpenQuantumGift={() => setQuantumGiftOpen(true)}
        onWallReady={() => setWallReady(true)}
        onRugReady={() => setRugReady(true)}
      />

      <AdventCalendarModal
        isOpen={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        doors={doors}
        serverIsoDate={serverIsoDate}
        openedDays={openedDays}
        onMarkOpened={handleMarkOpened}
        effects={adventEffects}
        onUpdateEffects={handleUpdateEffects}
      />

      <QuantumGiftModal
        isOpen={quantumGiftOpen}
        onClose={() => setQuantumGiftOpen(false)}
        serverIsoDate={serverIsoDate}
        fireworksLeftSec={fireworksLeftSec}
        onTriggerFireworks={() => setFireworksLeftSec(15)}
      />

      {/* Cozy Loading Screen while Spruce Walls & Fur Rug bake */}
      {!loadingHidden && (
        <div
          className={`cabin-loader ${cabinReady ? 'is-ready' : ''}`}
          role="status"
          aria-live="polite"
          aria-label="Loading your cabin"
        >
          <div className="loader-card">
            <span className="loader-flame" aria-hidden="true">
              <FontAwesomeIcon icon={faFire} />
            </span>
            <p className="loader-text">Loading your cabin...</p>
            <div className="loader-bar">
              <div className="loader-bar-fill" />
            </div>
          </div>
        </div>
      )}

      {/* Centered Glassmorphism Transistor Sound Mixer Modal */}
      <SoundMixerModal
        isOpen={mixerOpen}
        onClose={() => setMixerOpen(false)}
        channels={channels}
        audioStarted={audioStarted}
        masterMuted={masterMuted}
        onStartAudio={ensureAudio}
        onToggleMasterMute={handleToggleMasterMute}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
      />

      {/* Bottom Corner Watermark Badge */}
      <footer className="watermark-badge">
        Made with{' '}
        <span aria-label="love" className="watermark-heart">
          <FontAwesomeIcon icon={faHeart} />
        </span>{' '}
        by quantumtechcoder
      </footer>
    </main>
  );
}

export default App;
