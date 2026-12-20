import { FleetSide } from '../types';

export type TankModelId =
  | 'm4_sherman'
  | 'm4a3e8_easy8'
  | 'm26_pershing'
  | 'type97_chiha'
  | 'type3_chinu'
  | 'panzer_iv_h'
  | 'tiger_i'
  | 't34_85';

export type ArtilleryModelId =
  | 'm2a1_105'
  | 'm1_155_long_tom'
  | 'type96_150'
  | 'pak40_75'
  | 'flak18_88_at'
  | 'ml20_152';

export type AAGunModelId =
  | 'bofors_40_twin'
  | 'm1_90_aa'
  | 'flak36_88'
  | 'flak38_quad20'
  | 'type88_75_aa'
  | 'type96_25_triple';

export interface TankModelSpec {
  id: TankModelId;
  nameCn: string;
  nation: string;
  hullColor: number;
  accentColor: number;
  scale: number;
  frontArmorMm: number;
  sideArmorMm: number;
  rearArmorMm: number;
  crew: number;
  speed: number;
  range: number;
  reloadTime: number;
  caliberMm: number;
  penetrationMm: number;
  explosivePower: number;
  infantryDmg: number;
  hullStyle: 'sherman' | 'pershing' | 'chiha' | 'chinu' | 'panzer4' | 'tiger' | 't34';
  hasMuzzleBrake: boolean;
  hasSideSkirts?: boolean;
  hasFuelDrums?: boolean;
  hasHorseshoeAntenna?: boolean;
  barrelLength: number;
}

export interface ArtilleryModelSpec {
  id: ArtilleryModelId;
  nameCn: string;
  nation: string;
  paintColor: number;
  scale: number;
  caliberMm: number;
  range: number;
  reloadTime: number;
  muzzleVelocity: number;
  damage: number;
  penetrationMm: number;
  dispersionRad: number;
  shellType: 'HE' | 'AP';
  directFire?: boolean;
  barrelLength: number;
  elevationRad: number;
  hasMuzzleBrake: boolean;
  carriageStyle: 'split_trail' | 'heavy_bogie' | 'cruciform' | 'at_low';
}

export interface AAGunModelSpec {
  id: AAGunModelId;
  nameCn: string;
  nation: string;
  paintColor: number;
  scale: number;
  caliberMm: number;
  barrels: 1 | 2 | 3 | 4;
  range: number;
  reloadTime: number;
  burstCount: number;
  barrelLength: number;
  mountStyle: 'bofors_twin' | 'heavy_cruciform' | 'quad_20' | 'type88_star' | 'triple_25';
  hasShield: boolean;
  hasDirector?: boolean;
}

export const TANK_CATALOG: Record<TankModelId, TankModelSpec> = {
  m4_sherman: {
    id: 'm4_sherman',
    nameCn: 'M4 谢尔曼',
    nation: '美国',
    hullColor: 0x526142,
    accentColor: 0xdbeafe,
    scale: 1.0,
    frontArmorMm: 76,
    sideArmorMm: 38,
    rearArmorMm: 28,
    crew: 5,
    speed: 25,
    range: 520,
    reloadTime: 3.7,
    caliberMm: 75,
    penetrationMm: 92,
    explosivePower: 0.88,
    infantryDmg: 46,
    hullStyle: 'sherman',
    hasMuzzleBrake: false,
    barrelLength: 6.2,
  },
  m4a3e8_easy8: {
    id: 'm4a3e8_easy8',
    nameCn: 'M4A3E8 易八',
    nation: '美国',
    hullColor: 0x4b5b3c,
    accentColor: 0xdbeafe,
    scale: 1.03,
    frontArmorMm: 88,
    sideArmorMm: 38,
    rearArmorMm: 30,
    crew: 5,
    speed: 28,
    range: 620,
    reloadTime: 3.5,
    caliberMm: 76,
    penetrationMm: 128,
    explosivePower: 0.92,
    infantryDmg: 48,
    hullStyle: 'sherman',
    hasMuzzleBrake: true,
    barrelLength: 8.6,
  },
  m26_pershing: {
    id: 'm26_pershing',
    nameCn: 'M26 潘兴',
    nation: '美国',
    hullColor: 0x47543a,
    accentColor: 0xdbeafe,
    scale: 1.14,
    frontArmorMm: 112,
    sideArmorMm: 76,
    rearArmorMm: 51,
    crew: 5,
    speed: 23,
    range: 700,
    reloadTime: 4.5,
    caliberMm: 90,
    penetrationMm: 162,
    explosivePower: 1.18,
    infantryDmg: 60,
    hullStyle: 'pershing',
    hasMuzzleBrake: true,
    barrelLength: 9.8,
  },
  type97_chiha: {
    id: 'type97_chiha',
    nameCn: '九七式中战车',
    nation: '日本',
    hullColor: 0x73694f,
    accentColor: 0xfde68a,
    scale: 0.92,
    frontArmorMm: 36,
    sideArmorMm: 25,
    rearArmorMm: 20,
    crew: 4,
    speed: 25,
    range: 490,
    reloadTime: 3.9,
    caliberMm: 47,
    penetrationMm: 68,
    explosivePower: 0.72,
    infantryDmg: 38,
    hullStyle: 'chiha',
    hasMuzzleBrake: false,
    hasHorseshoeAntenna: true,
    barrelLength: 5.5,
  },
  type3_chinu: {
    id: 'type3_chinu',
    nameCn: '三式中战车',
    nation: '日本',
    hullColor: 0x6b6147,
    accentColor: 0xfde68a,
    scale: 0.96,
    frontArmorMm: 50,
    sideArmorMm: 25,
    rearArmorMm: 20,
    crew: 5,
    speed: 24,
    range: 590,
    reloadTime: 4.0,
    caliberMm: 75,
    penetrationMm: 96,
    explosivePower: 0.85,
    infantryDmg: 44,
    hullStyle: 'chinu',
    hasMuzzleBrake: false,
    barrelLength: 7.4,
  },
  panzer_iv_h: {
    id: 'panzer_iv_h',
    nameCn: '四号坦克 H 型',
    nation: '德国',
    hullColor: 0x8d825f,
    accentColor: 0xf1f5f9,
    scale: 1.02,
    frontArmorMm: 80,
    sideArmorMm: 45,
    rearArmorMm: 25,
    crew: 5,
    speed: 26,
    range: 640,
    reloadTime: 3.6,
    caliberMm: 75,
    penetrationMm: 136,
    explosivePower: 0.96,
    infantryDmg: 48,
    hullStyle: 'panzer4',
    hasMuzzleBrake: true,
    hasSideSkirts: true,
    barrelLength: 8.8,
  },
  tiger_i: {
    id: 'tiger_i',
    nameCn: '虎式重战车',
    nation: '德国',
    hullColor: 0x6d706c,
    accentColor: 0xf1f5f9,
    scale: 1.22,
    frontArmorMm: 108,
    sideArmorMm: 82,
    rearArmorMm: 82,
    crew: 5,
    speed: 20,
    range: 760,
    reloadTime: 4.8,
    caliberMm: 88,
    penetrationMm: 168,
    explosivePower: 1.28,
    infantryDmg: 64,
    hullStyle: 'tiger',
    hasMuzzleBrake: true,
    barrelLength: 10.2,
  },
  t34_85: {
    id: 't34_85',
    nameCn: 'T-34/85',
    nation: '苏联',
    hullColor: 0x4d5d40,
    accentColor: 0xfca5a5,
    scale: 1.05,
    frontArmorMm: 90,
    sideArmorMm: 52,
    rearArmorMm: 45,
    crew: 5,
    speed: 30,
    range: 650,
    reloadTime: 4.1,
    caliberMm: 85,
    penetrationMm: 142,
    explosivePower: 1.05,
    infantryDmg: 54,
    hullStyle: 't34',
    hasMuzzleBrake: false,
    hasFuelDrums: true,
    barrelLength: 9.0,
  },
};

export const ARTILLERY_CATALOG: Record<ArtilleryModelId, ArtilleryModelSpec> = {
  m2a1_105: {
    id: 'm2a1_105',
    nameCn: 'M2A1 105mm 榴弹炮',
    nation: '美国',
    paintColor: 0x526142,
    scale: 1.0,
    caliberMm: 105,
    range: 1750,
    reloadTime: 5.8,
    muzzleVelocity: 380,
    damage: 0.36,
    penetrationMm: 58,
    dispersionRad: 0.030,
    shellType: 'HE',
    barrelLength: 8.2,
    elevationRad: 0.42,
    hasMuzzleBrake: false,
    carriageStyle: 'split_trail',
  },
  m1_155_long_tom: {
    id: 'm1_155_long_tom',
    nameCn: 'M1 155mm 长汤姆加农炮',
    nation: '美国',
    paintColor: 0x4a573d,
    scale: 1.24,
    caliberMm: 155,
    range: 2450,
    reloadTime: 8.6,
    muzzleVelocity: 450,
    damage: 0.68,
    penetrationMm: 118,
    dispersionRad: 0.026,
    shellType: 'HE',
    barrelLength: 13.0,
    elevationRad: 0.48,
    hasMuzzleBrake: true,
    carriageStyle: 'heavy_bogie',
  },
  type96_150: {
    id: 'type96_150',
    nameCn: '九六式 15cm 榴弹炮',
    nation: '日本',
    paintColor: 0x73694f,
    scale: 1.12,
    caliberMm: 150,
    range: 1950,
    reloadTime: 7.4,
    muzzleVelocity: 375,
    damage: 0.56,
    penetrationMm: 86,
    dispersionRad: 0.034,
    shellType: 'HE',
    barrelLength: 8.4,
    elevationRad: 0.52,
    hasMuzzleBrake: false,
    carriageStyle: 'split_trail',
  },
  pak40_75: {
    id: 'pak40_75',
    nameCn: 'PaK 40 75mm 反坦克炮',
    nation: '德国',
    paintColor: 0x6b6d68,
    scale: 0.94,
    caliberMm: 75,
    range: 920,
    reloadTime: 3.4,
    muzzleVelocity: 540,
    damage: 0.34,
    penetrationMm: 146,
    dispersionRad: 0.014,
    shellType: 'AP',
    directFire: true,
    barrelLength: 10.6,
    elevationRad: 0.06,
    hasMuzzleBrake: true,
    carriageStyle: 'at_low',
  },
  flak18_88_at: {
    id: 'flak18_88_at',
    nameCn: '88mm 平射反坦克炮',
    nation: '德国',
    paintColor: 0x7d7458,
    scale: 1.15,
    caliberMm: 88,
    range: 1180,
    reloadTime: 4.1,
    muzzleVelocity: 560,
    damage: 0.44,
    penetrationMm: 168,
    dispersionRad: 0.014,
    shellType: 'AP',
    directFire: true,
    barrelLength: 12.2,
    elevationRad: 0.08,
    hasMuzzleBrake: false,
    carriageStyle: 'cruciform',
  },
  ml20_152: {
    id: 'ml20_152',
    nameCn: 'ML-20 152mm 加农榴弹炮',
    nation: '苏联',
    paintColor: 0x4b5b3e,
    scale: 1.2,
    caliberMm: 152,
    range: 2250,
    reloadTime: 8.2,
    muzzleVelocity: 420,
    damage: 0.64,
    penetrationMm: 112,
    dispersionRad: 0.029,
    shellType: 'HE',
    barrelLength: 11.4,
    elevationRad: 0.44,
    hasMuzzleBrake: true,
    carriageStyle: 'heavy_bogie',
  },
};

export const AA_GUN_CATALOG: Record<AAGunModelId, AAGunModelSpec> = {
  bofors_40_twin: {
    id: 'bofors_40_twin',
    nameCn: '博福斯 40mm 双联高炮',
    nation: '盟军',
    paintColor: 0x526142,
    scale: 1.0,
    caliberMm: 40,
    barrels: 2,
    range: 1180,
    reloadTime: 0.95,
    burstCount: 2,
    barrelLength: 6.4,
    mountStyle: 'bofors_twin',
    hasShield: true,
  },
  m1_90_aa: {
    id: 'm1_90_aa',
    nameCn: 'M1 90mm 重型高射炮',
    nation: '美国',
    paintColor: 0x4e5d41,
    scale: 1.18,
    caliberMm: 90,
    barrels: 1,
    range: 1680,
    reloadTime: 2.35,
    burstCount: 1,
    barrelLength: 11.6,
    mountStyle: 'heavy_cruciform',
    hasShield: true,
    hasDirector: true,
  },
  flak36_88: {
    id: 'flak36_88',
    nameCn: '88mm Flak 36 高射炮',
    nation: '德国',
    paintColor: 0x867a5c,
    scale: 1.18,
    caliberMm: 88,
    barrels: 1,
    range: 1660,
    reloadTime: 2.25,
    burstCount: 1,
    barrelLength: 12.0,
    mountStyle: 'heavy_cruciform',
    hasShield: true,
    hasDirector: true,
  },
  flak38_quad20: {
    id: 'flak38_quad20',
    nameCn: '四联装 20mm Flakvierling 38',
    nation: '德国',
    paintColor: 0x626664,
    scale: 0.96,
    caliberMm: 20,
    barrels: 4,
    range: 920,
    reloadTime: 0.65,
    burstCount: 3,
    barrelLength: 4.8,
    mountStyle: 'quad_20',
    hasShield: true,
  },
  type88_75_aa: {
    id: 'type88_75_aa',
    nameCn: '八八式 75mm 高射炮',
    nation: '日本',
    paintColor: 0x73694f,
    scale: 1.1,
    caliberMm: 75,
    barrels: 1,
    range: 1460,
    reloadTime: 2.55,
    burstCount: 1,
    barrelLength: 9.8,
    mountStyle: 'type88_star',
    hasShield: false,
    hasDirector: true,
  },
  type96_25_triple: {
    id: 'type96_25_triple',
    nameCn: '九六式 25mm 三联装高炮',
    nation: '日本',
    paintColor: 0x696452,
    scale: 0.95,
    caliberMm: 25,
    barrels: 3,
    range: 860,
    reloadTime: 0.78,
    burstCount: 3,
    barrelLength: 5.0,
    mountStyle: 'triple_25',
    hasShield: false,
  },
};

export function resolveTankModel(modelId: string | undefined, fleet: FleetSide): TankModelSpec {
  if (modelId && modelId in TANK_CATALOG) return TANK_CATALOG[modelId as TankModelId];
  return fleet === 'teamA' ? TANK_CATALOG.m4_sherman : TANK_CATALOG.type97_chiha;
}

export function resolveArtilleryModel(modelId: string | undefined, fleet: FleetSide): ArtilleryModelSpec {
  if (modelId && modelId in ARTILLERY_CATALOG) return ARTILLERY_CATALOG[modelId as ArtilleryModelId];
  return fleet === 'teamA' ? ARTILLERY_CATALOG.m2a1_105 : ARTILLERY_CATALOG.type96_150;
}

export function resolveAAGunModel(modelId: string | undefined, fleet: FleetSide): AAGunModelSpec {
  if (modelId && modelId in AA_GUN_CATALOG) return AA_GUN_CATALOG[modelId as AAGunModelId];
  return fleet === 'teamA' ? AA_GUN_CATALOG.bofors_40_twin : AA_GUN_CATALOG.type88_75_aa;
}

export type CoastalBatteryCategory = 'open_dp' | 'shielded' | 'casemate' | 'turret';

export type CoastalBatteryModelId =
  | 'jp_type10_120'
  | 'us_m1_90'
  | 'de_flak36_88'
  | 'jp_type3_140'
  | 'su_b13_130'
  | 'us_m1918_155'
  | 'de_m272_150'
  | 'us_mk2_406'
  | 'jp_iwo_152'
  | 'su_mb2_180'
  | 'de_adolf_406'
  | 'uk_bl92_mkx';

export interface CoastalBatteryModelSpec {
  id: CoastalBatteryModelId;
  category: CoastalBatteryCategory;
  categoryLabel: string;
  nameCn: string;
  shortName: string;
  nation: '美国' | '英国' | '苏联' | '日本' | '德国';
  caliberMm: number;
  barrels: number;
  /** Game-scaled anti-ship engagement range in meters (scaled down from historical km for balanced naval duels) */
  range: number;
  reloadTime: number;
  muzzleVelocity: number;
  damage: number;
  penetrationMm: number;
  shellType: 'AP' | 'HE';
  /** Armor/durability multiplier (higher = takes less damage per hit) */
  armorScale: number;
  /** Balanced economy shop cost ($) */
  cost: number;
  /** Optional dual-purpose AA stats for Category 1 open high-angle batteries */
  aaRange?: number;
  aaReload?: number;
  aaThreat?: number;
  /** Visual scale multiplier to match island/ship RTS world proportions */
  modelScale: number;
  /** Hardness tier for carrier task allocator */
  hardness: 'soft' | 'medium' | 'hard';
  /** Horizontal firing half-arc in degrees (180 = full 360°, casemates restricted to avoid wall clipping) */
  yawHalfArcDeg: number;
  /** Maximum elevation angle in degrees (clamped to embrasure roof clearance for casemates) */
  maxPitchDeg: number;
}

export const COASTAL_BATTERY_CATALOG: Record<CoastalBatteryModelId, CoastalBatteryModelSpec> = {
  // ===== 构型一：露天高平两用炮 =====
  us_m1_90: {
    id: 'us_m1_90',
    category: 'open_dp',
    categoryLabel: '露天高平',
    nameCn: 'M1/M2 90mm 高平两用炮',
    shortName: 'M1/M2 90mm',
    nation: '美国',
    caliberMm: 90,
    barrels: 1,
    range: 2350,
    reloadTime: 3.8,
    muzzleVelocity: 560,
    damage: 0.20,
    penetrationMm: 80,
    shellType: 'HE',
    armorScale: 0.65,
    cost: 240,
    aaRange: 1380,
    aaReload: 1.55,
    aaThreat: 0.92,
    modelScale: 2.3,
    hardness: 'soft',
    yawHalfArcDeg: 180,
    maxPitchDeg: 80,
  },
  de_flak36_88: {
    id: 'de_flak36_88',
    category: 'open_dp',
    categoryLabel: '露天高平',
    nameCn: '8.8cm FlaK 36 岸防炮',
    shortName: '8.8cm FlaK 36',
    nation: '德国',
    caliberMm: 88,
    barrels: 1,
    range: 2400,
    reloadTime: 4.2,
    muzzleVelocity: 585,
    damage: 0.24,
    penetrationMm: 115,
    shellType: 'AP',
    armorScale: 0.80,
    cost: 270,
    aaRange: 1340,
    aaReload: 1.7,
    aaThreat: 0.9,
    modelScale: 2.3,
    hardness: 'soft',
    yawHalfArcDeg: 180,
    maxPitchDeg: 85,
  },
  jp_type10_120: {
    id: 'jp_type10_120',
    category: 'open_dp',
    categoryLabel: '露天高平',
    nameCn: '十年式 120mm 高角炮',
    shortName: '十年式 120mm',
    nation: '日本',
    caliberMm: 120,
    barrels: 1,
    range: 2650,
    reloadTime: 5.2,
    muzzleVelocity: 560,
    damage: 0.30,
    penetrationMm: 105,
    shellType: 'HE',
    armorScale: 0.78,
    cost: 310,
    aaRange: 1250,
    aaReload: 2.1,
    aaThreat: 0.78,
    modelScale: 2.3,
    hardness: 'soft',
    yawHalfArcDeg: 180,
    maxPitchDeg: 75,
  },

  // ===== 构型二：带防盾中口径岸炮 =====
  jp_type3_140: {
    id: 'jp_type3_140',
    category: 'shielded',
    categoryLabel: '防盾岸炮',
    nameCn: '三年式 140mm 舰炮',
    shortName: '三年式 140mm',
    nation: '日本',
    caliberMm: 140,
    barrels: 1,
    range: 2950,
    reloadTime: 6.8,
    muzzleVelocity: 580,
    damage: 0.38,
    penetrationMm: 145,
    shellType: 'HE',
    armorScale: 0.95,
    cost: 360,
    modelScale: 2.2,
    hardness: 'medium',
    yawHalfArcDeg: 180,
    maxPitchDeg: 35,
  },
  su_b13_130: {
    id: 'su_b13_130',
    category: 'shielded',
    categoryLabel: '防盾岸炮',
    nameCn: 'B-13 130mm 岸防炮',
    shortName: 'B-13 130mm',
    nation: '苏联',
    caliberMm: 130,
    barrels: 1,
    range: 3200,
    reloadTime: 6.2,
    muzzleVelocity: 615,
    damage: 0.36,
    penetrationMm: 155,
    shellType: 'HE',
    armorScale: 0.95,
    cost: 390,
    modelScale: 2.2,
    hardness: 'medium',
    yawHalfArcDeg: 180,
    maxPitchDeg: 45,
  },
  us_m1918_155: {
    id: 'us_m1918_155',
    category: 'shielded',
    categoryLabel: '防盾岸炮',
    nameCn: '155mm 巴拿马炮座',
    shortName: '155mm 巴拿马炮座',
    nation: '美国',
    caliberMm: 155,
    barrels: 1,
    range: 3150,
    reloadTime: 8.2,
    muzzleVelocity: 585,
    damage: 0.46,
    penetrationMm: 175,
    shellType: 'HE',
    armorScale: 0.78,
    cost: 370,
    modelScale: 2.1,
    hardness: 'medium',
    yawHalfArcDeg: 180,
    maxPitchDeg: 63,
  },

  // ===== 构型三：钢筋混凝土暗堡炮 =====
  jp_iwo_152: {
    id: 'jp_iwo_152',
    category: 'casemate',
    categoryLabel: '混凝土暗堡',
    nameCn: '硫磺岛 152mm 岩洞暗堡',
    shortName: '硫磺岛 152mm 岩洞',
    nation: '日本',
    caliberMm: 152,
    barrels: 1,
    range: 2900,
    reloadTime: 7.6,
    muzzleVelocity: 575,
    damage: 0.44,
    penetrationMm: 175,
    shellType: 'AP',
    armorScale: 1.55,
    cost: 450,
    modelScale: 2.1,
    hardness: 'hard',
    yawHalfArcDeg: 38,
    maxPitchDeg: 28,
  },
  de_m272_150: {
    id: 'de_m272_150',
    category: 'casemate',
    categoryLabel: '混凝土暗堡',
    nameCn: '大西洋壁垒 150mm 暗堡',
    shortName: '大西洋壁垒 150mm',
    nation: '德国',
    caliberMm: 150,
    barrels: 1,
    range: 3100,
    reloadTime: 7.0,
    muzzleVelocity: 595,
    damage: 0.45,
    penetrationMm: 185,
    shellType: 'AP',
    armorScale: 1.65,
    cost: 490,
    modelScale: 2.0,
    hardness: 'hard',
    yawHalfArcDeg: 50,
    maxPitchDeg: 36,
  },
  us_mk2_406: {
    id: 'us_mk2_406',
    category: 'casemate',
    categoryLabel: '混凝土暗堡',
    nameCn: '16英寸 Mk 2 超级暗堡',
    shortName: '16英寸超级暗堡',
    nation: '美国',
    caliberMm: 406,
    barrels: 1,
    range: 3800,
    reloadTime: 15.5,
    muzzleVelocity: 635,
    damage: 1.25,
    penetrationMm: 560,
    shellType: 'AP',
    armorScale: 2.15,
    cost: 880,
    modelScale: 1.72,
    hardness: 'hard',
    yawHalfArcDeg: 45,
    maxPitchDeg: 36,
  },

  // ===== 构型四：全封闭重型旋转炮塔 =====
  uk_bl92_mkx: {
    id: 'uk_bl92_mkx',
    category: 'turret',
    categoryLabel: '重型炮塔',
    nameCn: 'BL 9.2英寸 Mk X 炮塔',
    shortName: 'BL 9.2英寸 Mk X',
    nation: '英国',
    caliberMm: 234,
    barrels: 1,
    range: 3400,
    reloadTime: 10.2,
    muzzleVelocity: 605,
    damage: 0.68,
    penetrationMm: 310,
    shellType: 'AP',
    armorScale: 1.45,
    cost: 580,
    modelScale: 2.0,
    hardness: 'hard',
    yawHalfArcDeg: 180,
    maxPitchDeg: 35,
  },
  su_mb2_180: {
    id: 'su_mb2_180',
    category: 'turret',
    categoryLabel: '重型炮塔',
    nameCn: 'MB-2-180 双联 180mm 炮塔',
    shortName: 'MB-2-180 双联炮塔',
    nation: '苏联',
    caliberMm: 180,
    barrels: 2,
    range: 3600,
    reloadTime: 8.8,
    muzzleVelocity: 625,
    damage: 0.54,
    penetrationMm: 255,
    shellType: 'AP',
    armorScale: 1.60,
    cost: 680,
    modelScale: 2.0,
    hardness: 'hard',
    yawHalfArcDeg: 180,
    maxPitchDeg: 50,
  },
  de_adolf_406: {
    id: 'de_adolf_406',
    category: 'turret',
    categoryLabel: '重型炮塔',
    nameCn: '40.6cm 阿道夫炮塔',
    shortName: '40.6cm 阿道夫炮',
    nation: '德国',
    caliberMm: 406,
    barrels: 1,
    range: 3850,
    reloadTime: 14.8,
    muzzleVelocity: 645,
    damage: 1.28,
    penetrationMm: 580,
    shellType: 'AP',
    armorScale: 2.00,
    cost: 920,
    modelScale: 1.72,
    hardness: 'hard',
    yawHalfArcDeg: 180,
    maxPitchDeg: 52,
  },
};

export function resolveCoastalBatteryModel(
  modelId: string | undefined,
  caliberMm: number | undefined,
  fleet: FleetSide
): CoastalBatteryModelSpec {
  if (modelId && modelId in COASTAL_BATTERY_CATALOG) {
    return COASTAL_BATTERY_CATALOG[modelId as CoastalBatteryModelId];
  }
  const cal = caliberMm ?? 203;
  if (cal >= 300) {
    return fleet === 'teamA' ? COASTAL_BATTERY_CATALOG.us_mk2_406 : COASTAL_BATTERY_CATALOG.de_adolf_406;
  }
  if (cal >= 180) {
    return fleet === 'teamA' ? COASTAL_BATTERY_CATALOG.uk_bl92_mkx : COASTAL_BATTERY_CATALOG.su_mb2_180;
  }
  return fleet === 'teamA' ? COASTAL_BATTERY_CATALOG.us_m1918_155 : COASTAL_BATTERY_CATALOG.jp_type3_140;
}
