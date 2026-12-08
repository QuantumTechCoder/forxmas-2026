import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFire,
  faWind,
  faMusic,
  faKeyboard,
  faChevronDown,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import type { SoundChannelId } from '../audio/cozyAudio';

export interface ChannelState {
  volume: number;
  muted: boolean;
}

interface SoundMixerPillProps {
  channels: Record<SoundChannelId, ChannelState>;
  audioStarted: boolean;
  onStartAudio: () => void;
  onVolumeChange: (id: SoundChannelId, value: number) => void;
  onToggleMute: (id: SoundChannelId) => void;
}

const CHANNEL_META: Array<{ id: SoundChannelId; label: string; icon: IconDefinition }> = [
  { id: 'fireplace', label: 'Fireplace Crackle', icon: faFire },
  { id: 'wind', label: 'Winter Wind', icon: faWind },
  { id: 'musicBox', label: 'Lo-Fi Holiday Music Box', icon: faMusic },
  { id: 'keycaps', label: 'Soft Mechanical Keycaps', icon: faKeyboard },
];

export const SoundMixerPill: React.FC<SoundMixerPillProps> = ({
  channels,
  audioStarted,
  onStartAudio,
  onVolumeChange,
  onToggleMute,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <aside className="mixer-pill" aria-label="Soundscape Mixer">
      <div className="mixer-header">
        <div className="mixer-title-wrap">
          <span className="mixer-dot" data-active={audioStarted} />
          <span className="mixer-title">Cozy Mixer</span>
        </div>
        <div className="mixer-header-actions">
          {!audioStarted && (
            <button
              type="button"
              className="audio-enable-btn"
              onClick={onStartAudio}
              title="Enable cozy Web Audio soundscapes"
            >
              Play Audio
            </button>
          )}
          <button
            type="button"
            className="mixer-collapse-btn"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label={expanded ? 'Collapse sound mixer' : 'Expand sound mixer'}
          >
            <FontAwesomeIcon icon={expanded ? faChevronDown : faChevronRight} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mixer-channels">
          {CHANNEL_META.map(({ id, label, icon }) => {
            const ch = channels[id];
            return (
              <div key={id} className="mixer-row">
                <button
                  type="button"
                  className={`mute-btn ${ch.muted ? 'is-muted' : ''}`}
                  onClick={() => onToggleMute(id)}
                  aria-label={`${ch.muted ? 'Unmute' : 'Mute'} ${label}`}
                  title={ch.muted ? `Unmute ${label}` : `Mute ${label}`}
                >
                  <FontAwesomeIcon icon={icon} />
                </button>
                <div className="slider-col">
                  <div className="slider-label-row">
                    <span className="channel-name">{label}</span>
                    <span className="channel-pct">
                      {ch.muted ? 'Muted' : `${Math.round(ch.volume * 100)}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={ch.muted ? 0 : ch.volume}
                    onChange={(e) => onVolumeChange(id, parseFloat(e.target.value))}
                    aria-label={`${label} volume`}
                    className="cozy-slider"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
};
