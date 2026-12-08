import { useState, useCallback, useEffect } from 'react';
import { CozyCabinScene } from './components/CozyCabinScene';
import { SoundMixerPill, type ChannelState } from './components/SoundMixerPill';
import { cozyAudio, type SoundChannelId, type WeatherMode } from './audio/cozyAudio';
import './App.css';

const WEATHER_ORDER: WeatherMode[] = ['flurries', 'blizzard', 'clear'];

export function App() {
  const [weather, setWeather] = useState<WeatherMode>('flurries');
  const [fireOn, setFireOn] = useState(true);
  const [audioStarted, setAudioStarted] = useState(false);
  const [wallReady, setWallReady] = useState(false);
  const [rugReady, setRugReady] = useState(false);
  const [loadingHidden, setLoadingHidden] = useState(false);

  const cabinReady = wallReady && rugReady;

  useEffect(() => {
    const fallback = window.setTimeout(() => {
      setWallReady(true);
      setRugReady(true);
    }, 1800);
    return () => clearTimeout(fallback);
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
    setWeather((prev) => {
      const next = WEATHER_ORDER[(WEATHER_ORDER.indexOf(prev) + 1) % WEATHER_ORDER.length];
      cozyAudio.setWeatherMode(next);
      return next;
    });
  }, [ensureAudio]);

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

  return (
    <main className="cabin-app">
      {/* Subtle Top-Left Cabin Title */}
      <header className="cabin-brand" aria-label="Forxé Cozy Cabin">
        <span className="brand-dot" aria-hidden="true" />
        <h1 className="brand-title">Forxé Cozy Cabin</h1>
      </header>

      {/* Centerpiece Layered SVG Room */}
      <CozyCabinScene
        weather={weather}
        onCycleWeather={handleCycleWeather}
        fireOn={fireOn}
        onToggleFire={handleToggleFire}
        onMugClick={handleMugClick}
        onOrnamentClick={handleOrnamentClick}
        onWallReady={() => setWallReady(true)}
        onRugReady={() => setRugReady(true)}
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
            <span className="loader-flame" aria-hidden="true">🔥</span>
            <p className="loader-text">Loading your cabin...</p>
            <div className="loader-bar">
              <div className="loader-bar-fill" />
            </div>
          </div>
        </div>
      )}

      {/* Top-Right Glassmorphism Sound Mixer Pill */}
      <SoundMixerPill
        channels={channels}
        audioStarted={audioStarted}
        onStartAudio={ensureAudio}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
      />

      {/* Bottom Corner Watermark Badge */}
      <footer className="watermark-badge">
        Made with <span aria-label="love">❤️</span> by quantumtechcoder
      </footer>
    </main>
  );
}

export default App;
