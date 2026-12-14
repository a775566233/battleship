import {
  BattleLogEntry,
  CameraMode,
  FleetRosterConfig,
  FleetSide,
  ShipClassId,
  WeaponCategory,
} from '../types';
import { Battleship } from '../simulation/Battleship';
import { SHIP_CATALOG } from '../config/ships';
import { XRayPanel } from './XRayPanel';

export interface HUDCallbacks {
  onCameraModeChange: (mode: CameraMode) => void;
  onSelectFollowShip: (shipId: string) => void;
  onSpeedChange: (speed: number) => void;
  onTogglePause: () => void;
  onToggleRangeRings: () => void;
  onToggleXRay: () => void;
  onOpenFleetSetup: () => void;
  onStartWithRoster: (roster: FleetRosterConfig) => void;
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
  public readonly xrayPanel: XRayPanel;

  private uiHidden = false;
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
  private renderedRosterKeyA = '';
  private renderedRosterKeyB = '';
  private lastLogCount = 0;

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

      <div class="range-tooltip" id="range-tooltip" style="display:none"></div>
      <div id="xray-panel-host" style="display:none"></div>
      <div id="battle-modal-host"></div>
    `;

    this.hudChromeEl = this.root.querySelector('#hud-chrome')!;
    this.hudToggleFab = this.root.querySelector('#hud-toggle-fab')!;
    this.rangeTooltipEl = this.root.querySelector('#range-tooltip')!;
    this.hudToggleFab.onclick = () => this.toggleUIHidden();

    this.fleetACol = this.root.querySelector('#fleet-col-a')!;
    this.fleetBCol = this.root.querySelector('#fleet-col-b')!;
    this.rangeValEl = this.root.querySelector('#hud-range')!;
    this.clockEl = this.root.querySelector('#hud-clock')!;
    this.logEl = this.root.querySelector('#hud-log')!;
    this.modalEl = this.root.querySelector('#battle-modal-host')!;

    // Instant responsive selection on pointerdown (never swallowed by periodic updates & never conflicts with OrbitControls!)
    const onCardPointerDown = (e: PointerEvent) => {
      const card = (e.target as HTMLElement).closest('[data-ship-id]') as HTMLElement | null;
      if (card?.dataset.shipId) {
        e.stopPropagation();
        this.callbacks.onSelectFollowShip(card.dataset.shipId);
      }
    };
    this.fleetACol.addEventListener('pointerdown', onCardPointerDown);
    this.fleetBCol.addEventListener('pointerdown', onCardPointerDown);

    // Prevent pointer/wheel events on HUD controls from interfering with 3D camera
    const controlsBar = this.root.querySelector('.controls-bar')!;
    controlsBar.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.logEl.addEventListener('pointerdown', (e) => e.stopPropagation());

    const camGroup = this.root.querySelector('#cam-group')!;
    const camDefs: Array<[CameraMode, string]> = [
      ['overview', '舰队全景'],
      ['cinematic', '电影追踪'],
      ['follow', '跟随舰船'],
      ['free', '自由视角'],
    ];
    for (const [mode, label] of camDefs) {
      const btn = document.createElement('button');
      btn.className = 'ctrl-btn' + (mode === 'overview' ? ' active' : '');
      btn.textContent = label;
      btn.onclick = () => this.callbacks.onCameraModeChange(mode);
      camGroup.appendChild(btn);
      this.camButtons.set(mode, btn);
    }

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
    this.pauseBtn.onclick = () => this.callbacks.onTogglePause();
    actionGroup.appendChild(this.pauseBtn);

    this.ringsBtn = document.createElement('button');
    this.ringsBtn.className = 'ctrl-btn';
    this.ringsBtn.textContent = '射程圈';
    this.ringsBtn.onclick = () => this.callbacks.onToggleRangeRings();
    actionGroup.appendChild(this.ringsBtn);

    this.xrayBtn = document.createElement('button');
    this.xrayBtn.className = 'ctrl-btn xray-toggle-btn';
    this.xrayBtn.textContent = '🔍 毁伤透视 (X)';
    this.xrayBtn.onclick = () => this.callbacks.onToggleXRay();
    actionGroup.appendChild(this.xrayBtn);

    const setupBtn = document.createElement('button');
    setupBtn.className = 'ctrl-btn';
    setupBtn.textContent = '⚙ 编队配置';
    setupBtn.onclick = () => this.callbacks.onOpenFleetSetup();
    actionGroup.appendChild(setupBtn);

    const restartBtn = document.createElement('button');
    restartBtn.className = 'ctrl-btn restart-btn';
    restartBtn.textContent = '重新开始 (R)';
    restartBtn.onclick = () => this.callbacks.onRestart();
    actionGroup.appendChild(restartBtn);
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
    this.xrayBtn.textContent = active ? '🔍 关闭透视 (X)' : '🔍 毁伤透视 (X)';
    this.xrayPanel.setVisible(active);
  }

  public update(
    teamA: Battleship[],
    teamB: Battleship[],
    focusedShipId: string | null,
    battleTime: number,
    logs: BattleLogEntry[],
    continueUntilSunkMode: boolean,
    tacticTextA = '',
    tacticTextB = ''
  ): void {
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

    this.rangeValEl.textContent = Number.isFinite(minDist) ? `${Math.round(minDist)} m` : '交战结束';
    const tacticLine = tacticTextA && tacticTextB ? ` · 红:${tacticTextA} | 蓝:${tacticTextB}` : '';
    this.clockEl.textContent = `时长 ${formatClock(battleTime)} · 红方 ${afloatA}/${teamA.length} vs 蓝方 ${afloatB}/${teamB.length}${continueUntilSunkMode ? ' · 追击击沉' : ''}${tacticLine}`;

    const compact = teamA.length > 1 || teamB.length > 1;
    this.syncFleetColumn(this.fleetACol, teamA, focusedShipId, compact, 'A');
    this.syncFleetColumn(this.fleetBCol, teamB, focusedShipId, compact, 'B');

    this.xrayPanel.update(teamA, teamB);

    if (logs.length !== this.lastLogCount) {
      this.lastLogCount = logs.length;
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
    focusedShipId: string | null,
    compact: boolean,
    sideKey: 'A' | 'B'
  ): void {
    const rosterKey = ships.map((s) => s.config.id).join(',') + `|${compact}`;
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
    }

    for (const ship of ships) {
      this.updateShipCardInPlace(ship, ship.config.id === focusedShipId);
    }
  }

  private updateShipCardInPlace(ship: Battleship, focused: boolean): void {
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
        : ship.tacticalState;

    const badges: string[] = [];
    badges.push(`<span class="badge">${statusLabel}</span>`);
    badges.push(`<span class="badge">${ship.getSpeedKnots().toFixed(1)} kt</span>`);
    if (stab.activeFireCount > 0) badges.push(`<span class="badge badge-fire">🔥 ×${stab.activeFireCount}</span>`);
    if (stab.floodedCompartmentCount > 0) badges.push(`<span class="badge badge-flood">🌊 ×${stab.floodedCompartmentCount}</span>`);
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
      if (ship.flightDeckBlocked) {
        weaponBadgesList.push(`<span class="weapon-status ws-dead">✈ 甲板受损/停飞</span>`);
      } else if (ship.aircraftReserve <= 0 && ship.fighterReserve <= 0) {
        weaponBadgesList.push(`<span class="weapon-status ws-out">✈ 机库空虚</span>`);
      } else {
        weaponBadgesList.push(
          `<span class="weapon-status ws-firing">✈ 攻击${ship.aircraftReserve}/${aw.totalAircraft} · 战斗${ship.fighterReserve}/${aw.fighterReserve}</span>`
        );
      }
    }
    for (const [cat, name] of cats) {
      const s = ship.getWeaponCategorySummary(cat);
      if (s.total === 0) continue;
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
   * Pre-Battle Fleet Builder & Faction Assignment Overlay
   */
  public showFleetSetupModal(initialRoster: FleetRosterConfig, maxPerFleet = 10): void {
    const roster: FleetRosterConfig = {
      teamA: [...initialRoster.teamA],
      teamB: [...initialRoster.teamB],
    };

    const presets: Array<{ label: string; teamA: ShipClassId[]; teamB: ShipClassId[] }> = [
      { label: '中途岛航母决战', teamA: ['akagi', 'yamato', 'fletcher', 'fletcher'], teamB: ['enterprise', 'iowa', 'fletcher', 'fletcher'] },
      { label: '航母特混大舰队(7v7)', teamA: ['akagi', 'akagi', 'yamato', 'bismarck', 'prinz_eugen', 'fletcher', 's100'], teamB: ['enterprise', 'enterprise', 'iowa', 'hood', 'warspite', 'fletcher', 'fletcher'] },
      { label: '日德兰海战(一战)', teamA: ['derfflinger', 'derfflinger', 'emden', 'v25', 'v25'], teamB: ['warspite', 'warspite', 'dreadnought', 'dreadnought'] },
      { label: '丹麦海峡(二战)', teamA: ['bismarck', 'prinz_eugen'], teamB: ['hood', 'fletcher'] },
      { label: '航母单挑(赤城vs企业)', teamA: ['akagi'], teamB: ['enterprise'] },
    ];

    const getName = (cid: ShipClassId) =>
      SHIP_CATALOG.find((m) => m.classId === cid)?.nameCn ?? cid;
    const getCat = (cid: ShipClassId) =>
      SHIP_CATALOG.find((m) => m.classId === cid)?.categoryCn ?? '';

    const render = () => {
      const canStart = roster.teamA.length > 0 && roster.teamB.length > 0;
      this.modalEl.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card fleet-setup-card">
            <div class="modal-title" style="color:#f8fafc">⚓ 舰队编成与阵营分配</div>
            <div class="modal-subtitle">自由添加航母、一战/二战战列舰、战巡、巡洋舰、驱逐舰与鱼雷艇（每方最多 ${maxPerFleet} 艘，可在 battle-config.json 调整）</div>

            <div class="preset-bar">
              <span class="preset-label">快速预设：</span>
              ${presets
                .map(
                  (p, i) => `<button class="ctrl-btn" data-preset="${i}">${p.label}</button>`
                )
                .join('')}
            </div>

            <div class="fleet-builder-grid">
              <div class="fleet-box fleet-box-a">
                <div class="fleet-box-title" style="color:#ff6b4a">红方舰队 (${roster.teamA.length}/${maxPerFleet})</div>
                <div class="fleet-list">
                  ${
                    roster.teamA.length === 0
                      ? '<div class="fleet-empty">请从中间舰船库添加舰船</div>'
                      : roster.teamA
                          .map(
                            (cid, idx) => `
                            <div class="fleet-member">
                              <span>${getName(cid)} <small>(${getCat(cid)})</small></span>
                              <button class="rm-btn" data-rm-fleet="teamA" data-rm-idx="${idx}">×</button>
                            </div>`
                          )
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
                <div class="fleet-box-title" style="color:#38bdf8">蓝方舰队 (${roster.teamB.length}/${maxPerFleet})</div>
                <div class="fleet-list">
                  ${
                    roster.teamB.length === 0
                      ? '<div class="fleet-empty">请从中间舰船库添加舰船</div>'
                      : roster.teamB
                          .map(
                            (cid, idx) => `
                            <div class="fleet-member">
                              <span>${getName(cid)} <small>(${getCat(cid)})</small></span>
                              <button class="rm-btn" data-rm-fleet="teamB" data-rm-idx="${idx}">×</button>
                            </div>`
                          )
                          .join('')
                  }
                </div>
              </div>
            </div>

            <div class="modal-actions">
              <button class="primary-restart" id="start-fleet-battle-btn" ${canStart ? '' : 'disabled'}>
                ⚔ 开始舰队对轰
              </button>
            </div>
          </div>
        </div>
      `;

      this.modalEl.querySelectorAll('[data-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = presets[Number((btn as HTMLElement).dataset.preset)];
          roster.teamA = p.teamA.slice(0, maxPerFleet);
          roster.teamB = p.teamB.slice(0, maxPerFleet);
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
          roster[fleet].splice(idx, 1);
          render();
        });
      });

      this.modalEl.querySelector('#start-fleet-battle-btn')?.addEventListener('click', () => {
        if (roster.teamA.length > 0 && roster.teamB.length > 0) {
          this.hideModal();
          this.callbacks.onStartWithRoster({
            teamA: [...roster.teamA],
            teamB: [...roster.teamB],
          });
        }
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
  }

  public hideModal(): void {
    this.modalEl.innerHTML = '';
  }
}
