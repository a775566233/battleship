import * as THREE from 'three';
import {
  AircraftLoadoutEntry,
  AircraftModelId,
  FleetSide,
  FortificationType,
  InfantryWeaponType,
  MapConfig,
  ShipClassId,
} from '../types';
import { AIRCRAFT_CATALOG, getAircraftModel } from '../config/aircraft';
import {
  DEFAULT_AIRFIELD_CAPACITY,
  clampLoadoutToCapacity,
  getCarrierHangarCapacity,
  getDefaultCarrierLoadout,
  getLoadoutTotalCount,
} from '../config/economy';
import {
  AA_GUN_CATALOG,
  AAGunModelId,
  ARTILLERY_CATALOG,
  ArtilleryModelId,
  COASTAL_BATTERY_CATALOG,
  CoastalBatteryModelId,
  TANK_CATALOG,
  TankModelId,
} from '../config/landUnits';
import { SHIP_CATALOG } from '../config/ships';
import { IslandTerrainManager } from '../scene/IslandTerrain';
import { DEFAULT_DEPLOY_SIZE } from '../services/StorageManager';
import {
  SandboxEditorMode,
  SandboxEntityRef,
  TacticalIconGlyph,
  getEntityDescriptor,
  getEntityReadOnlySpecs,
} from './SandboxEntityRegistry';

export interface SandboxEntityEditPatch {
  label?: string;
  fleet?: FleetSide | 'neutral';
  batteryModelId?: CoastalBatteryModelId;
  fortType?: FortificationType;
  aaModelId?: AAGunModelId;
  tankModelId?: TankModelId;
  artModelId?: ArtilleryModelId;
  infantryWeapon?: InfantryWeaponType;
  shipClassId?: ShipClassId;
  carrierLoadout?: AircraftLoadoutEntry[];
  captureCode?: string;
  captureName?: string;
  captureRadius?: number;
  airfieldCapacity?: number;
  airfieldLoadout?: AircraftLoadoutEntry[];
  spawnWidth?: number;
  spawnDepth?: number;
}

export interface SandboxOverlayCallbacks {
  onIconPointerDown: (entityKey: string, e: PointerEvent) => void;
  onToggleFleet: (targetFleet?: FleetSide) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onApplyEntityPatch: (entityKey: string, patch: SandboxEntityEditPatch) => void;
}

const GLYPH_SVG: Record<TacticalIconGlyph, string> = {
  battery:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="14" r="5"/><path d="M14.5 10.5L21 4"/><path d="M5 19h14"/></svg>',
  pillbox:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 17l3-9h10l3 9H4z"/><path d="M9 12h6"/></svg>',
  at_bunker:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 18l2-8h10l2 8H4z"/><path d="M15 12h7"/></svg>',
  aa_fort:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/></svg>',
  airfield:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 15v-2l-7-4V3.5a1.5 1.5 0 0 0-3 0V9l-7 4v2l7-2v5l-2 1.5V21l3.5-1 3.5 1v-1.5L14 18v-5l7 2z"/></svg>',
  capture_point:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21V4"/><path d="M6 4h11l-2.5 4.5L17 13H6" fill="currentColor" fill-opacity="0.35"/></svg>',
  spawn_point:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="5" r="2"/><path d="M12 7v13"/><path d="M5 13c0 4 3 7 7 7s7-3 7-7"/><path d="M8 10h8"/></svg>',
  tank:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="12" width="16" height="6" rx="3"/><path d="M8 12V8h7v4"/><path d="M15 9.5h6"/></svg>',
  artillery:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="16" r="3"/><path d="M11 14l9-7"/><path d="M4 18h14"/></svg>',
  infantry:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="6" width="16" height="12" rx="1.5"/><path d="M4 6l16 12M20 6L4 18"/></svg>',
  ship_bb:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l4 6v10l-4 4-4-4V8l4-6z"/></svg>',
  ship_cv:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 3h8l1 18H7L8 3z"/><rect x="11" y="6" width="2" height="11" fill="#0b1623"/></svg>',
  ship_ca:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.2 6.5v9.5L12 22l-3.2-4V8.5L12 2z"/></svg>',
  ship_dd:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7v9.5L12 22l-2.4-3.5V9L12 2z"/></svg>',
};

function escHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class SandboxOverlayUI {
  private callbacks: SandboxOverlayCallbacks;
  private iconsLayer: HTMLDivElement;
  private floatingBar: HTMLDivElement;
  private detailDrawer: HTMLDivElement;
  private hintPill: HTMLDivElement;

  private iconNodes = new Map<string, HTMLButtonElement>();
  private detailOpen = false;
  private detailEntityKey: string | null = null;
  private lastAutoOpenedKey: string | null = null;
  private lastBarSig = '';
  private lastDrawerSig = '';
  private drawerAirfieldSelectedModel: AircraftModelId = 'a6m2';
  private drawerAirfieldAddQty = 6;
  private projVec = new THREE.Vector3();

  constructor(callbacks: SandboxOverlayCallbacks) {
    this.callbacks = callbacks;

    this.iconsLayer = document.createElement('div');
    this.iconsLayer.id = 'sb-tactical-icons-layer';
    this.iconsLayer.className = 'sb-icons-layer';
    this.iconsLayer.style.display = 'none';
    document.body.appendChild(this.iconsLayer);

    this.floatingBar = document.createElement('div');
    this.floatingBar.id = 'sb-floating-bar';
    this.floatingBar.className = 'sb-floating-bar';
    this.floatingBar.style.display = 'none';
    document.body.appendChild(this.floatingBar);

    this.detailDrawer = document.createElement('div');
    this.detailDrawer.id = 'sb-detail-drawer';
    this.detailDrawer.className = 'sb-detail-drawer';
    this.detailDrawer.style.display = 'none';
    document.body.appendChild(this.detailDrawer);

    this.hintPill = document.createElement('div');
    this.hintPill.id = 'sb-placement-hint';
    this.hintPill.className = 'sb-placement-hint';
    this.hintPill.style.display = 'none';
    document.body.appendChild(this.hintPill);
  }

  public hideAll(): void {
    this.iconsLayer.style.display = 'none';
    this.floatingBar.style.display = 'none';
    this.detailDrawer.style.display = 'none';
    this.hintPill.style.display = 'none';
    this.detailOpen = false;
    this.detailEntityKey = null;
    this.lastAutoOpenedKey = null;
    this.lastBarSig = '';
    this.lastDrawerSig = '';
  }

  public closeDetailDrawer(): void {
    this.detailOpen = false;
    this.detailEntityKey = null;
    this.lastAutoOpenedKey = null;
    this.detailDrawer.style.display = 'none';
    this.lastDrawerSig = '';
  }

  private hasHangarInventory(entity: SandboxEntityRef, map: MapConfig): boolean {
    if (entity.kind === 'airfield') return true;
    if (entity.kind === 'preset_ship') {
      const ps = (map.presetShips ?? [])[entity.index];
      return !!ps && getCarrierHangarCapacity(ps.classId) > 0;
    }
    return false;
  }

  private getDefaultAirfieldLoadout(fleet: FleetSide | 'neutral', cap: number): AircraftLoadoutEntry[] {
    const base: AircraftLoadoutEntry[] =
      fleet === 'teamA'
        ? [
            { modelId: 'f6f', count: 12 },
            { modelId: 'sbd', count: 12 },
            { modelId: 'tbf', count: 6 },
          ]
        : [
            { modelId: 'a6m2', count: 12 },
            { modelId: 'd3a', count: 12 },
            { modelId: 'b5n', count: 6 },
          ];
    return clampLoadoutToCapacity(base, cap);
  }

  private resolveAirfieldLoadout(
    af: NonNullable<MapConfig['islands'][number]['airfield']>,
    fleet: FleetSide | 'neutral',
    cap: number
  ): AircraftLoadoutEntry[] {
    if (af.aircraftLoadout !== undefined) {
      return clampLoadoutToCapacity(
        af.aircraftLoadout.map((e) => ({ ...e })),
        cap
      );
    }
    const fId: AircraftModelId = fleet === 'teamA' ? 'f6f' : 'a6m2';
    const dId: AircraftModelId = fleet === 'teamA' ? 'sbd' : 'd3a';
    const tId: AircraftModelId = fleet === 'teamA' ? 'tbf' : 'b5n';
    const f = Math.max(0, Math.round(af.fighterReserve ?? 0));
    const d = Math.max(0, Math.round(af.aircraftReserve ?? 0));
    const t = Math.max(0, Math.round(af.torpBomberReserve ?? 0));
    const legacy: AircraftLoadoutEntry[] = [];
    if (f > 0) legacy.push({ modelId: fId, count: f });
    if (d > 0) legacy.push({ modelId: dId, count: d });
    if (t > 0) legacy.push({ modelId: tId, count: t });
    return legacy.length > 0 ? clampLoadoutToCapacity(legacy, cap) : this.getDefaultAirfieldLoadout(fleet, cap);
  }

  public isDetailDrawerOpen(): boolean {
    return this.detailOpen;
  }

  public isPointerOverOverlay(target: EventTarget | null): boolean {
    if (!(target instanceof Node)) return false;
    return (
      this.floatingBar.contains(target) ||
      this.detailDrawer.contains(target) ||
      this.iconsLayer.contains(target)
    );
  }

  public showCursorHint(clientX: number, clientY: number, text: string | null, invalid = false): void {
    if (!text) {
      this.hintPill.style.display = 'none';
      return;
    }
    this.hintPill.textContent = text;
    this.hintPill.classList.toggle('invalid', invalid);
    this.hintPill.style.display = 'block';
    const left = Math.min(window.innerWidth - 220, Math.max(12, clientX + 18));
    const top = Math.min(window.innerHeight - 40, Math.max(12, clientY - 30));
    this.hintPill.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
  }

  /**
   * Called every animation frame while Sandbox Mode is active.
   * Projects 2D tactical icons & positions the floating action bar smoothly at 60fps.
   */
  public syncFrame(opts: {
    active: boolean;
    mode: SandboxEditorMode;
    entities: SandboxEntityRef[];
    selected: SandboxEntityRef[];
    hoveredKey: string | null;
    isDraggingOrRotating: boolean;
    map: MapConfig;
    camera: THREE.Camera;
    terrain: IslandTerrainManager;
  }): void {
    if (!opts.active) {
      this.hideAll();
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const interactive = opts.mode === 'SELECT_EDIT';
    this.iconsLayer.style.display = 'block';
    this.iconsLayer.dataset.interactive = interactive ? 'true' : 'false';

    const selectedKeys = new Set(opts.selected.map((s) => s.key));
    const activeKeys = new Set<string>();

    // 1. Update / reuse tactical icon DOM nodes
    for (const ent of opts.entities) {
      activeKeys.add(ent.key);
      let btn = this.iconNodes.get(ent.key);
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sb-tactical-icon';
        btn.dataset.entityKey = ent.key;
        btn.addEventListener('pointerdown', (e) => {
          if (e.button !== 0) return;
          e.stopPropagation();
          const key = (e.currentTarget as HTMLElement).dataset.entityKey;
          if (key) this.callbacks.onIconPointerDown(key, e);
        });
        this.iconsLayer.appendChild(btn);
        this.iconNodes.set(ent.key, btn);
      }

      const desc = getEntityDescriptor(ent.kind);
      const baseY =
        ent.capabilities.domain === 'WATER' || ent.kind === 'spawn_point'
          ? 2.0
          : Math.max(0.5, opts.terrain.getTerrainHeight(ent.x, ent.z));
      const worldY = baseY + desc.iconHeightOffset;

      this.projVec.set(ent.x, worldY, ent.z);
      const camDist = opts.camera.position.distanceTo(this.projVec);
      this.projVec.project(opts.camera);

      if (this.projVec.z < -1 || this.projVec.z > 1) {
        btn.style.display = 'none';
        continue;
      }

      const sx = (this.projVec.x * 0.5 + 0.5) * w;
      const sy = (-this.projVec.y * 0.5 + 0.5) * h;

      if (sx < -36 || sx > w + 36 || sy < -36 || sy > h + 36) {
        btn.style.display = 'none';
        continue;
      }

      const isSel = selectedKeys.has(ent.key);
      const isHov = opts.hoveredKey === ent.key;

      // Altitude-adaptive fade: crisp at high altitude, subtle up close unless selected/hovered
      const altitudeFade = THREE.MathUtils.clamp((camDist - 360) / 720, 0, 1);
      const opacity = !interactive
        ? 0.28 + altitudeFade * 0.25
        : isSel
        ? 1.0
        : isHov
        ? 0.98
        : 0.52 + altitudeFade * 0.44;
      const scale = isSel ? 1.16 : isHov ? 1.08 : 0.86 + altitudeFade * 0.16;

      // Update inner icon only if glyph/badge/fleet changed
      const visualSig = `${ent.glyph}|${ent.fleet}|${ent.shortBadge ?? ''}|${ent.label}`;
      if (btn.dataset.vsig !== visualSig) {
        btn.dataset.vsig = visualSig;
        btn.title = ent.label;
        btn.dataset.fleet = ent.fleet;
        btn.innerHTML = `${GLYPH_SVG[ent.glyph]}${
          ent.shortBadge ? `<span class="sb-icon-badge">${escHtml(ent.shortBadge)}</span>` : ''
        }`;
      }

      btn.classList.toggle('selected', isSel);
      btn.classList.toggle('hovered', isHov && !isSel);
      btn.style.display = 'flex';
      btn.style.opacity = opacity.toFixed(2);
      btn.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(2)})`;
    }

    // Remove stale icon nodes
    for (const [key, node] of this.iconNodes.entries()) {
      if (!activeKeys.has(key)) {
        node.remove();
        this.iconNodes.delete(key);
      }
    }

    // 2. Floating Action Bar (ONLY in SELECT_EDIT and not mid-drag)
    if (!interactive || opts.selected.length === 0 || opts.isDraggingOrRotating) {
      this.floatingBar.style.display = 'none';
      if (!interactive || opts.selected.length !== 1) {
        this.closeDetailDrawer();
      }
      return;
    }

    // Auto-open the right-side detail drawer when selecting an airfield or aircraft carrier
    if (opts.selected.length === 1) {
      const single = opts.selected[0];
      if (this.hasHangarInventory(single, opts.map)) {
        if (this.lastAutoOpenedKey !== single.key) {
          this.lastAutoOpenedKey = single.key;
          this.detailOpen = true;
          this.detailEntityKey = single.key;
          this.lastBarSig = '';
          this.lastDrawerSig = '';
        }
      } else if (this.lastAutoOpenedKey !== null && this.lastAutoOpenedKey !== single.key) {
        this.lastAutoOpenedKey = null;
      }
    } else {
      this.lastAutoOpenedKey = null;
    }

    // Compute projected anchor above selection
    let anchorX = 0;
    let anchorY = 0;
    let anchorZ = 0;
    for (const s of opts.selected) {
      const desc = getEntityDescriptor(s.kind);
      const by =
        s.capabilities.domain === 'WATER' || s.kind === 'spawn_point'
          ? 2.0
          : Math.max(0.5, opts.terrain.getTerrainHeight(s.x, s.z));
      anchorX += s.x;
      anchorY += by + desc.iconHeightOffset + 12;
      anchorZ += s.z;
    }
    anchorX /= opts.selected.length;
    anchorY /= opts.selected.length;
    anchorZ /= opts.selected.length;

    this.projVec.set(anchorX, anchorY, anchorZ).project(opts.camera);
    if (this.projVec.z < -1 || this.projVec.z > 1) {
      this.floatingBar.style.display = 'none';
    } else {
      const rawX = (this.projVec.x * 0.5 + 0.5) * w;
      const rawY = (-this.projVec.y * 0.5 + 0.5) * h - 42;
      this.renderFloatingBarContent(opts.selected);
      this.floatingBar.style.display = 'flex';
      const barW = this.floatingBar.offsetWidth || 260;
      const clampedX = Math.max(305 + barW * 0.5, Math.min(w - barW * 0.5 - 16, rawX));
      const clampedY = Math.max(24, Math.min(h - 62, rawY));
      this.floatingBar.style.transform = `translate3d(${Math.round(clampedX)}px, ${Math.round(clampedY)}px, 0) translate(-50%, -100%)`;
    }

    // 3. Details Drawer (if open for single selection)
    if (opts.selected.length === 1) {
      const single = opts.selected[0];
      if (this.detailOpen) {
        if (this.detailEntityKey !== single.key) {
          this.detailEntityKey = single.key;
          this.lastDrawerSig = '';
        }
        this.renderDetailDrawer(single, opts.map);
      }
    } else {
      this.closeDetailDrawer();
    }
  }

  private renderFloatingBarContent(selected: SandboxEntityRef[]): void {
    const isSingle = selected.length === 1;
    const single = isSingle ? selected[0] : null;
    const barSig = isSingle
      ? `S|${single!.key}|${single!.label}|${single!.fleet}|${this.detailOpen ? 1 : 0}`
      : `M|${selected.length}|${selected.map((s) => `${s.key}:${s.fleet}`).join(',')}`;

    if (barSig === this.lastBarSig) return;
    this.lastBarSig = barSig;

    if (isSingle && single) {
      const cap = single.capabilities;
      const dotCol = single.fleet === 'teamA' ? '#ff5a3d' : single.fleet === 'teamB' ? '#38bdf8' : '#e2e8f0';
      const fleetToggleLabel = cap.allowNeutralOwner
        ? '切换归属'
        : single.fleet === 'teamA'
        ? '切为蓝方'
        : '切为红方';

      this.floatingBar.innerHTML = `
        <span class="sb-fb-title"><span class="sb-fb-dot" style="background:${dotCol}"></span>${escHtml(single.label)}</span>
        <span class="sb-fb-sep"></span>
        <button type="button" class="sb-fb-btn ${this.detailOpen ? 'active' : ''}" data-fb-act="info">信息</button>
        ${cap.allowFleetToggle ? `<button type="button" class="sb-fb-btn" data-fb-act="fleet">${fleetToggleLabel}</button>` : ''}
        ${cap.allowDuplicate ? `<button type="button" class="sb-fb-btn" data-fb-act="duplicate">复制</button>` : ''}
        ${cap.allowDelete ? `<button type="button" class="sb-fb-btn danger" data-fb-act="delete">删除</button>` : ''}
      `;
    } else {
      const anyFleet = selected.some((s) => s.capabilities.allowFleetToggle);
      const anyDup = selected.some((s) => s.capabilities.allowDuplicate);
      const anyDel = selected.some((s) => s.capabilities.allowDelete);
      this.floatingBar.innerHTML = `
        <span class="sb-fb-title">已选 ${selected.length} 个单位</span>
        <span class="sb-fb-sep"></span>
        ${anyFleet ? `<button type="button" class="sb-fb-btn" data-fb-act="fleet_a">红方</button>` : ''}
        ${anyFleet ? `<button type="button" class="sb-fb-btn" data-fb-act="fleet_b">蓝方</button>` : ''}
        ${anyDup ? `<button type="button" class="sb-fb-btn" data-fb-act="duplicate">复制</button>` : ''}
        ${anyDel ? `<button type="button" class="sb-fb-btn danger" data-fb-act="delete">删除</button>` : ''}
      `;
    }

    this.floatingBar.querySelectorAll('[data-fb-act]').forEach((el) => {
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const act = (el as HTMLElement).dataset.fbAct;
        if (act === 'info' && single) {
          this.detailOpen = !this.detailOpen;
          this.detailEntityKey = this.detailOpen ? single.key : null;
          this.lastBarSig = '';
          this.lastDrawerSig = '';
          if (!this.detailOpen) {
            this.detailDrawer.style.display = 'none';
          }
        } else if (act === 'fleet') {
          this.callbacks.onToggleFleet();
        } else if (act === 'fleet_a') {
          this.callbacks.onToggleFleet('teamA');
        } else if (act === 'fleet_b') {
          this.callbacks.onToggleFleet('teamB');
        } else if (act === 'duplicate') {
          this.callbacks.onDuplicate();
        } else if (act === 'delete') {
          this.callbacks.onDelete();
        }
      });
    });
  }

  public forceRefreshDrawer(): void {
    this.lastDrawerSig = '';
    this.lastBarSig = '';
  }

  private renderDetailDrawer(entity: SandboxEntityRef, map: MapConfig): void {
    const specs = getEntityReadOnlySpecs(entity, map);
    let extraSig = '';
    if (entity.kind === 'preset_ship') {
      const ps = (map.presetShips ?? [])[entity.index];
      extraSig = JSON.stringify({ cls: ps?.classId, lo: ps?.aircraftLoadout ?? null });
    } else if (entity.kind === 'airfield' && entity.islandId) {
      const isl = map.islands.find((i) => i.id === entity.islandId);
      const af = entity.isLegacyAirfield ? isl?.airfield : isl?.airfields?.[entity.index];
      extraSig = JSON.stringify({
        cap: af?.hangarCapacity ?? DEFAULT_AIRFIELD_CAPACITY,
        lo: af?.aircraftLoadout ?? null,
        f: af?.fighterReserve ?? 0,
        d: af?.aircraftReserve ?? 0,
        t: af?.torpBomberReserve ?? 0,
      });
    }
    const sig = `${entity.key}|${entity.label}|${entity.fleet}|${entity.modelId ?? ''}|${entity.subType ?? ''}|${entity.detailText}|${JSON.stringify(specs)}|${extraSig}`;
    if (sig === this.lastDrawerSig && this.detailDrawer.style.display === 'block') return;
    this.lastDrawerSig = sig;

    const desc = getEntityDescriptor(entity.kind);
    const cap = entity.capabilities;
    const dotCol = entity.fleet === 'teamA' ? '#ff5a3d' : entity.fleet === 'teamB' ? '#38bdf8' : '#e2e8f0';

    const specsHtml = specs
      .map(
        (r) => `
          <div class="sb-dd-stat-row">
            <span class="sb-dd-stat-k">${escHtml(r.label)}</span>
            <span class="sb-dd-stat-v">${escHtml(r.value)}</span>
          </div>`
      )
      .join('');

    // Build editable map configuration section (NO range/arc inputs!)
    let configFieldsHtml = '';
    let hangarSectionHtml = '';

    // 1. Fleet / Allegiance selector
    if (cap.allowFleetToggle) {
      configFieldsHtml += `
        <div class="sb-field">
          <span>归属阵营</span>
          <select id="sb-dd-fleet">
            <option value="teamA" ${entity.fleet === 'teamA' ? 'selected' : ''}>红方</option>
            <option value="teamB" ${entity.fleet === 'teamB' ? 'selected' : ''}>蓝方</option>
            ${cap.allowNeutralOwner ? `<option value="neutral" ${entity.fleet === 'neutral' ? 'selected' : ''}>中立</option>` : ''}
          </select>
        </div>
      `;
    }

    // 2. Kind-specific editable map parameters (model switch, capture code/name, airfield loadout, spawn size)
    if (entity.kind === 'battery' && entity.islandId) {
      const isl = map.islands.find((i) => i.id === entity.islandId);
      const cb = isl?.coastalBatteries[entity.index];
      const curModel = (cb?.modelId as CoastalBatteryModelId) ?? 'de_m272_150';
      const groups: Array<[string, string]> = [
        ['open_dp', '露天高平两用炮'],
        ['shielded', '带防盾中口径岸炮'],
        ['casemate', '钢筋混凝土暗堡炮'],
        ['turret', '重型旋转炮塔'],
      ];
      const allBat = Object.values(COASTAL_BATTERY_CATALOG);
      configFieldsHtml += `
        <div class="sb-field">
          <span>岸防炮型号</span>
          <select id="sb-dd-bat-model">
            ${groups
              .map(
                ([cat, title]) => `<optgroup label="${title}">
                  ${allBat
                    .filter((b) => b.category === cat)
                    .map((b) => `<option value="${b.id}" ${curModel === b.id ? 'selected' : ''}>${b.shortName}</option>`)
                    .join('')}
                </optgroup>`
              )
              .join('')}
          </select>
        </div>
      `;
    } else if (entity.kind === 'bunker' && entity.islandId) {
      const isl = map.islands.find((i) => i.id === entity.islandId);
      const f = isl?.fortifications?.[entity.index];
      const curType = f?.type ?? 'pillbox';
      const curAa = (f?.modelId as AAGunModelId) ?? 'flak36_88';
      configFieldsHtml += `
        <div class="sb-field">
          <span>工事类型</span>
          <select id="sb-dd-fort-type">
            <option value="pillbox" ${curType === 'pillbox' ? 'selected' : ''}>混凝土机枪碉堡</option>
            <option value="at_bunker" ${curType === 'at_bunker' ? 'selected' : ''}>75mm 反坦克碉堡</option>
            <option value="aa_fort" ${curType === 'aa_fort' ? 'selected' : ''}>防空高炮阵地</option>
          </select>
        </div>
        ${
          curType === 'aa_fort'
            ? `<div class="sb-field">
                <span>高炮型号</span>
                <select id="sb-dd-aa-model">
                  ${Object.values(AA_GUN_CATALOG)
                    .map((m) => `<option value="${m.id}" ${curAa === m.id ? 'selected' : ''}>${m.nameCn}</option>`)
                    .join('')}
                </select>
              </div>`
            : ''
        }
      `;
    } else if (entity.kind === 'garrison' && entity.islandId) {
      const isl = map.islands.find((i) => i.id === entity.islandId);
      const g = isl?.initialGarrison?.[entity.index];
      if (g?.type === 'tank') {
        const curTk = (g.modelId as TankModelId) ?? 'm4_sherman';
        configFieldsHtml += `
          <div class="sb-field">
            <span>坦克型号</span>
            <select id="sb-dd-tank-model">
              ${Object.values(TANK_CATALOG)
                .map((m) => `<option value="${m.id}" ${curTk === m.id ? 'selected' : ''}>${m.nameCn}</option>`)
                .join('')}
            </select>
          </div>
        `;
      } else if (g?.type === 'artillery') {
        const curArt = (g.modelId as ArtilleryModelId) ?? 'm2a1_105';
        configFieldsHtml += `
          <div class="sb-field">
            <span>火炮型号</span>
            <select id="sb-dd-art-model">
              ${Object.values(ARTILLERY_CATALOG)
                .map((m) => `<option value="${m.id}" ${curArt === m.id ? 'selected' : ''}>${m.nameCn}</option>`)
                .join('')}
            </select>
          </div>
        `;
      } else if (g?.type === 'infantry') {
        const curW = g.weapon ?? 'mg';
        configFieldsHtml += `
          <div class="sb-field">
            <span>步兵武器</span>
            <select id="sb-dd-inf-weapon">
              <option value="mg" ${curW === 'mg' ? 'selected' : ''}>重机枪班</option>
              <option value="flamethrower" ${curW === 'flamethrower' ? 'selected' : ''}>喷火工兵班</option>
              <option value="mortar" ${curW === 'mortar' ? 'selected' : ''}>迫击炮支援班</option>
              <option value="grenade" ${curW === 'grenade' ? 'selected' : ''}>手榴弹突击班</option>
            </select>
          </div>
        `;
      }
    } else if (entity.kind === 'preset_ship') {
      const ps = (map.presetShips ?? [])[entity.index];
      const curClass = ps?.classId ?? 'bismarck';
      const cvCap = getCarrierHangarCapacity(curClass);
      const roleGroups: Array<['fighter' | 'dive_bomber' | 'torp_bomber', string]> = [
        ['fighter', '战斗机'],
        ['dive_bomber', '俯冲轰炸机'],
        ['torp_bomber', '鱼雷攻击机'],
      ];
      configFieldsHtml += `
        <div class="sb-field">
          <span>舰船型号</span>
          <select id="sb-dd-ship-class">
            ${SHIP_CATALOG.map(
              (s) =>
                `<option value="${s.classId}" ${curClass === s.classId ? 'selected' : ''}>${s.nameCn} (${s.categoryCn})</option>`
            ).join('')}
          </select>
        </div>
      `;
      if (cvCap > 0 && ps) {
        const loadout: AircraftLoadoutEntry[] =
          ps.aircraftLoadout !== undefined
            ? ps.aircraftLoadout.map((e) => ({ ...e }))
            : getDefaultCarrierLoadout(curClass);
        const used = getLoadoutTotalCount(loadout);
        const rem = Math.max(0, cvCap - used);
        hangarSectionHtml = `
          <div class="sb-field">
            <span>容量上限</span>
            <span style="display:flex;align-items:center;gap:6px;font-size:11px;color:${rem === 0 ? '#fbbf24' : '#93c5fd'}">
              <span>${used} / ${cvCap} 架</span>
              <button type="button" class="ctrl-btn" id="sb-dd-cv-default" style="padding:1px 6px;font-size:10px">默认</button>
              <button type="button" class="ctrl-btn" id="sb-dd-cv-clear" style="padding:1px 6px;font-size:10px">清空</button>
            </span>
          </div>
          <div class="sb-field">
            <span>增配机型</span>
            <select id="sb-dd-cv-model" style="max-width:138px">
              ${roleGroups
                .map(
                  ([role, title]) => `<optgroup label="${title}">
                    ${AIRCRAFT_CATALOG.filter((m) => m.role === role)
                      .map(
                        (m) =>
                          `<option value="${m.id}" ${this.drawerAirfieldSelectedModel === m.id ? 'selected' : ''}>${m.nameCn}</option>`
                      )
                      .join('')}
                  </optgroup>`
                )
                .join('')}
            </select>
          </div>
          <div class="sb-field">
            <span>添加数量</span>
            <div style="display:flex;gap:4px;align-items:center">
              <input id="sb-dd-cv-qty" type="number" min="1" max="${Math.max(1, rem)}" value="${Math.min(Math.max(1, this.drawerAirfieldAddQty), Math.max(1, rem))}" style="width:54px" />
              <button type="button" class="sb-tool-btn" id="sb-dd-cv-add" ${rem <= 0 ? 'disabled' : ''} style="padding:3px 7px;font-size:11px">+ 添加</button>
            </div>
          </div>
          <div class="sb-dd-loadout-list">
            ${
              loadout.length === 0
                ? '<div style="font-size:11px;color:#94a3b8;text-align:center;padding:4px">机库为空</div>'
                : loadout
                    .map((e) => {
                      const m = getAircraftModel(e.modelId);
                      return `
                        <div class="sb-dd-loadout-item">
                          <span>${escHtml(m.nameCn)}</span>
                          <span style="display:flex;align-items:center;gap:4px">
                            <button type="button" class="ctrl-btn" data-dd-cv-adj="${e.modelId}" data-dd-cv-d="-1" style="padding:0 5px;font-size:11px">-</button>
                            <span style="min-width:18px;text-align:center">${e.count}</span>
                            <button type="button" class="ctrl-btn" data-dd-cv-adj="${e.modelId}" data-dd-cv-d="1" style="padding:0 5px;font-size:11px" ${rem <= 0 ? 'disabled' : ''}>+</button>
                            <button type="button" class="rm-btn" data-dd-cv-rm="${e.modelId}" style="padding:0 4px;font-size:11px">×</button>
                          </span>
                        </div>`;
                    })
                    .join('')
            }
          </div>
        `;
      }
    } else if (entity.kind === 'capture_point' && entity.islandId) {
      const isl = map.islands.find((i) => i.id === entity.islandId);
      const cp = isl?.capturePoints?.[entity.index];
      if (cp) {
        configFieldsHtml += `
          <div class="sb-field">
            <span>据点编号</span>
            <input id="sb-dd-cp-code" type="text" maxlength="2" value="${escHtml(cp.code)}" style="width:64px" />
          </div>
          <div class="sb-field">
            <span>据点名称</span>
            <input id="sb-dd-cp-name" type="text" maxlength="20" value="${escHtml(cp.name)}" style="width:130px" />
          </div>
          <div class="sb-field">
            <span>占领半径 (m)</span>
            <input id="sb-dd-cp-rad" type="number" min="100" max="320" step="10" value="${cp.radius}" style="width:76px" />
          </div>
        `;
      }
    } else if (entity.kind === 'airfield' && entity.islandId) {
      const isl = map.islands.find((i) => i.id === entity.islandId);
      const af = entity.isLegacyAirfield ? isl?.airfield : isl?.airfields?.[entity.index];
      if (af) {
        const capVal = Math.max(6, Math.min(150, Math.round(af.hangarCapacity ?? DEFAULT_AIRFIELD_CAPACITY)));
        const loadout = this.resolveAirfieldLoadout(af, entity.fleet, capVal);
        const used = getLoadoutTotalCount(loadout);
        const rem = Math.max(0, capVal - used);
        const roleGroups: Array<['fighter' | 'dive_bomber' | 'torp_bomber', string]> = [
          ['fighter', '战斗机'],
          ['dive_bomber', '俯冲轰炸机'],
          ['torp_bomber', '鱼雷攻击机'],
        ];
        hangarSectionHtml = `
          <div class="sb-field">
            <span>机库容量</span>
            <input id="sb-dd-af-cap" type="number" min="6" max="150" step="6" value="${capVal}" style="width:72px" />
          </div>
          <div class="sb-field">
            <span>当前库存</span>
            <span style="display:flex;align-items:center;gap:6px;font-size:11px;color:${rem === 0 ? '#fbbf24' : '#93c5fd'}">
              <span>${used} / ${capVal} 架</span>
              <button type="button" class="ctrl-btn" id="sb-dd-af-default" style="padding:1px 6px;font-size:10px">默认</button>
              <button type="button" class="ctrl-btn" id="sb-dd-af-clear" style="padding:1px 6px;font-size:10px">清空</button>
            </span>
          </div>
          <div class="sb-field">
            <span>增配机型</span>
            <select id="sb-dd-af-model" style="max-width:138px">
              ${roleGroups
                .map(
                  ([role, title]) => `<optgroup label="${title}">
                    ${AIRCRAFT_CATALOG.filter((m) => m.role === role)
                      .map(
                        (m) =>
                          `<option value="${m.id}" ${this.drawerAirfieldSelectedModel === m.id ? 'selected' : ''}>${m.nameCn}</option>`
                      )
                      .join('')}
                  </optgroup>`
                )
                .join('')}
            </select>
          </div>
          <div class="sb-field">
            <span>添加数量</span>
            <div style="display:flex;gap:4px;align-items:center">
              <input id="sb-dd-af-qty" type="number" min="1" max="${Math.max(1, rem)}" value="${Math.min(Math.max(1, this.drawerAirfieldAddQty), Math.max(1, rem))}" style="width:54px" />
              <button type="button" class="sb-tool-btn" id="sb-dd-af-add" ${rem <= 0 ? 'disabled' : ''} style="padding:3px 7px;font-size:11px">+ 添加</button>
            </div>
          </div>
          <div class="sb-dd-loadout-list">
            ${
              loadout.length === 0
                ? '<div style="font-size:11px;color:#94a3b8;text-align:center;padding:4px">机库为空</div>'
                : loadout
                    .map((e) => {
                      const m = getAircraftModel(e.modelId);
                      return `
                        <div class="sb-dd-loadout-item">
                          <span>${escHtml(m.nameCn)}</span>
                          <span style="display:flex;align-items:center;gap:4px">
                            <button type="button" class="ctrl-btn" data-dd-af-adj="${e.modelId}" data-dd-af-d="-1" style="padding:0 5px;font-size:11px">-</button>
                            <span style="min-width:18px;text-align:center">${e.count}</span>
                            <button type="button" class="ctrl-btn" data-dd-af-adj="${e.modelId}" data-dd-af-d="1" style="padding:0 5px;font-size:11px" ${rem <= 0 ? 'disabled' : ''}>+</button>
                            <button type="button" class="rm-btn" data-dd-af-rm="${e.modelId}" style="padding:0 4px;font-size:11px">×</button>
                          </span>
                        </div>`;
                    })
                    .join('')
            }
          </div>
        `;
      }
    } else if (entity.kind === 'spawn_point' && entity.spawnFleet) {
      const sp = map.fleetSpawns?.[entity.spawnFleet];
      const wVal = Math.round(sp?.deployWidth ?? DEFAULT_DEPLOY_SIZE.width);
      const dVal = Math.round(sp?.deployDepth ?? DEFAULT_DEPLOY_SIZE.depth);
      configFieldsHtml += `
        <div class="sb-field">
          <span>部署宽度 (m)</span>
          <input id="sb-dd-sp-w" type="number" min="600" max="6000" step="100" value="${wVal}" style="width:76px" />
        </div>
        <div class="sb-field">
          <span>部署长度 (m)</span>
          <input id="sb-dd-sp-d" type="number" min="600" max="7000" step="100" value="${dVal}" style="width:76px" />
        </div>
      `;
    }

    this.detailDrawer.innerHTML = `
      <div class="sb-dd-header">
        <div class="sb-dd-title-wrap">
          <span class="sb-fb-dot" style="background:${dotCol}"></span>
          <div>
            <div class="sb-dd-title">${escHtml(entity.label)}</div>
            <div class="sb-dd-sub">${escHtml(desc.displayName)}</div>
          </div>
        </div>
        <button type="button" class="sb-dd-close" id="sb-dd-close-btn" title="关闭">×</button>
      </div>

      <div class="sb-dd-section">
        <div class="sb-dd-section-title">单位参数</div>
        <div class="sb-dd-stats">${specsHtml}</div>
      </div>

      ${
        configFieldsHtml
          ? `<div class="sb-dd-section">
              <div class="sb-dd-section-title">地图配置</div>
              <div class="sb-dd-fields">${configFieldsHtml}</div>
            </div>`
          : ''
      }

      ${
        hangarSectionHtml
          ? `<div class="sb-dd-section">
              <div class="sb-dd-section-title">机库库存</div>
              <div class="sb-dd-fields">${hangarSectionHtml}</div>
            </div>`
          : ''
      }
    `;

    this.detailDrawer.style.display = 'block';

    // Stop pointer events from leaking into canvas
    this.detailDrawer.onpointerdown = (e) => e.stopPropagation();

    this.detailDrawer.querySelector('#sb-dd-close-btn')?.addEventListener('click', () => {
      this.detailOpen = false;
      this.detailEntityKey = null;
      this.detailDrawer.style.display = 'none';
      this.lastDrawerSig = '';
      this.lastBarSig = '';
    });

    const emit = (patch: SandboxEntityEditPatch) => {
      this.callbacks.onApplyEntityPatch(entity.key, patch);
    };

    this.detailDrawer.querySelector('#sb-dd-fleet')?.addEventListener('change', (e) => {
      emit({ fleet: (e.target as HTMLSelectElement).value as FleetSide | 'neutral' });
    });
    this.detailDrawer.querySelector('#sb-dd-bat-model')?.addEventListener('change', (e) => {
      emit({ batteryModelId: (e.target as HTMLSelectElement).value as CoastalBatteryModelId });
    });
    this.detailDrawer.querySelector('#sb-dd-fort-type')?.addEventListener('change', (e) => {
      emit({ fortType: (e.target as HTMLSelectElement).value as FortificationType });
    });
    this.detailDrawer.querySelector('#sb-dd-aa-model')?.addEventListener('change', (e) => {
      emit({ aaModelId: (e.target as HTMLSelectElement).value as AAGunModelId });
    });
    this.detailDrawer.querySelector('#sb-dd-tank-model')?.addEventListener('change', (e) => {
      emit({ tankModelId: (e.target as HTMLSelectElement).value as TankModelId });
    });
    this.detailDrawer.querySelector('#sb-dd-art-model')?.addEventListener('change', (e) => {
      emit({ artModelId: (e.target as HTMLSelectElement).value as ArtilleryModelId });
    });
    this.detailDrawer.querySelector('#sb-dd-inf-weapon')?.addEventListener('change', (e) => {
      emit({ infantryWeapon: (e.target as HTMLSelectElement).value as InfantryWeaponType });
    });
    this.detailDrawer.querySelector('#sb-dd-ship-class')?.addEventListener('change', (e) => {
      emit({ shipClassId: (e.target as HTMLSelectElement).value as ShipClassId });
    });

    // Carrier hangar & loadout bindings in preset_ship detail drawer
    if (entity.kind === 'preset_ship') {
      const ps = (map.presetShips ?? [])[entity.index];
      const cvCap = ps ? getCarrierHangarCapacity(ps.classId) : 0;
      if (ps && cvCap > 0) {
        const curLoadout = () =>
          ps.aircraftLoadout !== undefined
            ? ps.aircraftLoadout.map((e) => ({ ...e }))
            : getDefaultCarrierLoadout(ps.classId);

        this.detailDrawer.querySelector('#sb-dd-cv-default')?.addEventListener('click', () => {
          emit({ carrierLoadout: getDefaultCarrierLoadout(ps.classId) });
        });
        this.detailDrawer.querySelector('#sb-dd-cv-clear')?.addEventListener('click', () => {
          emit({ carrierLoadout: [] });
        });
        this.detailDrawer.querySelector('#sb-dd-cv-model')?.addEventListener('change', (e) => {
          this.drawerAirfieldSelectedModel = (e.target as HTMLSelectElement).value as AircraftModelId;
        });
        this.detailDrawer.querySelector('#sb-dd-cv-qty')?.addEventListener('change', (e) => {
          this.drawerAirfieldAddQty = Math.max(1, Math.min(cvCap, Math.round(Number((e.target as HTMLInputElement).value) || 1)));
        });
        this.detailDrawer.querySelector('#sb-dd-cv-add')?.addEventListener('click', () => {
          const list = curLoadout();
          const used = getLoadoutTotalCount(list);
          const rem = Math.max(0, cvCap - used);
          if (rem <= 0) return;
          const qtyEl = this.detailDrawer.querySelector('#sb-dd-cv-qty') as HTMLInputElement | null;
          const req = Math.max(1, Math.round(Number(qtyEl?.value) || this.drawerAirfieldAddQty || 1));
          const add = Math.min(rem, req);
          const existing = list.find((e) => e.modelId === this.drawerAirfieldSelectedModel);
          if (existing) existing.count += add;
          else list.push({ modelId: this.drawerAirfieldSelectedModel, count: add });
          emit({ carrierLoadout: list });
        });
        this.detailDrawer.querySelectorAll('[data-dd-cv-adj]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const el = btn as HTMLElement;
            const mid = el.dataset.ddCvAdj as AircraftModelId;
            const delta = Number(el.dataset.ddCvD);
            const list = curLoadout();
            const used = getLoadoutTotalCount(list);
            if (delta > 0 && used >= cvCap) return;
            const existing = list.find((e) => e.modelId === mid);
            if (!existing) return;
            existing.count = Math.max(0, existing.count + delta);
            emit({ carrierLoadout: list.filter((e) => e.count > 0) });
          });
        });
        this.detailDrawer.querySelectorAll('[data-dd-cv-rm]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const mid = (btn as HTMLElement).dataset.ddCvRm as AircraftModelId;
            emit({ carrierLoadout: curLoadout().filter((e) => e.modelId !== mid) });
          });
        });
      }
    }
    this.detailDrawer.querySelector('#sb-dd-cp-code')?.addEventListener('change', (e) => {
      const code = (e.target as HTMLInputElement).value.trim().toUpperCase().slice(0, 2);
      if (code) emit({ captureCode: code });
    });
    this.detailDrawer.querySelector('#sb-dd-cp-name')?.addEventListener('change', (e) => {
      const name = (e.target as HTMLInputElement).value.trim();
      if (name) emit({ captureName: name });
    });
    this.detailDrawer.querySelector('#sb-dd-cp-rad')?.addEventListener('change', (e) => {
      const r = Math.max(100, Math.min(320, Math.round(Number((e.target as HTMLInputElement).value) || 175)));
      emit({ captureRadius: r });
    });

    // Spawn deploy size bindings
    const spW = this.detailDrawer.querySelector('#sb-dd-sp-w') as HTMLInputElement | null;
    const spD = this.detailDrawer.querySelector('#sb-dd-sp-d') as HTMLInputElement | null;
    const onSpChange = () => {
      if (!spW || !spD) return;
      emit({
        spawnWidth: Math.max(600, Math.min(6000, Math.round(Number(spW.value) || DEFAULT_DEPLOY_SIZE.width))),
        spawnDepth: Math.max(600, Math.min(7000, Math.round(Number(spD.value) || DEFAULT_DEPLOY_SIZE.depth))),
      });
    };
    spW?.addEventListener('change', onSpChange);
    spD?.addEventListener('change', onSpChange);

    // Airfield hangar & loadout bindings
    if (entity.kind === 'airfield' && entity.islandId) {
      const isl = map.islands.find((i) => i.id === entity.islandId);
      const af = entity.isLegacyAirfield ? isl?.airfield : isl?.airfields?.[entity.index];
      if (af) {
        const capVal = Math.max(6, Math.min(150, Math.round(af.hangarCapacity ?? DEFAULT_AIRFIELD_CAPACITY)));
        const curLoadout = () => this.resolveAirfieldLoadout(af, entity.fleet, capVal);

        this.detailDrawer.querySelector('#sb-dd-af-cap')?.addEventListener('change', (e) => {
          const nextCap = Math.max(6, Math.min(150, Math.round(Number((e.target as HTMLInputElement).value) || 36)));
          emit({
            airfieldCapacity: nextCap,
            airfieldLoadout: clampLoadoutToCapacity(curLoadout(), nextCap),
          });
        });
        this.detailDrawer.querySelector('#sb-dd-af-default')?.addEventListener('click', () => {
          emit({ airfieldLoadout: this.getDefaultAirfieldLoadout(entity.fleet, capVal) });
        });
        this.detailDrawer.querySelector('#sb-dd-af-clear')?.addEventListener('click', () => {
          emit({ airfieldLoadout: [] });
        });
        this.detailDrawer.querySelector('#sb-dd-af-model')?.addEventListener('change', (e) => {
          this.drawerAirfieldSelectedModel = (e.target as HTMLSelectElement).value as AircraftModelId;
        });
        this.detailDrawer.querySelector('#sb-dd-af-qty')?.addEventListener('change', (e) => {
          this.drawerAirfieldAddQty = Math.max(1, Math.min(150, Math.round(Number((e.target as HTMLInputElement).value) || 1)));
        });
        this.detailDrawer.querySelector('#sb-dd-af-add')?.addEventListener('click', () => {
          const list = curLoadout();
          const used = getLoadoutTotalCount(list);
          const rem = Math.max(0, capVal - used);
          if (rem <= 0) return;
          const qtyEl = this.detailDrawer.querySelector('#sb-dd-af-qty') as HTMLInputElement | null;
          const req = Math.max(1, Math.round(Number(qtyEl?.value) || this.drawerAirfieldAddQty || 1));
          const add = Math.min(rem, req);
          const existing = list.find((e) => e.modelId === this.drawerAirfieldSelectedModel);
          if (existing) existing.count += add;
          else list.push({ modelId: this.drawerAirfieldSelectedModel, count: add });
          emit({ airfieldLoadout: list });
        });
        this.detailDrawer.querySelectorAll('[data-dd-af-adj]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const el = btn as HTMLElement;
            const mid = el.dataset.ddAfAdj as AircraftModelId;
            const delta = Number(el.dataset.ddAfD);
            const list = curLoadout();
            const used = getLoadoutTotalCount(list);
            if (delta > 0 && used >= capVal) return;
            const existing = list.find((e) => e.modelId === mid);
            if (!existing) return;
            existing.count = Math.max(0, existing.count + delta);
            emit({ airfieldLoadout: list.filter((e) => e.count > 0) });
          });
        });
        this.detailDrawer.querySelectorAll('[data-dd-af-rm]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const mid = (btn as HTMLElement).dataset.ddAfRm as AircraftModelId;
            emit({ airfieldLoadout: curLoadout().filter((e) => e.modelId !== mid) });
          });
        });
      }
    }
  }
}
