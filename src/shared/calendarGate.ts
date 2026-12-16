export interface UnlockedDoorPayload {
  day: number;
  unlocked: true;
  title: string;
  subtitle: string;
}

export interface LockedDoorPayload {
  day: number;
  unlocked: false;
  title: string;
}

export type DoorPayload = UnlockedDoorPayload | LockedDoorPayload;

export interface CalendarApiResponse {
  year: number;
  month: number; // 1-12
  day: number;
  isoDate: string;
  source: 'cloudflare-edge' | 'cloudflare-trace' | 'server-utc';
  unlockedDays: number[];
  doors: DoorPayload[];
}

const DOOR_CATALOG: Record<number, { title: string; subtitle: string }> = {
  16: { title: 'Pocket Chime & Carol Synth', subtitle: 'Play Jingle Bells & Silent Night (A–K)' },
  17: { title: 'SVG Snowflake Cutter', subtitle: 'Cut & unfold a 6-fold snowflake onto the window' },
  18: { title: 'Fireplace Marshmallow Roaster', subtitle: 'Hold over embers for golden-brown perfection' },
  19: { title: 'Quantum Qubit Dreidel', subtitle: 'Spin the brass-and-walnut top for a coding tip' },
  20: { title: 'Constellation Stargazer', subtitle: 'Trace winter stars to trigger a shooting star' },
  21: { title: 'Solstice Candle Ritual', subtitle: 'Light 5 beeswax candles for Solstice Amber glow' },
  22: { title: 'Secret Cocoa Recipe Mixer', subtitle: 'Blend chocolate, peppermint & cinnamon steam' },
  23: { title: 'Pixel & SVG Stamp Maker', subtitle: 'Design an 8×8 stamp for your wall calendar' },
  24: { title: 'Santa Radar & Sleigh Tracker', subtitle: 'Track sleigh telemetry & chime sleigh bells' },
  25: { title: 'Golden Fireplace Key', subtitle: 'Unlock Christmas Day Gold garland & star' },
};

export function buildGatedCalendarResponse(
  serverNow: Date,
  source: CalendarApiResponse['source']
): CalendarApiResponse {
  const year = serverNow.getUTCFullYear();
  const month = serverNow.getUTCMonth() + 1;
  const day = serverNow.getUTCDate();
  const isoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const unlockedDays: number[] = [];
  for (let d = 16; d <= 25; d++) {
    const isUnlocked = year > 2026 || (year === 2026 && month === 12 && day >= d);
    if (isUnlocked) {
      unlockedDays.push(d);
    }
  }

  const doors: DoorPayload[] = [];
  for (let d = 16; d <= 25; d++) {
    if (unlockedDays.includes(d)) {
      const meta = DOOR_CATALOG[d];
      doors.push({
        day: d,
        unlocked: true,
        title: meta.title,
        subtitle: meta.subtitle,
      });
    } else {
      doors.push({
        day: d,
        unlocked: false,
        title: `Unlocks Dec ${d}`,
      });
    }
  }

  return {
    year,
    month,
    day,
    isoDate,
    source,
    unlockedDays,
    doors,
  };
}
