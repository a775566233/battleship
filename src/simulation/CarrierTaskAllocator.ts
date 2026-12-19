import * as THREE from 'three';

export type ShoreTargetKind =
  | 'battery'
  | 'airfield'
  | 'at_bunker'
  | 'pillbox'
  | 'aa_fort'
  | 'trench'
  | 'tank'
  | 'artillery'
  | 'infantry';

export type TargetHardness = 'hard' | 'medium' | 'soft';

export type AirframeRole = 'dive_bomber' | 'torp_bomber' | 'fighter';

export type SortieRole = 'SEAD' | 'Strike' | 'Suppress' | 'Escort' | 'CAP';

export type LoadoutId =
  | 'ap_heavy_x1'
  | 'ap_heavy_x2'
  | 'he_light_x4'
  | 'tb_area_he_x6'
  | 'ftr_sead_light'
  | 'ftr_strafe'
  | 'ftr_escort'
  | 'general_gp_x2';

export interface ShoreTargetSnapshot {
  id: string;
  label: string;
  kind: ShoreTargetKind;
  hardness: TargetHardness;
  position: THREE.Vector3;
  /** Normalized current structural integrity / strength in (0, 1] */
  remainingIntegrity: number;
  /** AA threat contribution [0..1+] */
  aaThreat: number;
  /** Strategic value weight (higher = higher priority) */
  strategicValue: number;
  radius: number;
}

export interface TargetCluster {
  id: string;
  center: THREE.Vector3;
  radius: number;
  members: ShoreTargetSnapshot[];
  hardRatio: number;
  softRatio: number;
  aaThreatScore: number;
  totalValue: number;
  dominantKind: ShoreTargetKind;
}

export interface LoadoutSpec {
  id: LoadoutId;
  label: string;
  airframe: AirframeRole;
  bombCount: number;
  damagePerBomb: number;
  penetrationMm: number;
  blastRadius: number;
  hitChanceBase: number;
  /** Effectiveness multiplier against hard targets (bunkers, batteries, tanks) */
  antiHardMult: number;
  /** Effectiveness multiplier against soft targets (infantry, trenches, AA pits) */
  antiSoftMult: number;
  /** AA suppression factor applied to the target cluster */
  suppressionPower: number;
  /** Shell type passed to ballistics */
  shellType: 'AP' | 'HE';
}

export interface SortiePlan {
  id: number;
  airframe: AirframeRole;
  sortieRole: SortieRole;
  loadout: LoadoutSpec;
  targetClusterId: string | null;
  targetId: string | null;
  targetLabel: string;
  targetPos: THREE.Vector3 | null;
  launchDelay: number;
  utilityScore: number;
  expectedDamage: number;
  survivalProb: number;
  reason: string;
}

export interface ReservationState {
  remainingIntegrity: Map<string, number>;
  claimedDamage: Map<string, number>;
  suppressedClusters: Map<string, number>;
  escortedClusters: Set<string>;
}

export interface CarrierWaveInput {
  carrierPos: THREE.Vector3;
  availableDiveBombers: number;
  availableTorpBombers: number;
  availableFighters: number;
  maxDeckSlots: number;
  clusterRadius?: number;
}

export interface CarrierWavePlan {
  clusters: TargetCluster[];
  sorties: SortiePlan[];
  reservation: ReservationState;
  fallbackMode: boolean;
  summaryText: string;
}

export const LOADOUT_CATALOG: Record<LoadoutId, LoadoutSpec> = {
  ap_heavy_x1: {
    id: 'ap_heavy_x1',
    label: '500kg 穿甲航弹 ×1',
    airframe: 'dive_bomber',
    bombCount: 1,
    damagePerBomb: 0.78,
    penetrationMm: 220,
    blastRadius: 18,
    hitChanceBase: 0.76,
    antiHardMult: 1.28,
    antiSoftMult: 0.45,
    suppressionPower: 0.25,
    shellType: 'AP',
  },
  ap_heavy_x2: {
    id: 'ap_heavy_x2',
    label: '250kg 半穿甲航弹 ×2',
    airframe: 'dive_bomber',
    bombCount: 2,
    damagePerBomb: 0.48,
    penetrationMm: 145,
    blastRadius: 24,
    hitChanceBase: 0.74,
    antiHardMult: 1.12,
    antiSoftMult: 0.85,
    suppressionPower: 0.35,
    shellType: 'AP',
  },
  he_light_x4: {
    id: 'he_light_x4',
    label: '100kg 高爆碎弹 ×4',
    airframe: 'dive_bomber',
    bombCount: 4,
    damagePerBomb: 0.28,
    penetrationMm: 52,
    blastRadius: 38,
    hitChanceBase: 0.80,
    antiHardMult: 0.42,
    antiSoftMult: 1.38,
    suppressionPower: 0.55,
    shellType: 'HE',
  },
  tb_area_he_x6: {
    id: 'tb_area_he_x6',
    label: '对地高爆覆盖弹 ×6 (卸雷改装)',
    airframe: 'torp_bomber',
    bombCount: 6,
    damagePerBomb: 0.24,
    penetrationMm: 60,
    blastRadius: 46,
    hitChanceBase: 0.78,
    antiHardMult: 0.55,
    antiSoftMult: 1.48,
    suppressionPower: 0.65,
    shellType: 'HE',
  },
  ftr_sead_light: {
    id: 'ftr_sead_light',
    label: '反防空轻弹 ×2 + 机枪扫射',
    airframe: 'fighter',
    bombCount: 2,
    damagePerBomb: 0.22,
    penetrationMm: 34,
    blastRadius: 22,
    hitChanceBase: 0.82,
    antiHardMult: 0.35,
    antiSoftMult: 1.25,
    suppressionPower: 0.72,
    shellType: 'HE',
  },
  ftr_strafe: {
    id: 'ftr_strafe',
    label: '航炮/机枪对地扫射',
    airframe: 'fighter',
    bombCount: 1,
    damagePerBomb: 0.14,
    penetrationMm: 22,
    blastRadius: 16,
    hitChanceBase: 0.86,
    antiHardMult: 0.15,
    antiSoftMult: 1.18,
    suppressionPower: 0.42,
    shellType: 'HE',
  },
  ftr_escort: {
    id: 'ftr_escort',
    label: '制空护航编队 (轻弹备选)',
    airframe: 'fighter',
    bombCount: 0,
    damagePerBomb: 0,
    penetrationMm: 0,
    blastRadius: 0,
    hitChanceBase: 1,
    antiHardMult: 0,
    antiSoftMult: 0,
    suppressionPower: 0.28,
    shellType: 'HE',
  },
  general_gp_x2: {
    id: 'general_gp_x2',
    label: '250kg 泛用航弹 ×2',
    airframe: 'dive_bomber',
    bombCount: 2,
    damagePerBomb: 0.36,
    penetrationMm: 105,
    blastRadius: 28,
    hitChanceBase: 0.75,
    antiHardMult: 0.9,
    antiSoftMult: 0.95,
    suppressionPower: 0.35,
    shellType: 'HE',
  },
};

export function createReservationState(targets: ShoreTargetSnapshot[]): ReservationState {
  const remainingIntegrity = new Map<string, number>();
  const claimedDamage = new Map<string, number>();
  for (const t of targets) {
    remainingIntegrity.set(t.id, Math.max(0, Math.min(1, t.remainingIntegrity)));
    claimedDamage.set(t.id, 0);
  }
  return {
    remainingIntegrity,
    claimedDamage,
    suppressedClusters: new Map<string, number>(),
    escortedClusters: new Set<string>(),
  };
}

function getEffectiveRemaining(res: ReservationState, targetId: string): number {
  const rem = res.remainingIntegrity.get(targetId) ?? 0;
  const claimed = res.claimedDamage.get(targetId) ?? 0;
  return Math.max(0, rem - claimed);
}

/**
 * Spatial greedy clustering of nearby shore targets into strike packages.
 */
export function clusterShoreTargets(
  targets: ShoreTargetSnapshot[],
  clusterRadius = 260
): TargetCluster[] {
  const alive = targets.filter((t) => t.remainingIntegrity > 0.03);
  const visited = new Set<string>();
  const clusters: TargetCluster[] = [];

  // Sort high-value / AA threats first as cluster seeds
  const seeds = [...alive].sort(
    (a, b) => b.aaThreat * 2 + b.strategicValue - (a.aaThreat * 2 + a.strategicValue)
  );

  for (const seed of seeds) {
    if (visited.has(seed.id)) continue;
    visited.add(seed.id);
    const members: ShoreTargetSnapshot[] = [seed];
    let sumX = seed.position.x;
    let sumY = seed.position.y;
    let sumZ = seed.position.z;

    for (const other of alive) {
      if (visited.has(other.id)) continue;
      const cx = sumX / members.length;
      const cz = sumZ / members.length;
      const d = Math.hypot(other.position.x - cx, other.position.z - cz);
      if (d <= clusterRadius) {
        visited.add(other.id);
        members.push(other);
        sumX += other.position.x;
        sumY += other.position.y;
        sumZ += other.position.z;
      }
    }

    const n = members.length;
    let hardCount = 0;
    let softCount = 0;
    let aaThreatScore = 0;
    let totalValue = 0;
    let maxR = 45;
    let dominant = members[0];

    const center = new THREE.Vector3(sumX / n, sumY / n, sumZ / n);
    for (const m of members) {
      if (m.hardness === 'hard') hardCount += 1;
      else if (m.hardness === 'medium') {
        hardCount += 0.45;
        softCount += 0.55;
      } else {
        softCount += 1;
      }
      aaThreatScore += m.aaThreat * Math.max(0.25, m.remainingIntegrity);
      totalValue += m.strategicValue * Math.max(0.2, m.remainingIntegrity);
      const dist = Math.hypot(m.position.x - center.x, m.position.z - center.z) + m.radius;
      if (dist > maxR) maxR = dist;
      if (m.strategicValue > dominant.strategicValue) dominant = m;
    }

    clusters.push({
      id: `CL-${clusters.length + 1}`,
      center,
      radius: Math.min(340, maxR),
      members,
      hardRatio: hardCount / n,
      softRatio: softCount / n,
      aaThreatScore,
      totalValue,
      dominantKind: dominant.kind,
    });
  }

  return clusters;
}

/**
 * Target-Loadout Utility Score with reservation-aware overkill penalty and AA survival weighting.
 */
export function computeTargetLoadoutUtility(
  target: ShoreTargetSnapshot,
  cluster: TargetCluster,
  loadout: LoadoutSpec,
  res: ReservationState
): { utility: number; expectedDamage: number; survivalProb: number } {
  const effectiveRem = getEffectiveRemaining(res, target.id);
  if (effectiveRem <= 0.04) {
    return { utility: -1, expectedDamage: 0, survivalProb: 1 };
  }

  const hardnessMult =
    target.hardness === 'hard'
      ? loadout.antiHardMult
      : target.hardness === 'soft'
      ? loadout.antiSoftMult
      : (loadout.antiHardMult + loadout.antiSoftMult) * 0.52;

  const rawExpected = loadout.bombCount * loadout.damagePerBomb * loadout.hitChanceBase * hardnessMult;
  // Area/cluster bonus when dropping multiple bombs into a dense cluster
  const clusterBonus =
    loadout.bombCount >= 3 && cluster.members.length >= 2
      ? Math.min(1.45, 1 + (cluster.members.length - 1) * 0.14)
      : 1.0;

  const expectedDamage = Math.min(1.0, rawExpected * clusterBonus);
  const usefulDamage = Math.min(effectiveRem, expectedDamage);
  const overkillWaste = Math.max(0, rawExpected - effectiveRem);

  const suppression = res.suppressedClusters.get(cluster.id) ?? 0;
  const escortBonus = res.escortedClusters.has(cluster.id) ? 0.16 : 0;
  const effectiveAA = Math.max(0, cluster.aaThreatScore * (1 - Math.min(0.75, suppression)) - escortBonus);
  const survivalProb = Math.max(0.32, Math.min(0.98, 1 - effectiveAA * 0.24));

  const aaPriorityBoost = target.kind === 'aa_fort' && loadout.id === 'ftr_sead_light' ? 1.55 : 1.0;
  const matchBonus =
    (target.hardness === 'hard' && loadout.id === 'ap_heavy_x1') ||
    (target.hardness === 'medium' && loadout.id === 'ap_heavy_x2') ||
    (target.hardness === 'soft' && (loadout.id === 'he_light_x4' || loadout.id === 'tb_area_he_x6'))
      ? 1.22
      : 1.0;

  const utility =
    (usefulDamage * target.strategicValue * 100 * aaPriorityBoost * matchBonus - overkillWaste * 24) *
    survivalProb;

  return { utility, expectedDamage: usefulDamage, survivalProb };
}

function getCandidateLoadouts(airframe: AirframeRole): LoadoutSpec[] {
  if (airframe === 'dive_bomber') {
    return [LOADOUT_CATALOG.ap_heavy_x1, LOADOUT_CATALOG.ap_heavy_x2, LOADOUT_CATALOG.he_light_x4];
  }
  if (airframe === 'torp_bomber') {
    return [LOADOUT_CATALOG.tb_area_he_x6];
  }
  return [LOADOUT_CATALOG.ftr_sead_light, LOADOUT_CATALOG.ftr_strafe, LOADOUT_CATALOG.ftr_escort];
}

function applyReservation(
  res: ReservationState,
  target: ShoreTargetSnapshot,
  cluster: TargetCluster,
  loadout: LoadoutSpec,
  expectedDamage: number
): void {
  const prevClaim = res.claimedDamage.get(target.id) ?? 0;
  res.claimedDamage.set(target.id, prevClaim + expectedDamage);

  if (loadout.suppressionPower > 0) {
    const prevSup = res.suppressedClusters.get(cluster.id) ?? 0;
    res.suppressedClusters.set(cluster.id, Math.min(0.85, prevSup + loadout.suppressionPower * 0.45));
  }
  if (loadout.id === 'ftr_escort') {
    res.escortedClusters.add(cluster.id);
  }
}

/**
 * Main pre-launch Task & Loadout Allocator for carrier island-assault support.
 */
export function planCarrierIslandWave(
  targets: ShoreTargetSnapshot[],
  input: CarrierWaveInput
): CarrierWavePlan {
  const clusters = clusterShoreTargets(targets, input.clusterRadius ?? 260);
  const reservation = createReservationState(targets);
  const sorties: SortiePlan[] = [];
  let nextSortieId = 1;

  // Fallback when no valid targets exist
  if (clusters.length === 0) {
    const capCount = Math.min(input.availableFighters, Math.max(0, input.maxDeckSlots));
    for (let i = 0; i < capCount; i++) {
      sorties.push({
        id: nextSortieId++,
        airframe: 'fighter',
        sortieRole: 'CAP',
        loadout: LOADOUT_CATALOG.ftr_escort,
        targetClusterId: null,
        targetId: null,
        targetLabel: '舰队防空巡逻',
        targetPos: null,
        launchDelay: i * 0.55,
        utilityScore: 10,
        expectedDamage: 0,
        survivalProb: 0.99,
        reason: '无有效岸上目标，转为待命/CAP巡逻',
      });
    }
    return {
      clusters: [],
      sorties,
      reservation,
      fallbackMode: true,
      summaryText: '侦察无有效岸上目标，舰载机已转为 CAP 待命巡逻。',
    };
  }

  let remFighters = Math.max(0, input.availableFighters);
  let remDive = Math.max(0, input.availableDiveBombers);
  let remTorp = Math.max(0, input.availableTorpBombers);

  const pickBestAssignment = (
    airframe: AirframeRole,
    allowedLoadouts?: LoadoutSpec[],
    filterAAOnly = false
  ): {
    target: ShoreTargetSnapshot;
    cluster: TargetCluster;
    loadout: LoadoutSpec;
    utility: number;
    expectedDamage: number;
    survivalProb: number;
  } | null => {
    const loadouts = allowedLoadouts ?? getCandidateLoadouts(airframe);
    let best: {
      target: ShoreTargetSnapshot;
      cluster: TargetCluster;
      loadout: LoadoutSpec;
      utility: number;
      expectedDamage: number;
      survivalProb: number;
    } | null = null;

    for (const cl of clusters) {
      for (const t of cl.members) {
        if (filterAAOnly && t.kind !== 'aa_fort' && t.aaThreat < 0.35) continue;
        for (const lo of loadouts) {
          const score = computeTargetLoadoutUtility(t, cl, lo, reservation);
          if (score.utility <= 0) continue;
          if (!best || score.utility > best.utility) {
            best = {
              target: t,
              cluster: cl,
              loadout: lo,
              utility: score.utility,
              expectedDamage: score.expectedDamage,
              survivalProb: score.survivalProb,
            };
          }
        }
      }
    }
    return best;
  };

  // Phase 1: SEAD (AA suppression fighters launch FIRST, delay = 0..1.2s)
  const highAAClusters = clusters.filter((c) => c.aaThreatScore >= 0.55);
  let seadCount = 0;
  while (remFighters > 0 && seadCount < Math.max(2, highAAClusters.length * 2)) {
    const pick = pickBestAssignment('fighter', [LOADOUT_CATALOG.ftr_sead_light], true);
    if (!pick) break;
    applyReservation(reservation, pick.target, pick.cluster, pick.loadout, pick.expectedDamage);
    sorties.push({
      id: nextSortieId++,
      airframe: 'fighter',
      sortieRole: 'SEAD',
      loadout: pick.loadout,
      targetClusterId: pick.cluster.id,
      targetId: pick.target.id,
      targetLabel: pick.target.label,
      targetPos: pick.target.position.clone(),
      launchDelay: seadCount * 0.5,
      utilityScore: pick.utility,
      expectedDamage: pick.expectedDamage,
      survivalProb: pick.survivalProb,
      reason: `防空威胁高(${pick.cluster.aaThreatScore.toFixed(1)})，先发压制`,
    });
    remFighters--;
    seadCount++;
  }

  // Reserve 1 escort fighter for highest-value high-AA cluster if available
  if (remFighters > 0 && highAAClusters.length > 0) {
    const topCL = [...highAAClusters].sort((a, b) => b.totalValue - a.totalValue)[0];
    reservation.escortedClusters.add(topCL.id);
    sorties.push({
      id: nextSortieId++,
      airframe: 'fighter',
      sortieRole: 'Escort',
      loadout: LOADOUT_CATALOG.ftr_escort,
      targetClusterId: topCL.id,
      targetId: null,
      targetLabel: `${topCL.id} 护航`,
      targetPos: topCL.center.clone(),
      launchDelay: 0.6 + seadCount * 0.45,
      utilityScore: 42,
      expectedDamage: 0,
      survivalProb: 0.94,
      reason: `护航打击包切入 ${topCL.id}，降低拦截损耗`,
    });
    remFighters--;
  }

  // Phase 2: Dive Bomber Strike / Suppress (staggered behind SEAD by +2.5s)
  const strikeBaseDelay = seadCount > 0 ? 2.5 + seadCount * 0.4 : 0.4;
  let strikeIdx = 0;
  while (remDive > 0) {
    const pick = pickBestAssignment('dive_bomber');
    if (!pick) {
      // Fallback: all targets already fully claimed -> assign general-purpose backup sortie
      const cl = clusters[strikeIdx % clusters.length];
      sorties.push({
        id: nextSortieId++,
        airframe: 'dive_bomber',
        sortieRole: 'Strike',
        loadout: LOADOUT_CATALOG.general_gp_x2,
        targetClusterId: cl.id,
        targetId: null,
        targetLabel: `${cl.id} 补刀/覆盖`,
        targetPos: cl.center.clone(),
        launchDelay: strikeBaseDelay + strikeIdx * 0.6,
        utilityScore: 8,
        expectedDamage: 0,
        survivalProb: 0.8,
        reason: '目标已被认领完毕，转泛用挂载补刀',
      });
      remDive--;
      strikeIdx++;
      continue;
    }
    applyReservation(reservation, pick.target, pick.cluster, pick.loadout, pick.expectedDamage);
    sorties.push({
      id: nextSortieId++,
      airframe: 'dive_bomber',
      sortieRole: pick.loadout.id === 'he_light_x4' ? 'Suppress' : 'Strike',
      loadout: pick.loadout,
      targetClusterId: pick.cluster.id,
      targetId: pick.target.id,
      targetLabel: pick.target.label,
      targetPos: pick.target.position.clone(),
      launchDelay: strikeBaseDelay + strikeIdx * 0.55,
      utilityScore: pick.utility,
      expectedDamage: pick.expectedDamage,
      survivalProb: pick.survivalProb,
      reason: `硬占比${Math.round(pick.cluster.hardRatio * 100)}%/软占比${Math.round(pick.cluster.softRatio * 100)}%，自动选型`,
    });
    remDive--;
    strikeIdx++;
  }

  // Phase 3: Torpedo Bombers converted to area-saturation HE bombing
  let torpIdx = 0;
  while (remTorp > 0) {
    const pick = pickBestAssignment('torp_bomber');
    if (!pick) break;
    applyReservation(reservation, pick.target, pick.cluster, pick.loadout, pick.expectedDamage);
    sorties.push({
      id: nextSortieId++,
      airframe: 'torp_bomber',
      sortieRole: 'Suppress',
      loadout: pick.loadout,
      targetClusterId: pick.cluster.id,
      targetId: pick.target.id,
      targetLabel: pick.target.label,
      targetPos: pick.target.position.clone(),
      launchDelay: strikeBaseDelay + 1.2 + torpIdx * 0.65,
      utilityScore: pick.utility,
      expectedDamage: pick.expectedDamage,
      survivalProb: pick.survivalProb,
      reason: '卸下鱼雷改挂多枚高爆弹实施区域覆盖',
    });
    remTorp--;
    torpIdx++;
  }

  // Phase 4: Remaining fighters strafe soft targets or run CAP
  let ftrIdx = 0;
  while (remFighters > 0) {
    const pick = pickBestAssignment('fighter', [LOADOUT_CATALOG.ftr_strafe]);
    if (pick && pick.target.hardness === 'soft') {
      applyReservation(reservation, pick.target, pick.cluster, pick.loadout, pick.expectedDamage);
      sorties.push({
        id: nextSortieId++,
        airframe: 'fighter',
        sortieRole: 'Suppress',
        loadout: pick.loadout,
        targetClusterId: pick.cluster.id,
        targetId: pick.target.id,
        targetLabel: pick.target.label,
        targetPos: pick.target.position.clone(),
        launchDelay: strikeBaseDelay + 0.5 + ftrIdx * 0.5,
        utilityScore: pick.utility,
        expectedDamage: pick.expectedDamage,
        survivalProb: pick.survivalProb,
        reason: '剩余战斗机执行机枪低空清扫',
      });
    } else {
      sorties.push({
        id: nextSortieId++,
        airframe: 'fighter',
        sortieRole: 'CAP',
        loadout: LOADOUT_CATALOG.ftr_escort,
        targetClusterId: null,
        targetId: null,
        targetLabel: '战区制空巡逻',
        targetPos: null,
        launchDelay: 0.4 + ftrIdx * 0.5,
        utilityScore: 15,
        expectedDamage: 0,
        survivalProb: 0.98,
        reason: '目标已充分分配，转为 CAP 制空巡逻',
      });
    }
    remFighters--;
    ftrIdx++;
  }

  // Deck-slot utility pruning (preserve SEAD/Escort synergy with top Strike plans)
  let finalSorties = sorties;
  if (input.maxDeckSlots > 0 && sorties.length > input.maxDeckSlots) {
    finalSorties = [...sorties]
      .sort((a, b) => {
        const roleBoostA = a.sortieRole === 'SEAD' ? 18 : a.sortieRole === 'Escort' ? 10 : 0;
        const roleBoostB = b.sortieRole === 'SEAD' ? 18 : b.sortieRole === 'Escort' ? 10 : 0;
        return b.utilityScore + roleBoostB - (a.utilityScore + roleBoostA);
      })
      .slice(0, input.maxDeckSlots)
      .sort((a, b) => a.launchDelay - b.launchDelay);
  } else {
    finalSorties.sort((a, b) => a.launchDelay - b.launchDelay);
  }

  const seadN = finalSorties.filter((s) => s.sortieRole === 'SEAD').length;
  const strikeN = finalSorties.filter((s) => s.sortieRole === 'Strike').length;
  const supN = finalSorties.filter((s) => s.sortieRole === 'Suppress').length;
  const escN = finalSorties.filter((s) => s.sortieRole === 'Escort').length;

  return {
    clusters,
    sorties: finalSorties,
    reservation,
    fallbackMode: false,
    summaryText: `共识别 ${clusters.length} 个目标包 · 整备 ${finalSorties.length} 架次 (SEAD ${seadN} / 护航 ${escN} / 打击 ${strikeN} / 压制 ${supN})`,
  };
}
