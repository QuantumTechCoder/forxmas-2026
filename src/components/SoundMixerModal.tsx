import React, { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFire,
  faWind,
  faMusic,
  faKeyboard,
  faRadio,
  faVolumeHigh,
  faVolumeXmark,
  faTimes,
} from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import type { SoundChannelId } from '../audio/cozyAudio';

export interface ChannelState {
  volume: number;
  muted: boolean;
}

interface SoundMixerModalProps {
  isOpen: boolean;
  onClose: () => void;
  channels: Record<SoundChannelId, ChannelState>;
  audioStarted: boolean;
  masterMuted: boolean;
  onStartAudio: () => void;
  onToggleMasterMute: () => void;
  onVolumeChange: (id: SoundChannelId, value: number) => void;
  onToggleMute: (id: SoundChannelId) => void;
}

const CHANNEL_META: Array<{ id: SoundChannelId; label: string; icon: IconDefinition }> = [
  { id: 'fireplace', label: 'Fireplace Crackle', icon: faFire },
  { id: 'wind', label: 'Winter Wind', icon: faWind },
  { id: 'musicBox', label: 'Lo-Fi Holiday Music Box', icon: faMusic },
  { id: 'keycaps', label: 'Soft Mechanical Keycaps', icon: faKeyboard },
];

export const SoundMixerModal: React.FC<SoundMixerModalProps> = ({
  isOpen,
  onClose,
  channels,
  audioStarted,
  masterMuted,
  onStartAudio,
  onToggleMasterMute,
  onVolumeChange,
  onToggleMute,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="advent-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Cozy Transistor Mixer"
    >
      <div className="advent-modal mixer-modal" onClick={(e) => e.stopPropagation()}>
        <div className="advent-header">
          <div className="advent-title-row">
            <FontAwesomeIcon icon={faRadio} className="advent-header-icon" />
            <div>
              <div className="mixer-title-wrap">
                <h2>Cozy Transistor Mixer</h2>
                <span className="mixer-dot" data-active={audioStarted && !masterMuted} />
              </div>
              <p className="advent-sub">
                {masterMuted
                  ? 'Master muted — all cabin channels silenced'
                  : audioStarted
                    ? 'Procedural Web Audio cabin soundscapes active'
                    : 'Click Play Audio or interact to start soundscapes'}
              </p>
            </div>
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
              className={`master-mute-btn ${masterMuted ? 'is-muted' : ''}`}
              onClick={onToggleMasterMute}
              aria-pressed={masterMuted}
              aria-label={masterMuted ? 'Unmute entire mixer' : 'Mute entire mixer'}
              title={masterMuted ? 'Unmute entire mixer' : 'Mute entire mixer'}
            >
              <FontAwesomeIcon icon={masterMuted ? faVolumeXmark : faVolumeHigh} />
              <span>{masterMuted ? 'Unmute All' : 'Mute All'}</span>
            </button>
            <button
              type="button"
              className="mixer-collapse-btn"
              onClick={onClose}
              aria-label="Close Cozy Mixer"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>
        </div>

        <div className={`mixer-channels mixer-modal-channels ${masterMuted ? 'is-master-muted' : ''}`}>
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
      </div>
    </div>
  );
};
