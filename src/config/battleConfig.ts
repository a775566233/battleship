import { AircraftLoadoutEntry } from '../types';

export interface WeaponBalanceConfig {
  minRange: number;
  maxRange: number;
  reloadTime: number;
  muzzleVelocity: number;
  dragCoeff: number;
  /** Explosive/kinetic destructive energy against compartments & subsystems */
  damage: number;
  penetrationMm: number;
  fireChance: number;
  floodChance: number;
  dispersionRad: number;
  traverseSpeed: number;
}

export interface ShipBalanceConfig {
  /** Reserve buoyancy volume (m^3) before foundering (NO global HP!) */
  reserveBuoyancyM3: number;
  /** Critical list angle (deg) before capsizing */
  capsizeAngleDeg: number;
  /** Total crew complement */
  crewTotal: number;
  /** Max simultaneous damage-control tasks */
  dcTeamCapacity: number;
  /** Total electric drainage pump capacity (m^3/s) */
  pumpRateM3PerSec: number;
  maxSpeedKnots: number;
  maxSpeedUnits: number;
  acceleration: number;
  turnRateRad: number;
  rudderShiftTime: number;
  armor: {
    beltMm: number;
    deckMm: number;
    citadelBeltMm: number;
    bowSternMm: number;
    superstructureMm: number;
    turretFaceMm: number;
  };
  weapons: {
    main: WeaponBalanceConfig;
    secondary: WeaponBalanceConfig;
    light: WeaponBalanceConfig;
  };
}

export interface BattleConfig {
  simulation: {
    gravity: number;
    startDistanceMin: number;
    startDistanceMax: number;
    endModalDelaySec: number;
    /** Max ships allowed per fleet in Fleet Builder (default 10) */
    maxShipsPerFleet: number;
    /** Global multiplier for all weapon ranges & ballistic reach (e.g. 1.55 = +55% range) */
    weaponRangeScale: number;
    /** Ship anti-aircraft flak interception bubble radius (m) */
    aaRange: number;
  };
  ai: {
    minSafeDistance: number;
    maxCombatDistance: number;
    arenaRadius: number;
    preferredRangeMin: number;
    preferredRangeMax: number;
    /** Standoff combat distance for Aircraft Carriers (m) */
    carrierStandoffRange: number;
    closeInDurationSec: number;
  };
  damageRules: {
    floodRatePerM2: number;
    fireHeatRateCPerSec: number;
    fireSpreadTempC: number;
    magazineDetonationTempC: number;
    magazineEmergencyFloodTempC: number;
    directMagazineDetonationChance: number;
    autobounceAngleDeg: number;
    abandonShipCrewRatio: number;
    crewCasualtyScale: number;
  };
  airOps: {
    /** Default island airfield aircraft loadout by concrete WWII aircraft model & count */
    airfieldLoadout: AircraftLoadoutEntry[];
    /** Legacy fallback counts (auto-synced from airfieldLoadout) */
    airfieldBombers: number;
    airfieldFighters: number;
  };
  amphibious: {
    landingWaveIntervalSec: number;
    captureSpeed: number;
    defenderReserveUnits: number;
  };
  ships: {
    bismarck: ShipBalanceConfig;
    hood: ShipBalanceConfig;
  };
}

export const DEFAULT_BATTLE_CONFIG: BattleConfig = {
  simulation: {
    gravity: 92.0,
    startDistanceMin: 2200,
    startDistanceMax: 2800,
    endModalDelaySec: 4.5,
    maxShipsPerFleet: 10,
    weaponRangeScale: 1.55,
    aaRange: 1250,
  },
  ai: {
    minSafeDistance: 420,
    maxCombatDistance: 2850,
    arenaRadius: 4600,
    preferredRangeMin: 680,
    preferredRangeMax: 2350,
    carrierStandoffRange: 3750,
    closeInDurationSec: 90,
  },
  damageRules: {
    floodRatePerM2: 44.0,
    fireHeatRateCPerSec: 12.5,
    fireSpreadTempC: 240,
    magazineDetonationTempC: 310,
    magazineEmergencyFloodTempC: 235,
    directMagazineDetonationChance: 0.14,
    autobounceAngleDeg: 68,
    abandonShipCrewRatio: 0.24,
    crewCasualtyScale: 1.0,
  },
  airOps: {
    airfieldLoadout: [
      { modelId: 'a6m5', count: 16 },
      { modelId: 'd4y', count: 16 },
      { modelId: 'b6n', count: 12 },
    ],
    airfieldBombers: 28,
    airfieldFighters: 16,
  },
  amphibious: {
    landingWaveIntervalSec: 14,
    captureSpeed: 1.0,
    defenderReserveUnits: 14,
  },
  ships: {
    bismarck: {
      reserveBuoyancyM3: 18500,
      capsizeAngleDeg: 38,
      crewTotal: 2065,
      dcTeamCapacity: 5,
      pumpRateM3PerSec: 62,
      maxSpeedKnots: 30.1,
      maxSpeedUnits: 37.5,
      acceleration: 4.8,
      turnRateRad: 0.095,
      rudderShiftTime: 9.5,
      armor: {
        beltMm: 320,
        deckMm: 120,
        citadelBeltMm: 350,
        bowSternMm: 60,
        superstructureMm: 26,
        turretFaceMm: 360,
      },
      weapons: {
        main: {
          minRange: 180,
          maxRange: 2200,
          reloadTime: 13.5,
          muzzleVelocity: 465,
          dragCoeff: 0.00018,
          damage: 1.0,
          penetrationMm: 520,
          fireChance: 0.18,
          floodChance: 0.42,
          dispersionRad: 0.0175,
          traverseSpeed: 0.36,
        },
        secondary: {
          minRange: 120,
          maxRange: 1180,
          reloadTime: 5.8,
          muzzleVelocity: 395,
          dragCoeff: 0.00032,
          damage: 0.32,
          penetrationMm: 95,
          fireChance: 0.16,
          floodChance: 0.12,
          dispersionRad: 0.028,
          traverseSpeed: 0.65,
        },
        light: {
          minRange: 90,
          maxRange: 780,
          reloadTime: 3.3,
          muzzleVelocity: 345,
          dragCoeff: 0.00048,
          damage: 0.14,
          penetrationMm: 45,
          fireChance: 0.09,
          floodChance: 0.03,
          dispersionRad: 0.036,
          traverseSpeed: 1.0,
        },
      },
    },
    hood: {
      reserveBuoyancyM3: 16800,
      capsizeAngleDeg: 36,
      crewTotal: 1418,
      dcTeamCapacity: 4,
      pumpRateM3PerSec: 56,
      maxSpeedKnots: 31.5,
      maxSpeedUnits: 39.8,
      acceleration: 5.4,
      turnRateRad: 0.105,
      rudderShiftTime: 8.4,
      armor: {
        beltMm: 305,
        deckMm: 82,
        citadelBeltMm: 315,
        bowSternMm: 50,
        superstructureMm: 22,
        turretFaceMm: 381,
      },
      weapons: {
        main: {
          minRange: 180,
          maxRange: 2250,
          reloadTime: 14.4,
          muzzleVelocity: 440,
          dragCoeff: 0.00019,
          damage: 1.08,
          penetrationMm: 515,
          fireChance: 0.20,
          floodChance: 0.45,
          dispersionRad: 0.0162,
          traverseSpeed: 0.34,
        },
        secondary: {
          minRange: 100,
          maxRange: 1020,
          reloadTime: 3.9,
          muzzleVelocity: 365,
          dragCoeff: 0.00042,
          damage: 0.24,
          penetrationMm: 52,
          fireChance: 0.14,
          floodChance: 0.08,
          dispersionRad: 0.031,
          traverseSpeed: 0.85,
        },
        light: {
          minRange: 70,
          maxRange: 620,
          reloadTime: 1.45,
          muzzleVelocity: 310,
          dragCoeff: 0.00068,
          damage: 0.07,
          penetrationMm: 22,
          fireChance: 0.05,
          floodChance: 0.0,
          dispersionRad: 0.044,
          traverseSpeed: 1.4,
        },
      },
    },
  },
};

function deepMerge<T>(base: T, override: unknown): T {
  if (!override || typeof override !== 'object' || Array.isArray(override)) {
    return base;
  }
  const result = { ...(base as Record<string, unknown>) };
  const overObj = override as Record<string, unknown>;
  for (const key of Object.keys(result)) {
    if (key in overObj && overObj[key] !== undefined) {
      const baseVal = result[key];
      const overVal = overObj[key];
      if (
        baseVal &&
        typeof baseVal === 'object' &&
        !Array.isArray(baseVal) &&
        overVal &&
        typeof overVal === 'object' &&
        !Array.isArray(overVal)
      ) {
        result[key] = deepMerge(baseVal, overVal);
      } else if (Array.isArray(baseVal) && Array.isArray(overVal)) {
        result[key] = overVal;
      } else if (typeof overVal === typeof baseVal) {
        result[key] = overVal;
      }
    }
  }
  return result as T;
}

export function isCustomAirfieldLoadout(cfg: BattleConfig): boolean {
  const cur = cfg.airOps.airfieldLoadout ?? [];
  const def = DEFAULT_BATTLE_CONFIG.airOps.airfieldLoadout;
  if (cur.length !== def.length) return true;
  for (let i = 0; i < cur.length; i++) {
    if (cur[i].modelId !== def[i].modelId || cur[i].count !== def[i].count) return true;
  }
  return false;
}

export async function loadBattleConfig(): Promise<BattleConfig> {
  try {
    const res = await fetch(`./battle-config.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return DEFAULT_BATTLE_CONFIG;
    const raw = await res.json();
    return deepMerge(DEFAULT_BATTLE_CONFIG, raw);
  } catch (err) {
    console.warn('未能读取 ./battle-config.json，已回退使用默认配置:', err);
    return DEFAULT_BATTLE_CONFIG;
  }
}
