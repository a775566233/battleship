import {
  AircraftLoadoutEntry,
  AircraftModelId,
  AirfieldOverrideMap,
  AirfieldSpec,
  BattleLogEntry,
  CameraMode,
  FleetRosterConfig,
  FleetSide,
  FortificationType,
  GroundUnitType,
  InfantryWeaponType,
  IslandShapePreset,
  IslandSpec,
  MapId,
  SelectableUnitInfo,
  SelectableUnitKind,
  ShipClassId,
  ShipCustomOverride,
  ShipOverrideMap,
  WeaponCategory,
} from '../types';
import { Battleship } from '../simulation/Battleship';
import { createShipConfig, SHIP_CATALOG } from '../config/ships';
import { AIRCRAFT_CATALOG, getAircraftModel, getAircraftModelsByRole } from '../config/aircraft';
import { clampLoadoutToCapacity, getLoadoutTotalCount } from '../config/economy';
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
import { getMapConfig, MAP_CATALOG } from '../config/maps';
import { AmphibiousShipHudInfo, AmphibiousSummary } from '../simulation/AmphibiousSystem';
import { getTacticalStatusDisplay } from '../simulation/UnitControlState';
import { BattleConfig, DEFAULT_BATTLE_CONFIG } from '../config/battleConfig';
import {
  SandboxBrushOptions,
  SandboxEditState,
  SandboxEraseTarget,
  SandboxTool,
  SandboxTrenchEraseMode,
} from '../sandbox/SandboxEditor';
import { NAVAL_FORMATIONS, NavalFormationId } from '../sandbox/SandboxEntityRegistry';
import { createLocalPreset, listLocalPresets } from '../services/StorageManager';
import { XRayPanel } from './XRayPanel';

export interface PresetModalOptions {
  title?: string;
  subtitle?: string;
  initialName: string;
  initialConfig: BattleConfig;
  defaultConfig: BattleConfig;
  applyLabel?: string;
  isLoggedIn?: boolean;
  onSaveToCloud?: (name: string, cfg: BattleConfig) => Promise<void>;
  onCreateExportCode?: (name: string, cfg: BattleConfig) => Promise<string>;
  onFetchExportCode?: (code: string) => Promise<{ name: string; config: BattleConfig }>;
  onApply: (name: string, updated: BattleConfig) => void;
  onCancel: () => void;
}

export interface HUDCallbacks {
  onCameraModeChange: (mode: CameraMode) => void;
  onSelectFollowShip: (shipId: string) => void;
  onFocusShipCard?: (shipId: string) => void;
  onSelectAmphibShip: (unitId: string) => void;
  onFocusAmphibCard?: (unitId: string) => void;
  onDeployAmphibCraft: (unitId: string, deployAll: boolean) => void;
  onSelectFollowUnit: (unitId: string) => void;
  onClearFollowUnit: () => void;
  onSpeedChange: (speed: number) => void;
  onTogglePause: () => void;
  onToggleRangeRings: () => void;
  onToggleXRay: () => void;
  onOpenFleetSetup: () => void;
  onOpenConfigModal: () => void;
  onOpenSettingsModal: () => void;
  onOpenSavesModal: () => void;
  onReturnToMainMenu: () => void;
  onSandboxBrushChanged: () => void;
  onSandboxIslandLiveUpdate?: () => void;
  onSandboxUnitRotate?: (deg: number, commit: boolean) => void;
  onSandboxUndo?: () => void;
  onSandboxRedo?: () => void;
  onSandboxCopy?: () => void;
  onSandboxPaste?: () => void;
  onSandboxDeleteSelected?: () => void;
  onSandboxCarrierLoadoutChange?: (
    action: 'add' | 'adjust' | 'remove' | 'clear' | 'reset',
    modelId?: AircraftModelId,
    delta?: number
  ) => void;
  onSandboxSpawnZoneResize: (fleet: FleetSide, width: number, depth: number) => void;
  onSandboxTemplate: (tpl: 'blank' | 'default' | 'iwo_jima') => void;
  onSandboxPlay: (openFleetSetup: boolean) => void;
  onSandboxEditPreset: () => void;
  onSandboxSaveOrExport: () => void;
  onSandboxCancel: () => void;
  onStartWithRoster: (
    roster: FleetRosterConfig,
    mapId: MapId,
    startDistanceRange?: { min: number; max: number },
    shipOverrides?: ShipOverrideMap,
    airfieldOverrides?: AirfieldOverrideMap,
    preset?: { name: string; config: BattleConfig }
  ) => void;
  onContinueUntilSunk: () => void;
  onRestart: () => void;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export class BattleHUD {
  private root: HTMLElement;
  private callbacks: HUDCallbacks;

  private fleetACol!: HTMLElement;
  private fleetBCol!: HTMLElement;
  private rangeValEl!: HTMLElement;
  private clockEl!: HTMLElement;
  private logEl!: HTMLElement;
  private modalEl!: HTMLElement;
  private hudChromeEl!: HTMLElement;
  private hudToggleFab!: HTMLButtonElement;
  private rangeTooltipEl!: HTMLElement;
  private focusedBannerEl!: HTMLElement;
  private unitPickerEl!: HTMLElement;
  private sandboxPanelEl!: HTMLElement;
  private unitPickerBtn!: HTMLButtonElement;
  public readonly xrayPanel: XRayPanel;

  private uiHidden = false;
  private mainMenuMode = false;
  private unitPickerOpen = false;
  private unitPickerFilter: 'all' | SelectableUnitKind = 'all';
  private lastUnitPickerRenderMs = 0;
  private latestSelectableUnits: SelectableUnitInfo[] = [];
  private latestFocusedId: string | null = null;
  private unitPickerInitialized = false;
  private unitPickerListEl: HTMLElement | null = null;
  private unitPickerEmptyEl: HTMLElement | null = null;
  private unitPickerTabButtons = new Map<'all' | SelectableUnitKind, HTMLButtonElement>();
  private unitPickerRowCache = new Map<
    string,
    { btn: HTMLButtonElement; nameEl: HTMLSpanElement; subEl: HTMLSpanElement }
  >();
  private camButtons: Map<CameraMode, HTMLButtonElement> = new Map();
  private speedButtons: Map<number, HTMLButtonElement> = new Map();
  private pauseBtn!: HTMLButtonElement;
  private ringsBtn!: HTMLButtonElement;
  private xrayBtn!: HTMLButtonElement;

  // Persistent ship-card DOM refs (in-place updates so clicks NEVER get swallowed by innerHTML rebuild!)
  private cardCache = new Map<
    string,
    {
      el: HTMLElement;
      subEl: HTMLElement;
      barFillEl: HTMLElement;
      physRowEl: HTMLElement;
      statusRowEl: HTMLElement;
      weaponsRowEl: HTMLElement;
    }
  >();
  private amphibCardCache = new Map<
    string,
    {
      el: HTMLElement;
      subEl: HTMLElement;
      barFillEl: HTMLElement;
      statusRowEl: HTMLElement;
      actionsRowEl: HTMLElement;
    }
  >();
  private renderedRosterKeyA = '';
  private renderedRosterKeyB = '';
  private lastLogCount = 0;
  private lastLogRef: BattleLogEntry | null = null;

  constructor(root: HTMLElement, callbacks: HUDCallbacks) {
    this.root = root;
    this.callbacks = callbacks;
    this.buildDOM();
    this.xrayPanel = new XRayPanel(this.root.querySelector('#xray-panel-host')!);
  }

  private buildDOM(): void {
    this.root.innerHTML = `
      <div class="hud-chrome" id="hud-chrome">
        <div class="top-bar">
          <div class="fleet-col" id="fleet-col-a"></div>
          <div class="hud-panel center-telemetry">
            <div class="range-value" id="hud-range">--- m</div>
            <div class="range-sub" id="hud-clock">战斗时长 00:00</div>
          </div>
          <div class="fleet-col" id="fleet-col-b"></div>
        </div>

        <div class="hud-panel combat-log" id="hud-log"></div>

        <div class="hud-panel controls-bar">
          <div class="ctrl-group" id="cam-group"></div>
          <div class="ctrl-group" id="speed-group"></div>
          <div class="ctrl-group" id="action-group"></div>
        </div>
      </div>

      <button class="hud-toggle-fab" id="hud-toggle-fab" title="隐藏或展开全部UI (快捷键 H)">👁 隐藏UI</button>

      <div class="focused-unit-banner" id="focused-unit-banner" style="display:none"></div>
      <div class="hud-panel unit-picker-panel" id="unit-picker-panel" style="display:none"></div>
      <div class="sandbox-panel" id="sandbox-panel" style="display:none"></div>
      <div class="range-tooltip" id="range-tooltip" style="display:none"></div>
      <div id="xray-panel-host" style="display:none"></div>
      <div id="battle-modal-host"></div>
    `;

    this.hudChromeEl = this.root.querySelector('#hud-chrome')!;
    this.hudToggleFab = this.root.querySelector('#hud-toggle-fab')!;
    this.rangeTooltipEl = this.root.querySelector('#range-tooltip')!;
    this.focusedBannerEl = this.root.querySelector('#focused-unit-banner')!;
    this.unitPickerEl = this.root.querySelector('#unit-picker-panel')!;
    this.sandboxPanelEl = this.root.querySelector('#sandbox-panel')!;
    this.hudToggleFab.onclick = () => this.toggleUIHidden();

    this.unitPickerEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const tab = (e.target as HTMLElement).closest('[data-unit-filter]') as HTMLElement | null;
      if (tab?.dataset.unitFilter) {
        const nextFilter = tab.dataset.unitFilter as 'all' | SelectableUnitKind;
        const filterChanged = nextFilter !== this.unitPickerFilter;
        this.unitPickerFilter = nextFilter;
        this.renderUnitPicker(true);
        if (filterChanged && this.unitPickerListEl) {
          this.unitPickerListEl.scrollTop = 0;
        }
        return;
      }
      const item = (e.target as HTMLElement).closest('[data-pick-unit]') as HTMLElement | null;
      if (item?.dataset.pickUnit) {
        this.callbacks.onSelectFollowUnit(item.dataset.pickUnit);
        return;
      }
      const closeBtn = (e.target as HTMLElement).closest('#unit-picker-close');
      if (closeBtn) {
        this.unitPickerOpen = false;
        this.unitPickerEl.style.display = 'none';
        this.unitPickerBtn.classList.remove('active');
      }
    });
    this.unitPickerEl.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
    this.focusedBannerEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if ((e.target as HTMLElement).closest('#clear-follow-btn')) {
        this.callbacks.onClearFollowUnit();
      }
    });
    this.sandboxPanelEl.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.sandboxPanelEl.addEventListener('wheel', (e) => e.stopPropagation());

    this.fleetACol = this.root.querySelector('#fleet-col-a')!;
    this.fleetBCol = this.root.querySelector('#fleet-col-b')!;
    this.rangeValEl = this.root.querySelector('#hud-range')!;
    this.clockEl = this.root.querySelector('#hud-clock')!;
    this.logEl = this.root.querySelector('#hud-log')!;
    this.modalEl = this.root.querySelector('#battle-modal-host')!;

    // Instant responsive selection on pointerdown (never swallowed by periodic updates & never conflicts with OrbitControls!)
    const onCardPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      const depBtn = target.closest('[data-amphib-deploy]') as HTMLElement | null;
      if (depBtn?.dataset.amphibDeploy) {
        e.stopPropagation();
        this.callbacks.onDeployAmphibCraft(depBtn.dataset.amphibDeploy, false);
        return;
      }
      const depAllBtn = target.closest('[data-amphib-deploy-all]') as HTMLElement | null;
      if (depAllBtn?.dataset.amphibDeployAll) {
        e.stopPropagation();
        this.callbacks.onDeployAmphibCraft(depAllBtn.dataset.amphibDeployAll, true);
        return;
      }
      const amphibCard = target.closest('[data-amphib-id]') as HTMLElement | null;
      if (amphibCard?.dataset.amphibId) {
        e.stopPropagation();
        this.callbacks.onSelectAmphibShip(amphibCard.dataset.amphibId);
        return;
      }
      const card = target.closest('[data-ship-id]') as HTMLElement | null;
      if (card?.dataset.shipId) {
        e.stopPropagation();
        this.callbacks.onSelectFollowShip(card.dataset.shipId);
      }
    };
    this.fleetACol.addEventListener('pointerdown', onCardPointerDown);
    this.fleetBCol.addEventListener('pointerdown', onCardPointerDown);

    const onCardDoubleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const amphibCard = target.closest('[data-amphib-id]') as HTMLElement | null;
      if (amphibCard?.dataset.amphibId) {
        e.stopPropagation();
        this.callbacks.onFocusAmphibCard?.(amphibCard.dataset.amphibId);
        return;
      }
      const card = target.closest('[data-ship-id]') as HTMLElement | null;
      if (card?.dataset.shipId) {
        e.stopPropagation();
        this.callbacks.onFocusShipCard?.(card.dataset.shipId);
      }
    };
    this.fleetACol.addEventListener('dblclick', onCardDoubleClick);
    this.fleetBCol.addEventListener('dblclick', onCardDoubleClick);

    // Prevent pointer/wheel events on HUD controls from interfering with 3D camera
    const controlsBar = this.root.querySelector('.controls-bar')!;
    controlsBar.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.logEl.addEventListener('pointerdown', (e) => e.stopPropagation());

    const camGroup = this.root.querySelector('#cam-group')!;
    const camDefs: Array<[CameraMode, string]> = [
      ['overview', '全景'],
      ['cinematic', '电影'],
      ['follow', '跟随'],
      ['free', '自由'],
    ];
    for (const [mode, label] of camDefs) {
      const btn = document.createElement('button');
      btn.className = 'ctrl-btn' + (mode === 'overview' ? ' active' : '');
      btn.textContent = label;
      btn.onclick = () => this.callbacks.onCameraModeChange(mode);
      camGroup.appendChild(btn);
      this.camButtons.set(mode, btn);
    }

    this.unitPickerBtn = document.createElement('button');
    this.unitPickerBtn.className = 'ctrl-btn';
    this.unitPickerBtn.textContent = '🎥 单位';
    this.unitPickerBtn.title = '选择任意舰船、飞机、坦克、步兵、登陆艇或堡垒作为视角（也可直接在3D画面左键点击！）';
    this.unitPickerBtn.onclick = () => {
      this.unitPickerOpen = !this.unitPickerOpen;
      this.unitPickerBtn.classList.toggle('active', this.unitPickerOpen);
      this.unitPickerEl.style.display = this.unitPickerOpen ? 'block' : 'none';
      if (this.unitPickerOpen) this.renderUnitPicker(true);
    };
    camGroup.appendChild(this.unitPickerBtn);

    const speedGroup = this.root.querySelector('#speed-group')!;
    for (const spd of [1, 2, 4]) {
      const btn = document.createElement('button');
      btn.className = 'ctrl-btn' + (spd === 1 ? ' active' : '');
      btn.textContent = `${spd}x`;
      btn.onclick = () => this.callbacks.onSpeedChange(spd);
      speedGroup.appendChild(btn);
      this.speedButtons.set(spd, btn);
    }

    const actionGroup = this.root.querySelector('#action-group')!;
    this.pauseBtn = document.createElement('button');
    this.pauseBtn.className = 'ctrl-btn';
    this.pauseBtn.textContent = '暂停';
    this.pauseBtn.onclick = () => {
      this.pauseBtn.blur();
      this.callbacks.onTogglePause();
    };
    actionGroup.appendChild(this.pauseBtn);

    this.ringsBtn = document.createElement('button');
    this.ringsBtn.className = 'ctrl-btn';
    this.ringsBtn.textContent = '射程圈';
    this.ringsBtn.onclick = () => this.callbacks.onToggleRangeRings();
    actionGroup.appendChild(this.ringsBtn);

    this.xrayBtn = document.createElement('button');
    this.xrayBtn.className = 'ctrl-btn xray-toggle-btn';
    this.xrayBtn.textContent = '🔍 透视(X)';
    this.xrayBtn.title = '开启或关闭 3D/2D 舰船与单位毁伤透视 (快捷键 X)';
    this.xrayBtn.onclick = () => this.callbacks.onToggleXRay();
    actionGroup.appendChild(this.xrayBtn);

    const cfgBtn = document.createElement('button');
    cfgBtn.className = 'ctrl-btn';
    cfgBtn.textContent = '⚙ 预设';
    cfgBtn.title = '查看或修改当前战场预设';
    cfgBtn.onclick = () => this.callbacks.onOpenConfigModal();
    actionGroup.appendChild(cfgBtn);

    const setBtn = document.createElement('button');
    setBtn.className = 'ctrl-btn';
    setBtn.textContent = '🎛 设置';
    setBtn.title = '按键与镜头操控设置';
    setBtn.onclick = () => this.callbacks.onOpenSettingsModal();
    actionGroup.appendChild(setBtn);

    const restartBtn = document.createElement('button');
    restartBtn.className = 'ctrl-btn restart-btn';
    restartBtn.textContent = '重开(R)';
    restartBtn.title = '重新开始本场战斗 (R)';
    restartBtn.onclick = () => this.callbacks.onRestart();
    actionGroup.appendChild(restartBtn);

    const menuBtn = document.createElement('button');
    menuBtn.className = 'ctrl-btn main-menu-btn';
    menuBtn.textContent = '🏠 主菜单';
    menuBtn.title = '返回主菜单';
    menuBtn.onclick = () => this.callbacks.onReturnToMainMenu();
    actionGroup.appendChild(menuBtn);
  }

  public setMainMenuMode(inMenu: boolean): void {
    this.mainMenuMode = inMenu;
    this.hudChromeEl.classList.toggle('hud-hidden', inMenu || this.uiHidden);
    this.hudToggleFab.style.display = inMenu ? 'none' : '';
    if (inMenu) {
      this.unitPickerOpen = false;
      this.unitPickerBtn.classList.remove('active');
      this.unitPickerEl.style.display = 'none';
      this.focusedBannerEl.style.display = 'none';
      this.rangeTooltipEl.style.display = 'none';
      this.xrayPanel.setVisible(false);
    }
  }

  public setActiveCamera(mode: CameraMode): void {
    this.camButtons.forEach((btn, k) => btn.classList.toggle('active', k === mode));
  }

  public setActiveSpeed(speed: number): void {
    this.speedButtons.forEach((btn, k) => btn.classList.toggle('active', k === speed));
  }

  public setPaused(paused: boolean): void {
    this.pauseBtn.textContent = paused ? '继续' : '暂停';
    this.pauseBtn.classList.toggle('active', paused);
  }

  public setRangeRings(visible: boolean): void {
    this.ringsBtn.classList.toggle('active', visible);
    this.ringsBtn.textContent = visible ? '隐藏射程圈' : '射程圈';
  }

  public showRangeTooltip(
    clientX: number,
    clientY: number,
    ship: Battleship,
    weaponLabel: string,
    detail: string
  ): void {
    const fleetTag = ship.config.fleet === 'teamA' ? '红方' : '蓝方';
    this.rangeTooltipEl.innerHTML = `
      <div class="rt-ship" style="color:${ship.config.accentColor}">[${fleetTag}] ${ship.config.nameCn} <small>(${ship.config.categoryCn})</small></div>
      <div class="rt-weapon">${weaponLabel}</div>
      <div class="rt-detail">${detail}</div>
    `;
    this.rangeTooltipEl.style.display = 'block';
    const pad = 16;
    const left = Math.min(window.innerWidth - 260, clientX + pad);
    const top = Math.max(12, Math.min(window.innerHeight - 90, clientY - 12));
    this.rangeTooltipEl.style.left = `${left}px`;
    this.rangeTooltipEl.style.top = `${top}px`;
  }

  public hideRangeTooltip(): void {
    if (this.rangeTooltipEl) this.rangeTooltipEl.style.display = 'none';
  }

  public toggleUIHidden(): void {
    if (this.mainMenuMode) return;
    this.uiHidden = !this.uiHidden;
    this.hudChromeEl.classList.toggle('hud-hidden', this.uiHidden);
    this.hudToggleFab.textContent = this.uiHidden ? '👁 展开UI' : '👁 隐藏UI';
    this.hudToggleFab.classList.toggle('is-collapsed', this.uiHidden);
    // When hiding the full UI while in X-Ray mode, also collapse the 2D X-Ray overlay so 3D damaged hulls shine unobstructed!
    if (this.uiHidden && this.xrayPanel.isVisible()) {
      this.xrayPanel.setInfoHidden(true);
    }
  }

  public setXRayActive(active: boolean): void {
    this.xrayBtn.classList.toggle('active', active);
    this.xrayBtn.textContent = active ? '🔍 关透视(X)' : '🔍 透视(X)';
    this.xrayPanel.setVisible(active);
  }

  public setFocusedUnitBanner(unit: SelectableUnitInfo | null): void {
    if (!unit) {
      this.focusedBannerEl.style.display = 'none';
      return;
    }
    const fleetTag = unit.fleet === 'teamA' ? '红方' : unit.fleet === 'teamB' ? '蓝方' : '中立';
    const col = unit.fleet === 'teamA' ? '#ff8b70' : unit.fleet === 'teamB' ? '#7dd3fc' : '#e2e8f0';
    const pillsHtml =
      unit.modulePills && unit.modulePills.length > 0
        ? `<div class="fu-modules">${unit.modulePills
            .map((m) => {
              const cls = m.destroyed || m.integrity <= 0.05
                ? 'fm-dead'
                : m.onFire
                ? 'fm-fire'
                : m.integrity < 0.45
                ? 'fm-crit'
                : m.integrity < 0.85
                ? 'fm-dmg'
                : 'fm-ok';
              return `<span class="fm-pill ${cls}">${m.name}${m.onFire ? '🔥' : m.destroyed ? '✖' : ` ${Math.round(m.integrity * 100)}%`}</span>`;
            })
            .join('')}</div>`
        : '';
    this.focusedBannerEl.style.display = 'flex';
    this.focusedBannerEl.innerHTML = `
      <div class="fu-main">
        <div class="fu-top">
          <span>🎥 跟随视角：<strong style="color:${col}">[${fleetTag}] ${unit.label}</strong> <small>${unit.sublabel}</small></span>
          <button class="ctrl-btn" id="clear-follow-btn" style="padding:2px 8px;font-size:11px">✕ 退出</button>
        </div>
        ${pillsHtml}
      </div>
    `;
  }

  private ensureUnitPickerScaffold(): void {
    if (this.unitPickerInitialized) return;
    this.unitPickerInitialized = true;

    const tabDefs: Array<['all' | SelectableUnitKind, string]> = [
      ['all', '全部(0)'],
      ['ship', '⚓舰船'],
      ['aircraft', '✈飞机'],
      ['landing_craft', '🚤登陆艇'],
      ['ground', '🪖陆军'],
      ['battery', '🎯岸炮'],
      ['fortification', '🧱堡垒战壕'],
      ['airfield', '🛫机场'],
      ['capture_point', '🚩据点'],
    ];

    this.unitPickerEl.innerHTML = `
      <div class="up-header">
        <span>🎥 选中任意单位作为视角（也可直接左键点击3D场景单位）</span>
        <button class="rm-btn" id="unit-picker-close">×</button>
      </div>
      <div class="up-tabs"></div>
      <div class="up-list"></div>
    `;

    const tabsContainer = this.unitPickerEl.querySelector('.up-tabs') as HTMLElement;
    for (const [k, lbl] of tabDefs) {
      const btn = document.createElement('button');
      btn.className = 'up-tab';
      btn.dataset.unitFilter = k;
      btn.textContent = lbl;
      tabsContainer.appendChild(btn);
      this.unitPickerTabButtons.set(k, btn);
    }

    this.unitPickerListEl = this.unitPickerEl.querySelector('.up-list') as HTMLElement;
    this.unitPickerEmptyEl = document.createElement('div');
    this.unitPickerEmptyEl.className = 'fleet-empty';
    this.unitPickerEmptyEl.textContent = '当前分类暂无存活单位';
    this.unitPickerEmptyEl.style.display = 'none';
    this.unitPickerListEl.appendChild(this.unitPickerEmptyEl);
  }

  private renderUnitPicker(force = false): void {
    if (!this.unitPickerOpen) return;
    const now = performance.now();
    if (!force && now - this.lastUnitPickerRenderMs < 550) return;
    this.lastUnitPickerRenderMs = now;

    this.ensureUnitPickerScaffold();
    const listEl = this.unitPickerListEl;
    const emptyEl = this.unitPickerEmptyEl;
    if (!listEl || !emptyEl) return;

    // Update tab labels & active highlight in place (never destroys scroll container!)
    const allTab = this.unitPickerTabButtons.get('all');
    if (allTab) {
      allTab.textContent = `全部(${this.latestSelectableUnits.length})`;
    }
    this.unitPickerTabButtons.forEach((btn, k) => {
      btn.classList.toggle('active', this.unitPickerFilter === k);
    });

    const filtered = (
      this.unitPickerFilter === 'all'
        ? this.latestSelectableUnits
        : this.latestSelectableUnits.filter((u) => u.kind === this.unitPickerFilter)
    ).slice(0, 120);

    const iconFor = (k: SelectableUnitKind) =>
      k === 'ship'
        ? '⚓'
        : k === 'aircraft'
        ? '✈'
        : k === 'landing_craft'
        ? '🚤'
        : k === 'ground'
        ? '🪖'
        : k === 'battery'
        ? '🎯'
        : k === 'fortification'
        ? '🧱'
        : k === 'airfield'
        ? '🛫'
        : '🚩';

    // Preserve scroll position even if rows above viewport disappear (e.g. planes landing or shot down)
    const prevScrollTop = listEl.scrollTop;
    let removedAboveHeight = 0;
    const activeIds = new Set<string>();
    for (const u of filtered) activeIds.add(u.id);

    for (const [id, entry] of this.unitPickerRowCache.entries()) {
      if (!activeIds.has(id)) {
        if (entry.btn.offsetTop + entry.btn.offsetHeight <= prevScrollTop) {
          removedAboveHeight += entry.btn.offsetHeight + 4;
        }
        entry.btn.remove();
        this.unitPickerRowCache.delete(id);
      }
    }

    if (filtered.length === 0) {
      emptyEl.style.display = 'block';
      return;
    }
    emptyEl.style.display = 'none';

    // Patch existing rows in place and append/reorder only when needed so scrolling NEVER resets or jitters!
    let cursorNode: ChildNode | null = emptyEl.nextSibling;
    for (const u of filtered) {
      let entry = this.unitPickerRowCache.get(u.id);
      const col = u.fleet === 'teamA' ? '#ff8b70' : u.fleet === 'teamB' ? '#7dd3fc' : '#e2e8f0';
      const nameText = `${iconFor(u.kind)} ${u.label}`;

      if (!entry) {
        const btn = document.createElement('button');
        btn.className = 'up-item';
        btn.dataset.pickUnit = u.id;
        const nameEl = document.createElement('span');
        nameEl.className = 'up-name';
        const subEl = document.createElement('span');
        subEl.className = 'up-sub';
        btn.appendChild(nameEl);
        btn.appendChild(subEl);
        entry = { btn, nameEl, subEl };
        this.unitPickerRowCache.set(u.id, entry);
      }

      entry.btn.classList.toggle('active', u.id === this.latestFocusedId);
      if (entry.nameEl.style.color !== col) entry.nameEl.style.color = col;
      if (entry.nameEl.textContent !== nameText) entry.nameEl.textContent = nameText;
      if (entry.subEl.textContent !== u.sublabel) entry.subEl.textContent = u.sublabel;

      if (entry.btn !== cursorNode) {
        listEl.insertBefore(entry.btn, cursorNode);
      } else {
        cursorNode = cursorNode.nextSibling;
      }
    }

    if (removedAboveHeight > 0 && prevScrollTop > 0) {
      listEl.scrollTop = Math.max(0, prevScrollTop - removedAboveHeight);
    }
  }

  private lastSandboxEditState: SandboxEditState = {
    canUndo: false,
    canRedo: false,
    canCopy: false,
    canPaste: false,
    hasSelection: false,
    selectedCount: 0,
    clipboardLabel: null,
    selectedLabel: null,
    selectedDetail: null,
    selectedCanRotate: false,
    editorMode: 'SELECT_EDIT',
  };

  public showSandboxPanel(
    brush: SandboxBrushOptions,
    statsSummary: string,
    statusMsg?: string,
    mapPresetName?: string,
    editState?: SandboxEditState
  ): void {
    if (editState) {
      this.lastSandboxEditState = editState;
    }
    const es = this.lastSandboxEditState;
    this.hudChromeEl.classList.add('hud-hidden');
    this.sandboxPanelEl.style.display = 'block';

    const tools: Array<[SandboxTool, string]> = [
      ['select', '🖱 选择/编辑'],
      ['island', '🏝 岛屿/山峰'],
      ['battery', '🎯 岸防炮'],
      ['airfield', '✈ 岛屿机场'],
      ['capture_point', '🚩 夺旗据点'],
      ['fortification', '🧱 堡垒/战壕'],
      ['garrison', '🪖 陆军部队'],
      ['spawn_red', '⚓ 红方出生点'],
      ['spawn_blue', '⚓ 蓝方出生点'],
      ['preset_ship', '🚢 预设舰船'],
      ['erase', '🗑 删除元素'],
    ];

    let detailHtml = '';
    if (brush.tool === 'select') {
      detailHtml = `
        <div class="sb-tip" style="margin:0;line-height:1.5">
          点选或拖框选中单位，拖拽移动位置或拉动手柄转向。<br/>
          <strong>WASD</strong> 平移 · <strong>Q/E</strong> 或中键/<strong>Alt+左键</strong> 旋转 · <strong>F</strong> 聚焦 · <strong>Home</strong> 复位。
        </div>
      `;
    } else if (brush.tool === 'island') {
      detailHtml = `
        <div class="sb-field"><span>地形风格</span>
          <select id="sb-biome">
            <option value="volcanic_black" ${brush.biome === 'volcanic_black' ? 'selected' : ''}>火山黑沙</option>
            <option value="tropical" ${brush.biome === 'tropical' ? 'selected' : ''}>热带珊瑚岛</option>
            <option value="rocky" ${brush.biome === 'rocky' ? 'selected' : ''}>岩石要塞</option>
          </select>
        </div>
        <div class="sb-field"><span>岛屿形态</span>
          <select id="sb-isl-shape">
            <option value="porkchop" ${brush.islandShape === 'porkchop' ? 'selected' : ''}>火山锥</option>
            <option value="crescent_atoll" ${brush.islandShape === 'crescent_atoll' ? 'selected' : ''}>月牙环礁</option>
            <option value="elongated_ridge" ${brush.islandShape === 'elongated_ridge' ? 'selected' : ''}>多峰岛</option>
            <option value="bay_peninsula" ${brush.islandShape === 'bay_peninsula' ? 'selected' : ''}>海湾半岛</option>
          </select>
        </div>
        <div class="sb-field"><span>地形种子</span>
          <div style="display:flex;gap:4px;align-items:center">
            <input type="number" id="sb-isl-seed" value="${brush.islandSeed}" style="width:68px" />
            <button type="button" class="sb-tool-btn" id="sb-isl-rand" style="padding:3px 7px;font-size:11px">随机</button>
          </div>
        </div>
        <div class="sb-field"><span>岛屿半径 (m)</span>
          <div style="display:flex;gap:6px;align-items:center">
            <input type="range" id="sb-isl-r-rng" min="300" max="1500" step="25" value="${brush.islandRadius}" style="width:74px" />
            <input type="number" id="sb-isl-r" min="300" max="1500" step="25" value="${brush.islandRadius}" style="width:56px" />
          </div>
        </div>
        <div class="sb-field"><span>山峰高度 (m)</span>
          <div style="display:flex;gap:6px;align-items:center">
            <input type="range" id="sb-isl-h-rng" min="15" max="260" step="5" value="${brush.islandHeight}" style="width:74px" />
            <input type="number" id="sb-isl-h" min="15" max="260" step="5" value="${brush.islandHeight}" style="width:56px" />
          </div>
        </div>
        <div class="sb-field"><span>滩头朝向 (<span id="sb-isl-bh-val">${brush.islandBeachHeadingDeg}°</span>)</span><input type="range" id="sb-isl-bh" min="-180" max="180" step="5" value="${brush.islandBeachHeadingDeg}" style="width:92px" /></div>
        <div class="sb-field"><span>滩头数量</span>
          <select id="sb-isl-bc">
            <option value="1" ${brush.islandBeachCount === 1 ? 'selected' : ''}>1 处</option>
            <option value="2" ${brush.islandBeachCount === 2 ? 'selected' : ''}>2 处</option>
            <option value="3" ${brush.islandBeachCount === 3 ? 'selected' : ''}>3 处</option>
          </select>
        </div>
        <div class="sb-field"><span>滩头宽度 (<span id="sb-isl-bw-val">${brush.islandBeachWidthDeg}°</span>)</span><input type="range" id="sb-isl-bw" min="15" max="60" step="3" value="${brush.islandBeachWidthDeg}" style="width:92px" /></div>
        <div class="sb-field"><span>悬崖比例 (<span id="sb-isl-cl-val">${brush.islandCliffRatio}%</span>)</span><input type="range" id="sb-isl-cl" min="0" max="100" step="5" value="${brush.islandCliffRatio}" style="width:92px" /></div>
        <div class="sb-field"><span>暗礁覆盖 (<span id="sb-isl-rf-val">${brush.islandReefCoverage}%</span>)</span><input type="range" id="sb-isl-rf" min="0" max="100" step="5" value="${brush.islandReefCoverage}" style="width:92px" /></div>
        <div class="sb-tip" style="margin-top:2px;font-size:10.5px;opacity:.92">
          <span style="color:#4ade80">● 绿 沙滩</span> · <span style="color:#facc15">● 黄 暗礁</span> · <span style="color:#f87171">● 红 悬崖</span>
        </div>
      `;
    } else if (brush.tool === 'battery') {
      const groups: Array<[string, string]> = [
        ['open_dp', '露天高平两用炮（对海/对空）'],
        ['shielded', '带防盾中口径岸炮'],
        ['casemate', '钢筋混凝土暗堡炮'],
        ['turret', '全封闭重型旋转炮塔'],
      ];
      const allBatteries = Object.values(COASTAL_BATTERY_CATALOG);
      const curSpec = COASTAL_BATTERY_CATALOG[brush.batteryModelId] ?? COASTAL_BATTERY_CATALOG.de_m272_150;
      detailHtml = `
        <div class="sb-field"><span>岸防炮型号</span>
          <select id="sb-bat-model" style="max-width:155px">
            ${groups
              .map(
                ([cat, title]) => `<optgroup label="${title}">
                  ${allBatteries
                    .filter((b) => b.category === cat)
                    .map(
                      (b) =>
                        `<option value="${b.id}" ${brush.batteryModelId === b.id ? 'selected' : ''}>${b.shortName} (${b.nation} · $${b.cost})</option>`
                    )
                    .join('')}
                </optgroup>`
              )
              .join('')}
          </select>
        </div>
        <div class="sb-field"><span>参数</span><span style="color:#cbd5e1;font-size:11px">${curSpec.caliberMm}mm${curSpec.barrels > 1 ? `×${curSpec.barrels}` : ''} · 射程 ${curSpec.range}m${curSpec.aaRange ? ' · 防空' : ''}</span></div>
      `;
    } else if (brush.tool === 'airfield') {
      const cap = Math.max(6, Math.min(150, Math.round(brush.airfieldCapacity || 36)));
      const used = getLoadoutTotalCount(brush.airfieldLoadout);
      const rem = Math.max(0, cap - used);
      const roleGroups: Array<['fighter' | 'dive_bomber' | 'torp_bomber', string]> = [
        ['fighter', '战斗机'],
        ['dive_bomber', '俯冲轰炸机'],
        ['torp_bomber', '鱼雷攻击机'],
      ];
      detailHtml = `
        <div class="sb-field"><span>库存容量</span>
          <div style="display:flex;align-items:center;gap:6px">
            <input type="number" id="sb-af-cap" min="6" max="150" step="6" value="${cap}" style="width:64px" />
            <span style="font-size:11px;color:${used >= cap ? '#fbbf24' : '#93c5fd'}">${used}/${cap} 架</span>
          </div>
        </div>
        <div class="sb-field"><span>飞机型号</span>
          <select id="sb-af-model" style="max-width:155px">
            ${roleGroups
              .map(
                ([role, title]) => `<optgroup label="${title}">
                  ${AIRCRAFT_CATALOG.filter((m) => m.role === role)
                    .map(
                      (m) =>
                        `<option value="${m.id}" ${brush.airfieldSelectedModelId === m.id ? 'selected' : ''}>${m.nameCn} (${m.nation})</option>`
                    )
                    .join('')}
                </optgroup>`
              )
              .join('')}
          </select>
        </div>
        <div class="sb-field"><span>添加数量</span>
          <div style="display:flex;gap:4px;align-items:center">
            <input type="number" id="sb-af-qty" min="1" max="${Math.max(1, rem)}" value="${Math.min(Math.max(1, brush.airfieldAddCount || 6), Math.max(1, rem))}" style="width:58px" />
            <button type="button" class="sb-tool-btn" id="sb-af-add-btn" ${rem <= 0 ? 'disabled style="opacity:0.45;padding:3px 8px;font-size:11px"' : 'style="padding:3px 8px;font-size:11px"'}>+ 添加</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;max-height:135px;overflow-y:auto;margin-top:4px">
          ${
            brush.airfieldLoadout.length === 0
              ? '<div style="font-size:11px;color:#94a3b8;text-align:center;padding:4px">机库为空</div>'
              : brush.airfieldLoadout
                  .map((e) => {
                    const m = getAircraftModel(e.modelId);
                    return `
                      <div class="dep-item" style="cursor:default;padding:3px 6px;font-size:11px">
                        <span><strong>${m.nameCn}</strong></span>
                        <span style="display:flex;align-items:center;gap:3px">
                          <button type="button" class="ctrl-btn" data-sb-af-adj="${e.modelId}" data-sb-af-d="-1" style="padding:0 5px;font-size:11px">-</button>
                          <span style="min-width:18px;text-align:center">${e.count}</span>
                          <button type="button" class="ctrl-btn" data-sb-af-adj="${e.modelId}" data-sb-af-d="1" style="padding:0 5px;font-size:11px" ${rem <= 0 ? 'disabled' : ''}>+</button>
                          <button type="button" class="rm-btn" data-sb-af-rm="${e.modelId}" style="padding:0 4px;font-size:11px" title="移除">×</button>
                        </span>
                      </div>`;
                  })
                  .join('')
          }
        </div>
      `;
    } else if (brush.tool === 'capture_point') {
      detailHtml = `
        <div class="sb-field"><span>据点半径 (m)</span><input type="number" id="sb-cp-r" min="100" max="300" step="10" value="${brush.captureRadius}" /></div>
        <div class="sb-field"><span>初始归属</span>
          <select id="sb-cp-own">
            <option value="teamB" ${brush.captureOwner === 'teamB' ? 'selected' : ''}>蓝方守军</option>
            <option value="neutral" ${brush.captureOwner === 'neutral' ? 'selected' : ''}>中立争夺</option>
            <option value="teamA" ${brush.captureOwner === 'teamA' ? 'selected' : ''}>红方阵营</option>
          </select>
        </div>
      `;
    } else if (brush.tool === 'fortification') {
      const isTrench = brush.fortType === 'trench';
      detailHtml = `
        <div class="sb-field"><span>放置模式</span>
          <div style="display:flex;gap:4px">
            <button type="button" class="sb-tool-btn ${brush.fortPlaceMode === 'freehand' ? 'active' : ''}" data-sb-fort-mode="freehand" style="padding:3px 8px;font-size:11px">${isTrench ? '自由绘制' : '单点'}</button>
            <button type="button" class="sb-tool-btn ${brush.fortPlaceMode === 'contour' ? 'active' : ''}" data-sb-fort-mode="contour" style="padding:3px 8px;font-size:11px">环山等高线</button>
          </div>
        </div>
        <div class="sb-field"><span>工事类型</span>
          <select id="sb-fort-t">
            <option value="trench" ${brush.fortType === 'trench' ? 'selected' : ''}>野战防御战壕</option>
            <option value="pillbox" ${brush.fortType === 'pillbox' ? 'selected' : ''}>混凝土机枪碉堡</option>
            <option value="at_bunker" ${brush.fortType === 'at_bunker' ? 'selected' : ''}>75mm 反坦克碉堡</option>
            <option value="aa_fort" ${brush.fortType === 'aa_fort' ? 'selected' : ''}>防空高炮阵地</option>
          </select>
        </div>
        ${
          brush.fortType === 'aa_fort'
            ? `<div class="sb-field"><span>高炮型号</span>
                <select id="sb-aa-m">
                  ${Object.values(AA_GUN_CATALOG)
                    .map((m) => `<option value="${m.id}" ${brush.aaModelId === m.id ? 'selected' : ''}>${m.nameCn}</option>`)
                    .join('')}
                </select>
              </div>`
            : ''
        }
        ${
          isTrench && brush.fortPlaceMode === 'freehand'
            ? `<div class="sb-tip" style="margin-top:2px;font-size:10.5px;opacity:.85">左键拖拽画弧形战壕 · 或点选后右键完成（Alt+左键旋转视角）</div>`
            : ''
        }
        ${
          brush.fortPlaceMode === 'contour'
            ? `<div class="sb-field"><span>弧度范围 (°)</span><input type="number" id="sb-ct-arc" min="30" max="360" step="15" value="${brush.contourArcDegrees}" style="width:68px" /></div>
               ${
                 !isTrench
                   ? `<div class="sb-field"><span>间距系数</span><input type="number" id="sb-ct-sp" min="0.6" max="2.0" step="0.05" value="${brush.contourSpacingScale}" style="width:68px" /></div>`
                   : ''
               }
               <div class="sb-field"><span>最大坡度 (°)</span><input type="number" id="sb-ct-sl" min="15" max="75" step="5" value="${brush.contourMaxSlopeDeg}" style="width:68px" /></div>
               <div class="sb-field"><span>锯齿偏移</span><input type="checkbox" id="sb-ct-zz" ${brush.contourZigzag ? 'checked' : ''} /></div>
               <div class="sb-tip" style="margin-top:2px;font-size:10.5px;opacity:.85">按 [ ] 调弧度${!isTrench ? ' · - / = 调间距' : ''}</div>`
            : ''
        }
      `;
    } else if (brush.tool === 'erase') {
      const isTrenchTarget = brush.eraseTarget === 'trench';
      const isBrush = isTrenchTarget && brush.trenchEraseMode === 'brush';
      detailHtml = `
        <div class="sb-field"><span>清除目标</span>
          <select id="sb-er-tgt">
            <option value="all_units" ${brush.eraseTarget === 'all_units' ? 'selected' : ''}>所有单位（不含岛屿）</option>
            <option value="trench" ${brush.eraseTarget === 'trench' ? 'selected' : ''}>战壕</option>
            <option value="battery" ${brush.eraseTarget === 'battery' ? 'selected' : ''}>岸防炮</option>
            <option value="airfield" ${brush.eraseTarget === 'airfield' ? 'selected' : ''}>岛屿机场</option>
            <option value="capture_point" ${brush.eraseTarget === 'capture_point' ? 'selected' : ''}>夺旗据点</option>
            <option value="bunker" ${brush.eraseTarget === 'bunker' ? 'selected' : ''}>碉堡 / 防空高炮</option>
            <option value="garrison" ${brush.eraseTarget === 'garrison' ? 'selected' : ''}>陆军部队</option>
            <option value="preset_ship" ${brush.eraseTarget === 'preset_ship' ? 'selected' : ''}>预设舰船</option>
            <option value="island" ${brush.eraseTarget === 'island' ? 'selected' : ''}>岛屿 / 山峰</option>
          </select>
        </div>
        ${
          isTrenchTarget
            ? `<div class="sb-field"><span>清除方式</span>
                <div style="display:flex;gap:4px">
                  <button type="button" class="sb-tool-btn ${isBrush ? 'active' : ''}" data-sb-tr-erase="brush" style="padding:3px 8px;font-size:11px">战壕橡皮擦</button>
                  <button type="button" class="sb-tool-btn ${!isBrush ? 'active' : ''}" data-sb-tr-erase="whole" style="padding:3px 8px;font-size:11px">整条·框选</button>
                </div>
              </div>`
            : ''
        }
        ${
          isBrush
            ? `<div class="sb-field"><span>橡皮擦半径 (m)</span><input type="number" id="sb-er-r" min="5" max="40" step="2" value="${brush.eraserRadius}" style="width:68px" /></div>
               <div class="sb-tip" style="margin-top:2px;font-size:10.5px;opacity:.85">左键拖拽擦除圈内战壕 · Shift+点击整条删 · 按 [ ] 调半径</div>`
            : `<div class="sb-tip" style="margin-top:2px;font-size:10.5px;opacity:.85">${
                brush.eraseTarget === 'island'
                  ? '左键点击岛屿或拖拽框选中心删除（Alt+左键旋转视角）'
                  : '左键点选或拖拽框选，仅清除当前目标类型（Alt+左键旋转视角）'
              }</div>`
        }
      `;
    } else if (brush.tool === 'spawn_red' || brush.tool === 'spawn_blue') {
      const isRed = brush.tool === 'spawn_red';
      const wVal = isRed ? brush.spawnDeployWidthA : brush.spawnDeployWidthB;
      const dVal = isRed ? brush.spawnDeployDepthA : brush.spawnDeployDepthB;
      detailHtml = `
        <div class="sb-field"><span>部署宽度 (m)</span><input id="sb-sp-w" type="number" min="600" max="6000" step="100" value="${wVal}" style="width:76px" /></div>
        <div class="sb-field"><span>部署长度 (m)</span><input id="sb-sp-d" type="number" min="600" max="7000" step="100" value="${dVal}" style="width:76px" /></div>
      `;
    } else if (brush.tool === 'preset_ship') {
      const formList = Object.values(NAVAL_FORMATIONS);
      detailHtml = `
        <div class="sb-field"><span>编队阵型</span>
          <select id="sb-nav-form">
            ${formList
              .map((f) => `<option value="${f.id}" ${brush.navalFormation === f.id ? 'selected' : ''}>${f.label}</option>`)
              .join('')}
          </select>
        </div>
        <div class="sb-field" style="flex-direction:column;align-items:stretch;gap:4px">
          <span>选择舰船</span>
          <div style="display:flex;flex-direction:column;gap:4px;max-height:175px;overflow-y:auto;padding-right:2px">
            ${SHIP_CATALOG.map(
              (s) =>
                `<button class="dep-item ${brush.presetShipClassId === s.classId ? 'selected' : ''}" data-sb-ship="${s.classId}" style="padding:4px 8px;font-size:11.5px">
                  <span><strong>${s.nameCn}</strong> <small>${s.categoryCn}</small></span>
                  <small>${s.nation}</small>
                </button>`
            ).join('')}
          </div>
        </div>
        <div class="sb-tip" style="margin:2px 0 0">按住左键拖拽定航向 · 按 R 微调 · Shift 连续放置 · 右键/ESC 返回</div>
      `;
    } else if (brush.tool === 'garrison') {
      detailHtml = `
        <div class="sb-field"><span>陆军兵种</span>
          <select id="sb-gu-t">
            <option value="tank" ${brush.groundType === 'tank' ? 'selected' : ''}>战车 / 坦克</option>
            <option value="artillery" ${brush.groundType === 'artillery' ? 'selected' : ''}>火炮 / 反坦克炮</option>
            <option value="infantry" ${brush.groundType === 'infantry' ? 'selected' : ''}>步兵作战班</option>
          </select>
        </div>
        ${
          brush.groundType === 'tank'
            ? `<div class="sb-field"><span>坦克型号</span>
                <select id="sb-tank-m">
                  ${Object.values(TANK_CATALOG)
                    .map((m) => `<option value="${m.id}" ${brush.tankModelId === m.id ? 'selected' : ''}>${m.nameCn}</option>`)
                    .join('')}
                </select>
              </div>`
            : brush.groundType === 'artillery'
            ? `<div class="sb-field"><span>火炮型号</span>
                <select id="sb-art-m">
                  ${Object.values(ARTILLERY_CATALOG)
                    .map((m) => `<option value="${m.id}" ${brush.artModelId === m.id ? 'selected' : ''}>${m.nameCn}</option>`)
                    .join('')}
                </select>
              </div>`
            : `<div class="sb-field"><span>步兵武器</span>
                <select id="sb-inf-w">
                  <option value="mg" ${brush.infantryWeapon === 'mg' ? 'selected' : ''}>重机枪班</option>
                  <option value="flamethrower" ${brush.infantryWeapon === 'flamethrower' ? 'selected' : ''}>M2 喷火工兵班</option>
                  <option value="mortar" ${brush.infantryWeapon === 'mortar' ? 'selected' : ''}>迫击炮支援班</option>
                  <option value="grenade" ${brush.infantryWeapon === 'grenade' ? 'selected' : ''}>手榴弹突击班</option>
                </select>
              </div>`
        }
        <div class="sb-tip" style="margin:2px 0 0">单击放单兵 · 按住拉线展开 · R 翻转/微调 · Shift 连续放置</div>
      `;
    }

    const showFleetPicker = ['island', 'battery', 'airfield', 'fortification', 'garrison', 'preset_ship'].includes(brush.tool);

    this.sandboxPanelEl.innerHTML = `
      <div class="sb-title-row">
        <div class="sb-title">🛠 沙盒地图编辑器</div>
        <button type="button" class="ctrl-btn sb-settings-btn" id="sb-settings-btn" title="按键与镜头操控设置">⚙ 设置</button>
      </div>
      <div class="sb-stats">${statsSummary}</div>
      ${statusMsg ? `<div class="sb-toast">${statusMsg}</div>` : ''}
      <div style="display:flex;gap:4px;margin:4px 0 6px;flex-wrap:wrap">
        <button class="ctrl-btn" id="sb-undo-btn" title="撤销 (Ctrl+Z)" ${es.canUndo ? '' : 'disabled'} style="flex:1;padding:4px 6px;font-size:11.5px;opacity:${es.canUndo ? 1 : 0.42}">↩ 撤销</button>
        <button class="ctrl-btn" id="sb-redo-btn" title="重做 (Ctrl+Y)" ${es.canRedo ? '' : 'disabled'} style="flex:1;padding:4px 6px;font-size:11.5px;opacity:${es.canRedo ? 1 : 0.42}">↪ 重做</button>
        <button class="ctrl-btn" id="sb-copy-btn" title="复制 (Ctrl+C)" ${es.canCopy ? '' : 'disabled'} style="flex:1;padding:4px 6px;font-size:11.5px;opacity:${es.canCopy ? 1 : 0.42}">复制</button>
        <button class="ctrl-btn" id="sb-paste-btn" title="粘贴 (Ctrl+V)${es.clipboardLabel ? ` · ${es.clipboardLabel}` : ''}" ${es.canPaste ? '' : 'disabled'} style="flex:1;padding:4px 6px;font-size:11.5px;opacity:${es.canPaste ? 1 : 0.42}">粘贴</button>
        <button class="ctrl-btn" id="sb-del-sel-btn" title="删除选中 (Delete)" ${es.hasSelection ? '' : 'disabled'} style="padding:4px 7px;font-size:11.5px;opacity:${es.hasSelection ? 1 : 0.42}">删除</button>
      </div>

      <div class="sb-tools-grid">
        ${tools
          .map(
            ([t, lbl]) =>
              `<button class="sb-tool-btn ${brush.tool === t ? 'active' : ''}" data-sb-tool="${t}">${lbl}</button>`
          )
          .join('')}
      </div>

      <div class="sb-inspector">
        ${
          showFleetPicker
            ? `<div class="sb-field"><span>归属阵营</span>
                <select id="sb-fleet">
                  <option value="teamB" ${brush.fleet === 'teamB' ? 'selected' : ''}>蓝方</option>
                  <option value="teamA" ${brush.fleet === 'teamA' ? 'selected' : ''}>红方</option>
                </select>
              </div>`
            : ''
        }
        ${detailHtml}
        ${
          brush.tool === 'battery' ||
          (brush.tool === 'fortification' && brush.fortType !== 'trench' && brush.fortPlaceMode === 'freehand') ||
          brush.tool === 'airfield'
            ? `<div class="sb-tip" style="margin:2px 0 0">按住左键拖拽定朝向 · R 微调 · Shift 连续放置 · 右键/ESC 返回</div>`
            : ''
        }
        ${
          es.selectedLabel
            ? `<div style="margin-top:6px;padding:6px 8px;background:rgba(15,23,42,0.58);border:1px solid rgba(56,189,248,0.28);border-radius:6px">
                <div style="font-size:12px;font-weight:700;color:#fde68a">${es.selectedLabel}</div>
                ${es.selectedDetail ? `<div style="font-size:11px;color:#93c5fd;margin-top:2px">${es.selectedDetail}</div>` : ''}
              </div>`
            : ''
        }
      </div>

      <div class="sb-inspector" style="margin-top:6px">
        <div class="sb-field"><span>红方范围</span><span style="color:#ff8a70;font-size:11.5px">${brush.spawnDeployWidthA} × ${brush.spawnDeployDepthA} m</span></div>
        <div class="sb-field"><span>蓝方范围</span><span style="color:#7dd3fc;font-size:11.5px">${brush.spawnDeployWidthB} × ${brush.spawnDeployDepthB} m</span></div>
        <div class="sb-field"><span>红方经费</span><input id="sb-eco-ba" type="number" min="500" step="200" value="${brush.ecoBudgetA}" style="width:76px"/></div>
        <div class="sb-field"><span>蓝方经费</span><input id="sb-eco-bb" type="number" min="500" step="200" value="${brush.ecoBudgetB}" style="width:76px"/></div>
        <div class="sb-field"><span>部署秒数</span><input id="sb-eco-dt" type="number" min="30" max="600" step="10" value="${brush.ecoDeploySec}" style="width:68px"/></div>
        <div class="sb-field"><span>红方阵营</span>
          <select id="sb-eco-fa">
            <option value="allies" ${brush.ecoFactionA === 'allies' ? 'selected' : ''}>同盟国</option>
            <option value="axis" ${brush.ecoFactionA === 'axis' ? 'selected' : ''}>轴心国</option>
            <option value="both" ${brush.ecoFactionA === 'both' ? 'selected' : ''}>不限</option>
          </select>
        </div>
        <div class="sb-field"><span>蓝方阵营</span>
          <select id="sb-eco-fb">
            <option value="allies" ${brush.ecoFactionB === 'allies' ? 'selected' : ''}>同盟国</option>
            <option value="axis" ${brush.ecoFactionB === 'axis' ? 'selected' : ''}>轴心国</option>
            <option value="both" ${brush.ecoFactionB === 'both' ? 'selected' : ''}>不限</option>
          </select>
        </div>
      </div>

      <div class="sb-actions">
        <button class="primary-restart" style="padding:8px 12px;font-size:12.5px" id="sb-play-direct">演示并保存</button>
        <button class="ctrl-btn" id="sb-preset-ships-btn">设置预设舰船</button>
        <button class="ctrl-btn" id="sb-preset-btn" title="为此自定义地图绑定默认战场预设">地图预设：${mapPresetName || '默认'}</button>
        <button class="ctrl-btn" id="sb-save-export-btn">保存 / 导出</button>
        <button class="ctrl-btn" id="sb-exit-btn">返回</button>
      </div>
    `;

    this.sandboxPanelEl.querySelectorAll('[data-sb-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prevTool = brush.tool;
        const nextTool = (btn as HTMLElement).dataset.sbTool as SandboxTool;
        brush.tool = nextTool;
        if (nextTool === 'erase' && prevTool !== 'erase') {
          if (prevTool === 'battery') brush.eraseTarget = 'battery';
          else if (prevTool === 'airfield') brush.eraseTarget = 'airfield';
          else if (prevTool === 'capture_point') brush.eraseTarget = 'capture_point';
          else if (prevTool === 'garrison') brush.eraseTarget = 'garrison';
          else if (prevTool === 'preset_ship') brush.eraseTarget = 'preset_ship';
          else if (prevTool === 'island') brush.eraseTarget = 'island';
          else if (prevTool === 'fortification') {
            brush.eraseTarget = brush.fortType === 'trench' ? 'trench' : 'bunker';
          } else {
            brush.eraseTarget = 'all_units';
          }
        }
        this.callbacks.onSandboxBrushChanged();
        this.showSandboxPanel(brush, statsSummary, undefined, mapPresetName);
      });
    });

    const bind = (id: string, fn: (val: string) => void, rerender = false) => {
      const el = this.sandboxPanelEl.querySelector(`#${id}`) as HTMLInputElement | HTMLSelectElement | null;
      if (el) {
        el.addEventListener('change', () => {
          fn(el.value);
          this.callbacks.onSandboxBrushChanged();
          if (rerender) this.showSandboxPanel(brush, statsSummary);
        });
      }
    };

    bind('sb-fleet', (v) => (brush.fleet = v as FleetSide));
    bind(
      'sb-biome',
      (v) => {
        const biome = v as IslandSpec['biome'];
        brush.biome = biome;
        if (biome === 'volcanic_black') {
          brush.islandShape = 'porkchop';
          brush.islandHeight = 120;
          brush.islandCliffRatio = 74;
          brush.islandReefCoverage = 18;
          brush.islandBeachCount = 2;
          brush.islandBeachWidthDeg = 32;
        } else if (biome === 'tropical') {
          brush.islandShape = 'crescent_atoll';
          brush.islandHeight = 36;
          brush.islandCliffRatio = 35;
          brush.islandReefCoverage = 68;
          brush.islandBeachCount = 2;
          brush.islandBeachWidthDeg = 36;
        } else {
          brush.islandShape = 'bay_peninsula';
          brush.islandHeight = 125;
          brush.islandCliffRatio = 84;
          brush.islandReefCoverage = 28;
          brush.islandBeachCount = 1;
          brush.islandBeachWidthDeg = 28;
        }
      },
      true
    );
    bind(
      'sb-isl-shape',
      (v) => {
        const sh = v as IslandShapePreset;
        brush.islandShape = sh;
        brush.islandHeight = sh === 'crescent_atoll' ? 36 : sh === 'porkchop' ? 120 : sh === 'elongated_ridge' ? 110 : 125;
      },
      true
    );
    bind('sb-isl-seed', (v) => (brush.islandSeed = Math.round(Number(v) || 1945)));
    const randBtn = this.sandboxPanelEl.querySelector('#sb-isl-rand');
    if (randBtn) {
      randBtn.addEventListener('click', () => {
        brush.islandSeed = Math.floor(1000 + Math.random() * 8999);
        this.callbacks.onSandboxBrushChanged();
        this.showSandboxPanel(brush, statsSummary, undefined, mapPresetName);
      });
    }
    const bindLiveIslandSlider = (
      id: string,
      applyVal: (n: number) => void,
      labelId?: string,
      suffix = '',
      pairNumId?: string
    ) => {
      const el = this.sandboxPanelEl.querySelector(`#${id}`) as HTMLInputElement | null;
      if (!el) return;
      el.addEventListener('input', () => {
        const n = Number(el.value);
        applyVal(n);
        if (labelId) {
          const lb = this.sandboxPanelEl.querySelector(`#${labelId}`);
          if (lb) lb.textContent = `${Math.round(n)}${suffix}`;
        }
        if (pairNumId) {
          const numEl = this.sandboxPanelEl.querySelector(`#${pairNumId}`) as HTMLInputElement | null;
          if (numEl) numEl.value = String(Math.round(n));
        }
        if (this.callbacks.onSandboxIslandLiveUpdate) {
          this.callbacks.onSandboxIslandLiveUpdate();
        } else {
          this.callbacks.onSandboxBrushChanged();
        }
      });
      el.addEventListener('change', () => {
        applyVal(Number(el.value));
        this.callbacks.onSandboxBrushChanged();
      });
    };

    bind('sb-isl-r', (v) => {
      brush.islandRadius = Math.max(300, Math.min(1500, Math.round(Number(v) || 640)));
      const rng = this.sandboxPanelEl.querySelector('#sb-isl-r-rng') as HTMLInputElement | null;
      if (rng) rng.value = String(brush.islandRadius);
    });
    bindLiveIslandSlider(
      'sb-isl-r-rng',
      (n) => (brush.islandRadius = Math.max(300, Math.min(1500, Math.round(n || 640)))),
      undefined,
      '',
      'sb-isl-r'
    );
    bind('sb-isl-h', (v) => {
      brush.islandHeight = Math.max(15, Math.min(260, Math.round(Number(v) || 36)));
      const rng = this.sandboxPanelEl.querySelector('#sb-isl-h-rng') as HTMLInputElement | null;
      if (rng) rng.value = String(brush.islandHeight);
    });
    bindLiveIslandSlider(
      'sb-isl-h-rng',
      (n) => (brush.islandHeight = Math.max(15, Math.min(260, Math.round(n || 36)))),
      undefined,
      '',
      'sb-isl-h'
    );
    bindLiveIslandSlider(
      'sb-isl-bh',
      (n) => (brush.islandBeachHeadingDeg = Math.max(-180, Math.min(180, Math.round(n || 0)))),
      'sb-isl-bh-val',
      '°'
    );
    bind('sb-isl-bc', (v) => (brush.islandBeachCount = (Math.max(1, Math.min(3, Number(v) || 2)) as 1 | 2 | 3)));
    bindLiveIslandSlider(
      'sb-isl-bw',
      (n) => (brush.islandBeachWidthDeg = Math.max(15, Math.min(60, Math.round(n || 32)))),
      'sb-isl-bw-val',
      '°'
    );
    bindLiveIslandSlider(
      'sb-isl-cl',
      (n) => (brush.islandCliffRatio = Math.max(0, Math.min(100, Math.round(n || 0)))),
      'sb-isl-cl-val',
      '%'
    );
    bindLiveIslandSlider(
      'sb-isl-rf',
      (n) => (brush.islandReefCoverage = Math.max(0, Math.min(100, Math.round(n || 0)))),
      'sb-isl-rf-val',
      '%'
    );
    bind(
      'sb-bat-model',
      (v) => {
        if (v in COASTAL_BATTERY_CATALOG) {
          brush.batteryModelId = v as CoastalBatteryModelId;
          brush.batteryCaliberMm = COASTAL_BATTERY_CATALOG[brush.batteryModelId].caliberMm;
        }
      },
      true
    );
    bind(
      'sb-af-cap',
      (v) => {
        const cap = Math.max(6, Math.min(150, Math.round(Number(v) || 36)));
        brush.airfieldCapacity = cap;
        brush.airfieldLoadout = clampLoadoutToCapacity(brush.airfieldLoadout, cap);
      },
      true
    );
    bind('sb-af-model', (v) => (brush.airfieldSelectedModelId = v as AircraftModelId));
    bind('sb-af-qty', (v) => (brush.airfieldAddCount = Math.max(1, Math.min(150, Math.round(Number(v) || 1)))));
    this.sandboxPanelEl.querySelector('#sb-af-add-btn')?.addEventListener('click', () => {
      const cap = Math.max(6, Math.min(150, Math.round(brush.airfieldCapacity || 36)));
      const used = getLoadoutTotalCount(brush.airfieldLoadout);
      const rem = Math.max(0, cap - used);
      if (rem <= 0) return;
      const qtyInput = this.sandboxPanelEl.querySelector('#sb-af-qty') as HTMLInputElement | null;
      const req = Math.max(1, Math.round(Number(qtyInput?.value) || brush.airfieldAddCount || 1));
      const add = Math.min(rem, req);
      const mid = brush.airfieldSelectedModelId;
      const existing = brush.airfieldLoadout.find((e) => e.modelId === mid);
      if (existing) existing.count += add;
      else brush.airfieldLoadout.push({ modelId: mid, count: add });
      this.callbacks.onSandboxBrushChanged();
      this.showSandboxPanel(brush, statsSummary, undefined, mapPresetName);
    });
    this.sandboxPanelEl.querySelectorAll('[data-sb-af-adj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const el = btn as HTMLElement;
        const mid = el.dataset.sbAfAdj as AircraftModelId;
        const delta = Number(el.dataset.sbAfD);
        const cap = Math.max(6, Math.min(150, Math.round(brush.airfieldCapacity || 36)));
        const used = getLoadoutTotalCount(brush.airfieldLoadout);
        if (delta > 0 && used >= cap) return;
        const existing = brush.airfieldLoadout.find((e) => e.modelId === mid);
        if (!existing) return;
        existing.count = Math.max(0, existing.count + delta);
        if (existing.count === 0) {
          brush.airfieldLoadout = brush.airfieldLoadout.filter((e) => e.modelId !== mid);
        }
        this.callbacks.onSandboxBrushChanged();
        this.showSandboxPanel(brush, statsSummary, undefined, mapPresetName);
      });
    });
    this.sandboxPanelEl.querySelectorAll('[data-sb-af-rm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mid = (btn as HTMLElement).dataset.sbAfRm as AircraftModelId;
        brush.airfieldLoadout = brush.airfieldLoadout.filter((e) => e.modelId !== mid);
        this.callbacks.onSandboxBrushChanged();
        this.showSandboxPanel(brush, statsSummary, undefined, mapPresetName);
      });
    });
    bind('sb-cp-r', (v) => (brush.captureRadius = Math.max(100, Math.min(300, Number(v) || 175))));
    bind('sb-cp-own', (v) => (brush.captureOwner = v as FleetSide | 'neutral'));
    bind('sb-fort-t', (v) => (brush.fortType = v as FortificationType), true);
    bind('sb-er-tgt', (v) => (brush.eraseTarget = v as SandboxEraseTarget), true);
    bind('sb-er-r', (v) => (brush.eraserRadius = Math.max(5, Math.min(40, Math.round(Number(v) || 18)))));
    this.sandboxPanelEl.querySelectorAll('[data-sb-tr-erase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        brush.trenchEraseMode = (btn as HTMLElement).dataset.sbTrErase as SandboxTrenchEraseMode;
        this.callbacks.onSandboxBrushChanged();
        this.showSandboxPanel(brush, statsSummary, undefined, mapPresetName);
      });
    });
    bind('sb-ct-arc', (v) => (brush.contourArcDegrees = Math.max(30, Math.min(360, Math.round(Number(v) || 360)))));
    bind('sb-ct-sp', (v) => (brush.contourSpacingScale = Math.max(0.6, Math.min(2.0, Number(v) || 0.95))));
    bind('sb-ct-sl', (v) => (brush.contourMaxSlopeDeg = Math.max(15, Math.min(75, Number(v) || 35))));
    const zzEl = this.sandboxPanelEl.querySelector('#sb-ct-zz') as HTMLInputElement | null;
    if (zzEl) {
      zzEl.addEventListener('change', () => {
        brush.contourZigzag = zzEl.checked;
        this.callbacks.onSandboxBrushChanged();
      });
    }
    this.sandboxPanelEl.querySelectorAll('[data-sb-fort-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        brush.fortPlaceMode = (btn as HTMLElement).dataset.sbFortMode as 'freehand' | 'contour';
        this.callbacks.onSandboxBrushChanged();
        this.showSandboxPanel(brush, statsSummary, undefined, mapPresetName);
      });
    });
    bind('sb-aa-m', (v) => (brush.aaModelId = v as AAGunModelId));
    bind('sb-nav-form', (v) => (brush.navalFormation = v as NavalFormationId));
    bind('sb-gu-t', (v) => (brush.groundType = v as GroundUnitType), true);
    bind('sb-tank-m', (v) => (brush.tankModelId = v as TankModelId));
    bind('sb-art-m', (v) => (brush.artModelId = v as ArtilleryModelId));
    bind('sb-inf-w', (v) => (brush.infantryWeapon = v as InfantryWeaponType));
    bind('sb-eco-ba', (v) => (brush.ecoBudgetA = Math.max(500, Number(v) || 6000)));
    bind('sb-eco-bb', (v) => (brush.ecoBudgetB = Math.max(500, Number(v) || 6000)));
    bind('sb-eco-dt', (v) => (brush.ecoDeploySec = Math.max(30, Math.min(600, Number(v) || 120))));
    bind('sb-eco-fa', (v) => (brush.ecoFactionA = v as 'allies' | 'axis' | 'both'));
    bind('sb-eco-fb', (v) => (brush.ecoFactionB = v as 'allies' | 'axis' | 'both'));

    const hdgSlider = this.sandboxPanelEl.querySelector('#sb-hdg-slider') as HTMLInputElement | null;
    const hdgValEl = this.sandboxPanelEl.querySelector('#sb-hdg-val') as HTMLElement | null;
    if (hdgSlider) {
      hdgSlider.addEventListener('input', () => {
        const deg = Math.round(Number(hdgSlider.value) || 0);
        brush.placementHeadingDeg = deg;
        if (hdgValEl) hdgValEl.textContent = String(deg);
        this.callbacks.onSandboxUnitRotate?.(deg, false);
      });
      hdgSlider.addEventListener('change', () => {
        const deg = Math.round(Number(hdgSlider.value) || 0);
        brush.placementHeadingDeg = deg;
        if (hdgValEl) hdgValEl.textContent = String(deg);
        this.callbacks.onSandboxUnitRotate?.(deg, true);
      });
    }

    const spWEl = this.sandboxPanelEl.querySelector('#sb-sp-w') as HTMLInputElement | null;
    const spDEl = this.sandboxPanelEl.querySelector('#sb-sp-d') as HTMLInputElement | null;
    const onSpawnSizeChange = () => {
      if (!spWEl || !spDEl) return;
      const fl: FleetSide = brush.tool === 'spawn_red' ? 'teamA' : 'teamB';
      const w = Math.max(600, Math.min(6000, Number(spWEl.value) || 2600));
      const d = Math.max(600, Math.min(7000, Number(spDEl.value) || 4200));
      this.callbacks.onSandboxSpawnZoneResize(fl, w, d);
    };
    spWEl?.addEventListener('change', onSpawnSizeChange);
    spDEl?.addEventListener('change', onSpawnSizeChange);

    this.sandboxPanelEl.querySelectorAll('[data-sb-ship]').forEach((btn) => {
      btn.addEventListener('click', () => {
        brush.presetShipClassId = (btn as HTMLElement).dataset.sbShip as ShipClassId;
        this.callbacks.onSandboxBrushChanged();
        this.showSandboxPanel(brush, statsSummary, undefined, mapPresetName);
      });
    });

    this.sandboxPanelEl.querySelector('#sb-preset-ships-btn')?.addEventListener('click', () => {
      brush.tool = 'preset_ship';
      this.callbacks.onSandboxBrushChanged();
      this.showSandboxPanel(brush, statsSummary, '选择舰船后点击海域放置', mapPresetName);
    });
    this.sandboxPanelEl.querySelector('#sb-undo-btn')?.addEventListener('click', () => this.callbacks.onSandboxUndo?.());
    this.sandboxPanelEl.querySelector('#sb-redo-btn')?.addEventListener('click', () => this.callbacks.onSandboxRedo?.());
    this.sandboxPanelEl.querySelector('#sb-copy-btn')?.addEventListener('click', () => this.callbacks.onSandboxCopy?.());
    this.sandboxPanelEl.querySelector('#sb-paste-btn')?.addEventListener('click', () => this.callbacks.onSandboxPaste?.());
    this.sandboxPanelEl.querySelector('#sb-del-sel-btn')?.addEventListener('click', () => this.callbacks.onSandboxDeleteSelected?.());
    this.sandboxPanelEl.querySelector('#sb-play-direct')?.addEventListener('click', () => this.callbacks.onSandboxPlay(false));
    this.sandboxPanelEl.querySelector('#sb-preset-btn')?.addEventListener('click', () => this.callbacks.onSandboxEditPreset());
    this.sandboxPanelEl.querySelector('#sb-save-export-btn')?.addEventListener('click', () => this.callbacks.onSandboxSaveOrExport());
    this.sandboxPanelEl.querySelector('#sb-settings-btn')?.addEventListener('click', () => this.callbacks.onOpenSettingsModal());
    this.sandboxPanelEl.querySelector('#sb-exit-btn')?.addEventListener('click', () => this.callbacks.onSandboxCancel());
  }

  public hideSandboxPanel(): void {
    this.sandboxPanelEl.style.display = 'none';
    if (!this.uiHidden) {
      this.hudChromeEl.classList.remove('hud-hidden');
    }
  }

  public update(
    teamA: Battleship[],
    teamB: Battleship[],
    focusedShipId: string | null,
    battleTime: number,
    logs: BattleLogEntry[],
    continueUntilSunkMode: boolean,
    tacticTextA = '',
    tacticTextB = '',
    amphibSummary?: AmphibiousSummary,
    selectableUnits: SelectableUnitInfo[] = [],
    amphibShips: AmphibiousShipHudInfo[] = [],
    controllableFleet: FleetSide | 'both' | null = null,
    selectedIds?: Set<string>
  ): void {
    this.latestSelectableUnits = selectableUnits;
    this.latestFocusedId = focusedShipId;
    if (this.unitPickerOpen) this.renderUnitPicker();
    // Compute nearest active distance between fleets
    let minDist = Infinity;
    for (const a of teamA) {
      if (a.isSinking()) continue;
      for (const b of teamB) {
        if (b.isSinking()) continue;
        const d = a.position.distanceTo(b.position);
        if (d < minDist) minDist = d;
      }
    }
    const afloatA = teamA.filter((s) => !s.isSinking()).length;
    const afloatB = teamB.filter((s) => !s.isSinking()).length;

    this.rangeValEl.textContent = Number.isFinite(minDist)
      ? `${Math.round(minDist)} m`
      : amphibSummary?.enabled
      ? '两栖登陆作战'
      : '交战结束';
    const tacticLine = tacticTextA && tacticTextB ? ` · 红:${tacticTextA} | 蓝:${tacticTextB}` : '';
    let amphibLine = '';
    if (amphibSummary?.enabled) {
      const cpHtml =
        amphibSummary.capturePoints.length > 0
          ? `<div class="amphib-objectives-row">${amphibSummary.capturePoints
              .map((cp) => {
                const cls = cp.contested
                  ? 'cp-contested'
                  : cp.owner === 'teamA'
                  ? 'cp-red'
                  : cp.owner === 'teamB'
                  ? 'cp-blue'
                  : 'cp-neutral';
                const pct = Math.round(Math.abs(cp.progress) * 100);
                return `<span class="cp-pill ${cls}" title="${cp.name} (${cp.contested ? '争夺中' : pct + '%'})"><strong>${cp.code}</strong> <small>${cp.contested ? '⚡' : pct + '%'}</small></span>`;
              })
              .join('')}</div>`
          : '';
      amphibLine = `${cpHtml}<div class="amphib-telemetry">🏝 岸炮 ${amphibSummary.batteriesAlive}/${amphibSummary.batteriesTotal} · 机场 ${amphibSummary.airfieldsOperational}/${amphibSummary.airfieldsTotal} · 登陆艇 ${amphibSummary.landingCraftActive} · 陆军 红${amphibSummary.redGroundCount} vs 蓝${amphibSummary.blueGroundCount} (预备${amphibSummary.defenderReservesLeft})</div>`;
    }
    this.clockEl.innerHTML = `时长 ${formatClock(battleTime)} · 红方 ${afloatA}/${teamA.length} vs 蓝方 ${afloatB}/${teamB.length}${continueUntilSunkMode ? ' · 追击击沉' : ''}${tacticLine}${amphibLine}`;

    const amphibA = amphibShips.filter((a) => a.fleet === 'teamA');
    const amphibB = amphibShips.filter((a) => a.fleet === 'teamB');
    const compact = teamA.length + amphibA.length > 1 || teamB.length + amphibB.length > 1;
    this.syncFleetColumn(this.fleetACol, teamA, amphibA, focusedShipId, compact, 'A', controllableFleet, selectedIds);
    this.syncFleetColumn(this.fleetBCol, teamB, amphibB, focusedShipId, compact, 'B', controllableFleet, selectedIds);

    this.xrayPanel.update(teamA, teamB);

    const latestLog = logs.length > 0 ? logs[logs.length - 1] : null;
    if (logs.length !== this.lastLogCount || latestLog !== this.lastLogRef) {
      this.lastLogCount = logs.length;
      this.lastLogRef = latestLog;
      const recent = logs.slice(-28);
      this.logEl.innerHTML = recent
        .map(
          (l) =>
            `<div class="log-entry log-${l.severity}"><span class="log-time">[${formatClock(l.time)}]</span>${l.text}</div>`
        )
        .join('');
      this.logEl.scrollTop = this.logEl.scrollHeight;
    }
  }

  private syncFleetColumn(
    colEl: HTMLElement,
    ships: Battleship[],
    amphibShips: AmphibiousShipHudInfo[],
    focusedShipId: string | null,
    compact: boolean,
    sideKey: 'A' | 'B',
    controllableFleet: FleetSide | 'both' | null,
    selectedIds?: Set<string>
  ): void {
    const rosterKey =
      ships.map((s) => s.config.id).join(',') +
      '|AS:' +
      amphibShips.map((a) => a.unitId).join(',') +
      `|${compact}|${controllableFleet ?? 'none'}`;
    const prevKey = sideKey === 'A' ? this.renderedRosterKeyA : this.renderedRosterKeyB;

    if (rosterKey !== prevKey) {
      if (sideKey === 'A') this.renderedRosterKeyA = rosterKey;
      else this.renderedRosterKeyB = rosterKey;

      colEl.innerHTML = '';
      for (const ship of ships) {
        const card = document.createElement('div');
        card.className = `hud-panel ship-card ${compact ? 'ship-card-compact' : ''}`;
        card.dataset.shipId = ship.config.id;
        card.title = '点击跟随该舰视角';
        card.innerHTML = `
          <div class="ship-header">
            <span class="ship-title" style="color:${ship.config.accentColor}">${ship.config.nameCn} <small class="ship-cat-tag">${ship.config.categoryCn}</small></span>
            <span class="ship-sub"></span>
          </div>
          <div class="mini-bar" style="margin-bottom:5px"><div class="mini-bar-fill"></div></div>
          <div class="phys-inline-row"></div>
          <div class="status-row"></div>
          <div class="weapon-badges-row"></div>
        `;
        colEl.appendChild(card);
        this.cardCache.set(ship.config.id, {
          el: card,
          subEl: card.querySelector('.ship-sub')!,
          barFillEl: card.querySelector('.mini-bar-fill')!,
          physRowEl: card.querySelector('.phys-inline-row')!,
          statusRowEl: card.querySelector('.status-row')!,
          weaponsRowEl: card.querySelector('.weapon-badges-row')!,
        });
      }

      for (const as of amphibShips) {
        const accent = as.fleet === 'teamA' ? '#ff8a6b' : '#7dd3fc';
        const card = document.createElement('div');
        card.className = `hud-panel ship-card ${compact ? 'ship-card-compact' : ''}`;
        card.dataset.amphibId = as.unitId;
        card.title = '点击选中并跟随，右键海面指挥移动';
        card.innerHTML = `
          <div class="ship-header">
            <span class="ship-title" style="color:${accent}">${as.nameCn} <small class="ship-cat-tag">${as.shortTag}</small></span>
            <span class="ship-sub"></span>
          </div>
          <div class="mini-bar" style="margin-bottom:5px"><div class="mini-bar-fill"></div></div>
          <div class="status-row"></div>
          <div class="weapon-badges-row"></div>
        `;
        colEl.appendChild(card);
        this.amphibCardCache.set(as.unitId, {
          el: card,
          subEl: card.querySelector('.ship-sub')!,
          barFillEl: card.querySelector('.mini-bar-fill')!,
          statusRowEl: card.querySelector('.status-row')!,
          actionsRowEl: card.querySelector('.weapon-badges-row')!,
        });
      }
    }

    for (const ship of ships) {
      const isFriendly =
        controllableFleet === null || controllableFleet === 'both' || ship.config.fleet === controllableFleet;
      this.updateShipCardInPlace(
        ship,
        ship.config.id === focusedShipId || selectedIds?.has(ship.config.id) === true,
        isFriendly
      );
    }
    for (const as of amphibShips) {
      const isFriendly =
        controllableFleet === null || controllableFleet === 'both' || as.fleet === controllableFleet;
      const canControl = controllableFleet === 'both' || controllableFleet === as.fleet;
      this.updateAmphibCardInPlace(
        as,
        as.unitId === focusedShipId || selectedIds?.has(as.unitId) === true,
        canControl,
        isFriendly
      );
    }
  }

  private updateAmphibCardInPlace(
    as: AmphibiousShipHudInfo,
    focused: boolean,
    canControl: boolean,
    isFriendly: boolean
  ): void {
    const ref = this.amphibCardCache.get(as.unitId);
    if (!ref) return;
    ref.el.classList.toggle('ship-card-focused', focused);
    ref.el.classList.toggle('ship-card-sunk', !as.alive);

    const hpPct = Math.round(as.hpRatio * 100);
    ref.subEl.textContent = isFriendly
      ? `舰体 ${hpPct}% · 待投 ${as.craftRemaining}/${as.maxCraftSlots}`
      : `舰体 ${hpPct}%`;
    ref.barFillEl.style.width = `${hpPct}%`;
    ref.barFillEl.style.background = hpPct > 55 ? '#38bdf8' : hpPct > 25 ? '#f59e0b' : '#ef4444';

    if (!isFriendly) {
      // Enemy amphibious carrier: observable status ONLY (zero control badge, zero target island leak!)
      const enemyState = !as.alive ? '已沉没' : as.moving ? `航行中 ${as.speedKt.toFixed(1)} kt` : '锚泊';
      ref.statusRowEl.innerHTML = `<span class="badge">${enemyState}</span>`;
      ref.actionsRowEl.innerHTML = '';
      return;
    }

    const statusBadge = getTacticalStatusDisplay(as.controlMode, {
      moving: as.moving,
      isAmphibiousAssault: as.assaultActive,
      isAmphibiousCarrier: true,
    });
    const stateTag = !as.alive
      ? '已沉没'
      : as.autoLaunching
      ? `放艇 ${as.launchedCraftCount}/${as.initialCraftCount}`
      : as.moving
      ? `航速 ${as.speedKt.toFixed(1)} kt`
      : '待命';
    const nextTag = as.nextCraftLabel ? `下一波：${as.nextCraftLabel}` : '已投完';
    ref.statusRowEl.innerHTML = `<span class="ctrl-badge ${statusBadge.cssClass}">${statusBadge.shortLabel}</span><span class="badge">${stateTag}</span><span class="badge">${nextTag}</span>`;

    if (canControl && as.alive && as.craftRemaining > 0) {
      ref.actionsRowEl.innerHTML = `
        <button type="button" class="ctrl-btn" data-amphib-deploy="${as.unitId}" style="padding:2px 8px;font-size:11px;border-color:#f59e0b;color:#fde68a">投放登陆 (${as.craftRemaining})</button>
        ${
          as.craftRemaining > 1
            ? `<button type="button" class="ctrl-btn" data-amphib-deploy-all="${as.unitId}" style="padding:2px 7px;font-size:11px">全部投放</button>`
            : ''
        }
      `;
    } else {
      ref.actionsRowEl.innerHTML = '';
    }
  }

  private updateShipCardInPlace(ship: Battleship, focused: boolean, isFriendly: boolean): void {
    const ref = this.cardCache.get(ship.config.id);
    if (!ref) return;

    ref.el.classList.toggle('ship-card-focused', focused);
    ref.el.classList.toggle('ship-card-sunk', ship.isSinking());

    const stab = ship.damage.stability;
    const met = ship.damage.metrics;
    const buoyPct = Math.max(0, stab.reserveBuoyancyRatio * 100);
    const crewPct = Math.max(0, ship.damage.getCrewRatio() * 100);
    const listAbs = Math.abs(stab.listAngleDeg);
    const listDanger = listAbs / ship.config.capsizeAngleDeg;

    const statusLabel =
      ship.statusState === 'sinking' || ship.statusState === 'sunk'
        ? ship.sinkMode === 'capsize'
          ? '侧翻沉没'
          : '沉没'
        : ship.statusState === 'mission_kill'
        ? '丧失战斗力'
        : isFriendly
        ? ship.tacticalState
        : '作战中';

    const badges: string[] = [];
    let primaryBadgeText = '';
    if (isFriendly && !ship.isSinking()) {
      const statusBadge = getTacticalStatusDisplay(ship.controlState.mode, {
        moving: ship.controlState.waypoints.length > 0,
        hasAttackTarget: !!ship.controlState.attackTargetId,
        hasBattleLineHeading: ship.controlState.desiredFinalHeading !== null,
      });
      primaryBadgeText = statusBadge.shortLabel;
      badges.push(`<span class="ctrl-badge ${statusBadge.cssClass}">${statusBadge.shortLabel}</span>`);
    }
    if (statusLabel && statusLabel !== primaryBadgeText) {
      badges.push(`<span class="badge">${statusLabel}</span>`);
    }
    badges.push(`<span class="badge">${ship.getSpeedKnots().toFixed(1)} kt</span>`);
    if (stab.activeFireCount > 0) badges.push(`<span class="badge badge-fire">🔥 ×${stab.activeFireCount}</span>`);
    if (stab.floodedCompartmentCount > 0) badges.push(`<span class="badge badge-flood">🌊 ×${stab.floodedCompartmentCount}</span>`);
    if (ship.aaSuppression >= 0.22) {
      const supPct = Math.round(ship.aaSuppression * 100);
      badges.push(
        `<span class="badge badge-aa-sup" title="舰船露天防空炮组正遭敌机俯冲扫射/轻弹压制，防空射速与精度大幅下降">⚡ 防空压制 ${supPct}%</span>`
      );
    }
    if (ship.stats.boilerExplosions > 0) badges.push(`<span class="badge badge-warn">💥 锅炉炸</span>`);
    if (ship.damage.activeDCTeams > 0) badges.push(`<span class="badge badge-dcp">🛠 ×${ship.damage.activeDCTeams}</span>`);

    const buoyColor = buoyPct > 55 ? '#38bdf8' : buoyPct > 28 ? '#f59e0b' : '#ef4444';
    const listColor = listDanger < 0.45 ? '#22c55e' : listDanger < 0.72 ? '#f59e0b' : '#ef4444';

    const cats: Array<[WeaponCategory, string]> = [
      ['main', '主炮'],
      ['secondary', '副炮'],
      ['light', '近防'],
      ['torpedo', '鱼雷'],
    ];
    const weaponBadgesList: string[] = [];
    if (ship.config.airWing) {
      const aw = ship.config.airWing;
      const maxDive = aw.diveBomberReserve ?? Math.ceil(aw.totalAircraft * 0.55);
      const maxTorp = aw.torpBomberReserve ?? Math.max(0, aw.totalAircraft - maxDive);
      if (ship.flightDeckBlocked) {
        weaponBadgesList.push(`<span class="weapon-status ws-dead">✈ 甲板受损/停飞</span>`);
      } else if (ship.aircraftReserve <= 0 && ship.fighterReserve <= 0) {
        weaponBadgesList.push(`<span class="weapon-status ws-out">✈ 机库空虚</span>`);
      } else {
        const tip = `${aw.fighterName}: ${ship.fighterReserve}/${aw.fighterReserve} | ${aw.diveBomberName}: ${ship.diveBomberReserve}/${maxDive} | ${aw.torpBomberName}: ${ship.torpBomberReserve}/${maxTorp}`;
        weaponBadgesList.push(
          `<span class="weapon-status ws-firing" title="${tip}">✈ 战${ship.fighterReserve}/${aw.fighterReserve} · 轰${ship.diveBomberReserve}/${maxDive} · 雷${ship.torpBomberReserve}/${maxTorp}</span>`
        );
      }
    }
    const aaSum = ship.getAABatterySummary();
    for (const [cat, name] of cats) {
      const s = ship.getWeaponCategorySummary(cat);
      if (s.total === 0) continue;
      if (cat === 'light') {
        const effPct = Math.round(aaSum.overallLightEfficiency * 100);
        const aaTip = `重高炮 ${aaSum.heavyAA.active}/${aaSum.heavyAA.total} | 防空机炮 ${aaSum.mediumAA.active}/${aaSum.mediumAA.total}(毁${aaSum.mediumAA.destroyed}·哑${aaSum.mediumAA.tempDisabled}) | 防空机枪 ${aaSum.closeMG.active}/${aaSum.closeMG.total}(毁${aaSum.closeMG.destroyed}·哑${aaSum.closeMG.tempDisabled})`;
        let cls = 'ws-out';
        let txt = `近防 ${effPct}%`;
        if (aaSum.mediumAA.intact === 0 && aaSum.closeMG.intact === 0) {
          cls = 'ws-dead';
          txt = '近防 损毁';
        } else if (aaSum.mediumAA.active === 0 && aaSum.closeMG.active === 0) {
          cls = 'ws-arc';
          txt = '近防 哑火';
        } else if (s.inRange > 0 && s.firingReady > 0) {
          cls = 'ws-firing';
          txt = `近防 开火(${effPct}%)`;
        } else if (effPct < 65) {
          cls = 'ws-arc';
          txt = `近防 降效 ${effPct}%`;
        }
        weaponBadgesList.push(`<span class="weapon-status ${cls}" title="${aaTip}">${txt}</span>`);
        continue;
      }
      let cls = 'ws-out';
      let txt = `${name} 超距`;
      if (s.operational === 0) {
        cls = 'ws-dead';
        txt = `${name} 损毁`;
      } else if (s.inRange > 0) {
        cls = s.firingReady > 0 ? 'ws-firing' : 'ws-arc';
        txt = s.firingReady > 0 ? `${name} 开火(${s.firingReady}/${s.total})` : `${name} 转向`;
      }
      weaponBadgesList.push(`<span class="weapon-status ${cls}">${txt}</span>`);
    }

    ref.subEl.innerHTML = `浮力 ${buoyPct.toFixed(0)}% · <span style="color:${listColor}">${stab.listAngleDeg >= 0 ? '右' : '左'}${listAbs.toFixed(1)}°</span>`;
    ref.barFillEl.style.width = `${buoyPct.toFixed(1)}%`;
    ref.barFillEl.style.background = buoyColor;
    ref.physRowEl.innerHTML = `<span>动力 ${Math.round(met.propulsionOutput * 100)}%</span><span>供电 ${Math.round(met.electricalPower * 100)}%</span><span>舰员 ${crewPct.toFixed(0)}%</span>`;
    ref.statusRowEl.innerHTML = badges.join('');
    ref.weaponsRowEl.innerHTML = weaponBadgesList.join('');
  }

  /**
   * Pre-Battle Map & Fleet Builder Overlay
   */
  public showFleetSetupModal(
    initialRoster: FleetRosterConfig,
    maxPerFleet = 10,
    initialMapId: MapId = 'open_ocean',
    initialStartDist: { min: number; max: number } = { min: 2200, max: 2800 },
    battleCfg: BattleConfig = DEFAULT_BATTLE_CONFIG,
    initialOverrides: ShipOverrideMap = {},
    initialAirfieldOverrides: AirfieldOverrideMap = {},
    presetOpts?: {
      activePresetName: string;
      defaultConfig: BattleConfig;
      sandboxMapPreset?: { name: string; config: BattleConfig } | null;
      onFetchPresetByCode?: (code: string) => Promise<{ name: string; config: BattleConfig }>;
      onOpenCustomPresetEditor?: (
        curName: string,
        curCfg: BattleConfig,
        onDone: (name: string, cfg: BattleConfig) => void,
        onBack: () => void
      ) => void;
    }
  ): void {
    const roster: FleetRosterConfig = {
      teamA: [...initialRoster.teamA],
      teamB: [...initialRoster.teamB],
    };
    let selectedMapId: MapId = initialMapId;
    let activePresetCfg: BattleConfig = JSON.parse(JSON.stringify(battleCfg));
    let activePresetName = presetOpts?.activePresetName || '默认预设';
    let selectedPresetKey = activePresetName === '默认预设' ? 'default' : 'current';
    let presetMsg = '';
    let presetErr = false;
    let startDistMin = Math.round(initialStartDist.min);
    let startDistMax = Math.max(startDistMin, Math.round(initialStartDist.max));
    let overrides: ShipOverrideMap = {};
    for (const [k, v] of Object.entries(initialOverrides)) {
      if (v && Object.keys(v).length > 0) overrides[k] = { ...v };
    }
    let airfieldOverrides: AirfieldOverrideMap = {};
    for (const [k, list] of Object.entries(initialAirfieldOverrides)) {
      if (Array.isArray(list)) {
        airfieldOverrides[k] = list.map((e) => ({ modelId: e.modelId, count: e.count }));
      }
    }

    let viewMode: 'setup' | 'ship_tuning' = 'setup';
    let tuningTarget:
      | { kind: 'ship'; fleet: FleetSide; idx: number }
      | { kind: 'airfield'; airfieldId: string }
      | null = null;

    const getMapAirfields = (): Array<{ af: AirfieldSpec; fleet: FleetSide }> => {
      const m = getMapConfig(selectedMapId);
      const out: Array<{ af: AirfieldSpec; fleet: FleetSide }> = [];
      for (const isl of m.islands) {
        if (isl.airfield) out.push({ af: isl.airfield, fleet: isl.airfield.fleet ?? isl.owner });
        for (const extra of isl.airfields ?? []) {
          out.push({ af: extra, fleet: extra.fleet ?? isl.owner });
        }
      }
      return out;
    };

    const getDefaultAirfieldLoadout = (af: AirfieldSpec, fleet: FleetSide): AircraftLoadoutEntry[] => {
      if (af.aircraftLoadout && af.aircraftLoadout.length > 0) {
        return af.aircraftLoadout.map((e) => ({ modelId: e.modelId, count: e.count }));
      }
      if (battleCfg.airOps.airfieldLoadout && battleCfg.airOps.airfieldLoadout.length > 0) {
        return battleCfg.airOps.airfieldLoadout.map((e) => ({ modelId: e.modelId, count: e.count }));
      }
      const res: AircraftLoadoutEntry[] = [];
      if (af.fighterReserve > 0) res.push({ modelId: fleet === 'teamA' ? 'f4f' : 'a6m5', count: af.fighterReserve });
      if (af.aircraftReserve > 0) res.push({ modelId: fleet === 'teamA' ? 'sbd' : 'd4y', count: af.aircraftReserve });
      if ((af.torpBomberReserve ?? 0) > 0) {
        res.push({ modelId: fleet === 'teamA' ? 'tbf' : 'b6n', count: af.torpBomberReserve! });
      }
      return res;
    };

    const roleTagCn = (role: string) =>
      role === 'fighter' ? '制空' : role === 'dive_bomber' ? '俯冲' : '鱼雷';

    const makeOvKey = (fleet: FleetSide, idx: number, cid: ShipClassId) => `${fleet}:${idx}:${cid}`;

    const hasOverride = (fleet: FleetSide, idx: number, cid: ShipClassId) => {
      const ov = overrides[makeOvKey(fleet, idx, cid)];
      return !!ov && Object.keys(ov).length > 0;
    };

    const countModifiedItems = () => {
      let n = 0;
      roster.teamA.forEach((cid, idx) => {
        if (hasOverride('teamA', idx, cid)) n++;
      });
      roster.teamB.forEach((cid, idx) => {
        if (hasOverride('teamB', idx, cid)) n++;
      });
      for (const { af } of getMapAirfields()) {
        if (airfieldOverrides[af.id] !== undefined) n++;
      }
      return n;
    };

    const removeShipAt = (fleet: FleetSide, removeIdx: number) => {
      const prevList = [...roster[fleet]];
      roster[fleet].splice(removeIdx, 1);
      // Re-index overrides for slots after removeIdx so remaining ships keep their exact custom stats!
      const nextOverrides: ShipOverrideMap = {};
      for (const [k, v] of Object.entries(overrides)) {
        if (!k.startsWith(`${fleet}:`)) {
          nextOverrides[k] = v;
        }
      }
      prevList.forEach((cid, oldIdx) => {
        if (oldIdx === removeIdx) return;
        const oldOv = overrides[makeOvKey(fleet, oldIdx, cid)];
        if (oldOv && Object.keys(oldOv).length > 0) {
          const newIdx = oldIdx > removeIdx ? oldIdx - 1 : oldIdx;
          nextOverrides[makeOvKey(fleet, newIdx, cid)] = oldOv;
        }
      });
      overrides = nextOverrides;
    };

    const ensureValidTuningTarget = ():
      | { kind: 'ship'; fleet: FleetSide; idx: number; cid: ShipClassId }
      | { kind: 'airfield'; af: AirfieldSpec; fleet: FleetSide }
      | null => {
      const mapAfs = getMapAirfields();
      if (tuningTarget?.kind === 'airfield') {
        const afId = tuningTarget.airfieldId;
        const found = mapAfs.find((x) => x.af.id === afId);
        if (found) return { kind: 'airfield', af: found.af, fleet: found.fleet };
      }
      if (tuningTarget?.kind === 'ship' && roster[tuningTarget.fleet][tuningTarget.idx]) {
        return {
          kind: 'ship',
          fleet: tuningTarget.fleet,
          idx: tuningTarget.idx,
          cid: roster[tuningTarget.fleet][tuningTarget.idx],
        };
      }
      if (roster.teamA.length > 0) {
        tuningTarget = { kind: 'ship', fleet: 'teamA', idx: 0 };
        return { kind: 'ship', fleet: 'teamA', idx: 0, cid: roster.teamA[0] };
      }
      if (roster.teamB.length > 0) {
        tuningTarget = { kind: 'ship', fleet: 'teamB', idx: 0 };
        return { kind: 'ship', fleet: 'teamB', idx: 0, cid: roster.teamB[0] };
      }
      if (mapAfs.length > 0) {
        tuningTarget = { kind: 'airfield', airfieldId: mapAfs[0].af.id };
        return { kind: 'airfield', af: mapAfs[0].af, fleet: mapAfs[0].fleet };
      }
      tuningTarget = null;
      return null;
    };

    const launchBattle = () => {
      const finalMin = Math.max(800, Math.min(8000, Math.round(startDistMin)));
      const finalMax = Math.max(finalMin, Math.min(8000, Math.round(startDistMax)));
      const cleaned: ShipOverrideMap = {};
      (['teamA', 'teamB'] as const).forEach((fl) => {
        roster[fl].forEach((cid, idx) => {
          const k = makeOvKey(fl, idx, cid);
          if (overrides[k] && Object.keys(overrides[k]).length > 0) {
            cleaned[k] = { ...overrides[k] };
          }
        });
      });
      const cleanedAf: AirfieldOverrideMap = {};
      for (const { af } of getMapAirfields()) {
        if (airfieldOverrides[af.id] !== undefined) {
          cleanedAf[af.id] = airfieldOverrides[af.id]
            .filter((e) => e.count > 0)
            .map((e) => ({ modelId: e.modelId, count: Math.max(0, Math.round(e.count)) }));
        }
      }
      this.hideModal();
      this.callbacks.onStartWithRoster(
        { teamA: [...roster.teamA], teamB: [...roster.teamB] },
        selectedMapId,
        { min: finalMin, max: finalMax },
        cleaned,
        cleanedAf,
        { name: activePresetName, config: activePresetCfg }
      );
    };

    const distPresets: Array<{ label: string; min: number; max: number }> = [
      { label: '近距 1200m', min: 1200, max: 1200 },
      { label: '中距 2500m', min: 2500, max: 2500 },
      { label: '远距 3800m', min: 3800, max: 3800 },
      { label: '航母超视距 4800m', min: 4800, max: 4800 },
      { label: '随机 2200~2800m', min: 2200, max: 2800 },
    ];

    const presets: Array<{
      label: string;
      mapId: MapId;
      teamA: ShipClassId[];
      teamB: ShipClassId[];
      startDist?: number;
    }> = [
      {
        label: '✈ 中途岛海战(1942)',
        mapId: 'midway',
        teamA: ['enterprise', 'yorktown', 'hornet', 'atlanta', 'helena', 'fletcher', 'fletcher'],
        teamB: ['akagi', 'kaga', 'hiryu', 'soryu', 'kongo', 'tone', 'yukikaze'],
        startDist: 4600,
      },
      {
        label: '🏝 硫磺岛战役(1945)',
        mapId: 'iwo_jima',
        teamA: ['iowa', 'essex', 'helena', 'fletcher', 'fletcher'],
        teamB: [],
      },
      {
        label: '✈ 莱特湾海空决战(1944)',
        mapId: 'open_ocean',
        teamA: ['essex', 'enterprise', 'iowa', 'atlanta', 'fletcher'],
        teamB: ['yamato', 'shokaku', 'mogami', 'shimakaze', 'yukikaze'],
        startDist: 4400,
      },
      {
        label: '⚓ 围歼俾斯麦(1941)',
        mapId: 'open_ocean',
        teamA: ['kgv', 'hood', 'illustrious', 'fletcher'],
        teamB: ['bismarck', 'prinz_eugen', 's100', 's100'],
        startDist: 2800,
      },
      {
        label: '地中海主力决战',
        mapId: 'open_ocean',
        teamA: ['vittorio_veneto', 'richelieu', 'prinz_eugen', 'shimakaze'],
        teamB: ['illustrious', 'warspite', 'helena', 'fletcher'],
      },
      {
        label: '太平洋群岛争夺',
        mapId: 'archipelago',
        teamA: ['enterprise', 'atlanta', 'helena', 'fletcher'],
        teamB: ['shokaku', 'yamato', 'tone', 'yukikaze'],
      },
      {
        label: '日德兰海战(一战)',
        mapId: 'open_ocean',
        teamA: ['derfflinger', 'derfflinger', 'emden', 'v25', 'v25'],
        teamB: ['iron_duke', 'warspite', 'dreadnought', 'dreadnought'],
        startDist: 2200,
      },
    ];

    const getName = (cid: ShipClassId) =>
      SHIP_CATALOG.find((m) => m.classId === cid)?.nameCn ?? cid;
    const getCat = (cid: ShipClassId) =>
      SHIP_CATALOG.find((m) => m.classId === cid)?.categoryCn ?? '';

    const formatCVPreview = (cfg: ReturnType<typeof createShipConfig>) => {
      if (!cfg.airWing) {
        return `${cfg.maxSpeedKnots.toFixed(1)}kt · 浮力${cfg.reserveBuoyancyM3}m³ · 带甲${cfg.armor.beltMm}mm`;
      }
      const aw = cfg.airWing;
      const d = aw.diveBomberReserve ?? Math.ceil(aw.totalAircraft * 0.55);
      const t = aw.torpBomberReserve ?? Math.max(0, aw.totalAircraft - d);
      return `✈ 战${aw.fighterReserve} · 轰${d} · 雷${t} · ${aw.squadronSize}架/波`;
    };

    const renderShipTuningView = () => {
      const curMap = getMapConfig(selectedMapId);
      const canStart = roster.teamA.length > 0 && (roster.teamB.length > 0 || curMap.isAmphibious);
      const active = ensureValidTuningTarget();
      if (!active) {
        viewMode = 'setup';
        render();
        return;
      }

      const mapAirfields = getMapAirfields();

      const renderFleetSideList = (fleet: FleetSide, title: string, accent: string) => {
        const list = roster[fleet];
        if (list.length === 0) {
          return `<div class="tuning-side-group"><div class="tuning-side-title" style="color:${accent}">${title} (0)</div><div class="fleet-empty">无参战舰船</div></div>`;
        }
        return `
          <div class="tuning-side-group">
            <div class="tuning-side-title" style="color:${accent}">${title} (${list.length})</div>
            ${list
              .map((cid, idx) => {
                const isSel = active.kind === 'ship' && active.fleet === fleet && active.idx === idx;
                const mod = hasOverride(fleet, idx, cid);
                const previewCfg = createShipConfig(cid, fleet, idx, battleCfg, overrides[makeOvKey(fleet, idx, cid)]);
                return `
                  <button class="tuning-ship-btn ${isSel ? 'active' : ''} ${mod ? 'modified' : ''}" data-tune-fleet="${fleet}" data-tune-idx="${idx}">
                    <div class="tuning-item-head">
                      <span><strong>#${idx + 1} ${getName(cid)}</strong> <small>(${getCat(cid)})</small></span>
                      ${mod ? '<span class="mod-dot" title="已自定义修改">● 已改</span>' : ''}
                    </div>
                    <div class="tuning-item-sub">${formatCVPreview(previewCfg)}</div>
                  </button>`;
              })
              .join('')}
          </div>`;
      };

      const renderAirfieldSideList = () => {
        if (mapAirfields.length === 0) return '';
        return `
          <div class="tuning-side-group">
            <div class="tuning-side-title" style="color:#facc15">🛫 岛屿机场航空联队 (${mapAirfields.length})</div>
            ${mapAirfields
              .map(({ af, fleet }) => {
                const isSel = active.kind === 'airfield' && active.af.id === af.id;
                const mod = airfieldOverrides[af.id] !== undefined;
                const curList = airfieldOverrides[af.id] ?? getDefaultAirfieldLoadout(af, fleet);
                const totalP = curList.reduce((acc, e) => acc + e.count, 0);
                const fleetTxt = fleet === 'teamA' ? '红方' : '蓝方';
                return `
                  <button class="tuning-ship-btn ${isSel ? 'active' : ''} ${mod ? 'modified' : ''}" data-tune-af-id="${af.id}">
                    <div class="tuning-item-head">
                      <span><strong>🛫 ${af.label}</strong></span>
                      ${mod ? '<span class="mod-dot">● 已改</span>' : ''}
                    </div>
                    <div class="tuning-item-sub">${fleetTxt} · ${curList.length} 种型号 · 共 ${totalP} 架</div>
                  </button>`;
              })
              .join('')}
          </div>`;
      };

      const numVal = (v: number, digits = 0) =>
        digits > 0 ? Number(v.toFixed(digits)) : Math.round(v);

      let rightEditorHtml = '';

      if (active.kind === 'airfield') {
        const af = active.af;
        const fleet = active.fleet;
        const curList = airfieldOverrides[af.id] ?? getDefaultAirfieldLoadout(af, fleet);
        const totalPlanes = curList.reduce((acc, e) => acc + e.count, 0);

        rightEditorHtml = `
          <div class="tuning-editor-header">
            <div>
              <div class="tuning-ship-heading">
                <span class="cat-pill" style="background:${fleet === 'teamA' ? 'rgba(255,107,74,0.28);color:#ffb19e' : 'rgba(56,189,248,0.26);color:#99e2ff'}">
                  ${fleet === 'teamA' ? '红方机场' : '蓝方机场'}
                </span>
                <strong>🛫 ${af.label}</strong>
                <small style="color:#94b1cc">共 ${curList.length} 种机型 · ${totalPlanes} 架</small>
              </div>
            </div>
            <div class="tuning-header-actions">
              <button class="ctrl-btn" id="tune-af-reset-btn">↺ 恢复机场默认机队</button>
            </div>
          </div>

          <div class="tuning-sections-scroll">
            <div class="tuning-section tuning-section-cv">
              <div class="config-group-title">✈ 机场驻扎飞机型号与数量清单（可自由增删任意二战机种）</div>
              <div class="airfield-loadout-list" id="af-loadout-list">
                ${
                  curList.length === 0
                    ? '<div class="fleet-empty">当前机场无驻扎飞机，请从下方添加机种</div>'
                    : curList
                        .map((entry, rowIdx) => {
                          const m = getAircraftModel(entry.modelId);
                          return `
                            <div class="airfield-model-row">
                              <div class="af-model-info">
                                <strong>${m.nameCn}</strong>
                                <span class="cat-pill">${m.nation}</span>
                                <span class="cat-pill">${roleTagCn(m.role)}</span>
                                ${
                                  m.airframe.engineCount === 2
                                    ? `<span class="cat-pill" style="background:rgba(56,189,248,0.24);color:#99e2ff">⚙ 双发双桨</span>`
                                    : m.airframe.geometry === 'biplane'
                                    ? `<span class="cat-pill" style="background:rgba(168,85,247,0.22);color:#e9d5ff">✈ 双翼机</span>`
                                    : ''
                                }
                                <span class="cat-pill" style="background:rgba(255,255,255,0.08);color:#cbd5e1">🛡 结构${m.airframe.structuralToughness.toFixed(1)}×${m.airframe.fuelFireRiskMult <= 0.6 ? '·自封油箱' : m.airframe.fuelFireRiskMult >= 1.4 ? '·易燃' : ''}</span>
                                ${
                                  m.role === 'fighter' && m.lightBomb
                                    ? `<span class="cat-pill" style="background:rgba(245,158,11,0.22);color:#fde68a">💣 ${m.lightBomb.label}</span>`
                                    : m.defensiveGun
                                    ? `<span class="cat-pill" style="background:rgba(34,197,94,0.20);color:#86efac">🔫 自卫:${m.defensiveGun.label}</span>`
                                    : m.role !== 'fighter'
                                    ? `<span class="cat-pill" style="background:rgba(148,163,184,0.18);color:#cbd5e1">无自卫机枪</span>`
                                    : ''
                                }
                                <small class="af-model-desc">${m.summary}</small>
                              </div>
                              <div class="af-model-controls">
                                <input type="number" class="af-count-input" data-af-row-idx="${rowIdx}" min="0" max="200" step="1" value="${entry.count}" />
                                <span>架</span>
                                <button class="rm-btn" data-af-rm-idx="${rowIdx}" title="移除该机种">×</button>
                              </div>
                            </div>`;
                        })
                        .join('')
                }
              </div>

              <div class="airfield-add-bar">
                <select id="af-add-model-select">
                  ${AIRCRAFT_CATALOG.map(
                    (m) =>
                      `<option value="${m.id}">[${m.nation}·${roleTagCn(m.role)}] ${m.nameCn}</option>`
                  ).join('')}
                </select>
                <input type="number" id="af-add-model-count" min="1" max="120" step="1" value="12" title="添加架数" />
                <button class="ctrl-btn tune-fleet-btn" id="af-add-model-btn">+ 添加机种</button>
              </div>
            </div>
          </div>
        `;
      } else {
        const activeKey = makeOvKey(active.fleet, active.idx, active.cid);
        const baseCfg = createShipConfig(active.cid, active.fleet, active.idx, battleCfg);
        const activeOv: ShipCustomOverride = overrides[activeKey] ?? {};
        const effCfg = createShipConfig(active.cid, active.fleet, active.idx, battleCfg, activeOv);
        const mainTurret = baseCfg.turrets.find((t) => t.category === 'main');
        const hasAnyGuns = baseCfg.turrets.some((t) => t.shellType !== 'TORP');
        const hasAnyAA = baseCfg.turrets.some((t) => !!t.aaFuze);
        const sameClassCount =
          roster.teamA.filter((c) => c === active.cid).length +
          roster.teamB.filter((c) => c === active.cid).length;

        const fightersList = getAircraftModelsByRole('fighter');
        const diveList = getAircraftModelsByRole('dive_bomber');
        const torpList = getAircraftModelsByRole('torp_bomber');

        const baseDive = baseCfg.airWing
          ? baseCfg.airWing.diveBomberReserve ?? Math.ceil(baseCfg.airWing.totalAircraft * 0.55)
          : 0;
        const baseTorp = baseCfg.airWing
          ? baseCfg.airWing.torpBomberReserve ?? Math.max(0, baseCfg.airWing.totalAircraft - baseDive)
          : 0;
        const effDive = effCfg.airWing
          ? effCfg.airWing.diveBomberReserve ?? Math.ceil(effCfg.airWing.totalAircraft * 0.55)
          : 0;
        const effTorp = effCfg.airWing
          ? effCfg.airWing.torpBomberReserve ?? Math.max(0, effCfg.airWing.totalAircraft - effDive)
          : 0;

        rightEditorHtml = `
          <div class="tuning-editor-header">
            <div>
              <div class="tuning-ship-heading">
                <span class="cat-pill" style="background:${active.fleet === 'teamA' ? 'rgba(255,107,74,0.28);color:#ffb19e' : 'rgba(56,189,248,0.26);color:#99e2ff'}">
                  ${active.fleet === 'teamA' ? '红方' : '蓝方'} #${active.idx + 1}
                </span>
                <strong>${baseCfg.nameCn}</strong>
                <small style="color:#94b1cc">${baseCfg.shipClass} · ${baseCfg.displacementTons.toLocaleString()}吨</small>
              </div>
            </div>
            <div class="tuning-header-actions">
              ${
                sameClassCount > 1
                  ? `<button class="ctrl-btn" id="tune-sync-class-btn" title="将本舰修改同步复制到本场所有同型舰船">📋 同步全部 ${baseCfg.nameCn}</button>`
                  : ''
              }
              <button class="ctrl-btn" id="tune-reset-one-btn">↺ 恢复本舰默认</button>
            </div>
          </div>

          <div class="tuning-sections-scroll">
            ${
              effCfg.airWing && baseCfg.airWing
                ? `
            <div class="tuning-section tuning-section-cv">
              <div class="config-group-title">✈ 航母舰载机型号与各机种数量配置（按具体型号独立配机）</div>
              <div class="cv-model-slots">
                <div class="cv-model-row">
                  <span class="cv-slot-label">🛡 制空战斗机</span>
                  <select class="cv-model-select" data-ov-model="fighterModelId">
                    ${fightersList
                      .map(
                        (m) =>
                          `<option value="${m.id}" ${effCfg.airWing!.fighterModelId === m.id ? 'selected' : ''}>[${m.nation}] ${m.nameCn}${m.lightBomb ? ` (${m.lightBomb.label})` : ''}</option>`
                      )
                      .join('')}
                  </select>
                  <div class="cv-slot-count">
                    <input type="number" data-ov-field="fighterReserve" min="0" max="180" step="1" value="${effCfg.airWing.fighterReserve}" />
                    <span>架 <small>(默认 ${baseCfg.airWing.fighterReserve})</small></span>
                  </div>
                </div>

                <div class="cv-model-row">
                  <span class="cv-slot-label">💣 俯冲轰炸机</span>
                  <select class="cv-model-select" data-ov-model="diveBomberModelId">
                    ${diveList
                      .map(
                        (m) =>
                          `<option value="${m.id}" ${effCfg.airWing!.diveBomberModelId === m.id ? 'selected' : ''}>[${m.nation}] ${m.nameCn} (${m.airframe.engineCount === 2 ? '双发·' : ''}结构${m.airframe.structuralToughness.toFixed(1)}× · ${m.defensiveGun ? `自卫:${m.defensiveGun.label}` : '无自卫枪'})</option>`
                      )
                      .join('')}
                  </select>
                  <div class="cv-slot-count">
                    <input type="number" data-ov-field="diveBomberReserve" min="0" max="200" step="1" value="${effDive}" />
                    <span>架 <small>(默认 ${baseDive})</small></span>
                  </div>
                </div>

                <div class="cv-model-row">
                  <span class="cv-slot-label">🌊 鱼雷攻击机</span>
                  <select class="cv-model-select" data-ov-model="torpBomberModelId">
                    ${torpList
                      .map(
                        (m) =>
                          `<option value="${m.id}" ${effCfg.airWing!.torpBomberModelId === m.id ? 'selected' : ''}>[${m.nation}] ${m.nameCn} (${m.airframe.geometry === 'biplane' ? '双翼·' : ''}结构${m.airframe.structuralToughness.toFixed(1)}× · ${m.defensiveGun ? `自卫:${m.defensiveGun.label}` : '无自卫枪'})</option>`
                      )
                      .join('')}
                  </select>
                  <div class="cv-slot-count">
                    <input type="number" data-ov-field="torpBomberReserve" min="0" max="200" step="1" value="${effTorp}" />
                    <span>架 <small>(默认 ${baseTorp})</small></span>
                  </div>
                </div>
              </div>

              <div class="tuning-fields-grid" style="margin-top:10px">
                <label class="config-field"><span>单波次出动架次 <small>(默认 ${baseCfg.airWing.squadronSize})</small></span><input type="number" data-ov-field="squadronSize" min="1" max="16" step="1" value="${effCfg.airWing.squadronSize}" /></label>
                <label class="config-field"><span>放飞整备冷却 (秒) <small>(默认 ${baseCfg.airWing.launchCooldownSec})</small></span><input type="number" data-ov-field="launchCooldownSec" min="4" max="90" step="1" value="${numVal(effCfg.airWing.launchCooldownSec, 1)}" /></label>
                <label class="config-field"><span>航空打击半径 (m) <small>(默认 ${baseCfg.airWing.strikeRange})</small></span><input type="number" data-ov-field="strikeRange" min="1200" max="10000" step="100" value="${effCfg.airWing.strikeRange}" /></label>
                <label class="config-field"><span>攻击机航速 <small>(默认 ${baseCfg.airWing.planeSpeed})</small></span><input type="number" data-ov-field="planeSpeed" min="80" max="450" step="5" value="${effCfg.airWing.planeSpeed}" /></label>
                <label class="config-field"><span>战斗机航速 <small>(默认 ${baseCfg.airWing.fighterSpeed})</small></span><input type="number" data-ov-field="fighterSpeed" min="100" max="520" step="5" value="${effCfg.airWing.fighterSpeed}" /></label>
                <label class="config-field"><span>穿甲航弹毁伤 <small>(默认 ${baseCfg.airWing.bombDamage})</small></span><input type="number" data-ov-field="bombDamage" min="0.1" max="3.5" step="0.05" value="${numVal(effCfg.airWing.bombDamage, 2)}" /></label>
                <label class="config-field"><span>航空鱼雷毁伤 <small>(默认 ${baseCfg.airWing.torpDamage})</small></span><input type="number" data-ov-field="torpDamage" min="0.2" max="5.0" step="0.05" value="${numVal(effCfg.airWing.torpDamage, 2)}" /></label>
              </div>
            </div>`
                : ''
            }

            <div class="tuning-section">
              <div class="config-group-title">🛡 舰体浮力、航速、装甲与损管（无血条物理参数）</div>
              <div class="tuning-fields-grid">
                <label class="config-field"><span>最大航速 (kt) <small>(默认 ${baseCfg.maxSpeedKnots})</small></span><input type="number" data-ov-field="maxSpeedKnots" min="8" max="60" step="0.5" value="${numVal(effCfg.maxSpeedKnots, 1)}" /></label>
                <label class="config-field"><span>储备浮力 (m³) <small>(默认 ${baseCfg.reserveBuoyancyM3})</small></span><input type="number" data-ov-field="reserveBuoyancyM3" min="150" max="80000" step="200" value="${effCfg.reserveBuoyancyM3}" /></label>
                <label class="config-field"><span>舰员编制 (人) <small>(默认 ${baseCfg.crewTotal})</small></span><input type="number" data-ov-field="crewTotal" min="10" max="6000" step="20" value="${effCfg.crewTotal}" /></label>
                <label class="config-field"><span>损管编队数量 <small>(默认 ${baseCfg.dcTeamCapacity})</small></span><input type="number" data-ov-field="dcTeamCapacity" min="1" max="12" step="1" value="${effCfg.dcTeamCapacity}" /></label>
                <label class="config-field"><span>排水泵排量 (m³/s) <small>(默认 ${baseCfg.pumpRateM3PerSec})</small></span><input type="number" data-ov-field="pumpRateM3PerSec" min="2" max="200" step="2" value="${numVal(effCfg.pumpRateM3PerSec, 1)}" /></label>
                <label class="config-field"><span>主装甲带 (mm) <small>(默认 ${baseCfg.armor.beltMm})</small></span><input type="number" data-ov-field="beltMm" min="5" max="800" step="10" value="${effCfg.armor.beltMm}" /></label>
                <label class="config-field"><span>水平甲板甲 (mm) <small>(默认 ${baseCfg.armor.deckMm})</small></span><input type="number" data-ov-field="deckMm" min="5" max="500" step="5" value="${effCfg.armor.deckMm}" /></label>
                <label class="config-field"><span>炮塔正面甲 (mm) <small>(默认 ${baseCfg.armor.turretFaceMm})</small></span><input type="number" data-ov-field="turretFaceMm" min="5" max="900" step="10" value="${effCfg.armor.turretFaceMm}" /></label>
              </div>
            </div>

            ${
              hasAnyGuns || hasAnyAA
                ? `
            <div class="tuning-section">
              <div class="config-group-title">💥 武器火控、穿深与防空修正</div>
              <div class="tuning-fields-grid">
                ${
                  mainTurret
                    ? `
                <label class="config-field"><span>主炮装填 (秒) <small>(默认 ${numVal(mainTurret.reloadTime, 1)})</small></span><input type="number" data-ov-field="mainReloadTime" min="1" max="40" step="0.2" value="${numVal(effCfg.turrets.find((t) => t.category === 'main')?.reloadTime ?? mainTurret.reloadTime, 1)}" /></label>
                <label class="config-field"><span>主炮穿深 (mm) <small>(默认 ${mainTurret.penetrationMm})</small></span><input type="number" data-ov-field="mainPenetrationMm" min="10" max="1200" step="10" value="${effCfg.turrets.find((t) => t.category === 'main')?.penetrationMm ?? mainTurret.penetrationMm}" /></label>
                <label class="config-field"><span>主炮毁伤倍率 (×) <small>(默认 1.0)</small></span><input type="number" data-ov-field="mainDamageMult" min="0.2" max="4.0" step="0.1" value="${numVal(activeOv.mainDamageMult ?? 1.0, 2)}" /></label>
                `
                    : ''
                }
                ${
                  hasAnyGuns
                    ? `<label class="config-field"><span>火炮射程倍率 (×) <small>(默认 1.0)</small></span><input type="number" data-ov-field="gunRangeMult" min="0.4" max="3.0" step="0.05" value="${numVal(activeOv.gunRangeMult ?? 1.0, 2)}" /></label>`
                    : ''
                }
                ${
                  hasAnyAA
                    ? `<label class="config-field"><span>防空效能倍率 (×) <small>(默认 1.0)</small></span><input type="number" data-ov-field="aaEffectivenessMult" min="0.1" max="4.0" step="0.1" value="${numVal(activeOv.aaEffectivenessMult ?? 1.0, 2)}" /></label>`
                    : ''
                }
              </div>
            </div>`
                : ''
            }
          </div>
        `;
      }

      this.modalEl.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card ship-tuning-card">
            <div class="modal-title" style="color:#f8fafc">🔧 参战舰船数据与航空联队配置</div>
            <div class="modal-subtitle">自由调整本场战役中每一艘舰船的物理参数、全部航母搭载的具体飞机型号与数量，以及岛屿机场驻扎机种清单</div>

            <div class="ship-tuning-layout">
              <div class="tuning-sidebar">
                ${renderFleetSideList('teamA', '红方参战舰队', '#ff6b4a')}
                ${renderFleetSideList('teamB', '蓝方参战舰队', '#38bdf8')}
                ${renderAirfieldSideList()}
              </div>

              <div class="tuning-editor">
                ${rightEditorHtml}
              </div>
            </div>

            <div class="modal-actions">
              <button class="ctrl-btn" style="padding:10px 16px;font-size:13.5px" id="tune-back-btn">← 返回舰队编成</button>
              <button class="ctrl-btn" style="padding:10px 16px;font-size:13.5px" id="tune-reset-all-btn">↺ 重置全部数据</button>
              <button class="primary-restart" id="tune-start-btn" ${canStart ? '' : 'disabled'}>
                ${curMap.isAmphibious ? '🚤 应用并开始两栖战役' : '⚔ 应用并开始战斗'}
              </button>
            </div>
          </div>
        </div>
      `;

      // Bind sidebar selection (ships & island airfields)
      this.modalEl.querySelectorAll('[data-tune-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const el = btn as HTMLElement;
          tuningTarget = {
            kind: 'ship',
            fleet: el.dataset.tuneFleet as FleetSide,
            idx: Number(el.dataset.tuneIdx),
          };
          render();
        });
      });

      this.modalEl.querySelectorAll('[data-tune-af-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const afId = (btn as HTMLElement).dataset.tuneAfId!;
          tuningTarget = { kind: 'airfield', airfieldId: afId };
          render();
        });
      });

      if (active.kind === 'airfield') {
        const af = active.af;
        const fleet = active.fleet;
        const getMutableLoadout = (): AircraftLoadoutEntry[] => {
          if (!airfieldOverrides[af.id]) {
            airfieldOverrides[af.id] = getDefaultAirfieldLoadout(af, fleet);
          }
          return airfieldOverrides[af.id];
        };

        this.modalEl.querySelectorAll<HTMLInputElement>('[data-af-row-idx]').forEach((input) => {
          input.addEventListener('input', () => {
            const idx = Number(input.dataset.afRowIdx);
            const v = Number(input.value);
            if (!Number.isFinite(v)) return;
            const list = getMutableLoadout();
            if (list[idx]) {
              list[idx].count = Math.max(0, Math.min(200, Math.round(v)));
              const sideBtn = this.modalEl.querySelector(`.tuning-ship-btn[data-tune-af-id="${af.id}"]`);
              if (sideBtn) {
                sideBtn.classList.add('modified');
                const subEl = sideBtn.querySelector('.tuning-item-sub');
                const totalP = list.reduce((a, b) => a + b.count, 0);
                if (subEl) subEl.textContent = `${fleet === 'teamA' ? '红方' : '蓝方'} · ${list.length} 种型号 · 共 ${totalP} 架`;
              }
            }
          });
        });

        this.modalEl.querySelectorAll('[data-af-rm-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number((btn as HTMLElement).dataset.afRmIdx);
            const list = getMutableLoadout();
            list.splice(idx, 1);
            render();
          });
        });

        this.modalEl.querySelector('#af-add-model-btn')?.addEventListener('click', () => {
          const sel = this.modalEl.querySelector('#af-add-model-select') as HTMLSelectElement | null;
          const cntEl = this.modalEl.querySelector('#af-add-model-count') as HTMLInputElement | null;
          if (!sel) return;
          const modelId = sel.value as AircraftModelId;
          const addCnt = Math.max(1, Math.min(200, Math.round(Number(cntEl?.value ?? 12) || 12)));
          const list = getMutableLoadout();
          const existing = list.find((e) => e.modelId === modelId);
          if (existing) existing.count = Math.min(200, existing.count + addCnt);
          else list.push({ modelId, count: addCnt });
          render();
        });

        this.modalEl.querySelector('#tune-af-reset-btn')?.addEventListener('click', () => {
          delete airfieldOverrides[af.id];
          render();
        });
      } else {
        const activeKey = makeOvKey(active.fleet, active.idx, active.cid);

        // Bind carrier concrete aircraft model dropdown swaps
        this.modalEl.querySelectorAll<HTMLSelectElement>('[data-ov-model]').forEach((sel) => {
          sel.addEventListener('change', () => {
            const field = sel.dataset.ovModel as 'fighterModelId' | 'diveBomberModelId' | 'torpBomberModelId';
            if (!overrides[activeKey]) overrides[activeKey] = {};
            overrides[activeKey][field] = sel.value as AircraftModelId;
            render();
          });
        });

        // Live-bind every numeric field -> updates overrides in place and refreshes left-hand ship preview without losing focus!
        this.modalEl.querySelectorAll<HTMLInputElement>('[data-ov-field]').forEach((input) => {
          input.addEventListener('input', () => {
            const field = input.dataset.ovField as keyof ShipCustomOverride;
            const v = Number(input.value);
            if (!Number.isFinite(v)) return;
            const minAttr = input.min ? Number(input.min) : -Infinity;
            const maxAttr = input.max ? Number(input.max) : Infinity;
            const clamped = Math.max(minAttr, Math.min(maxAttr, v));
            if (!overrides[activeKey]) overrides[activeKey] = {};
            (overrides[activeKey] as Record<string, number>)[field] = clamped;

            const sideBtn = this.modalEl.querySelector(
              `.tuning-ship-btn[data-tune-fleet="${active.fleet}"][data-tune-idx="${active.idx}"]`
            );
            if (sideBtn) {
              sideBtn.classList.add('modified');
              const headEl = sideBtn.querySelector('.tuning-item-head');
              if (headEl && !headEl.querySelector('.mod-dot')) {
                const dot = document.createElement('span');
                dot.className = 'mod-dot';
                dot.textContent = '● 已改';
                headEl.appendChild(dot);
              }
              const subEl = sideBtn.querySelector('.tuning-item-sub');
              if (subEl) {
                const updatedPreview = createShipConfig(active.cid, active.fleet, active.idx, battleCfg, overrides[activeKey]);
                subEl.textContent = formatCVPreview(updatedPreview);
              }
            }
          });
        });

        this.modalEl.querySelector('#tune-sync-class-btn')?.addEventListener('click', () => {
          const curOv = overrides[activeKey];
          (['teamA', 'teamB'] as const).forEach((fl) => {
            roster[fl].forEach((cid, idx) => {
              if (cid === active.cid) {
                const k = makeOvKey(fl, idx, cid);
                if (curOv && Object.keys(curOv).length > 0) overrides[k] = { ...curOv };
                else delete overrides[k];
              }
            });
          });
          render();
        });

        this.modalEl.querySelector('#tune-reset-one-btn')?.addEventListener('click', () => {
          delete overrides[activeKey];
          render();
        });
      }

      this.modalEl.querySelector('#tune-reset-all-btn')?.addEventListener('click', () => {
        overrides = {};
        airfieldOverrides = {};
        render();
      });

      this.modalEl.querySelector('#tune-back-btn')?.addEventListener('click', () => {
        viewMode = 'setup';
        render();
      });

      this.modalEl.querySelector('#tune-start-btn')?.addEventListener('click', () => {
        if (canStart) launchBattle();
      });
    };

    const render = () => {
      if (viewMode === 'ship_tuning') {
        renderShipTuningView();
        return;
      }

      const curMap = getMapConfig(selectedMapId);
      // On amphibious maps with island fortresses, defender Team B may even have 0 ships (pure fortress defense!)
      const canStart = roster.teamA.length > 0 && (roster.teamB.length > 0 || curMap.isAmphibious);
      const totalSelectedShips = roster.teamA.length + roster.teamB.length;
      const mapAirfieldCount = getMapAirfields().length;
      const modCount = countModifiedItems();

      this.modalEl.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card fleet-setup-card">
            <div class="modal-title" style="color:#f8fafc">⚓ 战场地图与舰队编成</div>
            <div class="modal-subtitle">选择海战/两栖登陆地图，自由配置双方舰队，并可点每舰旁的 ⚙ 或下方按钮独立调整所有舰船数据、航母机种与岛屿机场机队</div>

            <div class="map-selector-bar">
              ${MAP_CATALOG.map(
                (m) => `
                <button class="map-card-btn ${m.id === selectedMapId ? 'active' : ''}" data-map-id="${m.id}">
                  <div class="map-card-name">${m.id === 'midway' ? '✈' : m.isAmphibious ? '🏝' : '🌊'} ${m.name}</div>
                  <div class="map-card-sub">${m.subtitle}</div>
                </button>`
              ).join('')}
            </div>

            <div class="preset-bar">
              <span class="preset-label">经典战役预设：</span>
              ${presets
                .map(
                  (p, i) => `<button class="ctrl-btn" data-preset="${i}">${p.label}</button>`
                )
                .join('')}
            </div>

            <div class="distance-config-bar">
              <span class="preset-label">📏 初始交战距离：</span>
              <div class="distance-presets">
                ${distPresets
                  .map(
                    (dp, i) =>
                      `<button class="ctrl-btn ${startDistMin === dp.min && startDistMax === dp.max ? 'active' : ''}" data-dist-preset="${i}">${dp.label}</button>`
                  )
                  .join('')}
              </div>
              <div class="distance-inputs">
                <input type="number" id="setup-dist-min" min="800" max="8000" step="100" value="${startDistMin}" title="初始交战距离下限 (m)" />
                <span>~</span>
                <input type="number" id="setup-dist-max" min="800" max="8000" step="100" value="${startDistMax}" title="初始交战距离上限 (m)，与下限相同即为精确固定距离" />
                <span class="dist-unit">m</span>
              </div>
            </div>

            <div class="distance-config-bar" style="gap:8px;flex-wrap:wrap">
              <span class="preset-label">⚙ 战场预设：</span>
              <select id="setup-preset-sel" class="online-input" style="min-width:190px;padding:4px 8px;font-size:12px">
                <option value="default" ${selectedPresetKey === 'default' ? 'selected' : ''}>默认预设</option>
                ${
                  selectedPresetKey === 'current'
                    ? `<option value="current" selected>当前预设：${activePresetName}</option>`
                    : ''
                }
                ${
                  selectedMapId === 'sandbox' && presetOpts?.sandboxMapPreset
                    ? `<option value="map_bundled" ${selectedPresetKey === 'map_bundled' ? 'selected' : ''}>🗺 地图附带：${presetOpts.sandboxMapPreset.name}</option>`
                    : ''
                }
                ${listLocalPresets()
                  .map(
                    (p) =>
                      `<option value="local:${p.id}" ${selectedPresetKey === `local:${p.id}` ? 'selected' : ''}>${p.isDedicatedPreset ? '⚙' : '💾'} ${p.name}</option>`
                  )
                  .join('')}
              </select>
              <input id="setup-preset-code" class="online-input" placeholder="输入存档码引用预设" style="width:155px;padding:4px 8px;font-size:12px;text-transform:uppercase" />
              <button class="ctrl-btn" id="setup-preset-code-btn">引用</button>
              <button class="ctrl-btn" id="setup-preset-edit-btn">✏ 自定义 / 新建预设</button>
              ${presetMsg ? `<span style="font-size:11.5px;color:${presetErr ? '#fca5a5' : '#86efac'}">${presetMsg}</span>` : ''}
            </div>

            <div class="fleet-builder-grid">
              <div class="fleet-box fleet-box-a">
                <div class="fleet-box-title" style="color:#ff6b4a">红方${curMap.isAmphibious ? '进攻登陆舰队' : '舰队'} (${roster.teamA.length}/${maxPerFleet})</div>
                <div class="fleet-list">
                  ${
                    roster.teamA.length === 0
                      ? '<div class="fleet-empty">请从中间舰船库添加舰船</div>'
                      : roster.teamA
                          .map((cid, idx) => {
                            const mod = hasOverride('teamA', idx, cid);
                            return `
                            <div class="fleet-member">
                              <span>${getName(cid)} <small>(${getCat(cid)})</small></span>
                              <div class="fleet-member-actions">
                                <button class="tune-mini-btn ${mod ? 'modified' : ''}" data-tune-open-fleet="teamA" data-tune-open-idx="${idx}" title="配置该舰属性 / 航母飞机型号与数量">${mod ? '⚙已改' : '⚙'}</button>
                                <button class="rm-btn" data-rm-fleet="teamA" data-rm-idx="${idx}">×</button>
                              </div>
                            </div>`;
                          })
                          .join('')
                  }
                </div>
              </div>

              <div class="catalog-box">
                <div class="fleet-box-title">历史舰船库 (${SHIP_CATALOG.length} 型)</div>
                <div class="catalog-list">
                  ${SHIP_CATALOG.map(
                    (m) => `
                    <div class="catalog-item">
                      <div class="catalog-info">
                        <strong>${m.nameCn}</strong> <span class="cat-pill ${m.era === 'WWI' ? 'era-wwi' : 'era-wwii'}">${m.era === 'WWI' ? '一战' : '二战'}</span> <span class="cat-pill">${m.categoryCn}</span>
                        <div class="catalog-desc">${m.summary}</div>
                      </div>
                      <div class="catalog-btns">
                        <button class="add-a-btn" data-add-fleet="teamA" data-add-cid="${m.classId}" ${roster.teamA.length >= maxPerFleet ? 'disabled' : ''}>+ 红方</button>
                        <button class="add-b-btn" data-add-fleet="teamB" data-add-cid="${m.classId}" ${roster.teamB.length >= maxPerFleet ? 'disabled' : ''}>+ 蓝方</button>
                      </div>
                    </div>`
                  ).join('')}
                </div>
              </div>

              <div class="fleet-box fleet-box-b">
                <div class="fleet-box-title" style="color:#38bdf8">蓝方${curMap.isAmphibious ? '守岛舰队(+要塞)' : '舰队'} (${roster.teamB.length}/${maxPerFleet})</div>
                <div class="fleet-list">
                  ${
                    roster.teamB.length === 0
                      ? `<div class="fleet-empty">${curMap.isAmphibious ? '仅由岛屿岸防要塞、机场与守备陆军驻守（也可添加护航舰）' : '请从中间舰船库添加舰船'}</div>`
                      : roster.teamB
                          .map((cid, idx) => {
                            const mod = hasOverride('teamB', idx, cid);
                            return `
                            <div class="fleet-member">
                              <span>${getName(cid)} <small>(${getCat(cid)})</small></span>
                              <div class="fleet-member-actions">
                                <button class="tune-mini-btn ${mod ? 'modified' : ''}" data-tune-open-fleet="teamB" data-tune-open-idx="${idx}" title="配置该舰属性 / 航母飞机型号与数量">${mod ? '⚙已改' : '⚙'}</button>
                                <button class="rm-btn" data-rm-fleet="teamB" data-rm-idx="${idx}">×</button>
                              </div>
                            </div>`;
                          })
                          .join('')
                  }
                </div>
              </div>
            </div>

            <div class="modal-actions">
              <button class="secondary-btn" style="padding:10px 14px;font-size:13px" id="back-to-menu-from-setup-btn">← 返回主菜单</button>
              <button class="ctrl-btn tune-fleet-btn" style="padding:10px 15px;font-size:13.5px" id="open-ship-tuning-btn" ${totalSelectedShips === 0 && mapAirfieldCount === 0 ? 'disabled' : ''}>
                🔧 配置舰船与机场机队${modCount > 0 ? ` (${modCount}项已改)` : ''}
              </button>
              <button class="primary-restart" id="start-fleet-battle-btn" ${canStart ? '' : 'disabled'}>
                ${curMap.isAmphibious ? '🚤 开始两栖登陆战役' : '⚔ 开始舰队对轰'}
              </button>
            </div>
          </div>
        </div>
      `;

      this.modalEl.querySelectorAll('[data-map-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedMapId = (btn as HTMLElement).dataset.mapId as MapId;
          const m = getMapConfig(selectedMapId);
          if (m.recommendedRoster) {
            roster.teamA = m.recommendedRoster.teamA.slice(0, maxPerFleet);
            roster.teamB = m.recommendedRoster.teamB.slice(0, maxPerFleet);
            overrides = {};
          }
          airfieldOverrides = {};
          if (m.recommendedStartDistance) {
            startDistMin = m.recommendedStartDistance;
            startDistMax = m.recommendedStartDistance;
          }
          if (selectedMapId === 'sandbox' && presetOpts?.sandboxMapPreset) {
            activePresetCfg = JSON.parse(JSON.stringify(presetOpts.sandboxMapPreset.config));
            activePresetName = presetOpts.sandboxMapPreset.name;
            selectedPresetKey = 'map_bundled';
            startDistMin = activePresetCfg.simulation.startDistanceMin;
            startDistMax = activePresetCfg.simulation.startDistanceMax;
            presetMsg = `已自动应用地图预设「${activePresetName}」`;
            presetErr = false;
          }
          render();
        });
      });

      this.modalEl.querySelectorAll('[data-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = presets[Number((btn as HTMLElement).dataset.preset)];
          selectedMapId = p.mapId;
          roster.teamA = p.teamA.slice(0, maxPerFleet);
          roster.teamB = p.teamB.slice(0, maxPerFleet);
          overrides = {};
          airfieldOverrides = {};
          if (p.startDist) {
            startDistMin = p.startDist;
            startDistMax = p.startDist;
          }
          render();
        });
      });

      this.modalEl.querySelectorAll('[data-add-cid]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const el = btn as HTMLElement;
          const fleet = el.dataset.addFleet as FleetSide;
          const cid = el.dataset.addCid as ShipClassId;
          if (roster[fleet].length < maxPerFleet) {
            roster[fleet].push(cid);
            render();
          }
        });
      });

      this.modalEl.querySelectorAll('[data-rm-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const el = btn as HTMLElement;
          const fleet = el.dataset.rmFleet as FleetSide;
          const idx = Number(el.dataset.rmIdx);
          removeShipAt(fleet, idx);
          render();
        });
      });

      this.modalEl.querySelectorAll('[data-tune-open-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const el = btn as HTMLElement;
          tuningTarget = {
            kind: 'ship',
            fleet: el.dataset.tuneOpenFleet as FleetSide,
            idx: Number(el.dataset.tuneOpenIdx),
          };
          viewMode = 'ship_tuning';
          render();
        });
      });

      this.modalEl.querySelector('#open-ship-tuning-btn')?.addEventListener('click', () => {
        if (totalSelectedShips > 0 || mapAirfieldCount > 0) {
          viewMode = 'ship_tuning';
          render();
        }
      });

      const minInput = this.modalEl.querySelector('#setup-dist-min') as HTMLInputElement | null;
      const maxInput = this.modalEl.querySelector('#setup-dist-max') as HTMLInputElement | null;
      const syncDistPresetActive = () => {
        this.modalEl.querySelectorAll('[data-dist-preset]').forEach((b) => {
          const idx = Number((b as HTMLElement).dataset.distPreset);
          const dp = distPresets[idx];
          b.classList.toggle('active', startDistMin === dp.min && startDistMax === dp.max);
        });
      };

      this.modalEl.querySelectorAll('[data-dist-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const dp = distPresets[Number((btn as HTMLElement).dataset.distPreset)];
          startDistMin = dp.min;
          startDistMax = dp.max;
          if (minInput) minInput.value = String(startDistMin);
          if (maxInput) maxInput.value = String(startDistMax);
          syncDistPresetActive();
        });
      });

      minInput?.addEventListener('input', () => {
        const v = Number(minInput.value);
        if (Number.isFinite(v)) {
          startDistMin = Math.max(800, Math.min(8000, Math.round(v)));
          if (startDistMax < startDistMin) {
            startDistMax = startDistMin;
            if (maxInput) maxInput.value = String(startDistMax);
          }
          syncDistPresetActive();
        }
      });

      maxInput?.addEventListener('input', () => {
        const v = Number(maxInput.value);
        if (Number.isFinite(v)) {
          startDistMax = Math.max(800, Math.min(8000, Math.round(v)));
          if (startDistMin > startDistMax) {
            startDistMin = startDistMax;
            if (minInput) minInput.value = String(startDistMin);
          }
          syncDistPresetActive();
        }
      });

      this.modalEl.querySelector('#back-to-menu-from-setup-btn')?.addEventListener('click', () => {
        this.callbacks.onReturnToMainMenu();
      });

      this.modalEl.querySelector('#setup-preset-sel')?.addEventListener('change', (e) => {
        const val = (e.target as HTMLSelectElement).value;
        selectedPresetKey = val;
        if (val === 'default') {
          activePresetCfg = JSON.parse(JSON.stringify(presetOpts?.defaultConfig ?? DEFAULT_BATTLE_CONFIG));
          activePresetName = '默认预设';
          presetMsg = '已切换为默认预设';
          presetErr = false;
        } else if (val === 'map_bundled' && presetOpts?.sandboxMapPreset) {
          activePresetCfg = JSON.parse(JSON.stringify(presetOpts.sandboxMapPreset.config));
          activePresetName = presetOpts.sandboxMapPreset.name;
          presetMsg = `已切换为地图预设「${activePresetName}」`;
          presetErr = false;
        } else if (val.startsWith('local:')) {
          const found = listLocalPresets().find((p) => p.id === val.slice(6));
          if (found) {
            activePresetCfg = JSON.parse(JSON.stringify(found.config));
            activePresetName = found.name;
            presetMsg = `已载入预设「${found.name}」`;
            presetErr = false;
          }
        }
        startDistMin = activePresetCfg.simulation.startDistanceMin;
        startDistMax = activePresetCfg.simulation.startDistanceMax;
        render();
      });

      this.modalEl.querySelector('#setup-preset-code-btn')?.addEventListener('click', async () => {
        const code = ((this.modalEl.querySelector('#setup-preset-code') as HTMLInputElement | null)?.value ?? '').trim();
        if (!code || !presetOpts?.onFetchPresetByCode) return;
        try {
          const fetched = await presetOpts.onFetchPresetByCode(code);
          activePresetCfg = JSON.parse(JSON.stringify(fetched.config));
          activePresetName = fetched.name;
          selectedPresetKey = 'current';
          startDistMin = activePresetCfg.simulation.startDistanceMin;
          startDistMax = activePresetCfg.simulation.startDistanceMax;
          presetMsg = `已引用存档码预设「${fetched.name}」`;
          presetErr = false;
        } catch (e: any) {
          presetMsg = e.message || '引用失败';
          presetErr = true;
        }
        render();
      });

      this.modalEl.querySelector('#setup-preset-edit-btn')?.addEventListener('click', () => {
        if (presetOpts?.onOpenCustomPresetEditor) {
          presetOpts.onOpenCustomPresetEditor(
            activePresetName,
            activePresetCfg,
            (newName, newCfg) => {
              activePresetName = newName;
              activePresetCfg = JSON.parse(JSON.stringify(newCfg));
              selectedPresetKey = 'current';
              startDistMin = activePresetCfg.simulation.startDistanceMin;
              startDistMax = activePresetCfg.simulation.startDistanceMax;
              presetMsg = `已应用预设「${newName}」`;
              presetErr = false;
              render();
            },
            () => render()
          );
        } else {
          this.callbacks.onOpenConfigModal();
        }
      });

      this.modalEl.querySelector('#start-fleet-battle-btn')?.addEventListener('click', () => {
        if (canStart) {
          startDistMin = Math.max(800, Math.min(8000, Math.round(Number(minInput?.value ?? startDistMin) || startDistMin)));
          startDistMax = Math.max(startDistMin, Math.min(8000, Math.round(Number(maxInput?.value ?? startDistMax) || startDistMax)));
          launchBattle();
        }
      });
    };

    render();
  }

  /**
   * Battle Preset Editor & Manager Modal (edit parameters, load/save local/cloud presets, export/import preset codes)
   */
  public showPresetModal(opts: PresetModalOptions): void {
    let workingCfg: BattleConfig = JSON.parse(JSON.stringify(opts.initialConfig));
    let presetName = opts.initialName || '自定义预设';
    let statusMsg = '';
    let statusErr = false;
    let exportedCode = '';

    const readFormConfig = (): BattleConfig => {
      const num = (id: string, fallback: number, min: number, max: number) => {
        const el = this.modalEl.querySelector(`#${id}`) as HTMLInputElement | null;
        const v = el ? Number(el.value) : fallback;
        return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;
      };
      const dMin = num('cfg-start-min', workingCfg.simulation.startDistanceMin, 800, 8000);
      const dMax = Math.max(dMin, num('cfg-start-max', workingCfg.simulation.startDistanceMax, 800, 8000));
      return {
        simulation: {
          ...workingCfg.simulation,
          maxShipsPerFleet: Math.round(num('cfg-max-ships', workingCfg.simulation.maxShipsPerFleet, 1, 15)),
          weaponRangeScale: num('cfg-range-sc', workingCfg.simulation.weaponRangeScale, 0.5, 2.5),
          aaRange: num('cfg-aa-range', workingCfg.simulation.aaRange, 300, 2500),
          startDistanceMin: dMin,
          startDistanceMax: dMax,
        },
        ai: {
          ...workingCfg.ai,
          arenaRadius: num('cfg-arena-r', workingCfg.ai.arenaRadius, 1500, 12000),
          carrierStandoffRange: num('cfg-cv-standoff', workingCfg.ai.carrierStandoffRange, 1800, 6500),
        },
        damageRules: {
          ...workingCfg.damageRules,
          crewCasualtyScale: num('cfg-crew-sc', workingCfg.damageRules.crewCasualtyScale, 0.1, 3.0),
          floodRatePerM2: num('cfg-flood-sc', workingCfg.damageRules.floodRatePerM2, 10, 120),
          directMagazineDetonationChance: num('cfg-det-ch', workingCfg.damageRules.directMagazineDetonationChance, 0, 0.5),
        },
        airOps: { ...workingCfg.airOps },
        amphibious: {
          landingWaveIntervalSec: num('cfg-wave-sec', workingCfg.amphibious.landingWaveIntervalSec, 5, 60),
          captureSpeed: num('cfg-cap-spd', workingCfg.amphibious.captureSpeed, 0.2, 4.0),
          defenderReserveUnits: Math.round(num('cfg-def-res', workingCfg.amphibious.defenderReserveUnits, 0, 60)),
        },
        ships: { ...workingCfg.ships },
      };
    };

    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

    const render = () => {
      const localPresets = listLocalPresets();

      this.modalEl.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card config-modal-card">
            <div class="modal-title" style="color:#f8fafc">${opts.title ?? '⚙ 战场预设'}</div>
            <div class="modal-subtitle">${opts.subtitle ?? '调整两栖节奏、物理毁伤、战区规模与火炮射程，可保存为预设或生成存档码分享'}</div>

            ${statusMsg ? `<div class="online-banner ${statusErr ? 'err' : 'ok'}" style="margin-bottom:10px">${statusMsg}</div>` : ''}
            ${
              exportedCode
                ? `<div class="online-banner ok" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center">
                    <span>预设存档码：<strong style="font-size:15px;letter-spacing:1px;color:#fde68a">${exportedCode}</strong></span>
                    <button class="ctrl-btn" id="preset-copy-code-btn">📋 复制</button>
                  </div>`
                : ''
            }

            <div class="distance-config-bar" style="margin-bottom:10px;gap:8px;flex-wrap:wrap">
              <span class="preset-label">预设名称：</span>
              <input id="preset-name-input" class="online-input" value="${esc(presetName)}" placeholder="如：高爆快节奏" style="width:170px;padding:4px 8px;font-size:12.5px" />
              <select id="preset-load-sel" class="online-input" style="min-width:165px;padding:4px 8px;font-size:12px">
                <option value="">载入已有预设...</option>
                <option value="default">↺ 默认预设</option>
                ${localPresets
                  .map(
                    (p) => `<option value="local:${p.id}">${p.isDedicatedPreset ? '⚙' : '💾'} ${esc(p.name)}</option>`
                  )
                  .join('')}
              </select>
              <button class="ctrl-btn" id="preset-load-btn">载入</button>
              <input id="preset-import-code" class="online-input" placeholder="输入存档码导入" style="width:145px;padding:4px 8px;font-size:12px;text-transform:uppercase" />
              <button class="ctrl-btn" id="preset-import-btn">导入</button>
            </div>

            <div class="config-sections-grid">
              <div class="config-group">
                <div class="config-group-title">🏝 两栖夺岛与陆战</div>
                <label class="config-field"><span>登陆艇波次间隔 (秒)</span><input type="number" id="cfg-wave-sec" min="5" max="60" step="1" value="${workingCfg.amphibious.landingWaveIntervalSec}" /></label>
                <label class="config-field"><span>据点占领速度倍率</span><input type="number" id="cfg-cap-spd" min="0.2" max="4.0" step="0.1" value="${workingCfg.amphibious.captureSpeed}" /></label>
                <label class="config-field"><span>守岛增援预备队数</span><input type="number" id="cfg-def-res" min="0" max="60" step="1" value="${workingCfg.amphibious.defenderReserveUnits}" /></label>
              </div>

              <div class="config-group">
                <div class="config-group-title">🛡 物理毁伤与船员</div>
                <label class="config-field"><span>船员伤亡倍率</span><input type="number" id="cfg-crew-sc" min="0.1" max="3.0" step="0.05" value="${workingCfg.damageRules.crewCasualtyScale}" /></label>
                <label class="config-field"><span>破口进水速率 (m³/s·m²)</span><input type="number" id="cfg-flood-sc" min="10" max="120" step="2" value="${workingCfg.damageRules.floodRatePerM2}" /></label>
                <label class="config-field"><span>直接殉爆概率</span><input type="number" id="cfg-det-ch" min="0" max="0.5" step="0.01" value="${workingCfg.damageRules.directMagazineDetonationChance}" /></label>
              </div>

              <div class="config-group">
                <div class="config-group-title">⚔ 战区规模与火炮射程</div>
                <label class="config-field"><span>单方最大舰船数</span><input type="number" id="cfg-max-ships" min="1" max="15" step="1" value="${workingCfg.simulation.maxShipsPerFleet}" /></label>
                <label class="config-field"><span>全域射程倍率</span><input type="number" id="cfg-range-sc" min="0.5" max="2.5" step="0.05" value="${workingCfg.simulation.weaponRangeScale}" /></label>
                <label class="config-field"><span>防空炮拦截半径 (m)</span><input type="number" id="cfg-aa-range" min="300" max="2500" step="50" value="${workingCfg.simulation.aaRange}" /></label>
                <label class="config-field"><span>海域战区半径 (m)</span><input type="number" id="cfg-arena-r" min="1500" max="12000" step="100" value="${workingCfg.ai.arenaRadius}" /></label>
                <label class="config-field"><span>航母防区外距离 (m)</span><input type="number" id="cfg-cv-standoff" min="1800" max="6500" step="100" value="${workingCfg.ai.carrierStandoffRange}" /></label>
                <label class="config-field"><span>初始交战距离下限 (m)</span><input type="number" id="cfg-start-min" min="800" max="8000" step="100" value="${workingCfg.simulation.startDistanceMin}" /></label>
                <label class="config-field"><span>初始交战距离上限 (m)</span><input type="number" id="cfg-start-max" min="800" max="8000" step="100" value="${workingCfg.simulation.startDistanceMax}" /></label>
              </div>
            </div>

            <div class="modal-actions" style="flex-wrap:wrap">
              <button class="primary-restart" id="cfg-save-btn">${opts.applyLabel ?? '✅ 应用预设'}</button>
              <button class="ctrl-btn" style="padding:9px 13px;font-size:12.5px" id="preset-save-local-btn">💾 存为本地预设</button>
              ${
                opts.isLoggedIn && opts.onSaveToCloud
                  ? `<button class="ctrl-btn" style="padding:9px 13px;font-size:12.5px" id="preset-save-cloud-btn">☁ 存为云端预设</button>`
                  : ''
              }
              ${
                opts.isLoggedIn && opts.onCreateExportCode
                  ? `<button class="ctrl-btn" style="padding:9px 13px;font-size:12.5px" id="preset-export-code-btn">🔑 生成存档码</button>`
                  : ''
              }
              <button class="ctrl-btn" style="padding:9px 13px;font-size:12.5px" id="cfg-reset-btn">↺ 恢复默认</button>
              <button class="ctrl-btn" style="padding:9px 13px;font-size:12.5px" id="cfg-cancel-btn">取消</button>
            </div>
          </div>
        </div>
      `;

      const captureName = () => {
        const inp = this.modalEl.querySelector('#preset-name-input') as HTMLInputElement | null;
        if (inp) presetName = inp.value.trim() || '自定义预设';
      };

      this.modalEl.querySelector('#preset-load-btn')?.addEventListener('click', () => {
        const val = (this.modalEl.querySelector('#preset-load-sel') as HTMLSelectElement | null)?.value ?? '';
        if (!val) return;
        exportedCode = '';
        if (val === 'default') {
          workingCfg = JSON.parse(JSON.stringify(opts.defaultConfig));
          presetName = '默认预设';
          statusMsg = '已载入默认预设';
          statusErr = false;
        } else if (val.startsWith('local:')) {
          const found = listLocalPresets().find((p) => p.id === val.slice(6));
          if (found) {
            workingCfg = JSON.parse(JSON.stringify(found.config));
            presetName = found.name;
            statusMsg = `已载入本地预设「${found.name}」`;
            statusErr = false;
          }
        }
        render();
      });

      this.modalEl.querySelector('#preset-import-btn')?.addEventListener('click', async () => {
        const code = ((this.modalEl.querySelector('#preset-import-code') as HTMLInputElement | null)?.value ?? '').trim();
        if (!code || !opts.onFetchExportCode) return;
        try {
          const res = await opts.onFetchExportCode(code);
          workingCfg = JSON.parse(JSON.stringify(res.config));
          presetName = res.name;
          exportedCode = '';
          statusMsg = `已导入存档码预设「${res.name}」`;
          statusErr = false;
        } catch (e: any) {
          statusMsg = e.message || '导入失败';
          statusErr = true;
        }
        render();
      });

      this.modalEl.querySelector('#preset-copy-code-btn')?.addEventListener('click', () => {
        if (exportedCode) {
          void navigator.clipboard?.writeText(exportedCode);
          statusMsg = `已复制存档码 ${exportedCode}`;
          statusErr = false;
          render();
        }
      });

      this.modalEl.querySelector('#preset-save-local-btn')?.addEventListener('click', () => {
        captureName();
        workingCfg = readFormConfig();
        createLocalPreset(presetName, '', workingCfg);
        statusMsg = `已保存为本地预设「${presetName}」`;
        statusErr = false;
        render();
      });

      this.modalEl.querySelector('#preset-save-cloud-btn')?.addEventListener('click', async () => {
        captureName();
        workingCfg = readFormConfig();
        if (!opts.onSaveToCloud) return;
        try {
          await opts.onSaveToCloud(presetName, workingCfg);
          statusMsg = `已保存为云端预设「${presetName}」`;
          statusErr = false;
        } catch (e: any) {
          statusMsg = e.message || '保存失败';
          statusErr = true;
        }
        render();
      });

      this.modalEl.querySelector('#preset-export-code-btn')?.addEventListener('click', async () => {
        captureName();
        workingCfg = readFormConfig();
        if (!opts.onCreateExportCode) return;
        try {
          exportedCode = await opts.onCreateExportCode(presetName, workingCfg);
          statusMsg = `预设存档码已生成`;
          statusErr = false;
        } catch (e: any) {
          statusMsg = e.message || '生成存档码失败';
          statusErr = true;
        }
        render();
      });

      this.modalEl.querySelector('#cfg-save-btn')?.addEventListener('click', () => {
        captureName();
        const updated = readFormConfig();
        this.hideModal();
        opts.onApply(presetName, updated);
      });

      this.modalEl.querySelector('#cfg-reset-btn')?.addEventListener('click', () => {
        workingCfg = JSON.parse(JSON.stringify(opts.defaultConfig));
        presetName = '默认预设';
        exportedCode = '';
        statusMsg = '已恢复为默认预设';
        statusErr = false;
        render();
      });

      this.modalEl.querySelector('#cfg-cancel-btn')?.addEventListener('click', () => {
        this.hideModal();
        opts.onCancel();
      });
    };

    render();
  }

  /**
   * Mission Kill Choice Modal: lets user choose to CONTINUE until enemy fleet is completely SUNK!
   */
  public showMissionKillChoiceModal(
    winnerFleet: FleetSide,
    loserFleet: FleetSide,
    loserShips: Battleship[],
    battleTime: number
  ): void {
    const winName = winnerFleet === 'teamA' ? '红方舰队' : '蓝方舰队';
    const winColor = winnerFleet === 'teamA' ? '#ff6b4a' : '#38bdf8';
    const loseName = loserFleet === 'teamA' ? '红方舰队' : '蓝方舰队';
    const stillAfloat = loserShips.filter((s) => !s.isSinking()).map((s) => s.config.nameCn).join('、');

    this.modalEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-title" style="color:${winColor}">
            ${winName} 取得战术胜利 — 敌方丧失战斗力！
          </div>
          <div class="modal-subtitle">
            ${loseName} 已全部失去战斗力（耗时 ${formatClock(battleTime)}），但以下舰船尚未彻底沉没：<strong>${stillAfloat}</strong>
          </div>
          <div class="modal-actions" style="margin-top:20px">
            <button class="primary-restart" id="btn-continue-sink">🔥 继续演示直至彻底沉没</button>
            <button class="ctrl-btn" style="padding:10px 18px;font-size:14px" id="btn-mk-setup">⚙ 重新配置舰队</button>
            <button class="ctrl-btn" style="padding:10px 18px;font-size:14px" id="btn-mk-restart">🔄 重新开始</button>
            <button class="secondary-btn" style="padding:10px 16px;font-size:14px" id="btn-mk-menu">🏠 主菜单</button>
          </div>
        </div>
      </div>
    `;

    this.modalEl.querySelector('#btn-continue-sink')?.addEventListener('click', () => {
      this.hideModal();
      this.callbacks.onContinueUntilSunk();
    });
    this.modalEl.querySelector('#btn-mk-setup')?.addEventListener('click', () => {
      this.callbacks.onOpenFleetSetup();
    });
    this.modalEl.querySelector('#btn-mk-restart')?.addEventListener('click', () => {
      this.callbacks.onRestart();
    });
    this.modalEl.querySelector('#btn-mk-menu')?.addEventListener('click', () => {
      this.callbacks.onReturnToMainMenu();
    });
  }

  public showBattleEndModal(
    winnerFleet: FleetSide,
    teamA: Battleship[],
    teamB: Battleship[],
    battleTime: number
  ): void {
    const winName = winnerFleet === 'teamA' ? '红方舰队' : '蓝方舰队';
    const winColor = winnerFleet === 'teamA' ? '#ff6b4a' : '#38bdf8';

    const sum = (ships: Battleship[], fn: (s: Battleship) => number) =>
      ships.reduce((acc, s) => acc + fn(s), 0);

    const sunkA = teamA.filter((s) => s.isSinking()).length;
    const sunkB = teamB.filter((s) => s.isSinking()).length;

    const shipBreakdown = [...teamA, ...teamB]
      .map((s) => {
        const st = s.isSinking()
          ? s.sinkMode === 'capsize'
            ? '侧翻沉没'
            : s.sinkMode === 'detonation'
            ? '殉爆沉没'
            : '浮力耗尽沉没'
          : s.statusState === 'mission_kill'
          ? '丧失战斗力'
          : '存活作战';
        return `
          <tr>
            <td style="color:${s.config.accentColor}">${s.config.fleet === 'teamA' ? '[红]' : '[蓝]'} ${s.config.nameCn}</td>
            <td>${st}</td>
            <td>${Math.round(s.damage.stability.reserveBuoyancyRatio * 100)}% / ${Math.abs(s.damage.stability.listAngleDeg).toFixed(1)}°</td>
            <td>${s.stats.hits}/${s.stats.shotsFired} (核心${s.stats.citadels} 雷${s.stats.torpedoHits})</td>
          </tr>
        `;
      })
      .join('');

    this.modalEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card" style="width:680px">
          <div class="modal-title" style="color:${winColor}">
            🏆 ${winName} 彻底击沉敌方舰队获胜！
          </div>
          <div class="modal-subtitle">
            战损：红方沉没 ${sunkA}/${teamA.length} · 蓝方沉没 ${sunkB}/${teamB.length} · 耗时 ${formatClock(battleTime)} · 击落舰载机 ${sum([...teamA, ...teamB], (s) => s.stats.planesShotDown)} 架 · 锅炉爆炸 ${sum([...teamA, ...teamB], (s) => s.stats.boilerExplosions)} 次
          </div>
          <table class="stats-table">
            <thead>
              <tr>
                <th>舰船</th>
                <th>最终状态</th>
                <th>浮力 / 横倾</th>
                <th>命中/发射 (核心/鱼雷)</th>
              </tr>
            </thead>
            <tbody>${shipBreakdown}</tbody>
          </table>
          <div class="modal-actions">
            <button class="primary-restart" id="modal-restart-btn">🔄 同编队重新演示</button>
            <button class="ctrl-btn" style="padding:10px 20px;font-size:14px" id="modal-setup-btn">⚙ 重新配置舰队</button>
            <button class="secondary-btn" style="padding:10px 18px;font-size:14px" id="modal-menu-btn">🏠 返回主菜单</button>
          </div>
        </div>
      </div>
    `;

    this.modalEl.querySelector('#modal-restart-btn')?.addEventListener('click', () => {
      this.callbacks.onRestart();
    });
    this.modalEl.querySelector('#modal-setup-btn')?.addEventListener('click', () => {
      this.callbacks.onOpenFleetSetup();
    });
    this.modalEl.querySelector('#modal-menu-btn')?.addEventListener('click', () => {
      this.callbacks.onReturnToMainMenu();
    });
  }

  public hideModal(): void {
    this.modalEl.innerHTML = '';
  }
}
