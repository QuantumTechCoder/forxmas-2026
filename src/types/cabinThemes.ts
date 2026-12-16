import type { WeatherMode } from '../audio/cozyAudio';

export type WallTheme = 'spruce' | 'pinewood' | 'birch' | 'gingerbread';
export type RugTheme = 'snowCat' | 'evergreen' | 'crimson' | 'frostSilver';
export type WindowSceneTheme = 'alpinePines' | 'santasSleigh' | 'northPoleVillage' | 'aurora';
export type TimeOfDayTheme = 'midnight' | 'frostyDawn' | 'winterDusk' | 'goldenAfternoon';
export type TreePaletteTheme = 'classic' | 'candlelight' | 'sugarplum';

export interface CabinCustomization {
  wall: WallTheme;
  rug: RugTheme;
  windowScene: WindowSceneTheme;
  weather: WeatherMode;
  timeOfDay: TimeOfDayTheme;
  treePalette: TreePaletteTheme;
}

export const DEFAULT_CUSTOMIZATION: CabinCustomization = {
  wall: 'spruce',
  rug: 'snowCat',
  windowScene: 'alpinePines',
  weather: 'flurries',
  timeOfDay: 'midnight',
  treePalette: 'classic',
};

export interface AdventCabinEffects {
  pinnedSnowflakePath: string | null;
  shootingStarTick: number;
  solsticeAmber: boolean;
  cocoaSteamColor: string;
  calendarStamp: boolean[][] | null;
  christmasGold: boolean;
}

export const DEFAULT_ADVENT_EFFECTS: AdventCabinEffects = {
  pinnedSnowflakePath: null,
  shootingStarTick: 0,
  solsticeAmber: false,
  cocoaSteamColor: '#f5e6d3',
  calendarStamp: null,
  christmasGold: false,
};
