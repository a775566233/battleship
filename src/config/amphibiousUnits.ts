import { FleetSide, InfantryWeaponType, MapConfig } from '../types';

export type AmphibiousShipClassId = 'apa_transport' | 'lsd_dock' | 'lst_tank';

export type LandingCraftClassId = 'lcvp' | 'lcm' | 'lvt2';

export interface LandingCraftCargoItem {
  kind: 'infantry' | 'tank' | 'artillery';
  modelId?: string;
  weapon?: InfantryWeaponType;
  label: string;
}

export interface AmphibiousShipSpec {
  id: AmphibiousShipClassId;
  nameCn: string;
  shortTag: string;
  /** Capability tag identifying amphibious assault carriers (default MANUAL_LOCKED + threat-avoiding beachhead launch) */
  isAmphibiousCarrier: true;
  cost: number;
  length: number;
  beam: number;
  speed: number;
  maxHp: number;
  /** Maximum landing craft slots carried aboard (APA: 6 LCVP; LSD: 6 LCM/LCVP + 4 LVT; LST: 6 Tank/LCM + 4 LCVP) */
  maxCraftSlots: number;
  /** Whether this ship can carry tank/artillery-loaded LCMs or LVT amphibious tanks */
  canCarryTanks: boolean;
  canCarryArtillery: boolean;
  canCarryAmphibTanks: boolean;
  /** Max armored cargo slots (tanks/artillery/LVT) */
  maxArmorSlots: number;
  /** Max infantry-squad capacity across all embarked craft */
  maxInfantrySlots: number;
  allowedCraft: LandingCraftClassId[];
}

export interface LandingCraftSpec {
  id: LandingCraftClassId;
  nameCn: string;
  emptyCost: number;
  speed: number;
  maxInfantry: number;
  canCarryTank: boolean;
  canCarryArtillery: boolean;
  isAmphibiousVehicle: boolean;
  armorHp: number;
}

export interface PackedCraftBundle {
  id: string;
  nameCn: string;
  craftId: LandingCraftClassId;
  cargo: LandingCraftCargoItem[];
  cost: number;
  requiresTankCarrier: boolean;
}

export interface LoadedCraftEntry {
  id: string;
  craftId: LandingCraftClassId;
  label: string;
  cargo: LandingCraftCargoItem[];
}

export const AMPHIBIOUS_SHIP_CATALOG: Record<AmphibiousShipClassId, AmphibiousShipSpec> = {
  apa_transport: {
    id: 'apa_transport',
    nameCn: '攻击运输舰 (APA)',
    shortTag: '仅步兵艇',
    isAmphibiousCarrier: true,
    cost: 420,
    length: 148,
    beam: 20,
    speed: 24,
    maxHp: 320,
    maxCraftSlots: 6,
    canCarryTanks: false,
    canCarryArtillery: false,
    canCarryAmphibTanks: false,
    maxArmorSlots: 0,
    maxInfantrySlots: 12, // hist: ~1500 troops / 20 LCVP; scaled cleanly for RTS
    allowedCraft: ['lcvp'],
  },
  lsd_dock: {
    id: 'lsd_dock',
    nameCn: '船坞登陆舰 (LSD)',
    shortTag: '步兵+坦克/两栖车',
    isAmphibiousCarrier: true,
    cost: 680,
    length: 140,
    beam: 22,
    speed: 22,
    maxHp: 460,
    maxCraftSlots: 6,
    canCarryTanks: true,
    canCarryArtillery: true,
    canCarryAmphibTanks: true,
    maxArmorSlots: 6,
    maxInfantrySlots: 10,
    allowedCraft: ['lcvp', 'lcm', 'lvt2'],
  },
  lst_tank: {
    id: 'lst_tank',
    nameCn: '坦克登陆舰 (LST)',
    shortTag: '坦克/火炮/两栖车',
    isAmphibiousCarrier: true,
    cost: 620,
    length: 102,
    beam: 16,
    speed: 19,
    maxHp: 420,
    maxCraftSlots: 8,
    canCarryTanks: true,
    canCarryArtillery: true,
    canCarryAmphibTanks: true,
    maxArmorSlots: 8,
    maxInfantrySlots: 8,
    allowedCraft: ['lcvp', 'lcm', 'lvt2'],
  },
};

export const LANDING_CRAFT_CATALOG: Record<LandingCraftClassId, LandingCraftSpec> = {
  lcvp: {
    id: 'lcvp',
    nameCn: 'LCVP 人员登陆艇 (空艇)',
    emptyCost: 60,
    speed: 40,
    maxInfantry: 2, // 2 infantry squads (approx 36 marines scaled)
    canCarryTank: false,
    canCarryArtillery: false,
    isAmphibiousVehicle: false,
    armorHp: 75,
  },
  lcm: {
    id: 'lcm',
    nameCn: 'LCM(3) 机械化登陆艇 (空艇)',
    emptyCost: 110,
    speed: 34,
    maxInfantry: 3,
    canCarryTank: true,
    canCarryArtillery: true,
    isAmphibiousVehicle: false,
    armorHp: 135,
  },
  lvt2: {
    id: 'lvt2',
    nameCn: 'LVT-2 水牛两栖战车',
    emptyCost: 190,
    speed: 31,
    maxInfantry: 1,
    canCarryTank: false,
    canCarryArtillery: false,
    isAmphibiousVehicle: true,
    armorHp: 180,
  },
};

export const PACKED_CRAFT_BUNDLES: PackedCraftBundle[] = [
  {
    id: 'pack_lcvp_rifle',
    nameCn: '步兵登陆艇 (LCVP · 机枪+手榴弹)',
    craftId: 'lcvp',
    requiresTankCarrier: false,
    cost: 225,
    cargo: [
      { kind: 'infantry', weapon: 'mg', label: '陆战重机枪班' },
      { kind: 'infantry', weapon: 'grenade', label: '陆战手榴弹班' },
    ],
  },
  {
    id: 'pack_lcvp_assault',
    nameCn: '攻坚登陆艇 (LCVP · 喷火+迫击炮)',
    craftId: 'lcvp',
    requiresTankCarrier: false,
    cost: 290,
    cargo: [
      { kind: 'infantry', weapon: 'flamethrower', label: '陆战喷火工兵班' },
      { kind: 'infantry', weapon: 'mortar', label: '陆战迫击炮班' },
    ],
  },
  {
    id: 'pack_lcm_sherman',
    nameCn: '坦克登陆艇 (LCM · M4谢尔曼)',
    craftId: 'lcm',
    requiresTankCarrier: true,
    cost: 340,
    cargo: [{ kind: 'tank', modelId: 'm4_sherman', label: 'M4 谢尔曼' }],
  },
  {
    id: 'pack_lcm_artillery',
    nameCn: '炮兵登陆艇 (LCM · 105mm榴弹炮)',
    craftId: 'lcm',
    requiresTankCarrier: true,
    cost: 300,
    cargo: [{ kind: 'artillery', modelId: 'm2a1_105', label: 'M2A1 105mm 榴弹炮' }],
  },
  {
    id: 'pack_lvt_assault',
    nameCn: '两栖突击车 (LVT-2 · 喷火班)',
    craftId: 'lvt2',
    requiresTankCarrier: true,
    cost: 305,
    cargo: [{ kind: 'infantry', weapon: 'flamethrower', label: '两栖喷火突击班' }],
  },
];

/**
 * Returns true ONLY when the opposing side owns at least one capture point flag on the map.
 */
export function enemyHasCapturePoints(mapCfg: MapConfig, myFleet: FleetSide): boolean {
  for (const isl of mapCfg.islands) {
    if (!isl.capturePoints || isl.capturePoints.length === 0) continue;
    for (const cp of isl.capturePoints) {
      const owner = cp.initialOwner ?? isl.owner;
      if (owner !== myFleet && owner !== 'neutral') {
        return true;
      }
      if (owner === 'neutral') {
        return true;
      }
    }
  }
  return false;
}
