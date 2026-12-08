import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTree,
  faFire,
  faChevronDown,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import { FirewoodLogIcon, WindowBlindIcon } from './CustomIcons';
import type { WeatherMode } from '../audio/cozyAudio';
import type {
  CabinCustomization,
  RugTheme,
  TimeOfDayTheme,
  TreePaletteTheme,
  WallTheme,
  WindowSceneTheme,
} from '../types/cabinThemes';

interface CustomizePillProps {
  value: CabinCustomization;
  fireOn: boolean;
  blindClosed: boolean;
  onChange: (patch: Partial<CabinCustomization>) => void;
  onToggleFire: () => void;
  onToggleBlind: () => void;
}

const WALL_OPTS: Array<{ id: WallTheme; label: string }> = [
  { id: 'spruce', label: 'Spruce' },
  { id: 'pinewood', label: 'Pinewood' },
  { id: 'birch', label: 'Frosted Birch' },
  { id: 'gingerbread', label: 'Gingerbread' },
];

const RUG_OPTS: Array<{ id: RugTheme; label: string }> = [
  { id: 'snowCat', label: 'Snow Cat' },
  { id: 'evergreen', label: 'Evergreen' },
  { id: 'crimson', label: 'Santa Crimson' },
  { id: 'frostSilver', label: 'Frost Silver' },
];

const SCENE_OPTS: Array<{ id: WindowSceneTheme; label: string }> = [
  { id: 'alpinePines', label: 'Alpine Pines' },
  { id: 'santasSleigh', label: "Santa's Sleigh" },
  { id: 'northPoleVillage', label: 'North Pole' },
  { id: 'aurora', label: 'Aurora' },
];

const WEATHER_OPTS: Array<{ id: WeatherMode; label: string }> = [
  { id: 'flurries', label: 'Flurries' },
  { id: 'blizzard', label: 'Blizzard' },
  { id: 'clear', label: 'Clear Sky' },
];

const TIME_OPTS: Array<{ id: TimeOfDayTheme; label: string }> = [
  { id: 'midnight', label: 'Eve Midnight' },
  { id: 'frostyDawn', label: 'Frosty Dawn' },
  { id: 'winterDusk', label: 'Winter Dusk' },
  { id: 'goldenAfternoon', label: 'Afternoon' },
];

const TREE_OPTS: Array<{ id: TreePaletteTheme; label: string }> = [
  { id: 'classic', label: 'Classic' },
  { id: 'candlelight', label: 'Candlelight' },
  { id: 'sugarplum', label: 'Sugarplum' },
];

export const CustomizePill: React.FC<CustomizePillProps> = ({
  value,
  fireOn,
  blindClosed,
  onChange,
  onToggleFire,
  onToggleBlind,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <aside className="customize-pill" aria-label="Customize Christmas Cabin">
      <div className="customize-header">
        <button
          type="button"
          className="customize-trigger"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-label={expanded ? 'Collapse cabin customization' : 'Expand cabin customization'}
        >
          <FontAwesomeIcon icon={faTree} className="cust-trigger-icon" />
          <span className="customize-title">Customize Cabin</span>
          <FontAwesomeIcon
            icon={expanded ? faChevronDown : faChevronRight}
            className="customize-chevron"
          />
        </button>
      </div>

      {expanded && (
        <div className="customize-body">
          <div className="cust-group">
            <span className="cust-label">Walls</span>
            <div className="cust-chips">
              {WALL_OPTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`cust-chip ${value.wall === o.id ? 'is-active' : ''}`}
                  onClick={() => onChange({ wall: o.id })}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="cust-group">
            <span className="cust-label">Cat-Fur Carpet</span>
            <div className="cust-chips">
              {RUG_OPTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`cust-chip ${value.rug === o.id ? 'is-active' : ''}`}
                  onClick={() => onChange({ rug: o.id })}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="cust-group">
            <span className="cust-label">Window Scene</span>
            <div className="cust-chips">
              {SCENE_OPTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`cust-chip ${value.windowScene === o.id ? 'is-active' : ''}`}
                  onClick={() => onChange({ windowScene: o.id })}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="cust-group">
            <span className="cust-label">Time of Day</span>
            <div className="cust-chips">
              {TIME_OPTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`cust-chip ${value.timeOfDay === o.id ? 'is-active' : ''}`}
                  onClick={() => onChange({ timeOfDay: o.id })}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="cust-group">
            <span className="cust-label">Weather</span>
            <div className="cust-chips">
              {WEATHER_OPTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`cust-chip ${value.weather === o.id ? 'is-active' : ''}`}
                  onClick={() => onChange({ weather: o.id })}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="cust-group">
            <span className="cust-label">Tree Lights</span>
            <div className="cust-chips">
              {TREE_OPTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`cust-chip ${value.treePalette === o.id ? 'is-active' : ''}`}
                  onClick={() => onChange({ treePalette: o.id })}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="cust-group">
            <span className="cust-label">Room</span>
            <div className="cust-chips">
              <button
                type="button"
                className={`cust-chip ${fireOn ? 'is-active' : ''}`}
                onClick={onToggleFire}
              >
                {fireOn ? (
                  <>
                    <FontAwesomeIcon icon={faFire} /> Fire Lit
                  </>
                ) : (
                  <>
                    <FirewoodLogIcon /> Fire Out
                  </>
                )}
              </button>
              <button
                type="button"
                className={`cust-chip ${blindClosed ? 'is-active' : ''}`}
                onClick={onToggleBlind}
              >
                <WindowBlindIcon /> {blindClosed ? 'Blind Closed' : 'Blind Open'}
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
