import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faCheck, faTimes, faCalendarDays } from '@fortawesome/free-solid-svg-icons';
import type { DoorPayload } from '../shared/calendarGate';
import type { AdventCabinEffects } from '../types/cabinThemes';
import {
  PocketChimeSynth,
  SnowflakeCutter,
  MarshmallowRoaster,
  QuantumDreidel,
  ConstellationStargazer,
  SolsticeCandleRitual,
  SecretCocoaMixer,
  PixelStampMaker,
  SantaRadarTracker,
  GoldenFireplaceKey,
} from './advent/AdventToys';

interface AdventCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  doors: DoorPayload[];
  serverIsoDate: string;
  openedDays: number[];
  onMarkOpened: (day: number) => void;
  effects: AdventCabinEffects;
  onUpdateEffects: (patch: Partial<AdventCabinEffects>) => void;
}

export const AdventCalendarModal: React.FC<AdventCalendarModalProps> = ({
  isOpen,
  onClose,
  doors,
  serverIsoDate,
  openedDays,
  onMarkOpened,
  effects,
  onUpdateEffects,
}) => {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  if (!isOpen) return null;

  const activeDoor = doors.find((d) => d.day === selectedDay && d.unlocked) ?? null;

  const renderToy = (day: number) => {
    switch (day) {
      case 16:
        return <PocketChimeSynth />;
      case 17:
        return <SnowflakeCutter effects={effects} onUpdateEffects={onUpdateEffects} />;
      case 18:
        return <MarshmallowRoaster />;
      case 19:
        return <QuantumDreidel />;
      case 20:
        return <ConstellationStargazer effects={effects} onUpdateEffects={onUpdateEffects} />;
      case 21:
        return <SolsticeCandleRitual effects={effects} onUpdateEffects={onUpdateEffects} />;
      case 22:
        return <SecretCocoaMixer effects={effects} onUpdateEffects={onUpdateEffects} />;
      case 23:
        return <PixelStampMaker effects={effects} onUpdateEffects={onUpdateEffects} />;
      case 24:
        return <SantaRadarTracker />;
      case 25:
        return <GoldenFireplaceKey effects={effects} onUpdateEffects={onUpdateEffects} />;
      default:
        return null;
    }
  };

  return (
    <div className="advent-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="10-Day Christmas Advent Calendar">
      <div className="advent-modal" onClick={(e) => e.stopPropagation()}>
        <div className="advent-header">
          <div className="advent-title-row">
            <FontAwesomeIcon icon={faCalendarDays} className="advent-header-icon" />
            <div>
              <h2>Forxé 10-Day Advent Calendar</h2>
              <p className="advent-sub">Server Date: {serverIsoDate || 'Verifying edge clock...'}</p>
            </div>
          </div>
          <button type="button" className="mixer-collapse-btn" onClick={onClose} aria-label="Close Advent Calendar">
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <div className="advent-doors-grid">
          {doors.map((door) => {
            const isOpened = openedDays.includes(door.day);
            const isSelected = selectedDay === door.day;
            return (
              <button
                key={door.day}
                type="button"
                disabled={!door.unlocked}
                className={`advent-door-btn ${door.unlocked ? 'is-unlocked' : 'is-locked'} ${isSelected ? 'is-selected' : ''}`}
                onClick={() => {
                  if (!door.unlocked) return;
                  setSelectedDay(door.day);
                  onMarkOpened(door.day);
                }}
              >
                <span className="door-num">Dec {door.day}</span>
                <span className="door-status">
                  {!door.unlocked ? (
                    <>
                      <FontAwesomeIcon icon={faLock} /> Locked
                    </>
                  ) : isOpened ? (
                    <>
                      <FontAwesomeIcon icon={faCheck} /> {door.title}
                    </>
                  ) : (
                    door.title
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {activeDoor && activeDoor.unlocked && (
          <div className="advent-toy-stage">
            <h3>
              Dec {activeDoor.day} — {activeDoor.title}
            </h3>
            <p className="toy-sub">{activeDoor.subtitle}</p>
            {renderToy(activeDoor.day)}
          </div>
        )}
      </div>
    </div>
  );
};
