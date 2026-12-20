import * as THREE from 'three';
import {
  AirfieldSpec,
  FleetSide,
  FortificationType,
  GroundUnitType,
  InfantryWeaponType,
  IslandSpec,
  MapConfig,
  ShipClassId,
} from '../types';
import { SHIP_CATALOG } from '../config/ships';
import { getMapConfig } from '../config/maps';
import {
  AA_GUN_CATALOG,
  AAGunModelId,
  ARTILLERY_CATALOG,
  ArtilleryModelId,
  TANK_CATALOG,
  TankModelId,
} from '../config/landUnits';
import { IslandTerrainManager } from '../scene/IslandTerrain';

export type SandboxTool =
  | 'island'
  | 'battery'
  | 'airfield'
  | 'capture_point'
  | 'fortification'
  | 'garrison'
  | 'beach'
  | 'spawn_red'
  | 'spawn_blue'
  | 'preset_ship'
  | 'erase';

export interface SandboxBrushOptions {
  tool: SandboxTool;
  fleet: FleetSide;
  biome: IslandSpec['biome'];
  islandRadius: number;
  islandHeight: number;
  batteryCaliberMm: 150 | 203 | 305;
  airfieldFighters: number;
  airfieldDiveBombers: number;
  airfieldTorpBombers: number;
  captureRadius: number;
  captureOwner: FleetSide | 'neutral';
  fortType: FortificationType;
  aaModelId: AAGunModelId;
  groundType: GroundUnitType;
  tankModelId: TankModelId;
  artModelId: ArtilleryModelId;
  infantryWeapon: InfantryWeaponType;
  ecoBudgetA: number;
  ecoBudgetB: number;
  ecoDeploySec: number;
  ecoFactionA: 'allies' | 'axis' | 'both';
  ecoFactionB: 'allies' | 'axis' | 'both';
  ecoAllowLand: boolean;
  ecoAllowAirfields: boolean;
  presetShipClassId: ShipClassId;
}

const STORAGE_KEY = 'battleship_sandbox_map_v1';

export function createDefaultSandboxMap(): MapConfig {
  return {
    id: 'sandbox',
    name: '自定义沙盒地图',
    subtitle: '由沙盒地图编辑器自由设计：自定义岛屿、岸防炮、机场机种、夺旗据点、堡垒战壕与舰队出生点',
    isAmphibious: true,
    amphibiousAttacker: 'teamA',
    fleetSpawns: {
      teamA: { x: -1900, z: 0, heading: 0 },
      teamB: { x: 2600, z: -900, heading: Math.PI },
    },
    islands: [
      {
        id: 'sb-isl-1',
        name: '沙盒主岛 #1',
        x: 750,
        z: 0,
        avoidRadius: 920,
        biome: 'tropical',
        owner: 'teamB',
        peaks: [
          { dx: 0, dz: 0, radiusX: 600, radiusZ: 540, height: 82 },
          { dx: 180, dz: -240, radiusX: 340, radiusZ: 300, height: 128 },
        ],
        beaches: [
          { x: 220, z: -80, inwardX: 520, inwardZ: -60 },
          { x: 260, z: 180, inwardX: 560, inwardZ: 140 },
        ],
        coastalBatteries: [
          { id: 'sb-cb-1', label: '沙盒 203mm 岸防炮 #1', x: 560, z: -180, caliberMm: 203, range: 3300, reloadTime: 9.5, fleet: 'teamB' },
        ],
        airfields: [
          {
            id: 'sb-af-1',
            label: '沙盒野战机场 #1',
            x: 820,
            z: 80,
            heading: 0.25,
            length: 300,
            aircraftReserve: 10,
            torpBomberReserve: 6,
            fighterReserve: 10,
            fleet: 'teamB',
          },
        ],
        fortifications: [
          { id: 'sb-f-1', label: '沙盒防御战壕 #1', type: 'trench', x: 460, z: -60, heading: 0.1, length: 70, fleet: 'teamB' },
          { id: 'sb-f-2', label: '沙盒机枪碉堡 #1', type: 'pillbox', x: 520, z: 40, heading: -1.5, fleet: 'teamB' },
          { id: 'sb-f-3', label: '沙盒防空高炮阵地 #1', type: 'aa_fort', x: 780, z: -80, heading: 0, fleet: 'teamB' },
        ],
        capturePoints: [
          { id: 'sb-cp-1', code: 'A', name: '据点 A', x: 540, z: -40, radius: 170, initialOwner: 'teamB' },
          { id: 'sb-cp-2', code: 'B', name: '据点 B', x: 840, z: 80, radius: 180, initialOwner: 'teamB' },
        ],
        initialGarrison: [
          { type: 'tank', x: 600, z: 20, label: '沙盒守备坦克', fleet: 'teamB' },
          { type: 'infantry', weapon: 'mg', x: 480, z: -50, label: '沙盒重机枪班', fleet: 'teamB' },
        ],
      },
    ],
  };
}

export class SandboxEditor {
  private scene: THREE.Scene;
  private terrain: IslandTerrainManager;
  private overlayGroup = new THREE.Group();
  private cursorRing: THREE.Mesh;

  public active = false;
  public map: MapConfig;
  public brush: SandboxBrushOptions = {
    tool: 'island',
    fleet: 'teamB',
    biome: 'volcanic_black',
    islandRadius: 640,
    islandHeight: 115,
    batteryCaliberMm: 203,
    airfieldFighters: 10,
    airfieldDiveBombers: 12,
    airfieldTorpBombers: 6,
    captureRadius: 175,
    captureOwner: 'teamB',
    fortType: 'pillbox',
    aaModelId: 'flak36_88',
    groundType: 'tank',
    tankModelId: 'tiger_i',
    artModelId: 'm1_155_long_tom',
    infantryWeapon: 'flamethrower',
    ecoBudgetA: 6000,
    ecoBudgetB: 6000,
    ecoDeploySec: 120,
    ecoFactionA: 'allies',
    ecoFactionB: 'axis',
    ecoAllowLand: true,
    ecoAllowAirfields: true,
    presetShipClassId: 'enterprise',
  };

  public syncEconomyToMap(): void {
    this.map.economy = {
      budgetA: Math.max(500, Math.round(this.brush.ecoBudgetA || 6000)),
      budgetB: Math.max(500, Math.round(this.brush.ecoBudgetB || 6000)),
      deployTimeSec: Math.max(30, Math.min(600, Math.round(this.brush.ecoDeploySec || 120))),
      allowedFactions: {
        teamA: this.brush.ecoFactionA,
        teamB: this.brush.ecoFactionB,
      },
      allowLandUnits: this.brush.ecoAllowLand,
      allowAirfields: this.brush.ecoAllowAirfields,
    };
    this.saveMap();
  }

  private nextItemId = 100;

  constructor(scene: THREE.Scene, terrain: IslandTerrainManager) {
    this.scene = scene;
    this.terrain = terrain;
    this.map = this.loadSavedMap();

    const ringGeo = new THREE.RingGeometry(24, 34, 28);
    ringGeo.rotateX(-Math.PI / 2);
    this.cursorRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
    );
    this.cursorRing.visible = false;
    this.overlayGroup.add(this.cursorRing);
    this.scene.add(this.overlayGroup);
  }

  public loadSavedMap(): MapConfig {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MapConfig;
        if (parsed && Array.isArray(parsed.islands)) {
          parsed.id = 'sandbox';
          return parsed;
        }
      }
    } catch {
      // ignore invalid saved data
    }
    return createDefaultSandboxMap();
  }

  public saveMap(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.map));
    } catch {
      // ignore storage quota
    }
  }

  public loadTemplate(template: 'blank' | 'default' | 'iwo_jima'): void {
    if (template === 'blank') {
      this.map = {
        id: 'sandbox',
        name: '自定义沙盒地图',
        subtitle: '自由构建海陆战场',
        isAmphibious: true,
        amphibiousAttacker: 'teamA',
        fleetSpawns: {
          teamA: { x: -1800, z: 0, heading: 0 },
          teamB: { x: 1800, z: 0, heading: Math.PI },
        },
        islands: [],
      };
    } else if (template === 'iwo_jima') {
      const base = JSON.parse(JSON.stringify(getMapConfig('iwo_jima'))) as MapConfig;
      base.id = 'sandbox';
      base.name = '沙盒改版·硫磺岛';
      base.fleetSpawns = {
        teamA: { x: -1850, z: 0, heading: 0 },
        teamB: { x: 3300, z: 0, heading: Math.PI },
      };
      this.map = base;
    } else {
      this.map = createDefaultSandboxMap();
    }
    this.saveMap();
    this.rebuildSpawnMarkers();
  }

  public loadBaseMap(mapId: MapConfig['id']): void {
    if (mapId === 'sandbox') {
      this.map = this.loadSavedMap();
    } else {
      const base = JSON.parse(JSON.stringify(getMapConfig(mapId))) as MapConfig;
      base.id = 'sandbox';
      base.name = `沙盒·${base.name}`;
      if (!base.fleetSpawns) {
        base.fleetSpawns = {
          teamA: { x: -1600, z: 0, heading: Math.PI * 0.5 },
          teamB: { x: 1600, z: 0, heading: -Math.PI * 0.5 },
        };
      }
      this.map = base;
    }
    this.saveMap();
    this.rebuildSpawnMarkers();
  }

  public setMap(customMap: MapConfig, persist = true): void {
    const cloned = JSON.parse(JSON.stringify(customMap)) as MapConfig;
    cloned.id = 'sandbox';
    this.map = cloned;
    if (persist) {
      this.saveMap();
    }
    this.rebuildSpawnMarkers();
  }

  public setActive(on: boolean): void {
    this.active = on;
    this.overlayGroup.visible = on;
    this.cursorRing.visible = on;
    if (on) this.rebuildSpawnMarkers();
  }

  public updateCursor(worldPos: THREE.Vector3 | null): void {
    if (!this.active || !worldPos) {
      this.cursorRing.visible = false;
      return;
    }
    const y = Math.max(1.2, this.terrain.getTerrainHeight(worldPos.x, worldPos.z) + 2.5);
    this.cursorRing.visible = true;
    this.cursorRing.position.set(worldPos.x, y, worldPos.z);

    let scale = 1.6;
    let color = 0x38bdf8;
    if (this.brush.tool === 'island') {
      scale = this.brush.islandRadius / 30;
      color = 0x4ade80;
    } else if (this.brush.tool === 'capture_point') {
      scale = this.brush.captureRadius / 30;
      color = 0xfacc15;
    } else if (this.brush.tool === 'spawn_red') {
      scale = 3.2;
      color = 0xff6b4a;
    } else if (this.brush.tool === 'spawn_blue') {
      scale = 3.2;
      color = 0x38bdf8;
    } else if (this.brush.tool === 'erase') {
      scale = 2.8;
      color = 0xef4444;
    }
    this.cursorRing.scale.setScalar(scale);
    (this.cursorRing.material as THREE.MeshBasicMaterial).color.setHex(color);
  }

  public rebuildSpawnMarkers(): void {
    // Keep cursorRing at index 0, rebuild all other spawn/beach preview markers
    while (this.overlayGroup.children.length > 1) {
      this.overlayGroup.remove(this.overlayGroup.children.pop()!);
    }

    const addSpawnBeacon = (x: number, z: number, colorHex: number) => {
      const g = new THREE.Group();
      g.position.set(x, 2, z);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(85, 110, 32),
        new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
      );
      ring.rotation.x = -Math.PI / 2;
      g.add(ring);
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(8, 12, 130, 8),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.62 })
      );
      pillar.position.y = 65;
      g.add(pillar);
      this.overlayGroup.add(g);
    };

    if (this.map.fleetSpawns?.teamA) {
      addSpawnBeacon(this.map.fleetSpawns.teamA.x, this.map.fleetSpawns.teamA.z, 0xff5a3d);
    }
    if (this.map.fleetSpawns?.teamB) {
      addSpawnBeacon(this.map.fleetSpawns.teamB.x, this.map.fleetSpawns.teamB.z, 0x38bdf8);
    }

    // Also render yellow beach landing markers in editor mode
    for (const isl of this.map.islands) {
      for (const b of isl.beaches) {
        const marker = new THREE.Mesh(
          new THREE.ConeGeometry(18, 42, 6),
          new THREE.MeshBasicMaterial({ color: 0xfacc15 })
        );
        marker.position.set(b.x, 24, b.z);
        marker.rotation.x = Math.PI;
        this.overlayGroup.add(marker);
      }
    }

    // Render persistent preset ships placed on the map
    if (this.map.presetShips && this.map.presetShips.length > 0) {
      for (const ps of this.map.presetShips) {
        const col = ps.fleet === 'teamA' ? 0xff6b4a : 0x38bdf8;
        const meta = SHIP_CATALOG.find((m) => m.classId === ps.classId);
        const len = meta?.category === 'BB' || meta?.category === 'CV' ? 210 : meta?.category === 'CA' || meta?.category === 'CL' ? 165 : 115;
        const beam = len * 0.16;
        const g = new THREE.Group();
        g.position.set(ps.x, 4, ps.z);
        g.rotation.y = ps.heading;
        const hull = new THREE.Mesh(
          new THREE.BoxGeometry(beam, 12, len),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.72 })
        );
        hull.position.y = 6;
        g.add(hull);
        const arrow = new THREE.Mesh(
          new THREE.ConeGeometry(beam * 0.9, 44, 6),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        arrow.rotation.x = Math.PI / 2;
        arrow.position.set(0, 8, len * 0.5 + 24);
        g.add(arrow);
        this.overlayGroup.add(g);
      }
    }
  }

  private findOrCreateHostIsland(x: number, z: number): IslandSpec {
    let best: IslandSpec | null = null;
    let bestD = Infinity;
    for (const isl of this.map.islands) {
      const d = Math.hypot(x - isl.x, z - isl.z);
      if (d < bestD) {
        bestD = d;
        best = isl;
      }
    }
    if (best && bestD < best.avoidRadius * 1.35) {
      return best;
    }

    // Create a fresh island automatically beneath placed land structure!
    const created: IslandSpec = {
      id: `sb-isl-${this.nextItemId++}`,
      name: `自定义岛屿 #${this.map.islands.length + 1}`,
      x: Math.round(x),
      z: Math.round(z),
      avoidRadius: Math.max(520, this.brush.islandRadius * 1.15),
      biome: this.brush.biome,
      owner: this.brush.fleet,
      peaks: [
        {
          dx: 0,
          dz: 0,
          radiusX: Math.max(400, this.brush.islandRadius * 0.8),
          radiusZ: Math.max(360, this.brush.islandRadius * 0.72),
          height: Math.max(55, this.brush.islandHeight * 0.65),
        },
      ],
      beaches: [],
      coastalBatteries: [],
      airfields: [],
      fortifications: [],
      capturePoints: [],
      initialGarrison: [],
    };
    this.map.islands.push(created);
    return created;
  }

  /**
   * Executes a left-click placement or deletion at world (x, z). Returns a status message for toast/log.
   */
  public applyClick(worldPos: THREE.Vector3): string {
    const x = Math.round(worldPos.x);
    const z = Math.round(worldPos.z);
    const b = this.brush;

    if (b.tool === 'spawn_red') {
      if (!this.map.fleetSpawns) this.map.fleetSpawns = {};
      this.map.fleetSpawns.teamA = { x, z, heading: 0 };
      this.saveMap();
      this.rebuildSpawnMarkers();
      return `⚓ 已设置红方舰队出生点 (${x}, ${z})`;
    }

    if (b.tool === 'spawn_blue') {
      if (!this.map.fleetSpawns) this.map.fleetSpawns = {};
      this.map.fleetSpawns.teamB = { x, z, heading: Math.PI };
      this.saveMap();
      this.rebuildSpawnMarkers();
      return `⚓ 已设置蓝方舰队出生点 (${x}, ${z})`;
    }

    if (b.tool === 'preset_ship') {
      if (this.terrain.getTerrainHeight(x, z) >= 0.5) {
        return '预设舰船需放置在海域';
      }
      if (!this.map.presetShips) this.map.presetShips = [];
      const meta = SHIP_CATALOG.find((s) => s.classId === b.presetShipClassId);
      const heading = b.fleet === 'teamA' ? Math.PI * 0.5 : -Math.PI * 0.5;
      this.map.presetShips.push({
        id: `ps-${this.nextItemId++}`,
        fleet: b.fleet,
        classId: b.presetShipClassId,
        x,
        z,
        heading,
      });
      this.rebuildSpawnMarkers();
      return `已放置${b.fleet === 'teamA' ? '红方' : '蓝方'}预设舰船：${meta?.nameCn ?? b.presetShipClassId}`;
    }

    if (b.tool === 'island') {
      // Check if clicking near an existing island to sculpt an additional peak onto it
      const nearby = this.map.islands.find(
        (isl) => Math.hypot(x - isl.x, z - isl.z) < Math.max(900, isl.avoidRadius * 1.05)
      );
      if (nearby) {
        const dx = x - nearby.x;
        const dz = z - nearby.z;
        nearby.peaks.push({
          dx,
          dz,
          radiusX: b.islandRadius * 0.78,
          radiusZ: b.islandRadius * 0.72,
          height: b.islandHeight,
        });
        const newExtent = Math.hypot(dx, dz) + b.islandRadius * 0.9;
        nearby.avoidRadius = Math.max(nearby.avoidRadius, Math.round(newExtent));
        this.saveMap();
        return `🏝 已向 ${nearby.name} 扩展山峰/陆地 (半径 ${b.islandRadius}m, 高度 ${b.islandHeight}m)`;
      } else {
        const newIsl: IslandSpec = {
          id: `sb-isl-${this.nextItemId++}`,
          name: `自定义岛屿 #${this.map.islands.length + 1}`,
          x,
          z,
          avoidRadius: Math.round(b.islandRadius * 1.1),
          biome: b.biome,
          owner: b.fleet,
          peaks: [
            {
              dx: 0,
              dz: 0,
              radiusX: Math.round(b.islandRadius * 0.85),
              radiusZ: Math.round(b.islandRadius * 0.76),
              height: b.islandHeight,
            },
          ],
          beaches: [
            { x: x - Math.round(b.islandRadius * 0.62), z, inwardX: x - Math.round(b.islandRadius * 0.2), inwardZ: z },
          ],
          coastalBatteries: [],
          airfields: [],
          fortifications: [],
          capturePoints: [],
          initialGarrison: [],
        };
        this.map.islands.push(newIsl);
        this.map.isAmphibious = true;
        this.saveMap();
        this.rebuildSpawnMarkers();
        return `🏝 已创建新岛屿 ${newIsl.name} (${x}, ${z})`;
      }
    }

    if (b.tool === 'erase') {
      const removed = this.eraseNearestAt(x, z);
      this.saveMap();
      this.rebuildSpawnMarkers();
      return removed ? `🗑 已删除 ${removed}` : '⚠ 附近没有可删除的地图元素';
    }

    // All remaining tools live on an island (auto-creates a host island if clicked on open water!)
    const isl = this.findOrCreateHostIsland(x, z);
    this.map.isAmphibious = true;

    if (b.tool === 'battery') {
      const cal = b.batteryCaliberMm;
      const range = cal === 305 ? 3550 : cal === 203 ? 3350 : 3000;
      const reload = cal === 305 ? 13.0 : cal === 203 ? 9.5 : 7.4;
      const label = `${b.fleet === 'teamA' ? '红方' : '蓝方'} ${cal}mm 岸防炮`;
      isl.coastalBatteries.push({
        id: `sb-cb-${this.nextItemId++}`,
        label,
        x,
        z,
        caliberMm: cal,
        range,
        reloadTime: reload,
        fleet: b.fleet,
      });
      this.saveMap();
      return `🎯 已放置 ${label}`;
    }

    if (b.tool === 'airfield') {
      if (!isl.airfields) isl.airfields = [];
      const afSpec: AirfieldSpec = {
        id: `sb-af-${this.nextItemId++}`,
        label: `${b.fleet === 'teamA' ? '红方' : '蓝方'}机场 #${isl.airfields.length + (isl.airfield ? 2 : 1)}`,
        x,
        z,
        heading: 0.25,
        length: 310,
        aircraftReserve: b.airfieldDiveBombers,
        torpBomberReserve: b.airfieldTorpBombers,
        fighterReserve: b.airfieldFighters,
        fleet: b.fleet,
      };
      isl.airfields.push(afSpec);
      this.saveMap();
      return `✈ 已放置 ${afSpec.label}（战${b.airfieldFighters} / 轰${b.airfieldDiveBombers} / 雷${b.airfieldTorpBombers}）`;
    }

    if (b.tool === 'capture_point') {
      const totalCPs = this.map.islands.reduce((sum, i) => sum + (i.capturePoints?.length ?? 0), 0);
      const code = String.fromCharCode(65 + (totalCPs % 26));
      isl.capturePoints.push({
        id: `sb-cp-${this.nextItemId++}`,
        code,
        name: `战略据点 ${code}`,
        x,
        z,
        radius: b.captureRadius,
        initialOwner: b.captureOwner,
      });
      this.saveMap();
      return `🚩 已放置夺旗据点 [${code}]（半径 ${b.captureRadius}m）`;
    }

    if (b.tool === 'fortification') {
      if (!isl.fortifications) isl.fortifications = [];
      const typeNames: Record<FortificationType, string> = {
        pillbox: '混凝土机枪碉堡',
        at_bunker: '75mm 反坦克碉堡',
        aa_fort: '88mm 防空高炮阵地',
        trench: '野战防御战壕',
      };
      const label =
        b.fortType === 'aa_fort'
          ? `${b.fleet === 'teamA' ? '红方' : '蓝方'}${AA_GUN_CATALOG[b.aaModelId].nameCn}阵地`
          : `${b.fleet === 'teamA' ? '红方' : '蓝方'}${typeNames[b.fortType]}`;
      isl.fortifications.push({
        id: `sb-ft-${this.nextItemId++}`,
        label,
        type: b.fortType,
        modelId: b.fortType === 'aa_fort' ? b.aaModelId : undefined,
        x,
        z,
        heading: Math.atan2(isl.x - x, isl.z - z) + Math.PI,
        length: 72,
        fleet: b.fleet,
      });
      this.saveMap();
      return `🧱 已放置 ${label}`;
    }

    if (b.tool === 'garrison') {
      const wMap: Record<InfantryWeaponType, string> = {
        mg: '重机枪班',
        flamethrower: '喷火工兵班',
        mortar: '迫击炮班',
        grenade: '手榴弹突击班',
      };
      const label =
        b.groundType === 'tank'
          ? `${b.fleet === 'teamA' ? '红方' : '蓝方'}${TANK_CATALOG[b.tankModelId].nameCn}`
          : b.groundType === 'artillery'
          ? `${b.fleet === 'teamA' ? '红方' : '蓝方'}${ARTILLERY_CATALOG[b.artModelId].nameCn}`
          : `${b.fleet === 'teamA' ? '红方' : '蓝方'}${wMap[b.infantryWeapon]}`;
      isl.initialGarrison.push({
        type: b.groundType,
        weapon: b.groundType === 'infantry' ? b.infantryWeapon : undefined,
        modelId:
          b.groundType === 'tank'
            ? b.tankModelId
            : b.groundType === 'artillery'
            ? b.artModelId
            : undefined,
        x,
        z,
        label,
        fleet: b.fleet,
      });
      this.saveMap();
      return `🪖 已部署 ${label}`;
    }

    if (b.tool === 'beach') {
      const inwardX = Math.round(THREE.MathUtils.lerp(x, isl.x, 0.35));
      const inwardZ = Math.round(THREE.MathUtils.lerp(z, isl.z, 0.35));
      isl.beaches.push({ x, z, inwardX, inwardZ });
      this.saveMap();
      this.rebuildSpawnMarkers();
      return `🏖 已设置登陆滩头点 (${x}, ${z})`;
    }

    return '';
  }

  private eraseNearestAt(x: number, z: number): string | null {
    const threshold = 180;
    if (this.map.presetShips && this.map.presetShips.length > 0) {
      const pIdx = this.map.presetShips.findIndex((p) => Math.hypot(p.x - x, p.z - z) < threshold);
      if (pIdx >= 0) {
        const removed = this.map.presetShips.splice(pIdx, 1)[0];
        const meta = SHIP_CATALOG.find((s) => s.classId === removed.classId);
        return `预设舰船 ${meta?.nameCn ?? removed.classId}`;
      }
    }
    for (const isl of this.map.islands) {
      const cbIdx = isl.coastalBatteries.findIndex((c) => Math.hypot(c.x - x, c.z - z) < threshold);
      if (cbIdx >= 0) return isl.coastalBatteries.splice(cbIdx, 1)[0].label;

      if (isl.airfield && Math.hypot(isl.airfield.x - x, isl.airfield.z - z) < threshold + 60) {
        const name = isl.airfield.label;
        isl.airfield = undefined;
        return name;
      }
      if (isl.airfields) {
        const afIdx = isl.airfields.findIndex((a) => Math.hypot(a.x - x, a.z - z) < threshold + 60);
        if (afIdx >= 0) return isl.airfields.splice(afIdx, 1)[0].label;
      }

      if (isl.fortifications) {
        const fIdx = isl.fortifications.findIndex((f) => Math.hypot(f.x - x, f.z - z) < threshold);
        if (fIdx >= 0) return isl.fortifications.splice(fIdx, 1)[0].label;
      }

      const cpIdx = isl.capturePoints.findIndex((c) => Math.hypot(c.x - x, c.z - z) < threshold + 40);
      if (cpIdx >= 0) return `据点 [${isl.capturePoints.splice(cpIdx, 1)[0].code}]`;

      const gIdx = isl.initialGarrison.findIndex((g) => Math.hypot(g.x - x, g.z - z) < threshold);
      if (gIdx >= 0) return isl.initialGarrison.splice(gIdx, 1)[0].label;

      const bIdx = isl.beaches.findIndex((b) => Math.hypot(b.x - x, b.z - z) < threshold);
      if (bIdx >= 0) {
        isl.beaches.splice(bIdx, 1);
        return '登陆滩头点';
      }
    }

    // If clicked near an island center with nothing closer, remove the island itself
    const islIdx = this.map.islands.findIndex((i) => Math.hypot(i.x - x, i.z - z) < i.avoidRadius * 0.65);
    if (islIdx >= 0) {
      return this.map.islands.splice(islIdx, 1)[0].name;
    }

    return null;
  }

  public getStatsSummary(): string {
    const islCnt = this.map.islands.length;
    const cbCnt = this.map.islands.reduce((s, i) => s + i.coastalBatteries.length, 0);
    const afCnt = this.map.islands.reduce((s, i) => s + (i.airfield ? 1 : 0) + (i.airfields?.length ?? 0), 0);
    const cpCnt = this.map.islands.reduce((s, i) => s + i.capturePoints.length, 0);
    const ftCnt = this.map.islands.reduce((s, i) => s + (i.fortifications?.length ?? 0), 0);
    const guCnt = this.map.islands.reduce((s, i) => s + i.initialGarrison.length, 0);
    return `岛屿 ${islCnt} · 岸炮 ${cbCnt} · 机场 ${afCnt} · 据点 ${cpCnt} · 堡垒战壕 ${ftCnt} · 陆军 ${guCnt}`;
  }
}
