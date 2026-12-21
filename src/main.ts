import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createShipConfig, SHIP_CATALOG } from './config/ships';
import { getMapConfig } from './config/maps';
import { BattleConfig, DEFAULT_BATTLE_CONFIG, loadBattleConfig } from './config/battleConfig';
import { OceanEnvironment } from './scene/OceanEnvironment';
import { IslandTerrainManager } from './scene/IslandTerrain';
import { Battleship } from './simulation/Battleship';
import { FleetCommander } from './simulation/FleetCommander';
import { AirWingManager } from './simulation/AirWing';
import { planCarrierIslandWave } from './simulation/CarrierTaskAllocator';
import { getAircraftModel } from './config/aircraft';
import {
  AIR_WING_PACKAGES,
  BattleEconomyConfig,
  DEFAULT_AIRFIELD_CAPACITY,
  DeployableLandKind,
  SideDeploymentPlan,
  generateAIDeployment,
  getAircraftCost,
  getArtilleryCost,
  getEconomyForMap,
  getInfantryCost,
  getLoadoutCost,
  getLoadoutTotalCount,
  getShipCost,
  getSidePlanCost,
  getTankCost,
} from './config/economy';
import {
  AMPHIBIOUS_SHIP_CATALOG,
  AmphibiousShipClassId,
  LANDING_CRAFT_CATALOG,
  LandingCraftClassId,
  PACKED_CRAFT_BUNDLES,
  enemyHasCapturePoints,
} from './config/amphibiousUnits';
import { AmphibiousManager } from './simulation/AmphibiousSystem';
import { SandboxEditor } from './sandbox/SandboxEditor';
import { RTSController } from './simulation/RTSController';
import { ServerClient, RoomWSConnection } from './services/ServerClient';
import {
  buildDefaultDeployments,
  buildPresetPayload,
  computeMapDeployZones,
  createLocalSave,
  extractPresetConfig,
  isInsideDeploymentZone,
  listLocalSaves,
  updateLocalSave,
} from './services/StorageManager';
import { Projectile, setBallisticGravity, stepProjectile } from './simulation/Ballistics';
import { EffectsManager } from './effects/EffectsManager';
import { BattleHUD } from './ui/BattleHUD';
import { OnlinePanels } from './ui/OnlinePanels';
import {
  AirfieldOverrideMap,
  BattleLogEntry,
  CameraMode,
  FleetRosterConfig,
  FleetSide,
  GameMode,
  MapConfig,
  MapId,
  PVPSubMode,
  PVPRoomState,
  PVPRoomSummary,
  RTSOrder,
  SavedConfigPayload,
  SelectableUnitInfo,
  ShipClassId,
  ShipDeploymentPose,
  ShipOverrideMap,
} from './types';

class NavalBattleSimulation {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private ocean: OceanEnvironment;
  private terrain: IslandTerrainManager;
  private effects: EffectsManager;
  private airWing: AirWingManager;
  private amphibious: AmphibiousManager;
  private sandbox: SandboxEditor;
  private rts: RTSController;
  private serverClient: ServerClient;
  private onlinePanels: OnlinePanels;
  private hud: BattleHUD;

  // Game Mode, RTS, Deployment & Online PVP state
  private currentGameMode: GameMode = 'demo';
  private pvpSubMode: PVPSubMode = 'vs_ai';
  private pvpMyFleet: FleetSide = 'teamA';
  private customDeployments: { teamA: ShipDeploymentPose[]; teamB: ShipDeploymentPose[] } | null = null;
  private activeOnlineRoomId: string | null = null;
  private onlineWS: RoomWSConnection | null = null;
  private onlineRoomState: PVPRoomState | null = null;
  private onlineChatLines: Array<{ fleet: FleetSide; sender: string; text: string }> = [];
  private pvpSnapshotAccum = 0;
  private rtsBarDirty = true;

  private battleConfig: BattleConfig = DEFAULT_BATTLE_CONFIG;
  private defaultLoadedConfig: BattleConfig = DEFAULT_BATTLE_CONFIG;
  private userConfigOverride: BattleConfig | null = null;
  private currentPresetName = '默认预设';
  private currentMapId: MapId = 'open_ocean';
  private currentRoster: FleetRosterConfig = {
    teamA: ['bismarck', 'prinz_eugen'],
    teamB: ['hood', 'fletcher'],
  };
  private currentShipOverrides: ShipOverrideMap = {};
  private currentAirfieldOverrides: AirfieldOverrideMap = {};

  private teamA: Battleship[] = [];
  private teamB: Battleship[] = [];
  private allShips: Battleship[] = [];
  private shipById: Map<string, Battleship> = new Map();
  private focusedShipId: string | null = null;
  private focusedUnitId: string | null = null;
  private lastFocusedPos = new THREE.Vector3();
  private pointerDownClient = { x: 0, y: 0, button: -1 };
  private rtsMarqueeEl: HTMLDivElement;
  private rtsBoxSelecting = false;
  private rtsBoxMoved = false;
  private rtsBoxShift = false;
  private rtsBoxStart = { x: 0, y: 0 };
  private ecoDeployActive = false;
  private ecoConfig: BattleEconomyConfig | null = null;
  private ecoPlan: SideDeploymentPlan = { ships: [], landUnits: [] };
  private ecoTab: 'sea' | 'land' | 'air' | 'amphib' | 'deployed' = 'sea';
  private ecoPendingBuy:
    | { kind: 'ship'; classId: ShipClassId; label: string; cost: number }
    | { kind: 'amphib_ship'; classId: AmphibiousShipClassId; label: string; cost: number }
    | {
        kind: 'land';
        landKind: DeployableLandKind;
        modelId?: string;
        weapon?: 'mg' | 'mortar' | 'grenade' | 'flamethrower';
        caliberMm?: number;
        label: string;
        cost: number;
      }
    | null = null;
  private ecoSelectedId: string | null = null;
  private ecoDraggingId: string | null = null;
  private ecoTimeLeftSec = 120;
  private ecoTimerAccum = 0;
  private ecoNextSeq = 1;
  private ecoSubmittedOnline = false;
  private lastOnlineCustomMapJson: string | null = null;
  private activeBattlePlans: { teamA: SideDeploymentPlan; teamB: SideDeploymentPlan } | null = null;
  private battleInitialFlags: { teamA: number; teamB: number } | null = null;
  private sandboxEntrySnapshotJson: string | null = null;
  private sandboxFreehandActive = false;
  private sandboxFreehandDragged = false;
  private sandboxErasingActive = false;
  private sandboxErasedAny = false;
  private sandboxErasedMeters = 0;
  private sandboxBoxErasing = false;
  private sandboxBoxEraseMoved = false;
  private sandboxBoxEraseStart = { x: 0, y: 0 };
  private commanderA = new FleetCommander('teamA');
  private commanderB = new FleetCommander('teamB');
  private tacticTextA = '战列线机动';
  private tacticTextB = '战列线机动';

  private projectiles: Projectile[] = [];
  private nextProjectileId = 1;
  private collisionCooldowns: Map<string, number> = new Map();
  private logs: BattleLogEntry[] = [];

  private initialized = false;
  private inMainMenu = true;
  private inSetupScreen = true;
  private menuAnimTime = 0;
  private battleTime = 0;
  private timeScale = 1;
  private paused = false;
  private showRangeRings = false;
  private xrayMode = false;
  private cameraMode: CameraMode = 'overview';

  // Mission-Kill vs Sunk end-of-battle flow
  private continueUntilSunkMode = false;
  private missionKillModalShown = false;
  private finalSunkTriggered = false;
  private finalModalDelay = 0;
  private finalModalShown = false;
  private winnerFleet: FleetSide | null = null;

  private lastFrameMs = performance.now();
  private hudUpdateAccum = 0;
  private cinematicAngle = 0;

  // Range ring mouse-hover detection
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private seaPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.5);
  private pointerScreen = { x: 0, y: 0, inside: false };

  constructor() {
    const container = document.getElementById('canvas-container')!;
    const hudRoot = document.getElementById('hud-root')!;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 3, 48000);
    this.camera.position.set(0, 680, 2400);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minDistance = 60;
    this.controls.maxDistance = 16000;

    this.controls.addEventListener('start', () => {
      if (this.cameraMode !== 'free') {
        this.cameraMode = 'free';
        this.hud.setActiveCamera('free');
      }
    });

    this.ocean = new OceanEnvironment(this.scene);
    this.terrain = new IslandTerrainManager(this.scene);
    this.effects = new EffectsManager(this.scene);
    this.airWing = new AirWingManager(this.scene, this.effects);
    this.amphibious = new AmphibiousManager(this.scene, this.terrain, this.effects);
    this.sandbox = new SandboxEditor(this.scene, this.terrain);
    this.rts = new RTSController(this.scene);
    this.serverClient = new ServerClient();

    this.hud = new BattleHUD(hudRoot, {
      onCameraModeChange: (mode) => {
        this.cameraMode = mode;
        this.hud.setActiveCamera(mode);
        if (mode !== 'follow') {
          this.hud.setFocusedUnitBanner(null);
        }
      },
      onSelectFollowShip: (shipId) => {
        if (this.isRTSEnabled()) {
          const sh = this.shipById.get(shipId);
          const allowed = this.getRTSAllowedFleet();
          if (sh && !sh.isSinking() && (allowed === 'both' || sh.config.fleet === allowed)) {
            this.rts.selectShip(shipId, false);
            this.rtsBarDirty = true;
          }
        }
        this.focusedShipId = shipId;
        this.focusedUnitId = shipId;
        this.cameraMode = 'follow';
        this.hud.setActiveCamera('follow');
      },
      onSelectAmphibShip: (unitId) => {
        this.focusedUnitId = unitId;
        this.cameraMode = 'follow';
        this.hud.setActiveCamera('follow');
        if (this.isRTSEnabled()) {
          const allowed = this.getRTSAllowedFleet();
          const unit = this.getAllSelectableUnits().find((u) => u.id === unitId);
          if (unit && (allowed === 'both' || unit.fleet === allowed)) {
            this.rts.selectUnit(unit, false);
            this.rtsBarDirty = false;
            this.refreshRTSBar();
          }
        }
      },
      onDeployAmphibCraft: (unitId, deployAll) => {
        const allowed = this.getRTSAllowedFleet();
        let deployed = 0;
        if (deployAll) {
          while (
            this.amphibious.deployNextCraftFromShip(unitId, allowed, this.battleTime, (entry) => this.addLog(entry))
          ) {
            deployed++;
          }
        } else if (
          this.amphibious.deployNextCraftFromShip(unitId, allowed, this.battleTime, (entry) => this.addLog(entry))
        ) {
          deployed = 1;
        }
        if (deployed > 0) {
          this.refreshRTSBar();
        }
      },
      onSelectFollowUnit: (unitId) => {
        this.focusedUnitId = unitId;
        if (this.shipById.has(unitId)) this.focusedShipId = unitId;
        this.cameraMode = 'follow';
        this.hud.setActiveCamera('follow');
      },
      onClearFollowUnit: () => {
        this.focusedUnitId = null;
        this.cameraMode = 'overview';
        this.hud.setActiveCamera('overview');
        this.hud.setFocusedUnitBanner(null);
      },
      onOpenSavesModal: () => {
        const wasSetup = this.inSetupScreen;
        this.inSetupScreen = true;
        this.paused = true;
        this.hud.setPaused(true);
        this.hud.hideModal();
        this.onlinePanels.openSavesModal('local', () => {
          if (this.inMainMenu) {
            this.onlinePanels.openMainMenu();
          } else if (!wasSetup) {
            this.inSetupScreen = false;
            this.paused = false;
            this.hud.setPaused(false);
          }
        });
      },
      onReturnToMainMenu: () => {
        this.enterMainMenu();
      },
      onSandboxBrushChanged: () => {
        this.sandbox.syncCoastlineOverlay();
        this.sandbox.invalidateContourPreview();
        if (this.sandbox.brush.tool === 'island' && this.sandbox.applyIslandBrushToSelected()) {
          this.refreshSandboxScene();
        }
      },
      onSandboxSpawnZoneResize: (fleet, width, depth) => {
        const res = this.sandbox.updateSpawnDeploySize(fleet, width, depth);
        if (!res.ok) {
          this.onlinePanels.showToast(res.msg, true);
        }
        this.refreshSandboxScene(res.msg);
      },
      onSandboxTemplate: (tpl) => {
        this.sandbox.loadTemplate(tpl);
        this.refreshSandboxScene();
      },
      onSandboxPlay: (openFleetSetup) => {
        this.exitSandboxMode(openFleetSetup);
      },
      onSandboxEditPreset: () => {
        const mapPreset = (this.sandbox.map.defaultPreset as BattleConfig | undefined) ?? this.battleConfig;
        const mapPresetName = this.sandbox.map.defaultPresetName || this.currentPresetName || '默认预设';
        this.openPresetEditor({
          title: '⚙ 地图默认预设',
          subtitle: '设置此自定义地图的默认战场预设；保存或生成存档码时将随地图一并附带',
          initialName: mapPresetName,
          initialConfig: mapPreset,
          applyLabel: '✅ 绑定为地图默认预设',
          onApply: (name, cfg) => {
            this.sandbox.map.defaultPreset = JSON.parse(JSON.stringify(cfg));
            this.sandbox.map.defaultPresetName = name;
            this.sandbox.saveMap();
            this.userConfigOverride = JSON.parse(JSON.stringify(cfg));
            this.battleConfig = this.userConfigOverride!;
            this.currentPresetName = name;
            this.refreshSandboxScene(`✅ 已绑定地图默认预设「${name}」`);
          },
          onCancel: () => {},
        });
      },
      onSandboxSaveOrExport: () => {
        this.sandbox.saveMap();
        this.currentMapId = 'sandbox';
        this.currentGameMode = 'sandbox';
        this.onlinePanels.openSavesModal('export', () => {}, '返回编辑器');
      },
      onSandboxCancel: () => {
        this.promptSandboxExit();
      },
      onSpeedChange: (spd) => {
        this.timeScale = spd;
        this.hud.setActiveSpeed(spd);
      },
      onTogglePause: () => {
        this.paused = !this.paused;
        this.hud.setPaused(this.paused);
      },
      onToggleRangeRings: () => {
        this.showRangeRings = !this.showRangeRings;
        this.hud.setRangeRings(this.showRangeRings);
        for (const s of this.allShips) s.setRangeRingsVisible(this.showRangeRings);
        if (!this.showRangeRings) {
          this.hud.hideRangeTooltip();
        }
      },
      onToggleXRay: () => {
        this.toggleXRay();
      },
      onOpenFleetSetup: () => {
        this.inSetupScreen = true;
        this.paused = true;
        this.hud.setPaused(true);
        this.openFleetSetupModal();
      },
      onOpenConfigModal: () => {
        this.openGlobalConfigModal(this.inSetupScreen ? 'setup' : 'battle');
      },
      onStartWithRoster: (roster, mapId, startDistanceRange, shipOverrides, airfieldOverrides, preset) => {
        this.currentRoster = roster;
        this.currentMapId = mapId;
        this.currentShipOverrides = shipOverrides ? { ...shipOverrides } : {};
        this.currentAirfieldOverrides = airfieldOverrides ? { ...airfieldOverrides } : {};
        this.customDeployments = null;
        if (mapId !== 'sandbox' && this.currentGameMode === 'pvp') {
          this.setGameMode('demo');
        }
        if (preset) {
          this.currentPresetName = preset.name;
          this.userConfigOverride = JSON.parse(JSON.stringify(preset.config));
          this.battleConfig = this.userConfigOverride!;
        }
        if (startDistanceRange) {
          const minD = Math.max(800, Math.min(8000, Math.round(startDistanceRange.min)));
          const maxD = Math.max(minD, Math.min(8000, Math.round(startDistanceRange.max)));
          const baseCfg = this.userConfigOverride ?? this.battleConfig;
          const updated: BattleConfig = {
            ...baseCfg,
            simulation: {
              ...baseCfg.simulation,
              startDistanceMin: minD,
              startDistanceMax: maxD,
            },
          };
          this.userConfigOverride = updated;
          this.battleConfig = updated;
        }
        this.inSetupScreen = false;
        this.startNewBattle();
      },
      onContinueUntilSunk: () => {
        this.continueUntilSunkMode = true;
        this.paused = false;
        this.hud.setPaused(false);
        this.addLog({
          time: this.battleTime,
          severity: 'info',
          text: '🔥 指令已确认：继续炮击失能敌舰，直至彻底沉没！',
        });
      },
      onRestart: () => {
        this.inSetupScreen = false;
        this.startNewBattle();
      },
    });

    this.onlinePanels = new OnlinePanels(hudRoot, this.serverClient, {
      getCurrentPayload: () => this.buildCurrentSavePayload(),
      getCurrentMode: () => this.currentGameMode,
      getSandboxMap: () => this.sandbox.map,
      getDefaultBattleConfig: () => this.defaultLoadedConfig,
      getActivePreset: () => ({ name: this.currentPresetName, config: this.battleConfig }),
      openCustomPresetEditor: (curName, curCfg, onDone, onCancel) => {
        this.openPresetEditor({
          initialName: curName,
          initialConfig: curCfg,
          onApply: (name, cfg) => {
            this.currentPresetName = name;
            this.userConfigOverride = JSON.parse(JSON.stringify(cfg));
            this.battleConfig = this.userConfigOverride!;
            onDone(name, cfg);
          },
          onCancel,
        });
      },
      applyLoadedPayload: (payload, sourceLabel) => this.applySavedPayload(payload, sourceLabel),
      onAuthChanged: () => this.syncAccountBadge(),
      onSelectMode: (mode) => this.setGameMode(mode),
      onStartDemoSetup: (mapId, customSandboxMap) => {
        this.setGameMode('demo');
        this.customDeployments = null;
        if (customSandboxMap) {
          this.sandbox.setMap(customSandboxMap, false);
          this.currentMapId = 'sandbox';
        } else if (mapId) {
          this.currentMapId = mapId;
        }
        this.openFleetSetupModal();
      },
      onOpenSandboxTerrain: (baseMapId, preset, customSandboxMap) => {
        this.setGameMode('sandbox');
        if (customSandboxMap) {
          this.sandbox.setMap(customSandboxMap, false);
        } else {
          this.sandbox.loadBaseMap(baseMapId);
        }
        if (preset) {
          this.currentPresetName = preset.name;
          this.userConfigOverride = JSON.parse(JSON.stringify(preset.config));
          this.battleConfig = this.userConfigOverride!;
          if (preset.name !== '默认预设' && !this.sandbox.map.defaultPreset) {
            this.sandbox.map.defaultPreset = JSON.parse(JSON.stringify(preset.config));
            this.sandbox.map.defaultPresetName = preset.name;
            this.sandbox.saveMap();
          }
        }
        this.enterSandboxMode();
      },
      onOpenSandboxUnitDeploy: (baseMapId, preset) => {
        this.setGameMode('sandbox');
        if (baseMapId === 'sandbox') {
          this.currentMapId = 'sandbox';
        } else {
          this.currentMapId = baseMapId;
        }
        if (preset) {
          this.currentPresetName = preset.name;
          this.userConfigOverride = JSON.parse(JSON.stringify(preset.config));
          this.battleConfig = this.userConfigOverride!;
        } else if (baseMapId === 'sandbox' && this.sandbox.map.defaultPreset) {
          this.currentPresetName = this.sandbox.map.defaultPresetName || '地图默认预设';
          this.userConfigOverride = JSON.parse(JSON.stringify(this.sandbox.map.defaultPreset)) as BattleConfig;
          this.battleConfig = this.userConfigOverride;
        }
        this.enterDeploymentPhase(false, 'teamA', this.currentRoster);
      },
      onStartVsAIDeploy: (mapId, roster, preset, customSandboxMap) => {
        this.setGameMode('pvp');
        this.pvpSubMode = 'vs_ai';
        this.pvpMyFleet = 'teamA';
        if (customSandboxMap) {
          this.sandbox.setMap(customSandboxMap, false);
          this.currentMapId = 'sandbox';
        } else {
          this.currentMapId = mapId;
        }
        this.currentRoster = roster;
        if (preset) {
          this.currentPresetName = preset.name;
          this.userConfigOverride = JSON.parse(JSON.stringify(preset.config));
          this.battleConfig = this.userConfigOverride!;
        } else if (mapId === 'sandbox' && this.sandbox.map.defaultPreset) {
          this.currentPresetName = this.sandbox.map.defaultPresetName || '地图默认预设';
          this.userConfigOverride = JSON.parse(JSON.stringify(this.sandbox.map.defaultPreset)) as BattleConfig;
          this.battleConfig = this.userConfigOverride;
        }
        this.enterDeploymentPhase(true, 'teamA', roster);
      },
      onJoinOnlineRoom: (roomSummary, myFleet) => {
        this.enterOnlineRoom(roomSummary, myFleet);
      },
      onOpenConfigFromMenu: () => {
        this.openGlobalConfigModal('menu');
      },
    });

    // Restore server login session if token exists (silently falls back to Guest mode if offline!)
    this.serverClient.tryRestoreSession().then(() => this.syncAccountBadge());

    this.rtsMarqueeEl = document.createElement('div');
    this.rtsMarqueeEl.className = 'rts-marquee-box';
    document.body.appendChild(this.rtsMarqueeEl);

    window.addEventListener('resize', () => this.onResize());
    this.renderer.domElement.addEventListener('contextmenu', (e) => {
      if (this.isRTSEnabled() || this.rts.deploymentActive || this.sandbox.isFreehandTrenchMode()) {
        e.preventDefault();
      }
    });
    this.renderer.domElement.addEventListener('pointerdown', (e) => {
      this.pointerDownClient = { x: e.clientX, y: e.clientY, button: e.button };
      if (this.sandbox.active && e.button === 0 && !e.altKey) {
        if (this.sandbox.isFreehandTrenchMode() && !this.sandbox.hasActiveFreehandDraft()) {
          const hit = this.raycastSeaOrTerrain(e.clientX, e.clientY);
          if (hit && this.sandbox.beginFreehandDrag(hit)) {
            this.sandboxFreehandActive = true;
            this.sandboxFreehandDragged = false;
            this.controls.enabled = false;
            return;
          }
        }
        if (this.sandbox.isTrenchBrushEraserActive() && !e.shiftKey) {
          this.sandboxErasingActive = true;
          this.sandboxErasedAny = false;
          this.sandboxErasedMeters = 0;
          this.sandbox.resetEraserThrottle();
          this.controls.enabled = false;
          return;
        }
        if (this.sandbox.isBoxEraseActive()) {
          this.sandboxBoxErasing = true;
          this.sandboxBoxEraseMoved = false;
          this.sandboxBoxEraseStart = { x: e.clientX, y: e.clientY };
          this.controls.enabled = false;
          return;
        }
      }
      if (this.ecoDeployActive && this.rts.deploymentActive && e.button === 0 && !e.altKey) {
        const hitId = this.pickEcoDeployUnitAtScreen(e.clientX, e.clientY);
        const canAffordPending =
          this.ecoPendingBuy && this.ecoConfig
            ? (this.rts.deployFleet === 'teamA' ? this.ecoConfig.budgetA : this.ecoConfig.budgetB) -
                getSidePlanCost(this.ecoPlan) >=
              this.ecoPendingBuy.cost
            : false;
        if (hitId && !canAffordPending) {
          this.ecoPendingBuy = null;
          this.ecoSelectedId = hitId;
          this.ecoDraggingId = hitId;
          this.controls.enabled = false;
          this.rebuildEcoMarkers();
          this.refreshDeploymentPanel();
          return;
        }
      }
      if (!this.inSetupScreen && this.isRTSEnabled() && e.button === 0 && !e.altKey) {
        this.rtsBoxSelecting = true;
        this.rtsBoxMoved = false;
        this.rtsBoxShift = e.shiftKey;
        this.rtsBoxStart = { x: e.clientX, y: e.clientY };
        this.controls.enabled = false;
      }
    });
    window.addEventListener('pointerup', (e) => {
      if (this.sandboxFreehandActive) {
        const wasDragged = this.sandboxFreehandDragged;
        this.sandboxFreehandActive = false;
        this.sandboxFreehandDragged = false;
        this.controls.enabled = true;
        const res = this.sandbox.finishFreehandDrag();
        if (wasDragged && res.committed) {
          this.amphibious.reloadTrenchLines(this.sandbox.map);
          this.hud.showSandboxPanel(
            this.sandbox.brush,
            this.sandbox.getStatsSummary(),
            res.msg,
            this.sandbox.map.defaultPresetName
          );
          return;
        }
      }
      if (this.sandboxErasingActive) {
        const erasedAny = this.sandboxErasedAny;
        const erasedMeters = this.sandboxErasedMeters;
        this.sandboxErasingActive = false;
        this.sandboxErasedAny = false;
        this.sandboxErasedMeters = 0;
        this.controls.enabled = true;
        if (erasedAny) {
          this.hud.showSandboxPanel(
            this.sandbox.brush,
            this.sandbox.getStatsSummary(),
            erasedMeters > 0 ? `已擦除战壕 ${erasedMeters}m` : '已擦除战壕片段',
            this.sandbox.map.defaultPresetName
          );
          return;
        }
      }
      if (this.sandboxBoxErasing) {
        const wasMoved = this.sandboxBoxEraseMoved;
        const startX = this.sandboxBoxEraseStart.x;
        const startY = this.sandboxBoxEraseStart.y;
        this.sandboxBoxErasing = false;
        this.sandboxBoxEraseMoved = false;
        this.rtsMarqueeEl.style.display = 'none';
        this.rtsMarqueeEl.classList.remove('erase-mode');
        this.controls.enabled = true;
        if (wasMoved && this.sandbox.active) {
          const res = this.sandbox.eraseInScreenBox(
            startX,
            startY,
            e.clientX,
            e.clientY,
            this.camera,
            window.innerWidth,
            window.innerHeight
          );
          if (res.count > 0) {
            this.refreshSandboxScene(res.msg);
          } else {
            this.hud.showSandboxPanel(
              this.sandbox.brush,
              this.sandbox.getStatsSummary(),
              res.msg,
              this.sandbox.map.defaultPresetName
            );
          }
          return;
        }
      }
      if (this.ecoDraggingId) {
        this.ecoDraggingId = null;
        this.controls.enabled = true;
        this.refreshDeploymentPanel();
        return;
      }
      if (this.rtsBoxSelecting) {
        const wasMoved = this.rtsBoxMoved;
        const startX = this.rtsBoxStart.x;
        const startY = this.rtsBoxStart.y;
        const additive = this.rtsBoxShift;
        this.rtsBoxSelecting = false;
        this.rtsBoxMoved = false;
        this.rtsMarqueeEl.style.display = 'none';
        this.controls.enabled = true;
        if (wasMoved && this.isRTSEnabled() && !this.inSetupScreen) {
          this.selectUnitsInScreenBox(startX, startY, e.clientX, e.clientY, additive);
          return;
        }
      }
    });
    this.renderer.domElement.addEventListener('pointerup', (e) => {
      const moveDist = Math.hypot(e.clientX - this.pointerDownClient.x, e.clientY - this.pointerDownClient.y);
      if (moveDist > 6) return; // User was orbiting/dragging camera or box-selecting, not clicking!

      // 1. Deployment Phase: Left-click ocean/land to place or move unit; Right-click cancels buy mode!
      if (this.rts.deploymentActive) {
        if (this.ecoDeployActive && e.button === 2 && this.pointerDownClient.button === 2) {
          if (this.ecoPendingBuy) {
            this.ecoPendingBuy = null;
            this.refreshDeploymentPanel();
          }
          return;
        }
        if (e.button === 0 && this.pointerDownClient.button === 0) {
          const hit = this.raycastSeaOrTerrain(e.clientX, e.clientY);
          if (hit) {
            if (this.ecoDeployActive) {
              this.handleEconomyDeployClick(hit, e.clientX, e.clientY);
              return;
            }
            const res = this.rts.tryPlaceSelectedShip(hit.x, hit.z, !this.rts.restrictToFaction);
            if (!res.ok && res.error) {
              this.onlinePanels.showToast(res.error, true);
            } else {
              this.refreshDeploymentPanel();
            }
          }
        }
        return;
      }

      // 2. Sandbox Terrain Sculpting
      if (this.sandbox.active) {
        if (
          e.button === 2 &&
          this.pointerDownClient.button === 2 &&
          this.sandbox.isFreehandTrenchMode() &&
          this.sandbox.hasActiveFreehandDraft()
        ) {
          const res = this.sandbox.finishFreehandDraft();
          if (res.committed) {
            this.amphibious.reloadTrenchLines(this.sandbox.map);
          }
          this.hud.showSandboxPanel(
            this.sandbox.brush,
            this.sandbox.getStatsSummary(),
            res.msg,
            this.sandbox.map.defaultPresetName
          );
          return;
        }
        if (e.button === 0 && this.pointerDownClient.button === 0) {
          const hit = this.raycastSeaOrTerrain(e.clientX, e.clientY);
          if (hit) {
            const msg = this.sandbox.applyClick(hit, e.shiftKey);
            if (this.sandbox.isFreehandTrenchMode()) {
              this.hud.showSandboxPanel(
                this.sandbox.brush,
                this.sandbox.getStatsSummary(),
                msg,
                this.sandbox.map.defaultPresetName
              );
            } else {
              this.refreshSandboxScene(msg);
            }
          }
        }
        return;
      }

      // 3. RTS Mode Right-Click Command (Rusted Warfare-style: Move / Focus-fire / Multi-target Bombing!)
      if (!this.inSetupScreen && this.isRTSEnabled() && e.button === 2 && this.pointerDownClient.button === 2) {
        if (this.rts.selectedUnitIds.size > 0) {
          this.handleRTSRightClick(e.clientX, e.clientY);
        }
        return;
      }

      // 4. Normal Left-Click: RTS selection (when RTS enabled) + Unit Focus Follow
      if (e.button === 0 && this.pointerDownClient.button === 0 && !this.inSetupScreen) {
        if (this.isRTSEnabled()) {
          const allowed = this.getRTSAllowedFleet();
          const clickedUnit = this.pickSelectableUnitAtScreen(e.clientX, e.clientY, allowed);
          if (clickedUnit) {
            this.rts.selectUnit(clickedUnit, e.shiftKey);
            this.rtsBarDirty = false;
            this.refreshRTSBar();
            if (clickedUnit.kind === 'ship') {
              this.focusedShipId = clickedUnit.id;
            }
            this.focusedUnitId = clickedUnit.id;
            return;
          }
          if (!e.shiftKey) {
            this.rts.clearSelection();
            this.rtsBarDirty = false;
            this.refreshRTSBar();
          }
        }
        this.pick3DUnitAtScreen(e.clientX, e.clientY);
      }
    });
    window.addEventListener('pointermove', (e) => {
      if (this.sandboxFreehandActive) {
        const moveDist = Math.hypot(e.clientX - this.pointerDownClient.x, e.clientY - this.pointerDownClient.y);
        if (!this.sandboxFreehandDragged && moveDist > 6) {
          this.sandboxFreehandDragged = true;
        }
        if (this.sandboxFreehandDragged) {
          const hit = this.raycastSeaOrTerrain(e.clientX, e.clientY);
          if (hit) {
            this.sandbox.extendFreehandDrag(hit);
          }
        }
        return;
      }
      if (this.sandboxErasingActive) {
        const moveDist = Math.hypot(e.clientX - this.pointerDownClient.x, e.clientY - this.pointerDownClient.y);
        if (moveDist > 6) {
          const hit = this.raycastSeaOrTerrain(e.clientX, e.clientY);
          if (hit) {
            this.sandbox.updateCursor(hit);
            const res = this.sandbox.eraseTrenchesAtCircle(hit.x, hit.z);
            if (res.changed) {
              this.sandboxErasedAny = true;
              this.sandboxErasedMeters += res.removedMeters;
              this.amphibious.reloadTrenchLines(this.sandbox.map);
            }
          }
        }
        return;
      }
      if (this.sandboxBoxErasing) {
        const dx = e.clientX - this.sandboxBoxEraseStart.x;
        const dy = e.clientY - this.sandboxBoxEraseStart.y;
        if (!this.sandboxBoxEraseMoved && Math.hypot(dx, dy) > 6) {
          this.sandboxBoxEraseMoved = true;
        }
        if (this.sandboxBoxEraseMoved) {
          const left = Math.min(this.sandboxBoxEraseStart.x, e.clientX);
          const top = Math.min(this.sandboxBoxEraseStart.y, e.clientY);
          this.rtsMarqueeEl.classList.add('erase-mode');
          this.rtsMarqueeEl.style.display = 'block';
          this.rtsMarqueeEl.style.left = `${left}px`;
          this.rtsMarqueeEl.style.top = `${top}px`;
          this.rtsMarqueeEl.style.width = `${Math.abs(dx)}px`;
          this.rtsMarqueeEl.style.height = `${Math.abs(dy)}px`;
        }
        return;
      }
      if (this.ecoDraggingId && this.ecoDeployActive) {
        const hit = this.raycastSeaOrTerrain(e.clientX, e.clientY);
        if (hit && isInsideDeploymentZone(this.rts.deployFleet, hit.x, hit.z, this.rts.activeDeployZones)) {
          const isLand = this.terrain.getTerrainHeight(hit.x, hit.z) >= 0.5;
          const sh = this.ecoPlan.ships.find((s) => s.id === this.ecoDraggingId);
          const ash = !sh ? (this.ecoPlan.amphibShips ?? []).find((a) => a.id === this.ecoDraggingId) : undefined;
          if (sh && !isLand) {
            sh.x = Math.round(hit.x);
            sh.z = Math.round(hit.z);
            this.rebuildEcoMarkers();
          } else if (ash && !isLand) {
            ash.x = Math.round(hit.x);
            ash.z = Math.round(hit.z);
            this.rebuildEcoMarkers();
          } else {
            const lu = this.ecoPlan.landUnits.find((l) => l.id === this.ecoDraggingId);
            if (lu && isLand) {
              lu.x = Math.round(hit.x);
              lu.z = Math.round(hit.z);
              this.rebuildEcoMarkers();
            }
          }
        }
        return;
      }
      if (!this.rtsBoxSelecting) return;
      const dx = e.clientX - this.rtsBoxStart.x;
      const dy = e.clientY - this.rtsBoxStart.y;
      if (!this.rtsBoxMoved && Math.hypot(dx, dy) > 6) {
        this.rtsBoxMoved = true;
      }
      if (this.rtsBoxMoved) {
        const left = Math.min(this.rtsBoxStart.x, e.clientX);
        const top = Math.min(this.rtsBoxStart.y, e.clientY);
        const width = Math.abs(dx);
        const height = Math.abs(dy);
        this.rtsMarqueeEl.style.display = 'block';
        this.rtsMarqueeEl.style.left = `${left}px`;
        this.rtsMarqueeEl.style.top = `${top}px`;
        this.rtsMarqueeEl.style.width = `${width}px`;
        this.rtsMarqueeEl.style.height = `${height}px`;
      }
    });
    this.renderer.domElement.addEventListener('pointermove', (e) => {
      this.pointerScreen.x = e.clientX;
      this.pointerScreen.y = e.clientY;
      this.pointerScreen.inside = true;
      this.pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      if (this.sandbox.active) {
        const hit = this.raycastSeaOrTerrain(e.clientX, e.clientY);
        this.sandbox.updateCursor(hit);
      }
    });
    this.renderer.domElement.addEventListener('pointerleave', () => {
      this.pointerScreen.inside = false;
      this.hud.hideRangeTooltip();
    });
    this.renderer.domElement.addEventListener(
      'wheel',
      (e) => {
        if (this.sandbox.isTrenchBrushEraserActive() && e.shiftKey) {
          e.preventDefault();
          e.stopPropagation();
          const delta = e.deltaY < 0 ? 2 : -2;
          const rad = this.sandbox.adjustEraserRadius(delta);
          this.hud.showSandboxPanel(
            this.sandbox.brush,
            this.sandbox.getStatsSummary(),
            `橡皮擦半径：${rad}m`,
            this.sandbox.map.defaultPresetName
          );
          return;
        }
        if (this.sandbox.isContourModeActive() && e.shiftKey) {
          e.preventDefault();
          e.stopPropagation();
          const delta = e.deltaY < 0 ? 15 : -15;
          const arc = this.sandbox.adjustContourArc(delta);
          this.hud.showSandboxPanel(
            this.sandbox.brush,
            this.sandbox.getStatsSummary(),
            `等高线弧度：${arc}°`,
            this.sandbox.map.defaultPresetName
          );
        }
      },
      { passive: false, capture: true }
    );
    window.addEventListener('keydown', (e) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
      ) {
        return;
      }
      if (this.sandbox.isFreehandTrenchMode() && this.sandbox.hasActiveFreehandDraft()) {
        if (e.key === 'Enter') {
          const res = this.sandbox.finishFreehandDraft();
          if (res.committed) {
            this.amphibious.reloadTrenchLines(this.sandbox.map);
          }
          this.hud.showSandboxPanel(
            this.sandbox.brush,
            this.sandbox.getStatsSummary(),
            res.msg,
            this.sandbox.map.defaultPresetName
          );
          return;
        }
        if (e.key === 'Escape') {
          this.sandbox.clearFreehandPreview();
          this.hud.showSandboxPanel(
            this.sandbox.brush,
            this.sandbox.getStatsSummary(),
            '已取消战壕绘制',
            this.sandbox.map.defaultPresetName
          );
          return;
        }
      }
      if (this.sandbox.isTrenchBrushEraserActive()) {
        if (e.key === '[' || e.key === ']') {
          const rad = this.sandbox.adjustEraserRadius(e.key === '[' ? -2 : 2);
          this.hud.showSandboxPanel(
            this.sandbox.brush,
            this.sandbox.getStatsSummary(),
            `橡皮擦半径：${rad}m`,
            this.sandbox.map.defaultPresetName
          );
          return;
        }
      }
      if (this.sandbox.isContourModeActive()) {
        if (e.key === '[' || e.key === ']') {
          const arc = this.sandbox.adjustContourArc(e.key === '[' ? -15 : 15);
          this.hud.showSandboxPanel(
            this.sandbox.brush,
            this.sandbox.getStatsSummary(),
            `等高线弧度：${arc}°`,
            this.sandbox.map.defaultPresetName
          );
          return;
        }
        if (e.key === '-' || e.key === '=' || e.key === '+') {
          const sp = this.sandbox.adjustContourSpacing(e.key === '-' ? -0.05 : 0.05);
          this.hud.showSandboxPanel(
            this.sandbox.brush,
            this.sandbox.getStatsSummary(),
            `间距系数：${sp.toFixed(2)}`,
            this.sandbox.map.defaultPresetName
          );
          return;
        }
      }
      if (this.rts.deploymentActive) {
        if (e.key === 'Escape' && this.ecoDeployActive && this.ecoPendingBuy) {
          this.ecoPendingBuy = null;
          this.refreshDeploymentPanel();
          return;
        }
        if (e.key === 'q' || e.key === 'Q') {
          if (this.ecoDeployActive) {
            const sh = this.ecoPlan.ships.find((s) => s.id === this.ecoSelectedId);
            if (sh) sh.heading -= Math.PI / 12;
            const lu = this.ecoPlan.landUnits.find((l) => l.id === this.ecoSelectedId);
            if (lu) lu.heading -= Math.PI / 12;
            this.rebuildEcoMarkers();
          } else {
            this.rts.rotateSelectedShip(-Math.PI / 12, !this.rts.restrictToFaction);
            this.refreshDeploymentPanel();
          }
        } else if (e.key === 'e' || e.key === 'E') {
          if (this.ecoDeployActive) {
            const sh = this.ecoPlan.ships.find((s) => s.id === this.ecoSelectedId);
            if (sh) sh.heading += Math.PI / 12;
            const lu = this.ecoPlan.landUnits.find((l) => l.id === this.ecoSelectedId);
            if (lu) lu.heading += Math.PI / 12;
            this.rebuildEcoMarkers();
          } else {
            this.rts.rotateSelectedShip(Math.PI / 12, !this.rts.restrictToFaction);
            this.refreshDeploymentPanel();
          }
        }
        return;
      }
      if (this.inSetupScreen) return;
      if (e.key === 'r' || e.key === 'R') {
        this.startNewBattle();
      } else if (e.key === 'x' || e.key === 'X') {
        this.toggleXRay();
      } else if (e.key === 'h' || e.key === 'H') {
        this.hud.toggleUIHidden();
      } else if ((e.key === 'a' || e.key === 'A') && this.isRTSEnabled()) {
        this.rts.selectAllUnits(this.getAllSelectableUnits(), this.getRTSAllowedFleet());
        this.rtsBarDirty = false;
        this.refreshRTSBar();
      } else if ((e.key === 's' || e.key === 'S') && this.isRTSEnabled()) {
        this.issueRTSOrder({ kind: 'stop' });
      } else if (e.key === 'Escape' && this.isRTSEnabled()) {
        this.rts.clearSelection();
        this.rtsBarDirty = false;
        this.refreshRTSBar();
      } else if ((e.key === 'd' || e.key === 'D') && this.isRTSEnabled()) {
        this.deployFromSelectedAmphibShips();
      } else if (e.key === ' ') {
        e.preventDefault();
        this.paused = !this.paused;
        this.hud.setPaused(this.paused);
      }
    });

    // Spawn showcase fleet in 3D background & immediately display the《舰队对决》Main Menu
    this.startNewBattle(false, true).then(() => {
      this.animate();
    });
  }

  private enterMainMenu(): void {
    this.leaveOnlineRoom();
    if (this.rts.deploymentActive) {
      this.rts.exitDeployment();
      this.onlinePanels.hideDeploymentPanel();
    }
    if (this.sandbox.active) {
      this.sandbox.setActive(false);
      this.hud.hideSandboxPanel();
    }
    if (this.xrayMode) {
      this.toggleXRay();
    }
    this.hud.hideModal();
    this.inMainMenu = true;
    this.inSetupScreen = true;
    this.paused = true;
    this.hud.setPaused(true);
    this.hud.setMainMenuMode(true);
    this.cameraMode = 'cinematic';
    this.hud.setActiveCamera('cinematic');
    this.refreshRTSBar();
    this.onlinePanels.openMainMenu();
  }

  private fetchPresetByCode = async (code: string): Promise<{ name: string; config: BattleConfig }> => {
    const rec = await this.serverClient.fetchExportByCode(code);
    const payload = JSON.parse(rec.payloadJson) as SavedConfigPayload;
    const cfg = extractPresetConfig(payload);
    if (!cfg) {
      throw new Error('该存档码不包含战场预设');
    }
    return { name: rec.title || payload.presetName || rec.code, config: cfg };
  };

  private openPresetEditor(opts: {
    title?: string;
    subtitle?: string;
    initialName: string;
    initialConfig: BattleConfig;
    applyLabel?: string;
    onApply: (name: string, cfg: BattleConfig) => void;
    onCancel: () => void;
  }): void {
    this.hud.showPresetModal({
      title: opts.title,
      subtitle: opts.subtitle,
      initialName: opts.initialName,
      initialConfig: opts.initialConfig,
      defaultConfig: this.defaultLoadedConfig,
      applyLabel: opts.applyLabel,
      isLoggedIn: this.serverClient.isLoggedIn(),
      onSaveToCloud: async (name, cfg) => {
        await this.serverClient.createServerSave(name, 'preset', '', buildPresetPayload(name, cfg));
        this.syncAccountBadge();
      },
      onCreateExportCode: async (name, cfg) => {
        const rec = await this.serverClient.createExportCode(name, 'preset', '', buildPresetPayload(name, cfg));
        return rec.code;
      },
      onFetchExportCode: this.fetchPresetByCode,
      onApply: opts.onApply,
      onCancel: opts.onCancel,
    });
  }

  private openGlobalConfigModal(returnTo: 'menu' | 'setup' | 'battle'): void {
    this.inSetupScreen = true;
    this.paused = true;
    this.hud.setPaused(true);

    const finish = (applyRestart: boolean) => {
      if (returnTo === 'menu') {
        this.onlinePanels.openMainMenu();
      } else if (returnTo === 'setup') {
        this.openFleetSetupModal();
      } else if (applyRestart) {
        this.inSetupScreen = false;
        this.startNewBattle();
      } else {
        this.inSetupScreen = false;
        this.paused = false;
        this.hud.setPaused(false);
      }
    };

    this.openPresetEditor({
      initialName: this.currentPresetName,
      initialConfig: this.battleConfig,
      applyLabel: returnTo === 'menu' ? '✅ 设为当前预设' : '✅ 应用预设',
      onApply: (name, updatedCfg) => {
        this.currentPresetName = name;
        this.userConfigOverride = JSON.parse(JSON.stringify(updatedCfg));
        this.battleConfig = this.userConfigOverride!;
        if (returnTo === 'menu') {
          this.onlinePanels.showToast(`✅ 已选中战场预设「${name}」`);
        }
        finish(true);
      },
      onCancel: () => {
        finish(false);
      },
    });
  }

  private openFleetSetupModal(): void {
    const sbPreset =
      this.sandbox.map.defaultPreset && typeof this.sandbox.map.defaultPreset === 'object'
        ? {
            name: this.sandbox.map.defaultPresetName || `${this.sandbox.map.name || '自定义地图'}默认预设`,
            config: JSON.parse(JSON.stringify(this.sandbox.map.defaultPreset)) as BattleConfig,
          }
        : null;
    this.hud.showFleetSetupModal(
      this.currentRoster,
      this.battleConfig.simulation.maxShipsPerFleet,
      this.currentMapId,
      {
        min: this.battleConfig.simulation.startDistanceMin,
        max: this.battleConfig.simulation.startDistanceMax,
      },
      this.battleConfig,
      this.currentShipOverrides,
      this.currentAirfieldOverrides,
      {
        activePresetName: this.currentPresetName,
        defaultConfig: this.defaultLoadedConfig,
        sandboxMapPreset: sbPreset,
        onFetchPresetByCode: this.fetchPresetByCode,
        onOpenCustomPresetEditor: (curName, curCfg, onDone, onBack) => {
          this.openPresetEditor({
            initialName: curName,
            initialConfig: curCfg,
            onApply: (name, cfg) => {
              this.currentPresetName = name;
              this.userConfigOverride = JSON.parse(JSON.stringify(cfg));
              this.battleConfig = this.userConfigOverride!;
              onDone(name, cfg);
            },
            onCancel: onBack,
          });
        },
      }
    );
  }

  private toggleXRay(): void {
    this.xrayMode = !this.xrayMode;
    this.hud.setXRayActive(this.xrayMode);
    for (const s of this.allShips) s.setXRayMode(this.xrayMode);
    this.airWing.setXRayMode(this.xrayMode);
    this.amphibious.setXRayMode(this.xrayMode);
  }

  private addLog = (entry: BattleLogEntry): void => {
    this.logs.push(entry);
    if (this.logs.length > 140) {
      this.logs.shift();
    }
  };

  public async startNewBattle(openSetupOverlay = false, showMainMenu = false): Promise<void> {
    this.defaultLoadedConfig = await loadBattleConfig();
    this.battleConfig = this.userConfigOverride ?? this.defaultLoadedConfig;
    setBallisticGravity(this.battleConfig.simulation.gravity);

    // Cleanup old ships & projectiles
    for (const s of this.allShips) this.scene.remove(s.model.root);
    for (const p of this.projectiles) this.scene.remove(p.mesh);
    this.teamA = [];
    this.teamB = [];
    this.allShips = [];
    this.shipById.clear();
    this.projectiles.length = 0;
    this.collisionCooldowns.clear();
    this.effects.clear();
    this.airWing.clear();
    this.logs.length = 0;
    this.hud.hideModal();
    if (!showMainMenu) {
      this.onlinePanels.closeModal();
    }

    const mapCfg = this.currentMapId === 'sandbox' ? this.sandbox.map : getMapConfig(this.currentMapId);
    // Strictly honor presetShips placed in the Sandbox Map Editor (0 placed = 0 spawned, never fall back to demo roster!)
    if (
      mapCfg.id === 'sandbox' &&
      this.currentGameMode === 'sandbox' &&
      !showMainMenu &&
      !this.activeBattlePlans &&
      !this.customDeployments
    ) {
      const pAll = mapCfg.presetShips ?? [];
      const pA = pAll.filter((p) => p.fleet === 'teamA');
      const pB = pAll.filter((p) => p.fleet === 'teamB');
      this.currentRoster = {
        teamA: pA.map((p) => p.classId),
        teamB: pB.map((p) => p.classId),
      };
      this.customDeployments = {
        teamA: pA.map((p, idx) => ({ rosterIdx: idx, classId: p.classId, x: p.x, z: p.z, heading: p.heading })),
        teamB: pB.map((p, idx) => ({ rosterIdx: idx, classId: p.classId, x: p.x, z: p.z, heading: p.heading })),
      };
    }
    const activePVPLimits =
      this.currentGameMode === 'pvp'
        ? this.onlineRoomState?.limits ?? this.serverClient.getCachedLimits()
        : null;
    this.sandbox.setActive(false);
    this.hud.hideSandboxPanel();
    this.terrain.loadMap(mapCfg);
    this.amphibious.loadMap(mapCfg, this.battleConfig, this.currentAirfieldOverrides, activePVPLimits);

    this.battleTime = 0;
    this.continueUntilSunkMode = false;
    this.missionKillModalShown = false;
    this.finalSunkTriggered = false;
    this.finalModalDelay = 0;
    this.finalModalShown = false;
    this.winnerFleet = null;
    this.inMainMenu = showMainMenu;
    this.inSetupScreen = openSetupOverlay || showMainMenu;
    this.paused = openSetupOverlay || showMainMenu;
    this.hud.setPaused(this.paused);
    this.hud.setMainMenuMode(showMainMenu);

    // User-configurable initial engagement distance (exact when min === max, randomized inside [min, max] otherwise!)
    const minD = Math.max(800, this.battleConfig.simulation.startDistanceMin);
    const maxD = Math.max(minD, this.battleConfig.simulation.startDistanceMax);
    const configuredDist = minD === maxD ? minD : minD + Math.random() * (maxD - minD);
    const startDist = configuredDist;
    const axisAngle = mapCfg.isAmphibious ? 0 : Math.random() * Math.PI * 2;
    const dirX = Math.cos(axisAngle);
    const dirZ = Math.sin(axisAngle);
    const perpX = -dirZ;
    const perpZ = dirX;
    const halfD = startDist * 0.5;
    const sideSign = Math.random() < 0.5 ? 1 : -1;
    const islandObs = this.terrain.getIslandObstacles();

    // Auto-expand effective arena radius if user configured a large initial engagement distance!
    const effectiveArenaRadius = Math.max(
      this.battleConfig.ai.arenaRadius,
      Math.round(startDist * 0.72 + 1500)
    );
    const runtimeBattleCfg: BattleConfig =
      effectiveArenaRadius !== this.battleConfig.ai.arenaRadius
        ? {
            ...this.battleConfig,
            ai: {
              ...this.battleConfig.ai,
              arenaRadius: effectiveArenaRadius,
            },
          }
        : this.battleConfig;

    // For amphibious maps with fixed fleetSpawns, optionally rescale spawn separation along their axis when user changes start distance!
    const scaledFleetSpawns: Partial<Record<FleetSide, { x: number; z: number; heading: number }>> = {};
    if (mapCfg.fleetSpawns?.teamA && mapCfg.fleetSpawns?.teamB) {
      const a = mapCfg.fleetSpawns.teamA;
      const b = mapCfg.fleetSpawns.teamB;
      const midX = (a.x + b.x) * 0.5;
      const midZ = (a.z + b.z) * 0.5;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const curD = Math.max(1, Math.hypot(dx, dz));
      const nx = dx / curD;
      const nz = dz / curD;
      const targetHalf = startDist * 0.5;
      scaledFleetSpawns.teamA = { x: midX - nx * targetHalf, z: midZ - nz * targetHalf, heading: a.heading };
      scaledFleetSpawns.teamB = { x: midX + nx * targetHalf, z: midZ + nz * targetHalf, heading: b.heading };
    } else if (mapCfg.fleetSpawns?.teamA) {
      const a = mapCfg.fleetSpawns.teamA;
      const d0 = Math.max(1, Math.hypot(a.x, a.z));
      const targetR = Math.max(1200, startDist * 0.65);
      scaledFleetSpawns.teamA = { x: (a.x / d0) * targetR, z: (a.z / d0) * targetR, heading: a.heading };
    } else if (mapCfg.fleetSpawns?.teamB) {
      scaledFleetSpawns.teamB = { ...mapCfg.fleetSpawns.teamB };
    }

    const pushOutOfIslands = (x: number, z: number): [number, number] => {
      let cx = x;
      let cz = z;
      for (const isl of islandObs) {
        const dx = cx - isl.x;
        const dz = cz - isl.z;
        const d = Math.hypot(dx, dz);
        const safe = isl.radius + 320;
        if (d < safe) {
          const ang = d > 1 ? Math.atan2(dz, dx) : Math.PI;
          cx = isl.x + Math.cos(ang) * safe;
          cz = isl.z + Math.sin(ang) * safe;
        }
      }
      return [cx, cz];
    };

    this.commanderA = new FleetCommander('teamA', runtimeBattleCfg.ai);
    this.commanderB = new FleetCommander('teamB', runtimeBattleCfg.ai);

    // Spawn both fleets in authentic Single-Column Line-of-Battle (单纵阵战列线) formations!
    const catOf = (cid: string) => SHIP_CATALOG.find((m) => m.classId === cid)?.category ?? 'BB';
    const spawnFleet = (fleet: FleetSide, classIds: FleetRosterConfig['teamA'], sign: number) => {
      const list: Battleship[] = [];
      // Heavy line ships first (BB/BC), cruisers next (CA/CL), carriers (CV) sheltered deep astern, escorts (DD/TB) on flank
      // Preserve original roster slot index so per-ship custom overrides always map to the exact ship configured!
      const sorted = classIds
        .map((cid, rosterIdx) => ({ cid, rosterIdx }))
        .sort((a, b) => {
          const rank = (c: string) => {
            const cat = catOf(c);
            if (cat === 'BB' || cat === 'BC') return 0;
            if (cat === 'CA' || cat === 'CL') return 1;
            if (cat === 'CV') return 2;
            return 3;
          };
          return rank(a.cid) - rank(b.cid);
        });

      const customSpawn = scaledFleetSpawns[fleet];
      const lineHeading = customSpawn
        ? customSpawn.heading
        : Math.atan2(perpX * sideSign, perpZ * sideSign) + sign * 0.14;
      const lineFwdX = Math.sin(lineHeading);
      const lineFwdZ = Math.cos(lineHeading);
      const lineRightX = lineFwdZ;
      const lineRightZ = -lineFwdX;

      let lineIdx = 0;
      let carrierIdx = 0;
      let escortIdx = 0;
      const columnSpacing = 365;
      const hasNonCarriers = sorted.some((entry) => catOf(entry.cid) !== 'CV');
      const allEscorts = sorted.every((entry) => {
        const cat = catOf(entry.cid);
        return cat === 'DD' || cat === 'TB';
      });

      sorted.forEach(({ cid, rosterIdx }, idx) => {
        const ovKey = `${fleet}:${rosterIdx}:${cid}`;
        const override = this.currentShipOverrides[ovKey];
        const cfg = createShipConfig(cid, fleet, idx, runtimeBattleCfg, override);
        // Enforce PVP room aircraft hangar ceiling if active (0 = aviation disabled!)
        if (cfg.airWing && activePVPLimits) {
          const airAllowed =
            !activePVPLimits.allowedUnitTypes || activePVPLimits.allowedUnitTypes.includes('aircraft');
          const airCap = airAllowed ? activePVPLimits.maxPerUnitType?.['aircraft'] ?? Infinity : 0;
          if (Number.isFinite(airCap)) {
            const totalCur =
              cfg.airWing.fighterReserve +
              (cfg.airWing.diveBomberReserve ?? 0) +
              (cfg.airWing.torpBomberReserve ?? 0);
            if (totalCur > airCap) {
              const ratio = totalCur > 0 ? airCap / totalCur : 0;
              cfg.airWing.fighterReserve = Math.floor(cfg.airWing.fighterReserve * ratio);
              cfg.airWing.diveBomberReserve = Math.floor((cfg.airWing.diveBomberReserve ?? 0) * ratio);
              cfg.airWing.torpBomberReserve = Math.floor((cfg.airWing.torpBomberReserve ?? 0) * ratio);
              cfg.airWing.totalAircraft =
                (cfg.airWing.diveBomberReserve ?? 0) + (cfg.airWing.torpBomberReserve ?? 0);
            }
          }
        }
        const ship = new Battleship(cfg, runtimeBattleCfg);
        const isEscort = cfg.category === 'DD' || cfg.category === 'TB';
        const isCarrier = cfg.category === 'CV';

        let x: number;
        let z: number;
        const anchorX = customSpawn ? customSpawn.x : sign * dirX * halfD;
        const anchorZ = customSpawn ? customSpawn.z : sign * dirZ * halfD;

        if (isCarrier && hasNonCarriers) {
          // Place carriers deep behind friendly battle line (~650m further from enemy guns!)
          const asternDist = carrierIdx * 420 + 120;
          let awayX = sign * dirX;
          let awayZ = sign * dirZ;
          if (customSpawn) {
            const dFromOrigin = Math.hypot(customSpawn.x, customSpawn.z);
            if (dFromOrigin > 1) {
              awayX = customSpawn.x / dFromOrigin;
              awayZ = customSpawn.z / dFromOrigin;
            }
          }
          x = anchorX + awayX * 650 - lineFwdX * asternDist;
          z = anchorZ + awayZ * 650 - lineFwdZ * asternDist;
          carrierIdx++;
        } else if (!isEscort || allEscorts) {
          const asternDist = lineIdx * columnSpacing;
          x = anchorX - lineFwdX * asternDist;
          z = anchorZ - lineFwdZ * asternDist;
          lineIdx++;
        } else {
          const flankDir = -sign;
          const asternDist = (escortIdx - 0.5) * 280;
          x = anchorX + lineRightX * flankDir * 240 - lineFwdX * asternDist;
          z = anchorZ + lineRightZ * flankDir * 240 - lineFwdZ * asternDist;
          escortIdx++;
        }

        const customList = this.customDeployments?.[fleet];
        const customPose = customList?.find((p) => p.rosterIdx === rosterIdx && p.classId === cid) ?? customList?.[idx];
        if (customPose) {
          const [safeX, safeZ] = pushOutOfIslands(customPose.x, customPose.z);
          ship.setInitialTransform(safeX, safeZ, customPose.heading);
        } else {
          const [safeX, safeZ] = pushOutOfIslands(x, z);
          ship.setInitialTransform(safeX, safeZ, lineHeading);
        }
        ship.setRangeRingsVisible(this.showRangeRings);
        ship.setXRayMode(this.xrayMode);

        // Apply exact economy-purchased carrier aircraft loadout using original rosterIdx (NOT sorted idx!)
        const ecoPlan = this.activeBattlePlans?.[fleet];
        const ecoShipEntry = ecoPlan?.ships[rosterIdx];
        if (ecoShipEntry && ship.config.airWing) {
          const lo = ecoShipEntry.aircraftLoadout ?? [];
          let f = 0;
          let d = 0;
          let t = 0;
          for (const item of lo) {
            if (item.count <= 0) continue;
            const m = getAircraftModel(item.modelId);
            if (m.role === 'fighter') {
              f += item.count;
              ship.config.airWing.fighterModelId = m.id;
              ship.config.airWing.fighterName = m.nameCn;
            } else if (m.role === 'dive_bomber') {
              d += item.count;
              ship.config.airWing.diveBomberModelId = m.id;
              ship.config.airWing.diveBomberName = m.nameCn;
            } else {
              t += item.count;
              ship.config.airWing.torpBomberModelId = m.id;
              ship.config.airWing.torpBomberName = m.nameCn;
            }
          }
          ship.fighterReserve = f;
          ship.diveBomberReserve = d;
          ship.torpBomberReserve = t;
          ship.aircraftReserve = d + t;
          ship.config.airWing.fighterReserve = f;
          ship.config.airWing.diveBomberReserve = d;
          ship.config.airWing.torpBomberReserve = t;
          ship.config.airWing.totalAircraft = d + t;
        }

        this.scene.add(ship.model.root);
        list.push(ship);
        this.allShips.push(ship);
        this.shipById.set(cfg.id, ship);
      });
      return list;
    };

    this.teamA = spawnFleet('teamA', this.currentRoster.teamA, -1);
    this.teamB = spawnFleet('teamB', this.currentRoster.teamB, 1);

    // Spawn purchased land units, fortifications, coastal batteries, airfields & amphibious carrier ships!
    if (this.activeBattlePlans) {
      this.amphibious.disableAutoWaves = true;
      for (const lu of this.activeBattlePlans.teamA.landUnits) {
        this.amphibious.spawnDeployedLandUnit(lu, 'teamA');
      }
      for (const lu of this.activeBattlePlans.teamB.landUnits) {
        this.amphibious.spawnDeployedLandUnit(lu, 'teamB');
      }
      for (const as of this.activeBattlePlans.teamA.amphibShips ?? []) {
        this.amphibious.spawnAmphibiousShip(as, 'teamA');
      }
      for (const as of this.activeBattlePlans.teamB.amphibShips ?? []) {
        this.amphibious.spawnAmphibiousShip(as, 'teamB');
      }
      this.activeBattlePlans = null;
    }

    const initSum = this.amphibious.getSummary();
    this.battleInitialFlags = {
      teamA: initSum.capturePoints.filter((cp) => cp.owner === 'teamA').length,
      teamB: initSum.capturePoints.filter((cp) => cp.owner === 'teamB').length,
    };

    this.focusedShipId = this.teamA[0]?.config.id ?? this.teamB[0]?.config.id ?? null;
    this.focusedUnitId = this.focusedShipId;
    this.hud.setFocusedUnitBanner(null);

    this.addLog({
      time: 0,
      severity: 'info',
      text:
        mapCfg.id === 'midway'
          ? `✈ 【中途岛海战 (1942)】打响！红方 ${this.teamA.length} 艘(+中途岛东岛机场) vs 蓝方 ${this.teamB.length} 艘，初始交战距离 ${Math.round(startDist)} m，双方航母大编队升空决战！`
          : mapCfg.isAmphibious
          ? `🏝 【${mapCfg.name}】两栖登陆战役打响！红方舰队 ${this.teamA.length} 艘发起抢滩登陆（设定初始交战距离 ${Math.round(startDist)} m）！`
          : `⚔ 舰队遭遇战打响！红方 ${this.teamA.length} 艘 vs 蓝方 ${this.teamB.length} 艘，初始交战距离 ${Math.round(startDist)} m。`,
    });

    const { mid, span } = this.computeFleetBounds();
    const overviewOffset = this.computeOverviewDistance(span);
    this.controls.target.copy(mid);
    this.camera.position
      .copy(mid)
      .add(new THREE.Vector3(perpX * overviewOffset.dist, overviewOffset.height, perpZ * overviewOffset.dist));
    this.camera.lookAt(mid);
    this.cameraMode = showMainMenu ? 'cinematic' : 'overview';
    this.hud.setActiveCamera(this.cameraMode);
    this.hud.update(
      this.teamA,
      this.teamB,
      this.focusedShipId,
      0,
      this.logs,
      this.continueUntilSunkMode,
      this.tacticTextA,
      this.tacticTextB,
      this.amphibious.getSummary()
    );
    this.initialized = true;

    if (showMainMenu) {
      this.onlinePanels.openMainMenu();
    } else if (openSetupOverlay) {
      this.openFleetSetupModal();
    }
  }

  private pickTargetFor(ship: Battleship): Battleship | null {
    const enemies = ship.config.fleet === 'teamA' ? this.teamB : this.teamA;
    // Honor player's manual RTS focus-fire / carrier strike target first if still afloat!
    if (ship.rtsAttackTargetId) {
      const manualTarget = enemies.find((e) => e.config.id === ship.rtsAttackTargetId && !e.isSinking());
      if (manualTarget) return manualTarget;
      ship.rtsAttackTargetId = null;
    }
    // Mission-killed ships NEVER lose aggro! Only a minor 180m tie-breaker favors active threats at equal range.
    // Carriers historically prioritize enemy Carriers (CV) and capital ships (BB/BC) over screening destroyers!
    const isCarrier = ship.config.category === 'CV';
    let best: Battleship | null = null;
    let bestScore = Infinity;

    for (const e of enemies) {
      if (e.isSinking()) continue;
      const dist = ship.position.distanceTo(e.position);
      const tieBreaker = e.statusState === 'mission_kill' ? 180 : 0;
      let priorityBonus = 0;
      if (isCarrier) {
        if (e.config.category === 'CV') priorityBonus = -1650;
        else if (e.config.category === 'BB' || e.config.category === 'BC') priorityBonus = -550;
      }
      const score = dist + tieBreaker + priorityBonus;
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }

  private stepSimulation(dt: number): void {
    this.battleTime += dt;
    const getWave = (x: number, z: number, t: number) => this.ocean.getWaveHeight(x, z, t);

    // 1. Fleet Admirals compute Line-of-Battle & Crossing-the-T orders!
    const onTCross = (fleetName: string) => {
      this.addLog({
        time: this.battleTime,
        severity: 'info',
        text: `⚓ ${fleetName} 战列线成功抢占 T 字有利阵位，全舰舷侧齐射压制敌方先导舰！`,
      });
    };
    const stateA = this.commanderA.computeOrders(dt, this.battleTime, this.teamA, this.teamB, onTCross);
    const stateB = this.commanderB.computeOrders(dt, this.battleTime, this.teamB, this.teamA, onTCross);
    this.tacticTextA = stateA.tacticSummary;
    this.tacticTextB = stateB.tacticSummary;

    // Include ALL floating ships (including stationary mission-killed ships!) in predictive CPA collision avoidance
    const obstacles = this.allShips
      .filter((s) => !s.isSinking())
      .map((s) => ({
        id: s.config.id,
        position: s.position,
        velocity: s.velocity,
        length: s.config.length,
        isDisabled: s.statusState === 'mission_kill',
      }));

    const islandObstacles = this.terrain.getIslandObstacles();
    const coastalThreatA = this.amphibious.getCoastalThreatInfo('teamA');
    const coastalThreatB = this.amphibious.getCoastalThreatInfo('teamB');

    for (const ship of this.allShips) {
      const target = this.pickTargetFor(ship);
      const gunCap = ship.getMainGunCapability();
      const groundTarget = this.amphibious.getNearestEnemyGroundTarget(
        ship.config.fleet,
        ship.position,
        gunCap.maxRange > 0 ? gunCap.maxRange : undefined
      );
      const coastalThreat = ship.config.fleet === 'teamA' ? coastalThreatA : coastalThreatB;
      const fleetOrder =
        ship.config.fleet === 'teamA'
          ? stateA.orders.get(ship.config.id)
          : stateB.orders.get(ship.config.id);

      const activeAirborne = this.airWing.getActiveCountForCarrier(ship.config.id);
      const ev = ship.update(
        dt,
        this.battleTime,
        target,
        obstacles,
        fleetOrder,
        getWave,
        this.addLog,
        activeAirborne,
        islandObstacles,
        groundTarget,
        coastalThreat
      );

      // Carrier Strike & Fighter CAP Launches (strikes enemy ships OR island bunkers/airfields!)
      if (ship.config.airWing) {
        if (target || groundTarget) {
          const activeStrike = this.airWing.getActiveStrikeCountForCarrier(ship.config.id);
          const wave = ship.tryLaunchAirWave(
            dt,
            target ?? (groundTarget ? ({ position: groundTarget.position, isSinking: () => false } as Battleship) : null),
            activeStrike
          );
          if (wave) {
            if (!target && groundTarget) {
              // Island-assault wave: run pre-launch Task & Loadout Allocator (clustering, reservation, loadout solver, SEAD sequencing!)
              const snapshots = this.amphibious.getEnemyShoreTargetSnapshots(ship.config.fleet);
              const curFighters = this.airWing.getActiveFightersForCarrier(ship.config.id);
              const escortCnt = ship.tryLaunchEscortFighters(curFighters, 3);
              const diveCnt = wave.role === 'dive_bomber' ? wave.count : Math.max(0, Math.ceil(wave.count * 0.6));
              const torpCnt = Math.max(0, wave.count - diveCnt);
              const wavePlan = planCarrierIslandWave(snapshots, {
                carrierPos: ship.position,
                availableDiveBombers: diveCnt,
                availableTorpBombers: torpCnt,
                availableFighters: escortCnt,
                maxDeckSlots: wave.count + escortCnt,
              });
              this.airWing.launchPlannedIslandWave(ship, wavePlan, this.battleTime, this.addLog);
            } else {
              const strikeSquadId = this.airWing.launchSquadron(
                ship,
                target,
                target ? wave.role : 'dive_bomber',
                wave.count,
                this.battleTime,
                this.addLog,
                null,
                { mission: 'strike' }
              );
              // Launch coordinated escort fighters with the strike package (protect bombers & suppress target AA!)
              const curFighters = this.airWing.getActiveFightersForCarrier(ship.config.id);
              const escortCnt = ship.tryLaunchEscortFighters(curFighters, 3);
              if (escortCnt > 0 && strikeSquadId > 0) {
                this.airWing.launchSquadron(
                  ship,
                  target,
                  'fighter',
                  escortCnt,
                  this.battleTime,
                  this.addLog,
                  null,
                  { mission: 'escort', escortSquadronId: strikeSquadId }
                );
              }
            }
          }
        }
        const activeFighters = this.airWing.getActiveFightersForCarrier(ship.config.id);
        const capCount = ship.tryLaunchFighterCAP(dt, activeFighters);
        if (capCount > 0) {
          this.airWing.launchSquadron(ship, null, 'fighter', capCount, this.battleTime, this.addLog);
        }
      }

      for (const f of ev.firedShells) {
        this.spawnProjectile(ship, f.muzzlePos, f.velocity, f.turret.spec);
      }

      if (ev.boilerExplosionPos) {
        this.effects.spawnBoilerExplosion(ev.boilerExplosionPos);
      }
      if (ev.detonationPos) {
        this.effects.spawnMagazineDetonation(ev.detonationPos, ship.config.length);
      }
      if (ev.emitSinkingFx) {
        this.effects.spawnSinkingFX(ship.position, ship.config.beam);
      }

      // Wakes, funnel smoke, and active compartment fire plumes
      if (ship.consumeWakeInterval(dt)) {
        const sternWorld = new THREE.Vector3(0, 0, -ship.config.length * 0.45).applyMatrix4(ship.model.root.matrixWorld);
        this.effects.spawnWake(sternWorld, ship.config.beam);
      }

      if (ship.consumeSmokeInterval(dt)) {
        if (!ship.isSinking()) {
          for (const tip of ship.model.funnelTips) {
            const worldTip = tip.clone().applyMatrix4(ship.model.hullGroup.matrixWorld);
            this.effects.spawnFunnelSmoke(worldTip, ship.velocity);
          }
        }
        for (const comp of ship.damage.compartments) {
          if (comp.fireIntensity > 0.08) {
            const fireLocal = new THREE.Vector3(
              comp.center.x,
              Math.max(ship.config.freeboard + 1.2, comp.localBox.maxY),
              comp.center.z
            );
            const fireWorld = fireLocal.applyMatrix4(ship.model.hullGroup.matrixWorld);
            this.effects.spawnFirePlume(fireWorld);
          }
        }
      }
    }

    // Physical Ship-to-Ship Collision Solver (displacement mass ratio + armor ratio + collision damage!)
    for (const [key, cd] of this.collisionCooldowns.entries()) {
      if (cd - dt <= 0) this.collisionCooldowns.delete(key);
      else this.collisionCooldowns.set(key, cd - dt);
    }

    for (let i = 0; i < this.allShips.length; i++) {
      const a = this.allShips[i];
      if (a.isSinking()) continue;
      for (let j = i + 1; j < this.allShips.length; j++) {
        const b = this.allShips[j];
        if (b.isSinking()) continue;
        const dx = b.position.x - a.position.x;
        const dz = b.position.z - a.position.z;
        const d = Math.hypot(dx, dz);
        const minHullDist = (a.config.beam + b.config.beam) * 0.95 + 14;
        if (d > 0.1 && d < minHullDist) {
          const pairKey = `${a.config.id}|${b.config.id}`;
          const contactPt = new THREE.Vector3(
            (a.position.x + b.position.x) * 0.5,
            2.5,
            (a.position.z + b.position.z) * 0.5
          );
          const relSpeed = a.velocity.distanceTo(b.velocity);

          if (!this.collisionCooldowns.has(pairKey) && relSpeed > 2.5) {
            this.collisionCooldowns.set(pairKey, 4.0);
            a.applyCollisionImpact(b, contactPt, relSpeed, this.battleTime, this.addLog);
            b.applyCollisionImpact(a, contactPt, relSpeed, this.battleTime, this.addLog);
            this.effects.spawnCollisionImpact(contactPt, relSpeed / 16);
          }

          // Momentum-weighted hull separation (heavy BB barely budges, tiny TB gets shoved aside!)
          const totalMass = a.config.displacementTons + b.config.displacementTons;
          const shareA = b.config.displacementTons / totalMass;
          const shareB = a.config.displacementTons / totalMass;
          const push = minHullDist - d;
          const nx = dx / d;
          const nz = dz / d;
          a.position.x -= nx * push * shareA;
          a.position.z -= nz * push * shareA;
          b.position.x += nx * push * shareB;
          b.position.z += nz * push * shareB;
          a.model.root.position.x = a.position.x;
          a.model.root.position.z = a.position.z;
          b.model.root.position.x = b.position.x;
          b.model.root.position.z = b.position.z;
        }
      }
    }

    // Step Amphibious Land-Sea System (Landing Craft, Tanks, Field Artillery, Infantry, Fortifications, Coastal Bunkers, Airfields!)
    const amphibEvents = this.amphibious.update(
      dt,
      this.battleTime,
      this.teamA,
      this.teamB,
      this.addLog,
      (fleet, fromPos, maxR) => this.airWing.getNearestEnemyAircraft(fleet, fromPos, maxR)
    );
    for (const sh of amphibEvents.shoreShells) {
      this.spawnRawProjectile('shore', sh.fleet, sh.muzzlePos, sh.velocity, sh.spec);
    }
    for (const aa of amphibEvents.aaFires) {
      this.airWing.fireLandAAShell(aa.fleet, aa.label, aa.origin, aa.targetPos, aa.targetVel);
    }
    for (const launch of amphibEvents.airLaunches) {
      const launchedSquadId = this.airWing.launchFromAirfield(
        launch.fleet,
        launch.label,
        launch.position,
        launch.heading,
        launch.role,
        launch.count,
        launch.target,
        this.battleTime,
        this.addLog,
        launch.modelId,
        { mission: launch.role === 'fighter' ? 'cap' : 'strike' }
      );
      if (launch.escortModelId && launch.escortCount && launch.escortCount > 0 && launchedSquadId > 0) {
        this.airWing.launchFromAirfield(
          launch.fleet,
          launch.label,
          launch.position,
          launch.heading,
          'fighter',
          launch.escortCount,
          launch.target,
          this.battleTime,
          this.addLog,
          launch.escortModelId,
          { mission: 'escort', escortSquadronId: launchedSquadId }
        );
      }
    }

    // Step 3D Carrier & Airfield Air Wings, AA Flak Interception, and Spawn Dropped Bombs/Torpedoes!
    const airDrops = this.airWing.update(
      dt,
      this.battleTime,
      this.allShips,
      getWave,
      this.addLog,
      this.battleConfig.simulation.aaRange
    );
    for (const drop of airDrops) {
      if (drop.carrier) {
        this.spawnProjectile(drop.carrier, drop.position, drop.velocity, drop.spec);
        drop.carrier.stats.shotsFired++;
        if (drop.spec.shellType === 'TORP') drop.carrier.stats.torpedoesFired++;
        else drop.carrier.stats.mainShots++;
      } else {
        this.spawnRawProjectile('airfield', drop.fleet, drop.position, drop.velocity, drop.spec);
      }
    }

    // Step projectiles & check hits against ANY enemy ship
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      stepProjectile(p, dt);

      if (p.isTorpedo) {
        p.wakeAccum += dt;
        if (p.wakeAccum >= 0.09) {
          p.wakeAccum = 0;
          this.effects.spawnTorpedoWake(p.position);
        }
      }

      const attacker = this.shipById.get(p.ownerId);
      const enemyFleet = p.ownerFleet === 'teamA' ? this.teamB : this.teamA;

      let hit = false;
      for (const target of enemyFleet) {
        if (target.isSinking()) continue;
        // Support both ship-fired and coastal-bunker/airfield-fired projectiles!
        const proxyAttacker = attacker ?? ({
          config: { id: p.ownerId, fleet: p.ownerFleet, nameCn: p.spec.label },
          stats: { hits: 0, citadels: 0, penetrations: 0, overpens: 0, ricochets: 0, torpedoHits: 0, firesStarted: 0, breachesCaused: 0 },
        } as unknown as Battleship);
        const hitRes = target.checkProjectileHit(p, this.battleTime, proxyAttacker, this.addLog);
        if (hitRes && hitRes.hit) {
          if (hitRes.outcome === 'detonation') {
            this.effects.spawnMagazineDetonation(hitRes.worldPoint, target.config.length);
          } else {
            this.effects.spawnHitExplosion(hitRes.worldPoint, hitRes.outcome, p.spec.caliberMm);
          }
          p.alive = false;
          hit = true;
          break;
        }
      }

      if (!hit && this.amphibious.checkProjectileImpact(p, this.battleTime, this.addLog)) {
        p.alive = false;
        hit = true;
      }

      if (!hit && !p.isTorpedo) {
        const seaY = this.ocean.getWaveHeight(p.position.x, p.position.z, this.battleTime);
        if (p.position.y <= seaY) {
          this.effects.spawnWaterSplash(
            new THREE.Vector3(p.position.x, seaY, p.position.z),
            p.spec.caliberMm
          );
          p.alive = false;
        }
      }

      if (!p.alive) {
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }

    this.effects.update(dt);

    // ===== Battle Outcome Evaluation: Sea Fleet + Amphibious Island Conquest + Landing Exhaustion! =====
    const amphibSum = this.amphibious.getSummary();
    const assaultOutcome = this.amphibious.evaluateAssaultOutcome(this.battleTime, this.battleInitialFlags);
    const teamAAllSunk = this.teamA.length > 0 && this.teamA.every((s) => s.isSinking());
    const teamBAllShipsSunk = this.teamB.length > 0 && this.teamB.every((s) => s.isSinking());
    const teamBDefeated = amphibSum.enabled
      ? this.teamB.length > 0 && teamBAllShipsSunk && amphibSum.islandConquered
      : teamBAllShipsSunk;

    if (!this.finalSunkTriggered && (assaultOutcome.decided || teamAAllSunk || teamBDefeated)) {
      this.finalSunkTriggered = true;
      if (assaultOutcome.decided) {
        this.winnerFleet = assaultOutcome.winner === 'teamB' ? 'teamB' : 'teamA';
        this.addLog({
          time: this.battleTime,
          fleet: assaultOutcome.winner === 'draw' ? undefined : assaultOutcome.winner ?? undefined,
          severity: 'sink',
          text: `🚩 ${assaultOutcome.reason}`,
        });
      } else {
        this.winnerFleet = teamAAllSunk ? 'teamB' : 'teamA';
        if (amphibSum.enabled && teamBDefeated) {
          this.addLog({
            time: this.battleTime,
            fleet: 'teamA',
            severity: 'sink',
            text: '🚩 两栖夺岛大捷！岛上全部战略据点已成功占领，战役胜利！',
          });
        }
      }
      this.finalModalDelay = this.battleConfig.simulation.endModalDelaySec;
    }

    if (this.finalSunkTriggered && !this.finalModalShown) {
      this.finalModalDelay -= dt;
      if (this.finalModalDelay <= 0) {
        this.finalModalShown = true;
        this.hud.showBattleEndModal(this.winnerFleet!, this.teamA, this.teamB, this.battleTime);
      }
      return;
    }

    // Mission-Kill choice modal (only for pure sea battles or when attacker fleet is crippled)
    if (!this.continueUntilSunkMode && !this.missionKillModalShown) {
      const teamAOut = this.teamA.length > 0 && this.teamA.every((s) => s.isOutOfAction());
      const teamBOut = !amphibSum.enabled && this.teamB.length > 0 && this.teamB.every((s) => s.isOutOfAction());
      if (teamAOut || teamBOut) {
        this.missionKillModalShown = true;
        this.paused = true;
        this.hud.setPaused(true);
        const winner: FleetSide = teamAOut ? 'teamB' : 'teamA';
        const loser: FleetSide = teamAOut ? 'teamA' : 'teamB';
        const loserShips = loser === 'teamA' ? this.teamA : this.teamB;
        this.hud.showMissionKillChoiceModal(winner, loser, loserShips, this.battleTime);
      }
    }
  }

  private spawnRawProjectile(
    ownerId: string,
    ownerFleet: FleetSide,
    muzzlePos: THREE.Vector3,
    velocity: THREE.Vector3,
    spec: Projectile['spec']
  ): void {
    const isTorpedo = spec.shellType === 'TORP';
    const mesh = this.effects.createShellMesh(spec);
    const spawnPos = isTorpedo ? new THREE.Vector3(muzzlePos.x, -0.6, muzzlePos.z) : muzzlePos.clone();
    mesh.position.copy(spawnPos);
    this.projectiles.push({
      id: this.nextProjectileId++,
      ownerId,
      ownerFleet,
      spec,
      isTorpedo,
      position: spawnPos,
      prevPosition: spawnPos.clone(),
      velocity: velocity.clone(),
      initialSpeed: velocity.length(),
      distanceTraveled: 0,
      age: 0,
      maxAge: isTorpedo ? 38 : 22,
      alive: true,
      mesh,
      wakeAccum: 0,
    });
  }

  private spawnProjectile(
    attacker: Battleship,
    muzzlePos: THREE.Vector3,
    velocity: THREE.Vector3,
    spec: Projectile['spec']
  ): void {
    const isTorpedo = spec.shellType === 'TORP';
    const mesh = this.effects.createShellMesh(spec);
    const spawnPos = isTorpedo ? new THREE.Vector3(muzzlePos.x, -0.6, muzzlePos.z) : muzzlePos.clone();
    mesh.position.copy(spawnPos);

    if (!isTorpedo) {
      const dir = velocity.clone().normalize();
      this.effects.spawnMuzzleFlash(muzzlePos, dir, spec.caliberMm);
    }

    this.projectiles.push({
      id: this.nextProjectileId++,
      ownerId: attacker.config.id,
      ownerFleet: attacker.config.fleet,
      spec,
      isTorpedo,
      position: spawnPos,
      prevPosition: spawnPos.clone(),
      velocity: velocity.clone(),
      initialSpeed: velocity.length(),
      distanceTraveled: 0,
      age: 0,
      maxAge: isTorpedo ? 38 : 20,
      alive: true,
      mesh,
      wakeAccum: 0,
    });
  }

  private computeFleetBounds(): { mid: THREE.Vector3; span: number } {
    const active = this.allShips.filter((s) => !s.isSinking());
    const list = active.length > 0 ? active : this.allShips;
    const points: THREE.Vector3[] = list.map((s) => s.position);
    for (const isl of this.terrain.getIslandObstacles()) {
      points.push(new THREE.Vector3(isl.x, 0, isl.z));
    }

    const mid = new THREE.Vector3();
    for (const pt of points) mid.add(pt);
    mid.divideScalar(Math.max(1, points.length));

    let maxSpan = 600;
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        maxSpan = Math.max(maxSpan, points[i].distanceTo(points[j]));
      }
    }
    return { mid, span: maxSpan };
  }

  private computeOverviewDistance(span: number): { dist: number; height: number } {
    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * this.camera.aspect);
    const neededHalfSpan = (span + 540) * 0.5;
    const camDist = Math.max(720, neededHalfSpan / (Math.tan(hFovRad / 2) * 0.78));
    const camHeight = Math.max(260, camDist * 0.36);
    return { dist: camDist, height: camHeight };
  }

  private updateCamera(realDt: number): void {
    const { mid, span } = this.computeFleetBounds();
    this.ocean.update(this.battleTime, mid);

    if (this.cameraMode === 'free') {
      this.controls.update();
      return;
    }

    const lerpRate = Math.min(1, realDt * 2.8);

    if (this.cameraMode === 'overview') {
      const a0 = this.teamA[0]?.position ?? new THREE.Vector3(-400, 0, 0);
      const b0 = this.teamB[0]?.position ?? new THREE.Vector3(400, 0, 0);
      const axis = new THREE.Vector3().subVectors(b0, a0);
      if (axis.lengthSq() < 1) axis.set(1, 0, 0);
      axis.normalize();
      const perp = new THREE.Vector3(-axis.z, 0, axis.x);
      const { dist: camDist, height: camHeight } = this.computeOverviewDistance(span);
      const desiredPos = mid.clone().addScaledVector(perp, camDist).add(new THREE.Vector3(0, camHeight, 0));

      this.controls.target.lerp(mid, lerpRate);
      this.camera.position.lerp(desiredPos, lerpRate * 0.7);
      this.camera.lookAt(this.controls.target);
    } else if (this.cameraMode === 'cinematic') {
      this.cinematicAngle += realDt * 0.14;
      const radius = Math.max(540, span * 0.72);
      const desiredPos = new THREE.Vector3(
        mid.x + Math.cos(this.cinematicAngle) * radius,
        160 + Math.sin(this.cinematicAngle * 0.7) * 65,
        mid.z + Math.sin(this.cinematicAngle) * radius
      );
      this.controls.target.lerp(mid, lerpRate);
      this.camera.position.lerp(desiredPos, lerpRate * 0.65);
      this.camera.lookAt(this.controls.target);
    } else if (this.cameraMode === 'follow') {
      const targetId = this.focusedUnitId ?? this.focusedShipId;
      const focusShip = targetId ? this.shipById.get(targetId) : undefined;
      if (focusShip) {
        const target = this.pickTargetFor(focusShip);
        const toEnemy = target
          ? new THREE.Vector3().subVectors(target.position, focusShip.position).normalize()
          : new THREE.Vector3(Math.sin(focusShip.heading), 0, Math.cos(focusShip.heading));

        const backDist = Math.max(110, focusShip.config.length * 1.05);
        const height = Math.max(42, focusShip.config.length * 0.34);
        const desiredPos = focusShip.position
          .clone()
          .addScaledVector(toEnemy, -backDist)
          .add(new THREE.Vector3(0, height, 0));
        const lookAtPt = target
          ? focusShip.position.clone().lerp(target.position, 0.25)
          : focusShip.position.clone();
        lookAtPt.y = focusShip.config.freeboard * 1.2;

        this.lastFocusedPos.copy(focusShip.position);
        this.controls.target.lerp(lookAtPt, lerpRate * 1.4);
        this.camera.position.lerp(desiredPos, lerpRate * 1.2);
        this.camera.lookAt(this.controls.target);
        this.hud.setFocusedUnitBanner({
          id: focusShip.config.id,
          kind: 'ship',
          label: `${focusShip.config.nameCn} (${focusShip.config.categoryCn})`,
          sublabel: `${focusShip.getSpeedKnots().toFixed(1)} kt · ${focusShip.tacticalState}`,
          fleet: focusShip.config.fleet,
          position: focusShip.position,
          heading: focusShip.heading,
          followDist: backDist,
          followHeight: height,
        });
      } else {
        // Universal Unit Camera: follow ANY Aircraft, Tank, Infantry, Artillery, Landing Craft, Bunker, Airfield, or Flag!
        const allUnits = this.getAllSelectableUnits();
        const found = targetId ? allUnits.find((u) => u.id === targetId) : undefined;
        if (found) {
          this.lastFocusedPos.copy(found.position);
          const fwd = new THREE.Vector3(Math.sin(found.heading), 0, Math.cos(found.heading));
          const desiredPos = found.position
            .clone()
            .addScaledVector(fwd, -found.followDist)
            .add(new THREE.Vector3(0, found.followHeight, 0));
          const lookAtPt = found.position.clone().add(new THREE.Vector3(0, found.kind === 'aircraft' ? 0 : 4, 0));

          this.controls.target.lerp(lookAtPt, lerpRate * 2.2);
          this.camera.position.lerp(desiredPos, lerpRate * 1.8);
          this.camera.lookAt(this.controls.target);
          this.hud.setFocusedUnitBanner(found);
        } else {
          this.controls.target.lerp(this.lastFocusedPos, lerpRate);
          this.camera.lookAt(this.controls.target);
          this.hud.setFocusedUnitBanner(null);
        }
      }
    }
  }

  private animate = (): void => {
    requestAnimationFrame(this.animate);
    if (!this.initialized) return;

    const now = performance.now();
    const realDt = Math.min((now - this.lastFrameMs) / 1000, 0.08);
    this.lastFrameMs = now;

    if (!this.paused) {
      const scaledDt = realDt * this.timeScale;
      const maxSubStep = 0.04;
      let remaining = scaledDt;
      while (remaining > 0.0001) {
        const step = Math.min(remaining, maxSubStep);
        this.stepSimulation(step);
        remaining -= step;
      }
    } else if (this.inMainMenu) {
      this.menuAnimTime += realDt;
      this.ocean.update(this.menuAnimTime);
    }

    if (this.ecoDeployActive && this.rts.deploymentActive) {
      this.ecoTimeLeftSec = Math.max(0, this.ecoTimeLeftSec - realDt);
      this.ecoTimerAccum += realDt;
      if (this.ecoTimeLeftSec <= 0) {
        this.confirmEconomyDeployment();
      } else if (this.ecoTimerAccum >= 1.0) {
        this.ecoTimerAccum = 0;
        this.onlinePanels.updateDeploymentTimer(this.ecoTimeLeftSec);
      }
    }

    this.updateCamera(realDt);
    this.updateRangeRingHover();
    this.rts.updateRTSVisuals(
      this.allShips,
      this.battleTime,
      this.isRTSEnabled() && !this.inSetupScreen,
      this.isRTSEnabled() && !this.inSetupScreen ? this.getAllSelectableUnits() : []
    );

    // Online PVP Host periodically sends lightweight position/heading sync snapshot to Guest
    if (
      !this.paused &&
      this.currentGameMode === 'pvp' &&
      this.pvpSubMode === 'vs_player' &&
      this.pvpMyFleet === 'teamA' &&
      this.onlineWS
    ) {
      this.pvpSnapshotAccum += realDt;
      if (this.pvpSnapshotAccum >= 0.35) {
        this.pvpSnapshotAccum = 0;
        this.onlineWS.sendStateSnapshot({
          battleTime: this.battleTime,
          ships: this.allShips.map((s) => ({
            id: s.config.id,
            x: Math.round(s.position.x * 10) / 10,
            z: Math.round(s.position.z * 10) / 10,
            h: Math.round(s.heading * 1000) / 1000,
          })),
        });
      }
    }

    this.renderer.render(this.scene, this.camera);

    this.hudUpdateAccum += realDt;
    if (this.hudUpdateAccum >= 0.12) {
      this.hudUpdateAccum = 0;
      if (this.rtsBarDirty || this.isRTSEnabled()) {
        this.rtsBarDirty = false;
        this.refreshRTSBar();
      }
      this.hud.update(
        this.teamA,
        this.teamB,
        this.focusedUnitId ?? this.focusedShipId,
        this.battleTime,
        this.logs,
        this.continueUntilSunkMode,
        this.tacticTextA,
        this.tacticTextB,
        this.amphibious.getSummary(),
        this.getAllSelectableUnits(),
        this.amphibious.getAmphibiousShipsHudInfo(),
        this.isRTSEnabled() ? this.getRTSAllowedFleet() : null
      );
    }
  };

  private getAllSelectableUnits(): SelectableUnitInfo[] {
    const units: SelectableUnitInfo[] = [];
    for (const s of this.allShips) {
      if (s.isSinking()) continue;
      units.push({
        id: s.config.id,
        kind: 'ship',
        label: `${s.config.nameCn} (${s.config.categoryCn})`,
        sublabel: `${s.getSpeedKnots().toFixed(1)} kt · 浮力 ${Math.round(s.damage.stability.reserveBuoyancyRatio * 100)}%`,
        fleet: s.config.fleet,
        position: s.position.clone(),
        heading: s.heading,
        followDist: Math.max(110, s.config.length * 1.05),
        followHeight: Math.max(42, s.config.length * 0.34),
      });
    }
    units.push(...this.airWing.getSelectableUnits());
    units.push(...this.amphibious.getSelectableUnits());
    return units;
  }

  private raycastSeaOrTerrain(clientX: number, clientY: number): THREE.Vector3 | null {
    const ndc = new THREE.Vector2(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const hitPt = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.seaPlane, hitPt)) return null;
    // Refine elevation against analytical terrain height!
    const h = this.terrain.getTerrainHeight(hitPt.x, hitPt.z);
    if (h > 0) hitPt.y = h;
    return hitPt;
  }

  private pick3DUnitAtScreen(clientX: number, clientY: number): void {
    const units = this.getAllSelectableUnits();
    let best: SelectableUnitInfo | null = null;
    let bestPx = 40; // Generous 40px click radius so fast planes & infantry are super easy to click!
    const proj = new THREE.Vector3();

    for (const u of units) {
      proj.copy(u.position).project(this.camera);
      if (proj.z < -1 || proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
      const px = Math.hypot(sx - clientX, sy - clientY);
      if (px < bestPx) {
        bestPx = px;
        best = u;
      }
    }

    if (best) {
      this.focusedUnitId = best.id;
      if (best.kind === 'ship') this.focusedShipId = best.id;
      this.cameraMode = 'follow';
      this.hud.setActiveCamera('follow');
      this.hud.setFocusedUnitBanner(best);
    }
  }

  private enterSandboxMode(): void {
    this.hud.hideModal();
    this.onlinePanels.closeModal();
    this.inMainMenu = false;
    this.inSetupScreen = true;
    this.paused = true;
    this.hud.setPaused(true);
    this.hud.setMainMenuMode(true);

    // Clear active ships/projectiles so user has a clean 3D map canvas to sculpt!
    for (const s of this.allShips) this.scene.remove(s.model.root);
    for (const p of this.projectiles) this.scene.remove(p.mesh);
    this.teamA = [];
    this.teamB = [];
    this.allShips = [];
    this.shipById.clear();
    this.projectiles.length = 0;
    this.effects.clear();
    this.airWing.clear();

    this.sandbox.syncEconomyFromMap();
    this.sandboxEntrySnapshotJson = JSON.stringify(this.sandbox.map);
    this.sandbox.setActive(true);
    this.refreshSandboxScene('左键放置 · 拖拽旋转视角');

    this.cameraMode = 'free';
    this.hud.setActiveCamera('free');
    this.controls.target.set(450, 0, 0);
    this.camera.position.set(-1400, 2200, 2600);
    this.controls.update();
  }

  private refreshSandboxScene(statusMsg?: string): void {
    this.sandbox.syncSpawnSizesFromMap();
    this.sandbox.syncEconomyToMap();
    this.terrain.loadMap(this.sandbox.map);
    this.amphibious.loadMap(this.sandbox.map, this.battleConfig);
    this.sandbox.rebuildSpawnMarkers();
    this.hud.showSandboxPanel(
      this.sandbox.brush,
      this.sandbox.getStatsSummary(),
      statusMsg,
      this.sandbox.map.defaultPresetName
    );
  }

  private saveSandboxToLocalSaves(): void {
    const mapCopy = JSON.parse(JSON.stringify(this.sandbox.map)) as MapConfig;
    const prevMapId = this.currentMapId;
    const prevMode = this.currentGameMode;
    this.currentMapId = 'sandbox';
    this.currentGameMode = 'sandbox';
    const payload = this.buildCurrentSavePayload();
    this.currentMapId = prevMapId;
    this.currentGameMode = prevMode;
    payload.mode = 'sandbox';
    payload.mapId = 'sandbox';
    payload.sandboxMap = mapCopy;

    const saveName = (mapCopy.name || '自定义沙盒地图').trim();
    const statsSummary = this.sandbox.getStatsSummary();
    const existing = listLocalSaves().find((s) => s.mode === 'sandbox' && s.name === saveName);
    if (existing) {
      const keepCustomDesc =
        existing.description && !existing.description.startsWith('岛屿 ') ? existing.description : statsSummary;
      updateLocalSave(existing.id, saveName, 'sandbox', keepCustomDesc, payload);
    } else {
      createLocalSave(saveName, 'sandbox', statsSummary, payload);
    }
    this.onlinePanels.showToast('已保存至本地存档');
  }

  private promptSandboxExit(): void {
    const existing = document.getElementById('sb-exit-confirm');
    if (existing) return;
    const overlay = document.createElement('div');
    overlay.id = 'sb-exit-confirm';
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:1000;background:rgba(5,12,24,0.62);display:flex;align-items:center;justify-content:center;';
    overlay.innerHTML = `
      <div class="hud-panel" style="padding:18px 22px;min-width:280px;display:flex;flex-direction:column;gap:14px;text-align:center">
        <div style="font-size:15px;font-weight:700;color:#fde68a">是否保存当前地图？</div>
        <div style="display:flex;gap:8px;justify-content:center">
          <button class="primary-restart" id="sb-ex-save" style="padding:6px 14px;font-size:12.5px">保存并返回</button>
          <button class="ctrl-btn" id="sb-ex-discard" style="padding:6px 12px;font-size:12.5px">不保存</button>
          <button class="ctrl-btn" id="sb-ex-cancel" style="padding:6px 12px;font-size:12.5px">取消</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    const cleanup = () => overlay.remove();

    overlay.querySelector('#sb-ex-save')?.addEventListener('click', () => {
      cleanup();
      this.sandbox.syncEconomyToMap();
      this.sandbox.saveMap();
      this.saveSandboxToLocalSaves();
      this.sandboxEntrySnapshotJson = null;
      this.sandbox.setActive(false);
      this.hud.hideSandboxPanel();
      this.enterMainMenu();
    });
    overlay.querySelector('#sb-ex-discard')?.addEventListener('click', () => {
      cleanup();
      if (this.sandboxEntrySnapshotJson) {
        try {
          const prev = JSON.parse(this.sandboxEntrySnapshotJson) as MapConfig;
          this.sandbox.setMap(prev, true);
        } catch {
          // ignore
        }
      }
      this.sandboxEntrySnapshotJson = null;
      this.sandbox.setActive(false);
      this.hud.hideSandboxPanel();
      this.enterMainMenu();
    });
    overlay.querySelector('#sb-ex-cancel')?.addEventListener('click', () => {
      cleanup();
    });
  }

  private exitSandboxMode(openFleetSetup: boolean): void {
    this.sandbox.syncEconomyToMap();
    this.sandbox.saveMap();
    this.saveSandboxToLocalSaves();
    this.sandboxEntrySnapshotJson = null;
    this.sandbox.setActive(false);
    this.hud.hideSandboxPanel();
    this.currentMapId = 'sandbox';
    this.customDeployments = null;
    if (this.sandbox.map.defaultPreset && typeof this.sandbox.map.defaultPreset === 'object') {
      this.userConfigOverride = JSON.parse(JSON.stringify(this.sandbox.map.defaultPreset)) as BattleConfig;
      this.battleConfig = this.userConfigOverride;
      this.currentPresetName = this.sandbox.map.defaultPresetName || '地图默认预设';
    }
    this.inSetupScreen = openFleetSetup;
    this.startNewBattle(openFleetSetup);
  }

  /**
   * Detects when mouse cursor approaches any visible weapon range ring edge,
   * highlights that 3D ring, and shows a tooltip with the owning ship & weapon!
   */
  private updateRangeRingHover(): void {
    if (!this.showRangeRings || !this.pointerScreen.inside || this.inSetupScreen) {
      this.hud.hideRangeTooltip();
      return;
    }

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hitPt = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.seaPlane, hitPt)) {
      this.hud.hideRangeTooltip();
      return;
    }

    // Zoom-adaptive edge capture threshold (generous when zoomed far out, precise up close!)
    const threshold = Math.max(48, this.camera.position.y * 0.065);
    let bestMatch: {
      ship: Battleship;
      ringIdx: number;
      diff: number;
    } | null = null;

    for (const ship of this.allShips) {
      if (ship.isSinking()) continue;
      const distToShip = Math.hypot(hitPt.x - ship.position.x, hitPt.z - ship.position.z);
      ship.model.rangeRings.forEach((ring, idx) => {
        const mat = ring.line.material as THREE.LineBasicMaterial;
        mat.opacity = ring.baseOpacity;
        const diff = Math.abs(distToShip - ring.radius);
        if (diff <= threshold && (!bestMatch || diff < bestMatch.diff)) {
          bestMatch = { ship, ringIdx: idx, diff };
        }
      });
    }

    if (bestMatch) {
      const { ship, ringIdx } = bestMatch as { ship: Battleship; ringIdx: number; diff: number };
      const ring = ship.model.rangeRings[ringIdx];
      (ring.line.material as THREE.LineBasicMaterial).opacity = 0.98;
      this.hud.showRangeTooltip(
        this.pointerScreen.x,
        this.pointerScreen.y,
        ship,
        ring.weaponLabel,
        ring.detail
      );
    } else {
      this.hud.hideRangeTooltip();
    }
  }

  private setGameMode(mode: GameMode): void {
    this.currentGameMode = mode;
    if (mode !== 'pvp' && this.onlineWS) {
      this.leaveOnlineRoom();
    }
    this.rts.clearSelection();
    this.rtsBarDirty = true;
    this.refreshRTSBar();
  }

  private syncAccountBadge(): void {
    // If the Main Menu title screen is currently open, re-render it so the top-bar account pill refreshes!
    if (this.inMainMenu && document.getElementById('title-screen-overlay')) {
      this.onlinePanels.openMainMenu();
    }
  }

  private isRTSEnabled(): boolean {
    return (this.currentGameMode === 'sandbox' || this.currentGameMode === 'pvp') && !this.rts.deploymentActive && !this.sandbox.active;
  }

  private getRTSAllowedFleet(): FleetSide | 'both' {
    if (this.currentGameMode === 'sandbox') return 'both';
    if (this.currentGameMode === 'pvp') return this.pvpMyFleet;
    return 'teamA';
  }

  private pickShipAtScreen(clientX: number, clientY: number): Battleship | null {
    let best: Battleship | null = null;
    let bestPx = 46;
    const proj = new THREE.Vector3();
    for (const s of this.allShips) {
      if (s.isSinking()) continue;
      proj.copy(s.position).project(this.camera);
      if (proj.z < -1 || proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
      const px = Math.hypot(sx - clientX, sy - clientY);
      if (px < bestPx) {
        bestPx = px;
        best = s;
      }
    }
    return best;
  }

  private pickSelectableUnitAtScreen(
    clientX: number,
    clientY: number,
    allowed: FleetSide | 'both'
  ): SelectableUnitInfo | null {
    const units = this.getAllSelectableUnits();
    let best: SelectableUnitInfo | null = null;
    let bestPx = 46;
    const proj = new THREE.Vector3();
    for (const u of units) {
      if (allowed !== 'both' && u.fleet !== allowed) continue;
      proj.copy(u.position).project(this.camera);
      if (proj.z < -1 || proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
      const px = Math.hypot(sx - clientX, sy - clientY);
      if (px < bestPx) {
        bestPx = px;
        best = u;
      }
    }
    return best;
  }

  private selectUnitsInScreenBox(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    additive: boolean
  ): void {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    const allowed = this.getRTSAllowedFleet();
    const units = this.getAllSelectableUnits();
    const matched: SelectableUnitInfo[] = [];
    const proj = new THREE.Vector3();

    for (const u of units) {
      if (allowed !== 'both' && u.fleet !== allowed) continue;
      proj.copy(u.position).project(this.camera);
      if (proj.z < -1 || proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
      if (sx >= minX && sx <= maxX && sy >= minY && sy <= maxY) {
        matched.push(u);
      }
    }

    if (matched.length > 0 || !additive) {
      this.rts.selectUnits(matched, additive);
      this.rtsBarDirty = false;
      this.refreshRTSBar();
    }
  }

  private handleRTSRightClick(clientX: number, clientY: number): void {
    const clickedShip = this.pickShipAtScreen(clientX, clientY);
    const allowed = this.getRTSAllowedFleet();
    const selAllIds = Array.from(this.rts.selectedUnitIds);
    const selAirIds = selAllIds.filter((id) => id.startsWith('air-'));
    const selGroundIds = selAllIds.filter(
      (id) => id.startsWith('gu-') || id.startsWith('lc-') || id.startsWith('as-')
    );

    // 1. Right-clicking an enemy ship orders focus fire / carrier air-strike on that target!
    if (clickedShip) {
      const selShips = Array.from(this.rts.selectedShipIds)
        .map((id) => this.shipById.get(id))
        .filter((s): s is Battleship => !!s && !s.isSinking());
      const anyEnemyShip = selShips.some((s) => s.config.fleet !== clickedShip.config.fleet);
      const airCount = this.airWing.applyRTSAttackShip(selAirIds, clickedShip, allowed);

      if (anyEnemyShip || airCount > 0) {
        if (anyEnemyShip) {
          this.issueRTSOrder({ kind: 'attack_ship', targetShipId: clickedShip.config.id });
        }
        this.addLog({
          time: this.battleTime,
          fleet: allowed === 'both' ? undefined : allowed,
          severity: 'info',
          text: `🎯 [RTS指令] 已命令 ${selShips.length} 艘战舰${airCount > 0 ? `与 ${airCount} 架战机` : ''}集火打击 ${clickedShip.config.nameCn}！`,
        });
        return;
      }
    }

    // 2. Otherwise right-clicking sea/terrain moves units OR orders aircraft to split into sub-flights to bomb shore targets!
    const hit = this.raycastSeaOrTerrain(clientX, clientY);
    if (!hit) return;

    const shipCount = this.rts.selectedShipIds.size;
    if (shipCount > 0) {
      this.issueRTSOrder({ kind: 'move', targetPos: { x: Math.round(hit.x), z: Math.round(hit.z) } });
    }

    const hasLandingCraft = selGroundIds.some((id) => id.startsWith('lc-'));
    if (hasLandingCraft) {
      const beachVal = this.terrain.validateBeachPlacement(hit.x, hit.z);
      if (!beachVal.ok) {
        this.onlinePanels.showToast(beachVal.msg, true);
      }
    }

    const groundMoved = this.amphibious.applyRTSMoveToUnits(selGroundIds, hit, allowed);

    let airOrdered = 0;
    if (selAirIds.length > 0) {
      // Check if user clicked near enemy ground targets -> split into sub-flights bombing multiple targets!
      const refFleet: FleetSide = allowed === 'both' ? 'teamA' : allowed;
      const nearbyTargets = this.amphibious
        .getEnemyGroundTargets(refFleet, hit, Math.max(2, Math.ceil(selAirIds.length / 2)))
        .filter((t) => t.position.distanceTo(hit) < 650);
      if (nearbyTargets.length > 0) {
        airOrdered = this.airWing.applyRTSAttackGroundTargets(
          selAirIds,
          nearbyTargets.map((t) => t.position),
          allowed
        );
      } else {
        airOrdered = this.airWing.applyRTSMoveToAircraft(selAirIds, hit, allowed);
      }
    }

    const parts: string[] = [];
    if (shipCount > 0) parts.push(`${shipCount} 艘战舰`);
    if (groundMoved > 0) parts.push(`${groundMoved} 支地面/登陆单位`);
    if (airOrdered > 0) parts.push(`${airOrdered} 架战机`);
    if (parts.length > 0) {
      this.addLog({
        time: this.battleTime,
        fleet: allowed === 'both' ? undefined : allowed,
        severity: 'info',
        text: `🧭 [RTS指令] 已命令 ${parts.join('、')} 前往目标区域 (${Math.round(hit.x)}, ${Math.round(hit.z)})！`,
      });
    }
  }

  private issueRTSOrder(order: RTSOrder): void {
    const allowed = this.getRTSAllowedFleet();
    const shipIds = Array.from(this.rts.selectedShipIds);
    if (shipIds.length > 0) {
      this.rts.applyOrderToShips(shipIds, order, this.allShips, allowed);
      if (this.currentGameMode === 'pvp' && this.pvpSubMode === 'vs_player' && this.onlineWS) {
        this.onlineWS.sendRTSCommand({ shipIds, order });
      }
    }
    if (order.kind === 'stop') {
      const allIds = Array.from(this.rts.selectedUnitIds);
      this.amphibious.applyRTSStopToUnits(allIds, allowed);
      this.airWing.applyRTSStopToAircraft(allIds, allowed);
    }
    this.rtsBarDirty = true;
  }

  private deployFromSelectedAmphibShips(): void {
    const allowed = this.getRTSAllowedFleet();
    let launched = 0;
    for (const id of this.rts.selectedUnitIds) {
      if (id.startsWith('as-')) {
        if (this.amphibious.deployNextCraftFromShip(id, allowed, this.battleTime, this.addLog)) {
          launched++;
        }
      }
    }
    if (launched === 0) {
      this.onlinePanels.showToast('当前选中两栖舰无可用登陆艇或已损毁', true);
    }
    this.refreshRTSBar();
  }

  private refreshRTSBar(): void {
    const visible = this.isRTSEnabled() && !this.inSetupScreen;
    const allUnits = visible ? this.getAllSelectableUnits() : [];
    const unitMap = new Map(allUnits.map((u) => [u.id, u]));
    const selNames = Array.from(this.rts.selectedUnitIds)
      .map((id) => {
        const sh = this.shipById.get(id);
        if (sh) return sh.config.nameCn;
        return unitMap.get(id)?.label;
      })
      .filter((x): x is string => !!x);
    const canDeployCraft = Array.from(this.rts.selectedUnitIds).some((id) => {
      if (!id.startsWith('as-')) return false;
      const as = this.amphibious.getAmphibiousShipById(id);
      return !!as && as.craftList.length > 0;
    });
    const modeLabel =
      this.currentGameMode === 'sandbox'
        ? '🛠 沙盒模式 · 全单位 RTS 指挥'
        : this.pvpSubMode === 'vs_player'
        ? `🌐 联机 PVP · ${this.pvpMyFleet === 'teamA' ? '红方' : '蓝方'}全单位指挥`
        : '⚔ 人机对战 · 红方全单位指挥';

    this.onlinePanels.updateRTSBar({
      visible,
      modeLabel,
      selectedCount: selNames.length,
      selectedNames: selNames,
      canDeployCraft,
      onDeployCraft: () => this.deployFromSelectedAmphibShips(),
      onSelectAll: () => {
        this.rts.selectAllUnits(this.getAllSelectableUnits(), this.getRTSAllowedFleet());
        this.rtsBarDirty = false;
        this.refreshRTSBar();
      },
      onResumeAI: () => {
        this.issueRTSOrder({ kind: 'stop' });
        this.onlinePanels.showToast('已清除手动航路与集火目标，恢复 AI 自动作战');
      },
      onClearSelect: () => {
        this.rts.clearSelection();
        this.rtsBarDirty = false;
        this.refreshRTSBar();
      },
    });
  }

  // ===== Pre-Battle Zone-Restricted Free Deployment (Sandbox & PVP) =====
  private enterDeploymentPhase(
    restrictToFaction: boolean,
    myFleet: FleetSide,
    roster: FleetRosterConfig,
    existingTeamA?: ShipDeploymentPose[],
    existingTeamB?: ShipDeploymentPose[]
  ): void {
    this.hud.hideModal();
    this.onlinePanels.closeModal();
    this.inMainMenu = false;
    this.inSetupScreen = true;
    this.paused = true;
    this.hud.setPaused(true);
    this.hud.setMainMenuMode(true);

    // Clear active ships so deployment ghosts are crisp and unambiguous
    for (const s of this.allShips) this.scene.remove(s.model.root);
    for (const p of this.projectiles) this.scene.remove(p.mesh);
    this.teamA = [];
    this.teamB = [];
    this.allShips = [];
    this.shipById.clear();
    this.projectiles.length = 0;
    this.effects.clear();
    this.airWing.clear();

    const mapCfg = this.currentMapId === 'sandbox' ? this.sandbox.map : getMapConfig(this.currentMapId);
    this.terrain.loadMap(mapCfg);
    this.amphibious.loadMap(mapCfg, this.battleConfig, this.currentAirfieldOverrides);

    const depA =
      existingTeamA && existingTeamA.length === roster.teamA.length
        ? existingTeamA
        : buildDefaultDeployments('teamA', roster.teamA);
    const depB =
      existingTeamB && existingTeamB.length === roster.teamB.length
        ? existingTeamB
        : buildDefaultDeployments('teamB', roster.teamB);

    const deployZones = computeMapDeployZones(mapCfg);
    this.rts.enterDeployment(myFleet, restrictToFaction, depA, depB, !restrictToFaction, deployZones);

    if (restrictToFaction) {
      this.ecoDeployActive = true;
      let eco = getEconomyForMap(mapCfg);
      if (this.onlineRoomState?.limits?.economyConfigJson) {
        try {
          eco = JSON.parse(this.onlineRoomState.limits.economyConfigJson) as BattleEconomyConfig;
        } catch {
          // fallback to map economy
        }
      }
      this.ecoConfig = eco;
      this.ecoPlan = { ships: [], landUnits: [] };
      this.ecoTab = 'sea';
      this.ecoPendingBuy = null;
      this.ecoSelectedId = null;
      this.ecoTimeLeftSec = eco.deployTimeSec;
      this.ecoTimerAccum = 0;
      this.ecoSubmittedOnline = false;
      this.rebuildEcoMarkers();
    } else {
      this.ecoDeployActive = false;
      this.ecoConfig = null;
    }

    this.cameraMode = 'free';
    this.hud.setActiveCamera('free');
    this.controls.target.set(restrictToFaction ? (myFleet === 'teamA' ? -1200 : 1200) : 0, 0, 0);
    this.camera.position.set(restrictToFaction ? (myFleet === 'teamA' ? -1600 : 1600) : 0, 2900, 2600);
    this.controls.update();
    this.refreshDeploymentPanel();
  }

  private rebuildEcoMarkers(): void {
    if (!this.ecoDeployActive) return;
    this.rts.rebuildEconomyDeployMarkers(
      [
        ...this.ecoPlan.ships.map((s) => ({ id: s.id, classId: s.classId, x: s.x, z: s.z, heading: s.heading })),
        ...(this.ecoPlan.amphibShips ?? []).map((a) => ({ id: a.id, classId: 'fletcher' as ShipClassId, x: a.x, z: a.z, heading: a.heading })),
      ],
      this.ecoPlan.landUnits.map((l) => ({
        id: l.id,
        kind: l.kind,
        x: l.x,
        z: l.z,
        heading: l.heading,
        y: this.terrain.getTerrainHeight(l.x, l.z),
      })),
      this.rts.deployFleet,
      this.ecoSelectedId
    );
  }

  private pickEcoDeployUnitAtScreen(clientX: number, clientY: number): string | null {
    let bestId: string | null = null;
    let bestPx = 46;
    const proj = new THREE.Vector3();

    for (const s of this.ecoPlan.ships) {
      proj.set(s.x, 8, s.z).project(this.camera);
      if (proj.z < -1 || proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
      const px = Math.hypot(sx - clientX, sy - clientY);
      if (px < bestPx) {
        bestPx = px;
        bestId = s.id;
      }
    }
    for (const a of this.ecoPlan.amphibShips ?? []) {
      proj.set(a.x, 10, a.z).project(this.camera);
      if (proj.z < -1 || proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
      const px = Math.hypot(sx - clientX, sy - clientY);
      if (px < bestPx) {
        bestPx = px;
        bestId = a.id;
      }
    }
    for (const l of this.ecoPlan.landUnits) {
      const y = Math.max(2, this.terrain.getTerrainHeight(l.x, l.z)) + 6;
      proj.set(l.x, y, l.z).project(this.camera);
      if (proj.z < -1 || proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
      const px = Math.hypot(sx - clientX, sy - clientY);
      if (px < bestPx) {
        bestPx = px;
        bestId = l.id;
      }
    }
    return bestId;
  }

  private handleEconomyDeployClick(hit: THREE.Vector3, clientX?: number, clientY?: number): void {
    if (!this.ecoConfig) return;
    const h = this.terrain.getTerrainHeight(hit.x, hit.z);
    const isLand = h >= 0.5;
    const myFleet = this.rts.deployFleet;
    const defaultHeading = myFleet === 'teamA' ? Math.PI * 0.5 : -Math.PI * 0.5;
    const budget = myFleet === 'teamA' ? this.ecoConfig.budgetA : this.ecoConfig.budgetB;

    if (this.ecoPendingBuy) {
      if (!isInsideDeploymentZone(myFleet, hit.x, hit.z, this.rts.activeDeployZones)) {
        this.onlinePanels.showToast('超出部署区域', true);
        return;
      }
      const remaining = budget - getSidePlanCost(this.ecoPlan);
      if (this.ecoPendingBuy.cost > remaining) {
        // Automatically exit buy mode so user can immediately select/move placed units!
        this.ecoPendingBuy = null;
        this.refreshDeploymentPanel();
        if (clientX !== undefined && clientY !== undefined) {
          const picked = this.pickEcoDeployUnitAtScreen(clientX, clientY);
          if (picked) {
            this.ecoSelectedId = picked;
            this.rebuildEcoMarkers();
            this.refreshDeploymentPanel();
            return;
          }
        }
        this.onlinePanels.showToast('经费不足，已退出放置模式', true);
        return;
      }
      if (this.ecoPendingBuy.kind === 'amphib_ship') {
        if (isLand) {
          this.onlinePanels.showToast('两栖舰艇需部署在海域', true);
          return;
        }
        if (!this.ecoPlan.amphibShips) this.ecoPlan.amphibShips = [];
        const id = `dep-as-${this.ecoNextSeq++}`;
        this.ecoPlan.amphibShips.push({
          id,
          classId: this.ecoPendingBuy.classId,
          x: Math.round(hit.x),
          z: Math.round(hit.z),
          heading: defaultHeading,
          cost: this.ecoPendingBuy.cost,
          craftList: [],
        });
        this.ecoSelectedId = id;
        this.ecoPendingBuy = null;
        this.ecoTab = 'amphib';
        this.onlinePanels.showToast('已部署两栖舰，请装载登陆艇');
      } else if (this.ecoPendingBuy.kind === 'ship') {
        if (isLand) {
          this.onlinePanels.showToast('海上单位需部署在海域', true);
          return;
        }
        const id = `dep-s-${this.ecoNextSeq++}`;
        const placedClassId = this.ecoPendingBuy.classId;
        this.ecoPlan.ships.push({
          id,
          classId: placedClassId,
          x: Math.round(hit.x),
          z: Math.round(hit.z),
          heading: defaultHeading,
          cost: this.ecoPendingBuy.cost,
          aircraftLoadout: [],
        });
        this.ecoSelectedId = id;
        const meta = SHIP_CATALOG.find((s) => s.classId === placedClassId);
        if (meta?.category === 'CV') {
          this.ecoPendingBuy = null;
          this.ecoTab = 'air';
          this.onlinePanels.showToast('已部署航母，请配置舰载机');
        }
      } else {
        if (!isLand) {
          this.onlinePanels.showToast('陆地单位需部署在陆地', true);
          return;
        }
        const id = `dep-l-${this.ecoNextSeq++}`;
        this.ecoPlan.landUnits.push({
          id,
          kind: this.ecoPendingBuy.landKind,
          modelId: this.ecoPendingBuy.modelId,
          weapon: this.ecoPendingBuy.weapon,
          caliberMm: this.ecoPendingBuy.caliberMm,
          label: this.ecoPendingBuy.label,
          x: Math.round(hit.x),
          z: Math.round(hit.z),
          heading: defaultHeading,
          cost: this.ecoPendingBuy.cost,
          hangarCapacity: this.ecoPendingBuy.landKind === 'airfield' ? DEFAULT_AIRFIELD_CAPACITY : undefined,
          aircraftLoadout: this.ecoPendingBuy.landKind === 'airfield' ? [] : undefined,
        });
        this.ecoSelectedId = id;
        if (this.ecoPendingBuy.landKind === 'airfield') {
          this.ecoPendingBuy = null;
          this.ecoTab = 'air';
          this.onlinePanels.showToast('已部署机场，请配置驻场飞机');
        }
      }
      // If remaining budget can no longer afford another copy, auto-exit buy mode!
      if (this.ecoPendingBuy && budget - getSidePlanCost(this.ecoPlan) < this.ecoPendingBuy.cost) {
        this.ecoPendingBuy = null;
      }
      this.rebuildEcoMarkers();
      this.refreshDeploymentPanel();
      return;
    }

    // Not in buy mode: click near an existing unit to select it, else relocate selected unit!
    if (clientX !== undefined && clientY !== undefined) {
      const picked = this.pickEcoDeployUnitAtScreen(clientX, clientY);
      if (picked && picked !== this.ecoSelectedId) {
        this.ecoSelectedId = picked;
        this.rebuildEcoMarkers();
        this.refreshDeploymentPanel();
        return;
      }
    }

    if (this.ecoSelectedId) {
      if (!isInsideDeploymentZone(myFleet, hit.x, hit.z, this.rts.activeDeployZones)) {
        this.onlinePanels.showToast('超出部署区域', true);
        return;
      }
      const ash = (this.ecoPlan.amphibShips ?? []).find((a) => a.id === this.ecoSelectedId);
      if (ash) {
        if (isLand) {
          this.onlinePanels.showToast('两栖舰艇需部署在海域', true);
          return;
        }
        ash.x = Math.round(hit.x);
        ash.z = Math.round(hit.z);
        this.rebuildEcoMarkers();
        return;
      }
      const sh = this.ecoPlan.ships.find((s) => s.id === this.ecoSelectedId);
      if (sh) {
        if (isLand) {
          this.onlinePanels.showToast('海上单位需部署在海域', true);
          return;
        }
        sh.x = Math.round(hit.x);
        sh.z = Math.round(hit.z);
        this.rebuildEcoMarkers();
        return;
      }
      const lu = this.ecoPlan.landUnits.find((l) => l.id === this.ecoSelectedId);
      if (lu) {
        if (!isLand) {
          this.onlinePanels.showToast('陆地单位需部署在陆地', true);
          return;
        }
        lu.x = Math.round(hit.x);
        lu.z = Math.round(hit.z);
        this.rebuildEcoMarkers();
      }
    }
  }

  private confirmEconomyDeployment(): void {
    if (!this.ecoConfig) return;
    const isOnlinePVP = this.currentGameMode === 'pvp' && this.pvpSubMode === 'vs_player' && !!this.onlineWS;
    const myFleet = this.rts.deployFleet;
    const enemyFleet: FleetSide = myFleet === 'teamA' ? 'teamB' : 'teamA';
    const mapCfg = this.currentMapId === 'sandbox' ? this.sandbox.map : getMapConfig(this.currentMapId);

    const shipPoses: ShipDeploymentPose[] = this.ecoPlan.ships.map((s, idx) => ({
      rosterIdx: idx,
      classId: s.classId,
      x: s.x,
      z: s.z,
      heading: s.heading,
    }));

    if (isOnlinePVP && this.onlineWS) {
      if (this.ecoSubmittedOnline) return;
      this.ecoSubmittedOnline = true;
      this.onlineWS.sendDeployment(shipPoses, true, JSON.stringify(this.ecoPlan));
      this.onlinePanels.showToast('已确认部署，等待对手...');
      return;
    }

    // PVE: AI deploys its own faction force strictly inside its own deployment zone!
    const aiPlan = generateAIDeployment(
      enemyFleet,
      mapCfg,
      this.ecoConfig,
      (x, z) => this.terrain.getTerrainHeight(x, z),
      this.rts.activeDeployZones[enemyFleet]
    );
    const planA = myFleet === 'teamA' ? this.ecoPlan : aiPlan;
    const planB = myFleet === 'teamB' ? this.ecoPlan : aiPlan;

    this.currentRoster = {
      teamA: planA.ships.map((s) => s.classId),
      teamB: planB.ships.map((s) => s.classId),
    };
    this.customDeployments = {
      teamA: planA.ships.map((s, i) => ({ rosterIdx: i, classId: s.classId, x: s.x, z: s.z, heading: s.heading })),
      teamB: planB.ships.map((s, i) => ({ rosterIdx: i, classId: s.classId, x: s.x, z: s.z, heading: s.heading })),
    };
    this.activeBattlePlans = { teamA: planA, teamB: planB };

    this.ecoDeployActive = false;
    this.rts.exitDeployment();
    this.onlinePanels.hideDeploymentPanel();
    this.inSetupScreen = false;
    this.startNewBattle(false).then(() => {
      this.rts.selectAllUnits(this.getAllSelectableUnits(), this.getRTSAllowedFleet());
      this.rtsBarDirty = false;
      this.refreshRTSBar();
    });
  }

  private refreshDeploymentPanel(): void {
    if (!this.rts.deploymentActive) return;
    const isOnlinePVP = this.currentGameMode === 'pvp' && this.pvpSubMode === 'vs_player' && !!this.onlineWS;
    const myOnlinePlayer =
      this.pvpMyFleet === 'teamA' ? this.onlineRoomState?.teamA : this.onlineRoomState?.teamB;
    const waitingOpponent = isOnlinePVP && !!myOnlinePlayer?.deployReady;

    if (this.ecoDeployActive && this.ecoConfig) {
      const eco = this.ecoConfig;
      const myFleet = this.rts.deployFleet;
      const curMapCfg = this.currentMapId === 'sandbox' ? this.sandbox.map : getMapConfig(this.currentMapId);
      const canBuyAmphib = enemyHasCapturePoints(curMapCfg, myFleet);
      if (!canBuyAmphib && this.ecoTab === 'amphib') this.ecoTab = 'sea';
      this.onlinePanels.showEconomyDeploymentPanel({
        myFleet,
        economy: eco,
        limits: this.onlineRoomState?.limits ?? null,
        plan: this.ecoPlan,
        activeTab: this.ecoTab,
        canBuyAmphib,
        pendingBuyLabel: this.ecoPendingBuy?.label ?? null,
        selectedUnitId: this.ecoSelectedId,
        timeLeftSec: this.ecoTimeLeftSec,
        waitingOpponent,
        onTab: (tab) => {
          this.ecoTab = tab;
          this.ecoPendingBuy = null;
          this.refreshDeploymentPanel();
        },
        onStartBuyShip: (classId) => {
          const meta = SHIP_CATALOG.find((s) => s.classId === classId);
          this.ecoPendingBuy = { kind: 'ship', classId, label: meta?.nameCn || classId, cost: getShipCost(classId) };
          this.ecoSelectedId = null;
          this.refreshDeploymentPanel();
        },
        onStartBuyAmphibShip: (classId) => {
          const sp = AMPHIBIOUS_SHIP_CATALOG[classId];
          this.ecoPendingBuy = { kind: 'amphib_ship', classId, label: sp.nameCn, cost: sp.cost };
          this.ecoSelectedId = null;
          this.refreshDeploymentPanel();
        },
        onAddPackedCraft: (shipId, bundleId) => {
          const ship = (this.ecoPlan.amphibShips ?? []).find((a) => a.id === shipId);
          const bundle = PACKED_CRAFT_BUNDLES.find((b) => b.id === bundleId);
          if (!ship || !bundle) return;
          const sp = AMPHIBIOUS_SHIP_CATALOG[ship.classId];
          if (ship.craftList.length >= sp.maxCraftSlots) return;
          if (bundle.requiresTankCarrier && !sp.canCarryTanks) {
            this.onlinePanels.showToast('仅船坞登陆舰或坦克登陆舰可搭载重装艇', true);
            return;
          }
          const budget = myFleet === 'teamA' ? eco.budgetA : eco.budgetB;
          if (budget - getSidePlanCost(this.ecoPlan) < bundle.cost) {
            this.onlinePanels.showToast('经费不足', true);
            return;
          }
          ship.craftList.push({
            id: `lc-e-${this.ecoNextSeq++}`,
            craftId: bundle.craftId,
            label: bundle.nameCn,
            cargo: bundle.cargo.map((c) => ({ ...c })),
          });
          this.refreshDeploymentPanel();
        },
        onAddEmptyCraft: (shipId, craftId) => {
          const ship = (this.ecoPlan.amphibShips ?? []).find((a) => a.id === shipId);
          if (!ship) return;
          const sp = AMPHIBIOUS_SHIP_CATALOG[ship.classId];
          const cs = LANDING_CRAFT_CATALOG[craftId];
          if (ship.craftList.length >= sp.maxCraftSlots) return;
          const budget = myFleet === 'teamA' ? eco.budgetA : eco.budgetB;
          if (budget - getSidePlanCost(this.ecoPlan) < cs.emptyCost) {
            this.onlinePanels.showToast('经费不足', true);
            return;
          }
          ship.craftList.push({
            id: `lc-e-${this.ecoNextSeq++}`,
            craftId,
            label: cs.nameCn.split(' ')[0],
            cargo: [],
          });
          this.refreshDeploymentPanel();
        },
        onAddCargoToCraft: (shipId, craftEntryId, item) => {
          const ship = (this.ecoPlan.amphibShips ?? []).find((a) => a.id === shipId);
          const craft = ship?.craftList.find((c) => c.id === craftEntryId);
          if (!ship || !craft) return;
          const sp = AMPHIBIOUS_SHIP_CATALOG[ship.classId];
          const cs = LANDING_CRAFT_CATALOG[craft.craftId];
          const itemCost =
            item.kind === 'tank'
              ? getTankCost(item.modelId)
              : item.kind === 'artillery'
              ? getArtilleryCost(item.modelId)
              : getInfantryCost(item.weapon);
          const budget = myFleet === 'teamA' ? eco.budgetA : eco.budgetB;
          if (budget - getSidePlanCost(this.ecoPlan) < itemCost) {
            this.onlinePanels.showToast('经费不足', true);
            return;
          }
          if ((item.kind === 'tank' || item.kind === 'artillery') && (!sp.canCarryTanks || !cs.canCarryTank)) {
            this.onlinePanels.showToast('该舰/艇无法搭载重装备', true);
            return;
          }
          const infCnt = craft.cargo.filter((c) => c.kind === 'infantry').length;
          const hasHeavy = craft.cargo.some((c) => c.kind === 'tank' || c.kind === 'artillery');
          if (item.kind === 'infantry' && (hasHeavy || infCnt >= cs.maxInfantry)) {
            this.onlinePanels.showToast('艇内步兵容量已满', true);
            return;
          }
          if ((item.kind === 'tank' || item.kind === 'artillery') && craft.cargo.length > 0) {
            this.onlinePanels.showToast('重装备需独占一艘空艇', true);
            return;
          }
          craft.cargo.push({ ...item });
          this.refreshDeploymentPanel();
        },
        onRemoveCraft: (shipId, craftEntryId) => {
          const ship = (this.ecoPlan.amphibShips ?? []).find((a) => a.id === shipId);
          if (!ship) return;
          ship.craftList = ship.craftList.filter((c) => c.id !== craftEntryId);
          this.refreshDeploymentPanel();
        },
        onStartBuyLand: (landKind, extra) => {
          this.ecoPendingBuy = {
            kind: 'land',
            landKind,
            modelId: extra?.modelId,
            weapon: extra?.weapon,
            caliberMm: extra?.caliberMm,
            label: extra?.label ?? landKind,
            cost: extra?.cost ?? 100,
          };
          this.ecoSelectedId = null;
          this.refreshDeploymentPanel();
        },
        onSelectUnit: (id) => {
          this.ecoSelectedId = id;
          this.ecoPendingBuy = null;
          this.rebuildEcoMarkers();
          this.refreshDeploymentPanel();
        },
        onRefundUnit: (id) => {
          this.ecoPlan.ships = this.ecoPlan.ships.filter((s) => s.id !== id);
          this.ecoPlan.landUnits = this.ecoPlan.landUnits.filter((l) => l.id !== id);
          if (this.ecoPlan.amphibShips) {
            this.ecoPlan.amphibShips = this.ecoPlan.amphibShips.filter((a) => a.id !== id);
          }
          if (this.ecoSelectedId === id) this.ecoSelectedId = null;
          this.rebuildEcoMarkers();
          this.refreshDeploymentPanel();
        },
        onRotate: (delta) => {
          const sh = this.ecoPlan.ships.find((s) => s.id === this.ecoSelectedId);
          if (sh) sh.heading += delta;
          const lu = this.ecoPlan.landUnits.find((l) => l.id === this.ecoSelectedId);
          if (lu) lu.heading += delta;
          this.rebuildEcoMarkers();
        },
        onApplyPackage: (pkgId) => {
          const pkg = AIR_WING_PACKAGES.find((p) => p.id === pkgId);
          if (!pkg) return;
          const base =
            this.ecoPlan.ships.find((s) => s.id === this.ecoSelectedId && SHIP_CATALOG.find((m) => m.classId === s.classId)?.category === 'CV') ??
            this.ecoPlan.landUnits.find((l) => l.id === this.ecoSelectedId && l.kind === 'airfield') ??
            this.ecoPlan.ships.find((s) => SHIP_CATALOG.find((m) => m.classId === s.classId)?.category === 'CV') ??
            this.ecoPlan.landUnits.find((l) => l.kind === 'airfield');
          if (!base) return;
          // Same package already active -> ignore repeat click!
          if (base.activePackageId === pkgId) return;
          if ('kind' in base && base.kind === 'airfield') {
            const cap = base.hangarCapacity ?? DEFAULT_AIRFIELD_CAPACITY;
            if (getLoadoutTotalCount(pkg.entries) > cap) {
              this.onlinePanels.showToast(`超出机库库存上限（${cap} 架）`, true);
              return;
            }
          }
          const budget = myFleet === 'teamA' ? eco.budgetA : eco.budgetB;
          const refund = getLoadoutCost(base.aircraftLoadout);
          const remainingAfterRefund = budget - getSidePlanCost(this.ecoPlan) + refund;
          const cost = getLoadoutCost(pkg.entries);
          if (cost > remainingAfterRefund) {
            this.onlinePanels.showToast('经费不足', true);
            return;
          }
          // Replace entire loadout (refund old loadout cost, apply new package once)
          base.aircraftLoadout = pkg.entries.map((e) => ({ ...e }));
          base.activePackageId = pkgId;
          this.ecoSelectedId = base.id;
          this.onlinePanels.showToast(`已切换套餐：${pkg.name}`);
          this.refreshDeploymentPanel();
        },
        onAdjustAircraft: (modelId, delta) => {
          const base =
            this.ecoPlan.ships.find((s) => s.id === this.ecoSelectedId && SHIP_CATALOG.find((m) => m.classId === s.classId)?.category === 'CV') ??
            this.ecoPlan.landUnits.find((l) => l.id === this.ecoSelectedId && l.kind === 'airfield') ??
            this.ecoPlan.ships.find((s) => SHIP_CATALOG.find((m) => m.classId === s.classId)?.category === 'CV') ??
            this.ecoPlan.landUnits.find((l) => l.kind === 'airfield');
          if (!base) return;
          if (!base.aircraftLoadout) base.aircraftLoadout = [];
          if (delta > 0 && 'kind' in base && base.kind === 'airfield') {
            const cap = base.hangarCapacity ?? DEFAULT_AIRFIELD_CAPACITY;
            if (getLoadoutTotalCount(base.aircraftLoadout) + delta > cap) {
              this.onlinePanels.showToast(`已达机库库存上限（${cap} 架）`, true);
              return;
            }
          }
          const budget = myFleet === 'teamA' ? eco.budgetA : eco.budgetB;
          const remaining = budget - getSidePlanCost(this.ecoPlan);
          const cost = getAircraftCost(modelId as any);
          if (delta > 0 && remaining < cost) {
            this.onlinePanels.showToast('经费不足', true);
            return;
          }
          const exist = base.aircraftLoadout.find((x) => x.modelId === modelId);
          if (exist) {
            exist.count = Math.max(0, exist.count + delta);
            if (exist.count === 0) {
              base.aircraftLoadout = base.aircraftLoadout.filter((x) => x.modelId !== modelId);
            }
          } else if (delta > 0) {
            base.aircraftLoadout.push({ modelId: modelId as any, count: delta });
          }
          base.activePackageId = undefined;
          this.ecoSelectedId = base.id;
          this.refreshDeploymentPanel();
        },
        onAutoDeploy: () => {
          const mapCfg = this.currentMapId === 'sandbox' ? this.sandbox.map : getMapConfig(this.currentMapId);
          this.ecoPlan = generateAIDeployment(
            myFleet,
            mapCfg,
            eco,
            (x, z) => this.terrain.getTerrainHeight(x, z),
            this.rts.activeDeployZones[myFleet]
          );
          this.ecoSelectedId = this.ecoPlan.ships[0]?.id ?? this.ecoPlan.landUnits[0]?.id ?? null;
          this.rebuildEcoMarkers();
          this.refreshDeploymentPanel();
        },
        onConfirm: () => this.confirmEconomyDeployment(),
        onCancel: () => {
          this.ecoDeployActive = false;
          this.rts.exitDeployment();
          this.onlinePanels.hideDeploymentPanel();
          if (isOnlinePVP) this.leaveOnlineRoom();
          this.enterMainMenu();
        },
      });
      return;
    }

    this.onlinePanels.showDeploymentPanel({
      title: this.rts.restrictToFaction
        ? `🚩 阵营自由部署（${this.rts.deployFleet === 'teamA' ? '红方·西侧区' : '蓝方·东侧区'}）`
        : '🛠 沙盒单位初始点自由摆放',
      subtitle: this.rts.restrictToFaction
        ? '选中左侧战舰后，左键点击己方亮色海域放置（严禁部署至中立带或敌方出生区），Q/E 调整朝向'
        : '选中红方或蓝方战舰后，左键点击海面任意位置摆放初始点，Q/E 调整航向',
      myFleet: this.rts.deployFleet,
      restrictToFaction: this.rts.restrictToFaction,
      teamA: this.rts.deployments.teamA,
      teamB: this.rts.deployments.teamB,
      selected: this.rts.selectedDeploySlot,
      waitingOpponent,
      onSelect: (fl, idx) => {
        this.rts.setSelectedDeploySlot(fl, idx, !this.rts.restrictToFaction);
        this.refreshDeploymentPanel();
      },
      onRotate: (delta) => {
        this.rts.rotateSelectedShip(delta, !this.rts.restrictToFaction);
        this.refreshDeploymentPanel();
      },
      onAutoArrange: () => {
        const fl = this.rts.deployFleet;
        if (this.rts.restrictToFaction) {
          this.rts.deployments[fl] = buildDefaultDeployments(fl, this.currentRoster[fl]);
        } else {
          this.rts.deployments.teamA = buildDefaultDeployments('teamA', this.currentRoster.teamA);
          this.rts.deployments.teamB = buildDefaultDeployments('teamB', this.currentRoster.teamB);
        }
        this.rts.rebuildDeployMarkers(!this.rts.restrictToFaction);
        this.refreshDeploymentPanel();
      },
      onConfirm: () => {
        if (isOnlinePVP && this.onlineWS) {
          const myList = this.rts.deployments[this.pvpMyFleet];
          this.onlineWS.sendDeployment(myList, true);
          this.onlinePanels.showToast('已提交部署坐标并锁定，等待对手确认...');
          return;
        }
        this.customDeployments = {
          teamA: this.rts.deployments.teamA.map((d) => ({ ...d })),
          teamB: this.rts.deployments.teamB.map((d) => ({ ...d })),
        };
        this.rts.exitDeployment();
        this.onlinePanels.hideDeploymentPanel();
        this.inSetupScreen = false;
        this.startNewBattle(false).then(() => {
          this.rts.selectAllFleet(this.allShips, this.getRTSAllowedFleet());
          this.rtsBarDirty = true;
          this.refreshRTSBar();
        });
      },
      onCancel: () => {
        this.rts.exitDeployment();
        this.onlinePanels.hideDeploymentPanel();
        if (isOnlinePVP) {
          this.leaveOnlineRoom();
        }
        this.enterMainMenu();
      },
    });
  }

  // ===== Online PVP Room WebSocket Flow =====
  private enterOnlineRoom(roomSummary: PVPRoomSummary, myFleet: FleetSide): void {
    this.leaveOnlineRoom();
    this.setGameMode('pvp');
    this.pvpSubMode = 'vs_player';
    this.pvpMyFleet = myFleet;
    this.activeOnlineRoomId = roomSummary.id;
    this.currentMapId = roomSummary.mapId;
    this.onlineChatLines = [];
    this.lastOnlineCustomMapJson = null;
    this.ecoSubmittedOnline = false;

    this.onlineWS = this.serverClient.connectRoomWS(roomSummary.id, {
      onRoomState: (state) => {
        this.onlineRoomState = state;
        this.currentMapId = state.hasCustomMap ? 'sandbox' : state.mapId;
        let customMapUpdated = false;
        if ((state.mapId === 'sandbox' || state.hasCustomMap) && state.customMapJson) {
          if (state.customMapJson !== this.lastOnlineCustomMapJson) {
            try {
              const parsedMap = JSON.parse(state.customMapJson) as MapConfig;
              this.sandbox.setMap(parsedMap, false);
              this.lastOnlineCustomMapJson = state.customMapJson;
              customMapUpdated = true;
              if (!state.presetJson && parsedMap.defaultPreset && typeof parsedMap.defaultPreset === 'object') {
                this.userConfigOverride = JSON.parse(JSON.stringify(parsedMap.defaultPreset)) as BattleConfig;
                this.battleConfig = this.userConfigOverride;
                this.currentPresetName = parsedMap.defaultPresetName || '地图默认预设';
              }
            } catch {
              // ignore malformed custom map JSON
            }
          }
        }
        if (state.presetJson) {
          try {
            const parsedPreset = JSON.parse(state.presetJson) as BattleConfig;
            this.userConfigOverride = parsedPreset;
            this.battleConfig = parsedPreset;
            this.currentPresetName = state.presetName || '房间预设';
          } catch {
            // ignore malformed preset JSON
          }
        }
        if (state.status === 'waiting') {
          this.onlinePanels.renderOnlineRoomLobby(state, myFleet, this.onlineChatLines, {
            onUpdateRoster: (r: ShipClassId[]) => this.onlineWS?.sendRoster(r),
            onToggleReady: (ready: boolean) => this.onlineWS?.sendReady(ready),
            onSendChat: (text: string) => this.onlineWS?.sendChat(text),
            onLeave: () => {
              this.leaveOnlineRoom();
              this.enterMainMenu();
            },
          });
        } else if (state.status === 'deploying') {
          this.currentRoster = {
            teamA: state.teamA?.roster ?? [],
            teamB: state.teamB?.roster ?? [],
          };
          if (!this.rts.deploymentActive) {
            this.enterDeploymentPhase(true, myFleet, this.currentRoster);
          } else {
            if (customMapUpdated) {
              const mapCfg = this.currentMapId === 'sandbox' ? this.sandbox.map : getMapConfig(this.currentMapId);
              this.terrain.loadMap(mapCfg);
              this.amphibious.loadMap(mapCfg, this.battleConfig, this.currentAirfieldOverrides);
              const zones = computeMapDeployZones(mapCfg);
              this.rts.activeDeployZones = zones;
              let eco = getEconomyForMap(mapCfg);
              if (state.limits?.economyConfigJson) {
                try {
                  eco = JSON.parse(state.limits.economyConfigJson) as BattleEconomyConfig;
                } catch {
                  // fallback
                }
              }
              this.ecoConfig = eco;
              this.rebuildEcoMarkers();
            }
            this.refreshDeploymentPanel();
          }
        }
      },
      onBattleStart: (msg) => {
        this.currentMapId = msg.customMapJson ? 'sandbox' : msg.mapId;
        if ((msg.mapId === 'sandbox' || msg.customMapJson) && msg.customMapJson) {
          try {
            const parsedMap = JSON.parse(msg.customMapJson) as MapConfig;
            this.sandbox.setMap(parsedMap, false);
            this.lastOnlineCustomMapJson = msg.customMapJson;
            if (!msg.presetJson && parsedMap.defaultPreset && typeof parsedMap.defaultPreset === 'object') {
              this.userConfigOverride = JSON.parse(JSON.stringify(parsedMap.defaultPreset)) as BattleConfig;
              this.battleConfig = this.userConfigOverride;
              this.currentPresetName = parsedMap.defaultPresetName || '地图默认预设';
            }
          } catch {
            // ignore malformed custom map JSON
          }
        }
        if (msg.presetJson) {
          try {
            const parsedPreset = JSON.parse(msg.presetJson) as BattleConfig;
            this.userConfigOverride = parsedPreset;
            this.battleConfig = parsedPreset;
            this.currentPresetName = msg.presetName || '房间预设';
          } catch {
            // ignore malformed preset JSON
          }
        }
        let parsedPlanA: SideDeploymentPlan | null = null;
        let parsedPlanB: SideDeploymentPlan | null = null;
        if (msg.teamADeployJson) {
          try {
            parsedPlanA = JSON.parse(msg.teamADeployJson) as SideDeploymentPlan;
          } catch {
            parsedPlanA = null;
          }
        }
        if (msg.teamBDeployJson) {
          try {
            parsedPlanB = JSON.parse(msg.teamBDeployJson) as SideDeploymentPlan;
          } catch {
            parsedPlanB = null;
          }
        }
        if (parsedPlanA || parsedPlanB) {
          const pA: SideDeploymentPlan = parsedPlanA ?? { ships: [], landUnits: [] };
          const pB: SideDeploymentPlan = parsedPlanB ?? { ships: [], landUnits: [] };
          this.activeBattlePlans = { teamA: pA, teamB: pB };
          this.currentRoster = {
            teamA: pA.ships.map((s) => s.classId),
            teamB: pB.ships.map((s) => s.classId),
          };
          this.customDeployments = {
            teamA: pA.ships.map((s, i) => ({ rosterIdx: i, classId: s.classId, x: s.x, z: s.z, heading: s.heading })),
            teamB: pB.ships.map((s, i) => ({ rosterIdx: i, classId: s.classId, x: s.x, z: s.z, heading: s.heading })),
          };
        } else {
          this.activeBattlePlans = null;
          this.currentRoster = { teamA: msg.teamARoster ?? [], teamB: msg.teamBRoster ?? [] };
          this.customDeployments = {
            teamA: msg.teamADeployments ?? [],
            teamB: msg.teamBDeployments ?? [],
          };
        }
        this.ecoDeployActive = false;
        this.ecoSubmittedOnline = false;
        this.rts.exitDeployment();
        this.onlinePanels.hideDeploymentPanel();
        this.onlinePanels.closeModal();
        this.inSetupScreen = false;
        this.startNewBattle(false).then(() => {
          this.rts.selectAllUnits(this.getAllSelectableUnits(), this.pvpMyFleet);
          this.rtsBarDirty = false;
          this.refreshRTSBar();
          this.onlinePanels.showToast('⚔ 双方部署完成，联机 PVP 海战正式打响！');
        });
      },
      onRTSCommand: (msg) => {
        if (msg.fleet === this.pvpMyFleet) return; // already applied locally
        const cmd = msg.command;
        if (cmd && Array.isArray(cmd.shipIds) && cmd.order) {
          this.rts.applyOrderToShips(cmd.shipIds, cmd.order, this.allShips, msg.fleet);
        }
      },
      onStateSnapshot: (snap) => {
        // Guest gently corrects ship positions toward Host's authoritative coordinates to avoid drift
        if (this.pvpMyFleet !== 'teamB' || !snap || !Array.isArray(snap.ships)) return;
        for (const item of snap.ships) {
          const sh = this.shipById.get(item.id);
          if (!sh || sh.isSinking()) continue;
          sh.position.x = THREE.MathUtils.lerp(sh.position.x, item.x, 0.35);
          sh.position.z = THREE.MathUtils.lerp(sh.position.z, item.z, 0.35);
        }
      },
      onChat: (msg) => {
        this.onlineChatLines.push(msg);
        if (this.onlineChatLines.length > 40) this.onlineChatLines.shift();
        if (this.onlineRoomState?.status === 'waiting') {
          this.onlinePanels.renderOnlineRoomLobby(this.onlineRoomState, myFleet, this.onlineChatLines, {
            onUpdateRoster: (r: ShipClassId[]) => this.onlineWS?.sendRoster(r),
            onToggleReady: (ready: boolean) => this.onlineWS?.sendReady(ready),
            onSendChat: (text: string) => this.onlineWS?.sendChat(text),
            onLeave: () => {
              this.leaveOnlineRoom();
              this.enterMainMenu();
            },
          });
        }
      },
      onError: (err) => {
        this.ecoSubmittedOnline = false;
        this.onlinePanels.showToast(err, true);
      },
      onClosed: (reason) => {
        if (this.activeOnlineRoomId === roomSummary.id) {
          this.onlinePanels.showToast(`房间已结束：${reason}`, true);
          this.activeOnlineRoomId = null;
          this.onlineWS = null;
          this.onlineRoomState = null;
          this.rts.exitDeployment();
          this.onlinePanels.hideDeploymentPanel();
          this.onlinePanels.closeModal();
        }
      },
    });
  }

  private leaveOnlineRoom(): void {
    const rid = this.activeOnlineRoomId;
    this.activeOnlineRoomId = null;
    if (this.onlineWS) {
      this.onlineWS.close();
      this.onlineWS = null;
    }
    this.onlineRoomState = null;
    if (rid) {
      void this.serverClient.leaveRoom(rid).catch(() => {});
    }
    this.onlinePanels.closeModal();
  }

  // ===== Save & Export Code Payload Serialization =====
  private buildCurrentSavePayload(): SavedConfigPayload {
    const isSandbox = this.sandbox.active || this.currentMapId === 'sandbox';
    if (this.sandbox.active) {
      this.sandbox.syncEconomyToMap();
    }
    const effectiveCfg =
      isSandbox && this.sandbox.map.defaultPreset && typeof this.sandbox.map.defaultPreset === 'object'
        ? this.sandbox.map.defaultPreset
        : this.battleConfig;
    const effectivePresetName =
      isSandbox && this.sandbox.map.defaultPresetName
        ? this.sandbox.map.defaultPresetName
        : this.currentPresetName;
    return {
      version: 1,
      mode: isSandbox ? 'sandbox' : this.currentGameMode,
      mapId: isSandbox ? 'sandbox' : this.currentMapId,
      presetName: effectivePresetName,
      roster: {
        teamA: [...this.currentRoster.teamA],
        teamB: [...this.currentRoster.teamB],
      },
      shipOverrides: JSON.parse(JSON.stringify(this.currentShipOverrides)),
      airfieldOverrides: JSON.parse(JSON.stringify(this.currentAirfieldOverrides)),
      battleConfig: JSON.parse(JSON.stringify(effectiveCfg)),
      sandboxMap: isSandbox ? JSON.parse(JSON.stringify(this.sandbox.map)) : undefined,
      customDeployments: this.customDeployments
        ? JSON.parse(JSON.stringify(this.customDeployments))
        : undefined,
    };
  }

  private applySavedPayload(payload: SavedConfigPayload, sourceLabel: string): void {
    // Dedicated Battle Preset save/export: apply as active preset without abruptly launching a battle!
    if (payload.mode === 'preset') {
      const cfg = extractPresetConfig(payload);
      if (cfg) {
        this.userConfigOverride = cfg;
        this.battleConfig = cfg;
        this.currentPresetName = payload.presetName || sourceLabel;
        this.onlinePanels.showToast(`✅ 已应用战场预设「${this.currentPresetName}」`);
        if (this.inMainMenu) {
          this.onlinePanels.openMainMenu();
        }
      }
      return;
    }

    if (this.sandbox.active) {
      this.sandbox.setActive(false);
      this.hud.hideSandboxPanel();
    }
    this.setGameMode('sandbox');
    if (payload.roster) {
      this.currentRoster = {
        teamA: [...payload.roster.teamA],
        teamB: [...payload.roster.teamB],
      };
    }
    this.currentShipOverrides = payload.shipOverrides ? { ...payload.shipOverrides } : {};
    this.currentAirfieldOverrides = payload.airfieldOverrides ? { ...payload.airfieldOverrides } : {};
    if (payload.sandboxMap) {
      this.sandbox.setMap(payload.sandboxMap, false);
    } else {
      const baseId: MapId = payload.mapId && payload.mapId !== 'sandbox' ? payload.mapId : 'open_ocean';
      this.sandbox.loadBaseMap(baseId);
    }
    const mapPreset = payload.sandboxMap?.defaultPreset as BattleConfig | undefined;
    const loadedCfg = (mapPreset && typeof mapPreset === 'object' ? mapPreset : payload.battleConfig) as
      | BattleConfig
      | undefined;
    if (loadedCfg && typeof loadedCfg === 'object') {
      this.userConfigOverride = JSON.parse(JSON.stringify(loadedCfg)) as BattleConfig;
      this.battleConfig = this.userConfigOverride;
      this.currentPresetName =
        payload.sandboxMap?.defaultPresetName || payload.presetName || sourceLabel;
    }
    this.customDeployments = payload.customDeployments ?? null;

    // All loaded maps (from save code, cloud save, local save, or file) enter Sandbox Mode directly.
    const eco = this.sandbox.map.economy;
    if (eco) {
      this.sandbox.brush.ecoBudgetA = eco.budgetA;
      this.sandbox.brush.ecoBudgetB = eco.budgetB;
      this.sandbox.brush.ecoDeploySec = eco.deployTimeSec;
      this.sandbox.brush.ecoFactionA = eco.allowedFactions.teamA;
      this.sandbox.brush.ecoFactionB = eco.allowedFactions.teamB;
      this.sandbox.brush.ecoAllowLand = eco.allowLandUnits;
      this.sandbox.brush.ecoAllowAirfields = eco.allowAirfields;
    }
    this.inSetupScreen = false;
    this.enterSandboxMode();
    this.onlinePanels.showToast(`已加载「${sourceLabel}」，已进入沙盒模式`);
  }

  private onResize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}

new NavalBattleSimulation();
