import {
  ExportCodeRecord,
  FleetRosterConfig,
  FleetSide,
  GameMode,
  MapConfig,
  MapId,
  PVPLimits,
  PVPExtraUnitType,
  PVPRoomState,
  PVPRoomSummary,
  SaveKind,
  SavedConfigPayload,
  ShipCategory,
  ShipClassId,
  ShipDeploymentPose,
} from '../types';
import { ServerClient } from '../services/ServerClient';
import {
  AIDifficulty,
  AIR_WING_PACKAGES,
  AIRFIELD_BASE_COST,
  BattleEconomyConfig,
  DEFAULT_AIRFIELD_CAPACITY,
  DeployableLandKind,
  DeployedLandEntry,
  DeployedShipEntry,
  FactionPool,
  SideDeploymentPlan,
  getAAGunCost,
  getAircraftCost,
  getAllowedAAGunsForSide,
  getAllowedAircraftForSide,
  getAllowedArtilleryForSide,
  getAllowedCoastalBatteriesForSide,
  getAllowedShipsForSide,
  getAllowedTanksForSide,
  getArtilleryCost,
  getCarrierHangarCapacity,
  getCoastalBatteryCost,
  getEconomyForMap,
  getFortCost,
  getInfantryCost,
  getLoadoutCost,
  getLoadoutTotalCount,
  getShipCost,
  getSidePlanCost,
  getTankCost,
} from '../config/economy';
import {
  AA_GUN_CATALOG,
  ARTILLERY_CATALOG,
  COASTAL_BATTERY_CATALOG,
  CoastalBatteryModelId,
  TANK_CATALOG,
} from '../config/landUnits';
import { getAircraftModel } from '../config/aircraft';
import {
  AMPHIBIOUS_SHIP_CATALOG,
  AmphibiousShipClassId,
  LANDING_CRAFT_CATALOG,
  LandingCraftCargoItem,
  LandingCraftClassId,
  PACKED_CRAFT_BUNDLES,
} from '../config/amphibiousUnits';
import {
  createLocalSave,
  DEFAULT_PVP_LIMITS,
  deleteLocalSave,
  downloadSaveFile,
  extractPresetConfig,
  getShipCategory,
  getShipTons,
  listLocalPresets,
  listLocalSaves,
  parseSaveFileText,
  PVP_EXTRA_UNITS,
  updateLocalSave,
  validateRosterLimits,
} from '../services/StorageManager';
import { BattleConfig } from '../config/battleConfig';
import { MAP_CATALOG } from '../config/maps';
import { SHIP_CATALOG } from '../config/ships';
import { NAVAL_FORMATIONS, NavalFormationId } from '../sandbox/SandboxEntityRegistry';
import { UnitControlMode, getTacticalStatusDisplay } from '../simulation/UnitControlState';

export interface PresetSelection {
  name: string;
  config: BattleConfig;
}

export interface SandboxSaveSource {
  kind: 'local' | 'cloud';
  id: string | number;
  name: string;
  description: string;
}

export interface SandboxSaveModalActions {
  getSourceLabel: () => string;
  onSave: (done: (msg?: string) => void) => void;
  onSaveAs: (done: (msg?: string) => void) => void;
}

export interface OnlinePanelsCallbacks {
  getCurrentPayload: () => SavedConfigPayload;
  getCurrentMode: () => GameMode;
  getSandboxMap: () => MapConfig;
  getDefaultBattleConfig: () => BattleConfig;
  getActivePreset: () => PresetSelection;
  openCustomPresetEditor: (
    curName: string,
    curCfg: BattleConfig,
    onDone: (name: string, cfg: BattleConfig) => void,
    onCancel: () => void
  ) => void;
  applyLoadedPayload: (
    payload: SavedConfigPayload,
    sourceLabel: string,
    saveSource?: SandboxSaveSource | null
  ) => void;
  onSaveMetadataUpdated?: (source: SandboxSaveSource) => void;
  onAuthChanged: () => void;
  onSelectMode: (mode: GameMode) => void;
  onStartDemoSetup: (mapId?: MapId, customSandboxMap?: MapConfig) => void;
  onOpenSandboxTerrain: (
    baseMapId: MapId,
    preset?: PresetSelection,
    customSandboxMap?: MapConfig,
    saveSource?: SandboxSaveSource | null
  ) => void;
  onOpenSandboxUnitDeploy: (baseMapId: MapId, preset?: PresetSelection) => void;
  onStartVsAIDeploy: (
    mapId: MapId,
    roster: FleetRosterConfig,
    preset?: PresetSelection,
    customSandboxMap?: MapConfig,
    aiDifficulty?: AIDifficulty
  ) => void;
  onJoinOnlineRoom: (room: PVPRoomSummary, myFleet: FleetSide) => void;
  onOpenConfigFromMenu: () => void;
  onOpenSettingsFromMenu?: () => void;
}

const ALL_CATS: Array<{ id: ShipCategory; name: string }> = [
  { id: 'BB', name: '战列舰 BB' },
  { id: 'BC', name: '战列巡洋 BC' },
  { id: 'CA', name: '重巡洋舰 CA' },
  { id: 'CL', name: '轻巡洋舰 CL' },
  { id: 'DD', name: '驱逐舰 DD' },
  { id: 'TB', name: '鱼雷艇 TB' },
  { id: 'CV', name: '航空母舰 CV' },
];

export class OnlinePanels {
  private hostEl: HTMLElement;
  private client: ServerClient;
  private callbacks: OnlinePanelsCallbacks;
  private deployPanelEl: HTMLElement;
  private rtsBarEl: HTMLElement;
  private rtsBarInitialized = false;
  private rtsModePillEl: HTMLElement | null = null;
  private rtsSelInfoEl: HTMLElement | null = null;
  private rtsAiBtnEl: HTMLButtonElement | null = null;
  private rtsClrBtnEl: HTMLButtonElement | null = null;
  private rtsDeployBtnEl: HTMLButtonElement | null = null;
  private rtsStrikeBtnEl: HTMLButtonElement | null = null;
  private rtsCtrlBadgeEl: HTMLElement | null = null;
  private rtsCallbacks: {
    onSelectAll: () => void;
    onResumeAI: () => void;
    onClearSelect: () => void;
    onDeployCraft?: () => void;
    onAirStrike?: () => void;
  } | null = null;
  private toastEl: HTMLElement;
  private toastTimer: number | null = null;

  constructor(root: HTMLElement, client: ServerClient, callbacks: OnlinePanelsCallbacks) {
    this.client = client;
    this.callbacks = callbacks;

    this.hostEl = document.createElement('div');
    this.hostEl.className = 'online-modal-host';
    root.appendChild(this.hostEl);

    this.deployPanelEl = document.createElement('div');
    this.deployPanelEl.className = 'deploy-panel hud-panel';
    this.deployPanelEl.style.display = 'none';
    root.appendChild(this.deployPanelEl);

    this.rtsBarEl = document.createElement('div');
    this.rtsBarEl.className = 'rts-command-bar hud-panel';
    this.rtsBarEl.style.display = 'none';
    root.appendChild(this.rtsBarEl);

    this.toastEl = document.createElement('div');
    this.toastEl.className = 'online-toast';
    root.appendChild(this.toastEl);
  }

  public showToast(msg: string, isError = false): void {
    this.toastEl.textContent = msg;
    this.toastEl.className = `online-toast show ${isError ? 'err' : 'ok'}`;
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('show');
    }, 3600);
  }

  public closeModal(): void {
    this.hostEl.innerHTML = '';
  }

  // =========================================================================
  // 0. GAME START SCREEN / MAIN MENU (《舰队对决》)
  // =========================================================================
  public openMainMenu(): void {
    const user = this.client.getUser();
    const srvUrl = this.client.getServerUrl();
    const shortSrv = srvUrl.replace(/^https?:\/\//i, '');
    const accountLabel = user
      ? `👤 ${user.username} (${user.usedSlots}/${user.effectiveMaxSlots})`
      : '👤 游客模式 · 登录/注册';

    this.hostEl.innerHTML = `
      <div class="title-screen-overlay" id="title-screen-overlay">
        <div class="title-topbar">
          <div class="title-brand-mini">
            <span class="title-anchor">⚓</span>
            <div>
              <div class="title-brand-name">舰队对决</div>
              <div class="title-brand-sub">FLEET SHOWDOWN · 3D 海空两栖模拟器</div>
            </div>
          </div>

          <div class="title-topbar-actions">
            <button class="title-pill-btn" id="menu-server-btn" title="设置服务器地址">
              🌐 <span class="title-srv-text">${shortSrv}</span>
            </button>
            <button class="title-pill-btn ${user ? 'is-logged' : ''}" id="menu-account-btn" title="账号与设置">
              ${accountLabel}
            </button>
            <button class="title-pill-btn" id="menu-saves-top-btn" title="存档与存档码">
              💾 存档 / 存档码
            </button>
          </div>
        </div>

        <div class="title-center">
          <div class="title-hero">
            <div class="title-kicker">FLEET SHOWDOWN</div>
            <h1 class="title-main-heading">舰 队 对 决</h1>
            <p class="title-tagline">3D 历史海空大战 · 两栖夺岛 · 自由沙盒 · 联机对决</p>
          </div>

          <div class="title-mode-grid">
            <button class="title-mode-card mode-demo" id="menu-mode-demo">
              <div class="tmc-head">
                <span class="tmc-icon">🎬</span>
                <span class="tmc-badge">经典战役</span>
              </div>
              <div class="tmc-title">演示模式</div>
              <div class="tmc-desc">选择经典历史海域与战役，自由编配舰队与航空力量，观赏海空与两栖演习。</div>
              <div class="tmc-cta">进入配置 →</div>
            </button>

            <button class="title-mode-card mode-sandbox" id="menu-mode-sandbox">
              <div class="tmc-head">
                <span class="tmc-icon">🛠</span>
                <span class="tmc-badge">自由创作</span>
              </div>
              <div class="tmc-title">沙盒模式</div>
              <div class="tmc-desc">自由编辑岛屿、要塞与机场地形，自定义双方初始阵位，并实时指挥舰队作战。</div>
              <div class="tmc-cta">进入沙盒 →</div>
            </button>

            <button class="title-mode-card mode-pvp" id="menu-mode-pvp">
              <div class="tmc-head">
                <span class="tmc-icon">⚔</span>
                <span class="tmc-badge">人机 · 联机</span>
              </div>
              <div class="tmc-title">对战模式</div>
              <div class="tmc-desc">挑战人机对手，或加入联机对战房间，与好友展开实时舰队对决。</div>
              <div class="tmc-cta">进入对战 →</div>
            </button>
          </div>

          <div class="title-secondary-bar">
            <button class="title-sec-btn" id="menu-saves-btn">💾 存档与存档码</button>
            <button class="title-sec-btn" id="menu-config-btn">⚙ 战场预设</button>
            <button class="title-sec-btn" id="menu-settings-btn">🎛 操控设置</button>
            <button class="title-sec-btn" id="menu-account-sec-btn">👤 账号与服务器</button>
          </div>
        </div>

        <div class="title-footer">
          <span>提示：进入战斗后可按 <strong>X</strong> 开启 3D 毁伤透视 · <strong>H</strong> 隐藏/展开界面 · <strong>空格</strong> 暂停 · 随时点击 <strong>🏠 主菜单</strong> 返回本页</span>
        </div>
      </div>
    `;

    const backToMenu = () => this.openMainMenu();

    this.hostEl.querySelector('#menu-mode-demo')?.addEventListener('click', () => {
      this.closeModal();
      this.callbacks.onStartDemoSetup();
    });
    this.hostEl.querySelector('#menu-mode-sandbox')?.addEventListener('click', () => {
      this.callbacks.onSelectMode('sandbox');
      this.openModeHubModal('sandbox', backToMenu, '← 返回主菜单');
    });
    this.hostEl.querySelector('#menu-mode-pvp')?.addEventListener('click', () => {
      this.callbacks.onSelectMode('pvp');
      this.openModeHubModal('pvp', backToMenu, '← 返回主菜单');
    });
    this.hostEl.querySelector('#menu-saves-top-btn')?.addEventListener('click', () => {
      this.openSavesModal('local', backToMenu, '← 返回主菜单');
    });
    this.hostEl.querySelector('#menu-saves-btn')?.addEventListener('click', () => {
      this.openSavesModal('local', backToMenu, '← 返回主菜单');
    });
    this.hostEl.querySelector('#menu-config-btn')?.addEventListener('click', () => {
      this.closeModal();
      this.callbacks.onOpenConfigFromMenu();
    });
    this.hostEl.querySelector('#menu-settings-btn')?.addEventListener('click', () => {
      this.callbacks.onOpenSettingsFromMenu?.();
    });
    this.hostEl.querySelector('#menu-server-btn')?.addEventListener('click', () => {
      this.openAccountModal(backToMenu, '← 返回主菜单');
    });
    this.hostEl.querySelector('#menu-account-btn')?.addEventListener('click', () => {
      this.openAccountModal(backToMenu, '← 返回主菜单');
    });
    this.hostEl.querySelector('#menu-account-sec-btn')?.addEventListener('click', () => {
      this.openAccountModal(backToMenu, '← 返回主菜单');
    });
  }

  // =========================================================================
  // 1. ACCOUNT / GUEST / LOGIN / EMAIL-VERIFIED REGISTER / PASSWORD RESET
  // =========================================================================
  public openAccountModal(onClose?: () => void, closeLabel?: string): void {
    let tab: 'login' | 'register' | 'reset' = 'login';
    let statusMsg = '';
    let statusErr = false;

    // Preserve form inputs across re-renders (e.g., when clicking Send Verification Code!)
    let loginIdent = '';
    let loginPass = '';
    let regUser = '';
    let regEmail = '';
    let regCode = '';
    let regPass = '';
    let rstEmail = '';
    let rstCode = '';
    let rstPass = '';
    let rstPass2 = '';

    let regCooldown = 0;
    let rstCooldown = 0;
    let cooldownTimer: number | null = null;

    const stopTimer = () => {
      if (cooldownTimer !== null) {
        window.clearInterval(cooldownTimer);
        cooldownTimer = null;
      }
    };

    const ensureTimer = () => {
      if (cooldownTimer !== null) return;
      cooldownTimer = window.setInterval(() => {
        if (!this.hostEl.querySelector('#acct-close-btn')) {
          stopTimer();
          return;
        }
        let changed = false;
        if (regCooldown > 0) {
          regCooldown--;
          changed = true;
        }
        if (rstCooldown > 0) {
          rstCooldown--;
          changed = true;
        }
        if (changed) {
          const rb = this.hostEl.querySelector('#reg-send-code-btn') as HTMLButtonElement | null;
          if (rb) {
            rb.disabled = regCooldown > 0;
            rb.textContent = regCooldown > 0 ? `重发 (${regCooldown}s)` : '发送验证码';
          }
          const pb = this.hostEl.querySelector('#rst-send-code-btn') as HTMLButtonElement | null;
          if (pb) {
            pb.disabled = rstCooldown > 0;
            pb.textContent = rstCooldown > 0 ? `重发 (${rstCooldown}s)` : '发送验证码';
          }
        }
        if (regCooldown <= 0 && rstCooldown <= 0) {
          stopTimer();
        }
      }, 1000);
    };

    const captureInputs = () => {
      const lu = this.hostEl.querySelector('#auth-username') as HTMLInputElement | null;
      const lp = this.hostEl.querySelector('#auth-password') as HTMLInputElement | null;
      if (lu) loginIdent = lu.value;
      if (lp) loginPass = lp.value;

      const ru = this.hostEl.querySelector('#reg-username') as HTMLInputElement | null;
      const re = this.hostEl.querySelector('#reg-email') as HTMLInputElement | null;
      const rc = this.hostEl.querySelector('#reg-code') as HTMLInputElement | null;
      const rp = this.hostEl.querySelector('#reg-password') as HTMLInputElement | null;
      if (ru) regUser = ru.value;
      if (re) regEmail = re.value;
      if (rc) regCode = rc.value;
      if (rp) regPass = rp.value;

      const pe = this.hostEl.querySelector('#rst-email') as HTMLInputElement | null;
      const pc = this.hostEl.querySelector('#rst-code') as HTMLInputElement | null;
      const pp = this.hostEl.querySelector('#rst-password') as HTMLInputElement | null;
      const pp2 = this.hostEl.querySelector('#rst-password2') as HTMLInputElement | null;
      if (pe) rstEmail = pe.value;
      if (pc) rstCode = pc.value;
      if (pp) rstPass = pp.value;
      if (pp2) rstPass2 = pp2.value;
    };

    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

    const render = () => {
      const user = this.client.getUser();
      const srvUrl = this.client.getServerUrl();

      let guestFormHtml = '';
      if (!user) {
        if (tab === 'login') {
          guestFormHtml = `
            <div class="online-box">
              <div class="online-form-row">
                <label>用户名或邮箱</label>
                <input id="auth-username" class="online-input" value="${esc(loginIdent)}" placeholder="输入用户名或邮箱" />
              </div>
              <div class="online-form-row">
                <label>密码</label>
                <input id="auth-password" type="password" class="online-input" value="${esc(loginPass)}" placeholder="输入密码" />
              </div>
              <button class="primary-restart" id="auth-submit-btn" style="width:100%;margin-top:6px">登录</button>
              <div style="text-align:right;margin-top:8px">
                <button class="ctrl-btn" id="goto-reset-link" style="font-size:11.5px;padding:3px 9px">忘记密码？</button>
              </div>
            </div>`;
        } else if (tab === 'register') {
          guestFormHtml = `
            <div class="online-box">
              <div class="online-form-row">
                <label>用户名</label>
                <input id="reg-username" class="online-input" value="${esc(regUser)}" placeholder="2～32 个字符" />
              </div>
              <div class="online-form-row">
                <label>邮箱</label>
                <div style="display:flex;gap:8px;align-items:center">
                  <input id="reg-email" type="email" class="online-input" value="${esc(regEmail)}" placeholder="输入邮箱地址" style="flex:1" />
                  <button class="ctrl-btn" id="reg-send-code-btn" ${regCooldown > 0 ? 'disabled' : ''}>
                    ${regCooldown > 0 ? `重发 (${regCooldown}s)` : '发送验证码'}
                  </button>
                </div>
              </div>
              <div class="online-form-row">
                <label>验证码</label>
                <input id="reg-code" class="online-input" maxlength="6" value="${esc(regCode)}" placeholder="输入 6 位验证码" />
              </div>
              <div class="online-form-row">
                <label>密码</label>
                <input id="reg-password" type="password" class="online-input" value="${esc(regPass)}" placeholder="输入密码" />
              </div>
              <button class="primary-restart" id="reg-submit-btn" style="width:100%;margin-top:6px">注册</button>
            </div>`;
        } else {
          guestFormHtml = `
            <div class="online-box">
              <div class="online-form-row">
                <label>邮箱</label>
                <div style="display:flex;gap:8px;align-items:center">
                  <input id="rst-email" type="email" class="online-input" value="${esc(rstEmail)}" placeholder="输入注册邮箱" style="flex:1" />
                  <button class="ctrl-btn" id="rst-send-code-btn" ${rstCooldown > 0 ? 'disabled' : ''}>
                    ${rstCooldown > 0 ? `重发 (${rstCooldown}s)` : '发送验证码'}
                  </button>
                </div>
              </div>
              <div class="online-form-row">
                <label>验证码</label>
                <input id="rst-code" class="online-input" maxlength="6" value="${esc(rstCode)}" placeholder="输入 6 位验证码" />
              </div>
              <div class="online-form-row">
                <label>新密码</label>
                <input id="rst-password" type="password" class="online-input" value="${esc(rstPass)}" placeholder="输入新密码" />
              </div>
              <div class="online-form-row">
                <label>确认新密码</label>
                <input id="rst-password2" type="password" class="online-input" value="${esc(rstPass2)}" placeholder="再次输入新密码" />
              </div>
              <button class="primary-restart" id="rst-submit-btn" style="width:100%;margin-top:6px">重置密码</button>
            </div>`;
        }
      }

      this.hostEl.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card online-card" style="max-width:540px">
            <div class="modal-title" style="color:#f8fafc">👤 账号与服务器</div>
            <div class="modal-subtitle">
              ${
                user
                  ? `已登录 <strong>${user.username}</strong> · 云端存档 ${user.usedSlots}/${user.effectiveMaxSlots}`
                  : '登录后可使用云端存档、存档码分享与联机对战'
              }
            </div>

            ${statusMsg ? `<div class="online-banner ${statusErr ? 'err' : 'ok'}">${statusMsg}</div>` : ''}

            <div class="online-box">
              <div class="online-box-title">🌐 服务器地址</div>
              <div style="display:flex;gap:8px;align-items:center">
                <input id="srv-url-input" class="online-input" value="${esc(srvUrl)}" placeholder="http://localhost:8080" style="flex:1" />
                <button class="ctrl-btn" id="srv-save-btn">保存</button>
                <button class="ctrl-btn" id="srv-test-btn">测试连接</button>
              </div>
            </div>

            ${
              user
                ? `
              <div class="online-box" style="margin-top:10px">
                <div class="online-box-title">⚓ 当前账号</div>
                <div style="font-size:13px;line-height:1.85;color:#d6e7f7">
                  <div>用户名：<strong>${user.username}</strong> ${user.role === 'admin' ? '<span class="cat-pill" style="background:rgba(245,158,11,0.3);color:#fde68a">管理员</span>' : ''}</div>
                  ${user.email ? `<div>邮箱：<strong>${user.email}</strong></div>` : ''}
                  <div>云端存档：<strong>${user.usedSlots} / ${user.effectiveMaxSlots}</strong></div>
                </div>
                <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
                  ${
                    user.role === 'admin'
                      ? `<a class="ctrl-btn" href="${srvUrl}/admin" target="_blank" rel="noopener" style="text-decoration:none">🛠 管理后台</a>`
                      : ''
                  }
                  <button class="ctrl-btn" id="acct-open-saves-btn">💾 存档与存档码</button>
                  <button class="ctrl-btn" id="acct-logout-btn" style="border-color:rgba(239,68,68,0.6);color:#fca5a5">退出登录</button>
                </div>
              </div>`
                : `
              <div class="online-tabs" style="margin-top:12px">
                <button class="online-tab ${tab === 'login' ? 'active' : ''}" data-atab="login">🔐 登录</button>
                <button class="online-tab ${tab === 'register' ? 'active' : ''}" data-atab="register">📝 注册</button>
                <button class="online-tab ${tab === 'reset' ? 'active' : ''}" data-atab="reset">🔑 找回密码</button>
              </div>
              ${guestFormHtml}`
            }

            <div class="modal-actions" style="margin-top:14px">
              <button class="secondary-btn" id="acct-close-btn">${closeLabel ?? (user ? '关闭' : '以游客身份继续')}</button>
            </div>
          </div>
        </div>
      `;

      const urlInput = this.hostEl.querySelector('#srv-url-input') as HTMLInputElement | null;
      this.hostEl.querySelector('#srv-save-btn')?.addEventListener('click', () => {
        captureInputs();
        if (urlInput) {
          this.client.setServerUrl(urlInput.value);
          statusMsg = `服务器地址已保存：${this.client.getServerUrl()}`;
          statusErr = false;
          this.showToast('服务器地址已保存');
          render();
        }
      });

      this.hostEl.querySelector('#srv-test-btn')?.addEventListener('click', async () => {
        captureInputs();
        if (urlInput) this.client.setServerUrl(urlInput.value);
        try {
          await this.client.checkHealth();
          statusMsg = '连接成功！';
          statusErr = false;
        } catch (e: any) {
          statusMsg = e.message;
          statusErr = true;
        }
        render();
      });

      this.hostEl.querySelectorAll('[data-atab]').forEach((b) => {
        b.addEventListener('click', () => {
          captureInputs();
          tab = (b as HTMLElement).dataset.atab as 'login' | 'register' | 'reset';
          statusMsg = '';
          render();
        });
      });

      this.hostEl.querySelector('#goto-reset-link')?.addEventListener('click', () => {
        captureInputs();
        if (loginIdent.includes('@') && !rstEmail) rstEmail = loginIdent;
        tab = 'reset';
        statusMsg = '';
        render();
      });

      // Login submit
      this.hostEl.querySelector('#auth-submit-btn')?.addEventListener('click', async () => {
        captureInputs();
        if (urlInput) this.client.setServerUrl(urlInput.value);
        try {
          const loggedUser = await this.client.login(loginIdent.trim(), loginPass);
          statusMsg = '登录成功！';
          statusErr = false;
          this.callbacks.onAuthChanged();
          this.showToast(`欢迎回来，${loggedUser.username}！`);
          render();
        } catch (e: any) {
          statusMsg = e.message;
          statusErr = true;
          render();
        }
      });

      // Register: Send email verification code
      this.hostEl.querySelector('#reg-send-code-btn')?.addEventListener('click', async () => {
        captureInputs();
        if (urlInput) this.client.setServerUrl(urlInput.value);
        if (!regEmail.trim()) {
          statusMsg = '请先输入注册邮箱地址';
          statusErr = true;
          render();
          return;
        }
        try {
          const res = await this.client.sendRegisterCode(regEmail.trim());
          regCooldown = res.cooldownSec || 60;
          ensureTimer();
          statusMsg = res.devCode
            ? `${res.message}（验证码：${res.devCode}）`
            : res.message;
          statusErr = false;
          this.showToast('验证码已发送');
          render();
        } catch (e: any) {
          statusMsg = e.message;
          statusErr = true;
          render();
        }
      });

      // Register submit
      this.hostEl.querySelector('#reg-submit-btn')?.addEventListener('click', async () => {
        captureInputs();
        if (urlInput) this.client.setServerUrl(urlInput.value);
        try {
          const u = await this.client.register(regUser.trim(), regEmail.trim(), regCode.trim(), regPass);
          statusMsg = '注册成功！';
          statusErr = false;
          this.callbacks.onAuthChanged();
          this.showToast(`欢迎加入《舰队对决》，${u.username}！`);
          render();
        } catch (e: any) {
          statusMsg = e.message;
          statusErr = true;
          render();
        }
      });

      // Reset password: Send code
      this.hostEl.querySelector('#rst-send-code-btn')?.addEventListener('click', async () => {
        captureInputs();
        if (urlInput) this.client.setServerUrl(urlInput.value);
        if (!rstEmail.trim()) {
          statusMsg = '请先输入账号绑定的邮箱地址';
          statusErr = true;
          render();
          return;
        }
        try {
          const res = await this.client.sendPasswordResetCode(rstEmail.trim());
          rstCooldown = res.cooldownSec || 60;
          ensureTimer();
          statusMsg = res.devCode
            ? `${res.message}（验证码：${res.devCode}）`
            : res.message;
          statusErr = false;
          this.showToast('验证码已发送');
          render();
        } catch (e: any) {
          statusMsg = e.message;
          statusErr = true;
          render();
        }
      });

      // Reset password submit
      this.hostEl.querySelector('#rst-submit-btn')?.addEventListener('click', async () => {
        captureInputs();
        if (urlInput) this.client.setServerUrl(urlInput.value);
        if (rstPass !== rstPass2) {
          statusMsg = '两次输入的新密码不一致';
          statusErr = true;
          render();
          return;
        }
        try {
          const res = await this.client.resetPassword(rstEmail.trim(), rstCode.trim(), rstPass);
          loginIdent = rstEmail.trim();
          loginPass = '';
          rstCode = '';
          rstPass = '';
          rstPass2 = '';
          tab = 'login';
          statusMsg = res.message || '密码重置成功，请使用新密码登录';
          statusErr = false;
          this.showToast('密码已重置，请登录');
          render();
        } catch (e: any) {
          statusMsg = e.message;
          statusErr = true;
          render();
        }
      });

      this.hostEl.querySelector('#acct-logout-btn')?.addEventListener('click', () => {
        this.client.logout();
        this.callbacks.onAuthChanged();
        statusMsg = '已退出登录，当前为游客模式';
        statusErr = false;
        render();
      });

      this.hostEl.querySelector('#acct-open-saves-btn')?.addEventListener('click', () => {
        stopTimer();
        this.openSavesModal('local', onClose, closeLabel);
      });

      this.hostEl.querySelector('#acct-close-btn')?.addEventListener('click', () => {
        stopTimer();
        this.closeModal();
        onClose?.();
      });
    };

    render();
  }

  // =========================================================================
  // 2. SAVES (LOCAL UNLIMITED + SERVER LIMITED) & EXPORT CODE MODAL
  // =========================================================================
  public openSavesModal(
    initialTab: 'local' | 'server' | 'export' = 'local',
    onClose?: () => void,
    closeLabel = '关闭',
    sandboxActions?: SandboxSaveModalActions
  ): void {
    let activeTab = initialTab;
    let statusMsg = '';
    let statusErr = false;
    let serverSlots: Array<{ id: number; name: string; mode: SaveKind; description: string; payloadJson: string; updatedAt: string }> = [];
    let serverUsed = 0;
    let serverMax = this.client.getUser()?.effectiveMaxSlots ?? 5;
    let serverLoaded = false;
    let generatedCode: ExportCodeRecord | null = null;
    let fetchedExport: ExportCodeRecord | null = null;
    let uploadedSave: { name: string; mode: SaveKind; description: string; payload: SavedConfigPayload } | null = null;
    let editingLocalId: string | null = null;
    let editingServerId: number | null = null;

    const escAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const loadServerList = async () => {
      if (!this.client.isLoggedIn()) return;
      try {
        const res = await this.client.listServerSaves();
        serverSlots = res.slots;
        serverUsed = res.used;
        serverMax = res.maxSlots;
        serverLoaded = true;
        this.callbacks.onAuthChanged();
      } catch (e: any) {
        statusMsg = e.message;
        statusErr = true;
      }
      render();
    };

    const modeBadge = (m: string) =>
      m === 'preset' ? '⚙ 预设' : m === 'sandbox' ? '🛠 沙盒' : m === 'pvp' ? '⚔ 对战' : '🎬 演示';

    const render = () => {
      const isLoggedIn = this.client.isLoggedIn();
      const localList = listLocalSaves();

      let bodyHtml = '';
      if (activeTab === 'local') {
        bodyHtml = `
          <div class="online-box">
            <div class="online-box-title" style="margin-bottom:0">
              <span>💻 本地存档</span>
              <div style="display:flex;gap:6px">
                <button class="ctrl-btn" id="loc-import-file-btn" style="padding:4px 10px;font-size:12px">📥 导入文件</button>
                <button class="ctrl-btn" id="loc-export-cur-btn" style="padding:4px 10px;font-size:12px">⬇ 导出当前</button>
                <input id="loc-import-file-input" type="file" accept=".json,application/json" style="display:none" />
              </div>
            </div>
          </div>
          <div class="online-list" style="margin-top:10px;max-height:320px;overflow-y:auto">
            ${
              localList.length === 0
                ? '<div class="fleet-empty">暂无本地存档</div>'
                : localList
                    .map(
                      (s) => `
                  <div class="online-list-row" style="flex-direction:column;align-items:stretch;gap:8px">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                      <div>
                        <strong>${escAttr(s.name)}</strong>
                        <span class="cat-pill">${modeBadge(s.mode)}</span>
                        <div style="font-size:11.5px;color:#8fb0cf">${escAttr(s.description || '无备注')} · ${new Date(s.updatedAt).toLocaleString()}</div>
                      </div>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
                        <button class="ctrl-btn" data-loc-load="${s.id}">📂 加载</button>
                        <button class="ctrl-btn" data-loc-edit="${s.id}" title="编辑名称与备注">✏ 编辑</button>
                        ${
                          isLoggedIn
                            ? `<button class="ctrl-btn" data-loc-to-cloud="${s.id}" ${serverUsed >= serverMax ? 'disabled title="云端存档已满"' : 'title="转存到云端"'}>☁ 转存到云端</button>`
                            : ''
                        }
                        <button class="ctrl-btn" data-loc-export="${s.id}" title="导出到本地文件">⬇ 导出</button>
                        <button class="ctrl-btn" data-loc-over="${s.id}">覆盖</button>
                        <button class="rm-btn" data-loc-del="${s.id}" title="删除">×</button>
                      </div>
                    </div>
                    ${
                      editingLocalId === s.id
                        ? `
                      <div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:8px;border-top:1px solid rgba(148,197,255,0.16)">
                        <input id="loc-edit-name" class="online-input" placeholder="存档名称" value="${escAttr(s.name)}" style="flex:1;min-width:150px;padding:5px 8px;font-size:12.5px" />
                        <input id="loc-edit-desc" class="online-input" placeholder="备注（可选）" value="${escAttr(s.description || '')}" style="flex:1.2;min-width:160px;padding:5px 8px;font-size:12.5px" />
                        <button class="primary-restart" id="loc-edit-save-btn" data-edit-id="${s.id}" style="padding:5px 12px;font-size:12px">💾 保存</button>
                        <button class="ctrl-btn" id="loc-edit-cancel-btn" style="padding:5px 10px;font-size:12px">取消</button>
                      </div>`
                        : ''
                    }
                  </div>`
                    )
                    .join('')
            }
          </div>`;
      } else if (activeTab === 'server') {
        if (!isLoggedIn) {
          bodyHtml = `
            <div class="online-box" style="text-align:center;padding:24px">
              <div style="font-size:15px;font-weight:700;color:#fde68a;margin-bottom:8px">🔒 请先登录</div>
              <div style="font-size:12.5px;color:#9cb8d4;margin-bottom:14px">登录后即可使用云端存档同步</div>
              <button class="primary-restart" id="srv-goto-login-btn">👤 登录 / 注册</button>
            </div>`;
        } else {
          bodyHtml = `
            <div class="online-box">
              <div class="online-box-title">
                <span>☁ 云端存档</span>
                <div style="display:flex;gap:6px;align-items:center">
                  <button class="ctrl-btn" id="srv-upload-file-btn" style="padding:4px 10px;font-size:12px" ${serverUsed >= serverMax ? 'disabled title="云端存档已满"' : ''}>⬆ 上传文件</button>
                  <input id="srv-upload-file-input" type="file" accept=".json,application/json" style="display:none" />
                  <span class="cat-pill" style="background:${serverUsed >= serverMax ? 'rgba(239,68,68,0.28);color:#fca5a5' : 'rgba(56,189,248,0.25);color:#99e2ff'}">
                    ${serverUsed} / ${serverMax}
                  </span>
                </div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
                ${
                  localList.length > 0
                    ? `
                  <select id="srv-from-local-select" class="online-input" style="flex:1;min-width:200px">
                    ${localList
                      .map((s) => `<option value="${s.id}">${s.name}（${modeBadge(s.mode)}）</option>`)
                      .join('')}
                  </select>
                  <button class="primary-restart" id="srv-from-local-btn" style="padding:7px 14px;font-size:13px" ${serverUsed >= serverMax ? 'disabled' : ''}>☁ 转存到云端</button>`
                    : `<span style="font-size:12px;color:#8fb0cf">暂无可转存的本地存档</span>`
                }
              </div>
            </div>
            <div class="online-list" style="margin-top:10px;max-height:280px;overflow-y:auto">
              ${
                serverSlots.length === 0
                  ? '<div class="fleet-empty">暂无云端存档</div>'
                  : serverSlots
                      .map(
                        (s) => `
                    <div class="online-list-row" style="flex-direction:column;align-items:stretch;gap:8px">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                        <div>
                          <strong>#${s.id} ${escAttr(s.name)}</strong>
                          <span class="cat-pill">${modeBadge(s.mode)}</span>
                          <div style="font-size:11.5px;color:#8fb0cf">${escAttr(s.description || '无备注')} · ${new Date(s.updatedAt).toLocaleString()}</div>
                        </div>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
                          <button class="ctrl-btn" data-srv-load="${s.id}">📂 加载</button>
                          <button class="ctrl-btn" data-srv-edit="${s.id}" title="编辑名称与备注">✏ 编辑</button>
                          <button class="ctrl-btn" data-srv-to-local="${s.id}" title="转存到本地存档">💻 转存到本地</button>
                          <button class="ctrl-btn" data-srv-export="${s.id}" title="下载到本地文件">⬇ 下载</button>
                          <button class="ctrl-btn" data-srv-over="${s.id}">覆盖</button>
                          <button class="rm-btn" data-srv-del="${s.id}" title="删除">×</button>
                        </div>
                      </div>
                      ${
                        editingServerId === s.id
                          ? `
                        <div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:8px;border-top:1px solid rgba(148,197,255,0.16)">
                          <input id="srv-edit-name" class="online-input" placeholder="存档名称" value="${escAttr(s.name)}" style="flex:1;min-width:150px;padding:5px 8px;font-size:12.5px" />
                          <input id="srv-edit-desc" class="online-input" placeholder="备注（可选）" value="${escAttr(s.description || '')}" style="flex:1.2;min-width:160px;padding:5px 8px;font-size:12.5px" />
                          <button class="primary-restart" id="srv-edit-save-btn" data-edit-id="${s.id}" style="padding:5px 12px;font-size:12px">💾 保存</button>
                          <button class="ctrl-btn" id="srv-edit-cancel-btn" style="padding:5px 10px;font-size:12px">取消</button>
                        </div>`
                          : ''
                      }
                    </div>`
                      )
                      .join('')
              }
            </div>`;
        }
      } else {
        // Save Code & File Import/Export Tab
        bodyHtml = `
          <div class="online-box">
            <div class="online-box-title">📁 文件导入与导出</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <input id="file-exp-name" class="online-input" placeholder="文件名称（可选）" style="flex:1;min-width:160px" />
              <button class="primary-restart" id="file-exp-btn" style="padding:7px 14px;font-size:13px">⬇ 导出存档文件</button>
              <button class="ctrl-btn" id="file-imp-btn" style="padding:7px 14px;font-size:13px">📥 导入存档文件</button>
              <input id="file-imp-input" type="file" accept=".json,application/json" style="display:none" />
            </div>
            ${
              uploadedSave
                ? `
              <div class="online-list-row" style="margin-top:10px;flex-direction:column;align-items:stretch;gap:8px">
                <div>
                  <strong style="color:#fde68a">${uploadedSave.name}</strong>
                  <span class="cat-pill">${modeBadge(uploadedSave.mode)}</span>
                  <div style="font-size:11.5px;color:#9cb8d4;margin-top:3px">${uploadedSave.description || '已读取存档文件'}</div>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <button class="primary-restart" id="file-apply-now-btn" style="padding:6px 12px;font-size:12.5px">▶ 加载到沙盒</button>
                  <button class="ctrl-btn" id="file-save-local-btn">💻 导入到本地</button>
                  <button class="ctrl-btn" id="file-save-server-btn" ${isLoggedIn ? '' : 'disabled title="请先登录"'}>⬆ 上传到云端</button>
                </div>
              </div>`
                : ''
            }
          </div>

          <div class="online-box" style="margin-top:12px">
            <div class="online-box-title">🔑 生成存档码</div>
            ${
              isLoggedIn
                ? `
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <input id="exp-title" class="online-input" placeholder="分享标题" style="flex:1;min-width:180px" />
                <input id="exp-desc" class="online-input" placeholder="简介（可选）" style="flex:1;min-width:160px" />
                <button class="primary-restart" id="exp-create-btn" style="padding:7px 14px;font-size:13px">🔑 生成存档码</button>
              </div>
              ${
                generatedCode
                  ? `<div class="online-banner ok" style="margin-top:10px;display:flex;justify-content:space-between;align-items:center">
                      <span>存档码：<strong style="font-size:16px;letter-spacing:1px;color:#fde68a">${generatedCode.code}</strong>（${generatedCode.title}）</span>
                      <button class="ctrl-btn" id="exp-copy-btn">📋 复制</button>
                    </div>`
                  : ''
              }`
                : `<div style="font-size:12.5px;color:#fbbf24">🔒 登录后可生成分享存档码。</div>`
            }
          </div>

          <div class="online-box" style="margin-top:12px">
            <div class="online-box-title">📥 使用存档码</div>
            <div style="display:flex;gap:8px;align-items:center">
              <input id="imp-code-input" class="online-input" placeholder="输入存档码（如 BS-7K9M2P）" style="flex:1;text-transform:uppercase" value="${fetchedExport?.code ?? ''}" />
              <button class="ctrl-btn" id="imp-fetch-btn" style="padding:8px 14px">🔍 查询</button>
            </div>
            ${
              fetchedExport
                ? `
              <div class="online-list-row" style="margin-top:10px;flex-direction:column;align-items:stretch;gap:8px">
                <div>
                  <strong style="color:#fde68a">${fetchedExport.code}</strong> · <strong>${fetchedExport.title}</strong>
                  <span class="cat-pill">${modeBadge(fetchedExport.mode)}</span>
                  <div style="font-size:11.5px;color:#9cb8d4;margin-top:3px">作者：${fetchedExport.authorName} · 使用次数：${fetchedExport.downloads} · ${fetchedExport.description || '无简介'}</div>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <button class="primary-restart" id="imp-apply-now-btn" style="padding:6px 12px;font-size:12.5px">▶ 加载到沙盒</button>
                  <button class="ctrl-btn" id="imp-save-local-btn">💻 转存到本地</button>
                  <button class="ctrl-btn" id="imp-save-server-btn" ${isLoggedIn ? '' : 'disabled title="请先登录"'}>
                    ☁ 转存到云端
                  </button>
                </div>
              </div>`
                : ''
            }
          </div>`;
      }

      this.hostEl.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card online-card" style="max-width:780px">
            <div class="modal-title" style="color:#f8fafc">💾 存档与存档码</div>
            <div class="modal-subtitle">管理本地存档、云端存档与分享存档码</div>

            ${statusMsg ? `<div class="online-banner ${statusErr ? 'err' : 'ok'}">${statusMsg}</div>` : ''}

            ${
              sandboxActions
                ? `
              <div class="online-box" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px">
                <div style="font-size:12.5px;color:#cbd5e1">
                  当前地图：<strong style="color:#fde68a">${escAttr(sandboxActions.getSourceLabel())}</strong>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <button class="primary-restart" id="sb-modal-save-btn" style="padding:6px 14px;font-size:12.5px">💾 保存</button>
                  <button class="ctrl-btn" id="sb-modal-save-as-btn" style="padding:6px 12px;font-size:12.5px">📄 另保存</button>
                </div>
              </div>`
                : ''
            }

            <div class="online-tabs">
              <button class="online-tab ${activeTab === 'local' ? 'active' : ''}" data-stab="local">💻 本地存档 (${localList.length})</button>
              <button class="online-tab ${activeTab === 'server' ? 'active' : ''}" data-stab="server">☁ 云端存档 ${isLoggedIn ? `(${serverUsed}/${serverMax})` : ''}</button>
              <button class="online-tab ${activeTab === 'export' ? 'active' : ''}" data-stab="export">🔑 存档码 / 文件</button>
            </div>

            ${bodyHtml}

            <div class="modal-actions" style="margin-top:14px">
              <button class="secondary-btn" id="saves-close-btn">${closeLabel}</button>
            </div>
          </div>
        </div>
      `;

      this.hostEl.querySelector('#sb-modal-save-btn')?.addEventListener('click', () => {
        sandboxActions?.onSave((msg) => {
          if (msg) {
            statusMsg = msg;
            statusErr = false;
          }
          render();
        });
      });
      this.hostEl.querySelector('#sb-modal-save-as-btn')?.addEventListener('click', () => {
        sandboxActions?.onSaveAs((msg) => {
          if (msg) {
            statusMsg = msg;
            statusErr = false;
          }
          render();
        });
      });

      this.hostEl.querySelectorAll('[data-stab]').forEach((b) => {
        b.addEventListener('click', () => {
          activeTab = (b as HTMLElement).dataset.stab as 'local' | 'server' | 'export';
          editingLocalId = null;
          editingServerId = null;
          statusMsg = '';
          if (activeTab === 'server' && isLoggedIn && !serverLoaded) {
            void loadServerList();
          } else {
            render();
          }
        });
      });

      // Local save handlers
      this.hostEl.querySelector('#loc-export-cur-btn')?.addEventListener('click', () => {
        const curMapName = this.callbacks.getSandboxMap()?.name?.trim();
        const name = curMapName || '战舰存档';
        const fileName = downloadSaveFile(name, this.callbacks.getCurrentMode(), '', this.callbacks.getCurrentPayload());
        statusMsg = `已导出存档文件「${fileName}」`;
        statusErr = false;
        render();
      });

      const locFileInput = this.hostEl.querySelector('#loc-import-file-input') as HTMLInputElement | null;
      this.hostEl.querySelector('#loc-import-file-btn')?.addEventListener('click', () => locFileInput?.click());
      locFileInput?.addEventListener('change', async () => {
        const file = locFileInput.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = parseSaveFileText(text, file.name);
          if (parsed.payload.sandboxMap) {
            parsed.payload.sandboxMap.name = parsed.name;
            if (parsed.description) parsed.payload.sandboxMap.subtitle = parsed.description;
          }
          createLocalSave(parsed.name, parsed.mode, parsed.description, parsed.payload);
          statusMsg = `已导入存档「${parsed.name}」到本地列表`;
          statusErr = false;
        } catch (e: any) {
          statusMsg = e.message || '导入失败';
          statusErr = true;
        }
        locFileInput.value = '';
        render();
      });

      this.hostEl.querySelectorAll('[data-loc-edit]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = (b as HTMLElement).dataset.locEdit!;
          editingLocalId = editingLocalId === id ? null : id;
          render();
          if (editingLocalId) {
            (this.hostEl.querySelector('#loc-edit-name') as HTMLInputElement | null)?.focus();
          }
        });
      });

      this.hostEl.querySelector('#loc-edit-cancel-btn')?.addEventListener('click', () => {
        editingLocalId = null;
        render();
      });

      this.hostEl.querySelector('#loc-edit-save-btn')?.addEventListener('click', () => {
        const id = (this.hostEl.querySelector('#loc-edit-save-btn') as HTMLElement | null)?.dataset.editId;
        if (!id) return;
        const found = listLocalSaves().find((x) => x.id === id);
        if (!found) return;
        const newName = ((this.hostEl.querySelector('#loc-edit-name') as HTMLInputElement | null)?.value ?? '').trim();
        const newDesc = ((this.hostEl.querySelector('#loc-edit-desc') as HTMLInputElement | null)?.value ?? '').trim();
        if (!newName) {
          statusMsg = '请输入存档名称';
          statusErr = true;
          render();
          return;
        }
        const nextPayload = JSON.parse(JSON.stringify(found.payload)) as SavedConfigPayload;
        if (nextPayload.sandboxMap) {
          nextPayload.sandboxMap.name = newName;
          nextPayload.sandboxMap.subtitle = newDesc || nextPayload.sandboxMap.subtitle || '';
        }
        updateLocalSave(id, newName, found.mode, newDesc, nextPayload);
        this.callbacks.onSaveMetadataUpdated?.({ kind: 'local', id, name: newName, description: newDesc });
        editingLocalId = null;
        statusMsg = `已更新存档「${newName}」的名称与备注`;
        statusErr = false;
        render();
      });

      this.hostEl.querySelectorAll('[data-loc-export]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = (b as HTMLElement).dataset.locExport!;
          const found = listLocalSaves().find((x) => x.id === id);
          if (found) {
            const fileName = downloadSaveFile(found.name, found.mode, found.description, found.payload);
            this.showToast(`已导出 ${fileName}`);
          }
        });
      });

      this.hostEl.querySelectorAll('[data-loc-to-cloud]').forEach((b) => {
        b.addEventListener('click', async () => {
          const id = (b as HTMLElement).dataset.locToCloud!;
          const found = listLocalSaves().find((x) => x.id === id);
          if (!found || !isLoggedIn) return;
          try {
            const payloadCopy = JSON.parse(JSON.stringify(found.payload)) as SavedConfigPayload;
            if (payloadCopy.sandboxMap) {
              payloadCopy.sandboxMap.name = found.name;
              if (found.description) payloadCopy.sandboxMap.subtitle = found.description;
            }
            await this.client.createServerSave(found.name, found.mode, found.description, payloadCopy);
            statusMsg = `已将「${found.name}」转存到云端`;
            statusErr = false;
            await loadServerList();
          } catch (e: any) {
            statusMsg = e.message || '转存到云端失败';
            statusErr = true;
            render();
          }
        });
      });

      this.hostEl.querySelectorAll('[data-loc-load]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = (b as HTMLElement).dataset.locLoad!;
          const found = listLocalSaves().find((x) => x.id === id);
          if (found) {
            this.callbacks.applyLoadedPayload(found.payload, `本地存档「${found.name}」`, {
              kind: 'local',
              id: found.id,
              name: found.name,
              description: found.description || '',
            });
            this.closeModal();
          }
        });
      });

      this.hostEl.querySelectorAll('[data-loc-over]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = (b as HTMLElement).dataset.locOver!;
          const found = listLocalSaves().find((x) => x.id === id);
          if (found) {
            updateLocalSave(id, found.name, this.callbacks.getCurrentMode(), found.description, this.callbacks.getCurrentPayload());
            statusMsg = `已覆盖本地存档「${found.name}」`;
            statusErr = false;
            render();
          }
        });
      });

      this.hostEl.querySelectorAll('[data-loc-del]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = (b as HTMLElement).dataset.locDel!;
          const found = listLocalSaves().find((x) => x.id === id);
          const name = found ? `「${found.name}」` : '该存档';
          if (!window.confirm(`确定要删除本地存档${name}吗？删除后无法恢复。`)) return;
          deleteLocalSave(id);
          statusMsg = `已删除本地存档${name}`;
          statusErr = false;
          render();
        });
      });

      // Server save handlers
      this.hostEl.querySelector('#srv-goto-login-btn')?.addEventListener('click', () =>
        this.openAccountModal(() => this.openSavesModal('server', onClose, closeLabel), '← 返回存档中心')
      );

      const srvUploadInput = this.hostEl.querySelector('#srv-upload-file-input') as HTMLInputElement | null;
      this.hostEl.querySelector('#srv-upload-file-btn')?.addEventListener('click', () => srvUploadInput?.click());
      srvUploadInput?.addEventListener('change', async () => {
        const file = srvUploadInput.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = parseSaveFileText(text, file.name);
          if (parsed.payload.sandboxMap) {
            parsed.payload.sandboxMap.name = parsed.name;
            if (parsed.description) parsed.payload.sandboxMap.subtitle = parsed.description;
          }
          await this.client.createServerSave(parsed.name, parsed.mode, parsed.description, parsed.payload);
          statusMsg = `已上传存档「${parsed.name}」到云端`;
          statusErr = false;
          await loadServerList();
        } catch (e: any) {
          statusMsg = e.message || '上传失败';
          statusErr = true;
          render();
        }
        srvUploadInput.value = '';
      });

      this.hostEl.querySelector('#srv-from-local-btn')?.addEventListener('click', async () => {
        const sel = this.hostEl.querySelector('#srv-from-local-select') as HTMLSelectElement | null;
        const id = sel?.value;
        if (!id) return;
        const found = listLocalSaves().find((x) => x.id === id);
        if (!found) return;
        try {
          const payloadCopy = JSON.parse(JSON.stringify(found.payload)) as SavedConfigPayload;
          if (payloadCopy.sandboxMap) {
            payloadCopy.sandboxMap.name = found.name;
            if (found.description) payloadCopy.sandboxMap.subtitle = found.description;
          }
          await this.client.createServerSave(found.name, found.mode, found.description, payloadCopy);
          statusMsg = `已将本地存档「${found.name}」转存到云端`;
          statusErr = false;
          await loadServerList();
        } catch (e: any) {
          statusMsg = e.message || '转存到云端失败';
          statusErr = true;
          render();
        }
      });

      this.hostEl.querySelectorAll('[data-srv-load]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = Number((b as HTMLElement).dataset.srvLoad);
          const found = serverSlots.find((x) => x.id === id);
          if (found) {
            try {
              const payload = JSON.parse(found.payloadJson) as SavedConfigPayload;
              if (payload.sandboxMap) {
                payload.sandboxMap.name = found.name;
                if (found.description) payload.sandboxMap.subtitle = found.description;
              }
              this.callbacks.applyLoadedPayload(payload, `云端存档「${found.name}」`, {
                kind: 'cloud',
                id: found.id,
                name: found.name,
                description: found.description || '',
              });
              this.closeModal();
            } catch {
              statusMsg = '存档数据解析失败';
              statusErr = true;
              render();
            }
          }
        });
      });

      this.hostEl.querySelectorAll('[data-srv-edit]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = Number((b as HTMLElement).dataset.srvEdit);
          editingServerId = editingServerId === id ? null : id;
          render();
          if (editingServerId !== null) {
            (this.hostEl.querySelector('#srv-edit-name') as HTMLInputElement | null)?.focus();
          }
        });
      });

      this.hostEl.querySelector('#srv-edit-cancel-btn')?.addEventListener('click', () => {
        editingServerId = null;
        render();
      });

      this.hostEl.querySelector('#srv-edit-save-btn')?.addEventListener('click', async () => {
        const id = Number((this.hostEl.querySelector('#srv-edit-save-btn') as HTMLElement | null)?.dataset.editId);
        const found = serverSlots.find((x) => x.id === id);
        if (!found) return;
        const newName = ((this.hostEl.querySelector('#srv-edit-name') as HTMLInputElement | null)?.value ?? '').trim();
        const newDesc = ((this.hostEl.querySelector('#srv-edit-desc') as HTMLInputElement | null)?.value ?? '').trim();
        if (!newName) {
          statusMsg = '请输入存档名称';
          statusErr = true;
          render();
          return;
        }
        try {
          const payload = JSON.parse(found.payloadJson) as SavedConfigPayload;
          if (payload.sandboxMap) {
            payload.sandboxMap.name = newName;
            payload.sandboxMap.subtitle = newDesc || payload.sandboxMap.subtitle || '';
          }
          await this.client.updateServerSave(id, newName, found.mode, newDesc, payload);
          this.callbacks.onSaveMetadataUpdated?.({ kind: 'cloud', id, name: newName, description: newDesc });
          editingServerId = null;
          statusMsg = `已更新云端存档「${newName}」的名称与备注`;
          statusErr = false;
          await loadServerList();
        } catch (e: any) {
          statusMsg = e.message || '更新失败';
          statusErr = true;
          render();
        }
      });

      this.hostEl.querySelectorAll('[data-srv-to-local]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = Number((b as HTMLElement).dataset.srvToLocal);
          const found = serverSlots.find((x) => x.id === id);
          if (!found) return;
          try {
            const payload = JSON.parse(found.payloadJson) as SavedConfigPayload;
            if (payload.sandboxMap) {
              payload.sandboxMap.name = found.name;
              if (found.description) payload.sandboxMap.subtitle = found.description;
            }
            createLocalSave(found.name, found.mode, found.description, payload);
            statusMsg = `已将云端存档「${found.name}」转存到本地`;
            statusErr = false;
            render();
          } catch {
            statusMsg = '存档数据解析失败';
            statusErr = true;
            render();
          }
        });
      });

      this.hostEl.querySelectorAll('[data-srv-export]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = Number((b as HTMLElement).dataset.srvExport);
          const found = serverSlots.find((x) => x.id === id);
          if (found) {
            try {
              const payload = JSON.parse(found.payloadJson) as SavedConfigPayload;
              const fileName = downloadSaveFile(found.name, found.mode, found.description, payload);
              this.showToast(`已下载 ${fileName}`);
            } catch {
              statusMsg = '存档数据解析失败';
              statusErr = true;
              render();
            }
          }
        });
      });

      this.hostEl.querySelectorAll('[data-srv-over]').forEach((b) => {
        b.addEventListener('click', async () => {
          const id = Number((b as HTMLElement).dataset.srvOver);
          const found = serverSlots.find((x) => x.id === id);
          if (!found) return;
          try {
            const payload = this.callbacks.getCurrentPayload();
            if (payload.sandboxMap) {
              payload.sandboxMap.name = found.name;
              if (found.description) payload.sandboxMap.subtitle = found.description;
            }
            await this.client.updateServerSave(id, found.name, this.callbacks.getCurrentMode(), found.description, payload);
            statusMsg = `已覆盖云端存档「${found.name}」`;
            statusErr = false;
            await loadServerList();
          } catch (e: any) {
            statusMsg = e.message;
            statusErr = true;
            render();
          }
        });
      });

      this.hostEl.querySelectorAll('[data-srv-del]').forEach((b) => {
        b.addEventListener('click', async () => {
          const id = Number((b as HTMLElement).dataset.srvDel);
          const found = serverSlots.find((x) => x.id === id);
          const name = found ? `「${found.name}」` : '该存档';
          if (!window.confirm(`确定要删除云端存档${name}吗？删除后无法恢复。`)) return;
          try {
            await this.client.deleteServerSave(id);
            statusMsg = `已删除云端存档${name}`;
            statusErr = false;
            await loadServerList();
          } catch (e: any) {
            statusMsg = e.message;
            statusErr = true;
            render();
          }
        });
      });

      // File Download & Upload handlers (Export tab)
      this.hostEl.querySelector('#file-exp-btn')?.addEventListener('click', () => {
        const name = (this.hostEl.querySelector('#file-exp-name') as HTMLInputElement | null)?.value.trim() || '战舰存档';
        const fileName = downloadSaveFile(name, this.callbacks.getCurrentMode(), '', this.callbacks.getCurrentPayload());
        statusMsg = `已导出存档文件「${fileName}」`;
        statusErr = false;
        render();
      });

      const expFileInput = this.hostEl.querySelector('#file-imp-input') as HTMLInputElement | null;
      this.hostEl.querySelector('#file-imp-btn')?.addEventListener('click', () => expFileInput?.click());
      expFileInput?.addEventListener('change', async () => {
        const file = expFileInput.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          uploadedSave = parseSaveFileText(text, file.name);
          statusMsg = `已读取存档文件「${uploadedSave.name}」`;
          statusErr = false;
        } catch (e: any) {
          uploadedSave = null;
          statusMsg = e.message || '读取失败';
          statusErr = true;
        }
        expFileInput.value = '';
        render();
      });

      this.hostEl.querySelector('#file-apply-now-btn')?.addEventListener('click', () => {
        if (!uploadedSave) return;
        this.callbacks.applyLoadedPayload(uploadedSave.payload, `文件「${uploadedSave.name}」`);
        this.closeModal();
      });

      this.hostEl.querySelector('#file-save-local-btn')?.addEventListener('click', () => {
        if (!uploadedSave) return;
        if (uploadedSave.payload.sandboxMap) {
          uploadedSave.payload.sandboxMap.name = uploadedSave.name;
          if (uploadedSave.description) uploadedSave.payload.sandboxMap.subtitle = uploadedSave.description;
        }
        createLocalSave(uploadedSave.name, uploadedSave.mode, uploadedSave.description, uploadedSave.payload);
        statusMsg = `已将「${uploadedSave.name}」导入到本地存档`;
        statusErr = false;
        render();
      });

      this.hostEl.querySelector('#file-save-server-btn')?.addEventListener('click', async () => {
        if (!uploadedSave) return;
        try {
          if (uploadedSave.payload.sandboxMap) {
            uploadedSave.payload.sandboxMap.name = uploadedSave.name;
            if (uploadedSave.description) uploadedSave.payload.sandboxMap.subtitle = uploadedSave.description;
          }
          await this.client.createServerSave(
            uploadedSave.name,
            uploadedSave.mode,
            uploadedSave.description,
            uploadedSave.payload
          );
          statusMsg = `已将「${uploadedSave.name}」上传到云端存档`;
          statusErr = false;
          await loadServerList();
        } catch (e: any) {
          statusMsg = e.message;
          statusErr = true;
          render();
        }
      });

      // Save code handlers
      this.hostEl.querySelector('#exp-create-btn')?.addEventListener('click', async () => {
        const title = (this.hostEl.querySelector('#exp-title') as HTMLInputElement).value.trim() || '自定义海战配置';
        const desc = (this.hostEl.querySelector('#exp-desc') as HTMLInputElement).value.trim();
        try {
          generatedCode = await this.client.createExportCode(title, this.callbacks.getCurrentMode(), desc, this.callbacks.getCurrentPayload());
          statusMsg = `存档码 ${generatedCode.code} 已生成！`;
          statusErr = false;
          render();
        } catch (e: any) {
          statusMsg = e.message;
          statusErr = true;
          render();
        }
      });

      this.hostEl.querySelector('#exp-copy-btn')?.addEventListener('click', () => {
        if (generatedCode) {
          void navigator.clipboard?.writeText(generatedCode.code);
          this.showToast(`已复制存档码 ${generatedCode.code}`);
        }
      });

      this.hostEl.querySelector('#imp-fetch-btn')?.addEventListener('click', async () => {
        const code = (this.hostEl.querySelector('#imp-code-input') as HTMLInputElement).value.trim();
        if (!code) return;
        try {
          fetchedExport = await this.client.fetchExportByCode(code);
          statusMsg = `已获取存档码 ${fetchedExport.code}（${fetchedExport.title}）`;
          statusErr = false;
          render();
        } catch (e: any) {
          fetchedExport = null;
          statusMsg = e.message;
          statusErr = true;
          render();
        }
      });

      this.hostEl.querySelector('#imp-apply-now-btn')?.addEventListener('click', () => {
        if (!fetchedExport) return;
        try {
          const payload = JSON.parse(fetchedExport.payloadJson) as SavedConfigPayload;
          this.callbacks.applyLoadedPayload(payload, `存档码 ${fetchedExport.code}`);
          this.closeModal();
        } catch {
          statusMsg = '存档码数据损坏';
          statusErr = true;
          render();
        }
      });

      this.hostEl.querySelector('#imp-save-local-btn')?.addEventListener('click', () => {
        if (!fetchedExport) return;
        try {
          const payload = JSON.parse(fetchedExport.payloadJson) as SavedConfigPayload;
          if (payload.sandboxMap) {
            payload.sandboxMap.name = `${fetchedExport.title} [${fetchedExport.code}]`;
            payload.sandboxMap.subtitle = fetchedExport.description || `来自 ${fetchedExport.authorName}`;
          }
          createLocalSave(
            `${fetchedExport.title} [${fetchedExport.code}]`,
            fetchedExport.mode,
            fetchedExport.description || `来自 ${fetchedExport.authorName}`,
            payload
          );
          statusMsg = `已将存档码 ${fetchedExport.code} 转存到本地存档`;
          statusErr = false;
          render();
        } catch {
          statusMsg = '解析存档码失败';
          statusErr = true;
          render();
        }
      });

      this.hostEl.querySelector('#imp-save-server-btn')?.addEventListener('click', async () => {
        if (!fetchedExport || !isLoggedIn) return;
        try {
          const payload = JSON.parse(fetchedExport.payloadJson) as SavedConfigPayload;
          if (payload.sandboxMap) {
            payload.sandboxMap.name = `${fetchedExport.title} [${fetchedExport.code}]`;
            payload.sandboxMap.subtitle = fetchedExport.description || `来自 ${fetchedExport.authorName}`;
          }
          await this.client.createServerSave(
            `${fetchedExport.title} [${fetchedExport.code}]`,
            fetchedExport.mode,
            fetchedExport.description || `来自 ${fetchedExport.authorName}`,
            payload
          );
          statusMsg = `已将存档码 ${fetchedExport.code} 转存到云端存档`;
          statusErr = false;
          await loadServerList();
        } catch (e: any) {
          statusMsg = e.message;
          statusErr = true;
          render();
        }
      });

      this.hostEl.querySelector('#saves-close-btn')?.addEventListener('click', () => {
        this.closeModal();
        onClose?.();
      });
    };

    render();
    if (this.client.isLoggedIn()) {
      void loadServerList();
    }
  }

  // =========================================================================
  // 3. THREE-MODE HUB: DEMO MODE / SANDBOX MODE / PVP BATTLE MODE (AI & ONLINE)
  // =========================================================================
  public openModeHubModal(
    initialMode: GameMode = 'demo',
    onClose?: () => void,
    closeLabel = '关闭'
  ): void {
    let mode: GameMode = initialMode;
    let selectedMapId: MapId = 'midway';
    let demoMapChoice: string = selectedMapId;
    let sandboxBaseMap: string = 'iwo_jima';
    let aiMapChoice: string = selectedMapId;
    let aiDifficulty: AIDifficulty = 'normal';
    let pvpSub: 'vs_ai' | 'vs_player' = 'vs_ai';
    let pvpSubView: 'lobby' | 'create' = 'lobby';
    let statusMsg = '';
    let statusErr = false;
    let publicRooms: PVPRoomSummary[] = [];
    let cloudSandboxSaves: Array<{ id: number; name: string; description: string; map: MapConfig }> = [];
    let cloudSavesFetched = false;
    let serverLimits: PVPLimits = this.client.getCachedLimits() ?? DEFAULT_PVP_LIMITS;
    let foundRoomByCode: PVPRoomSummary | null = null;
    let crMapChoice = 'open_ocean';
    let importedPVPMap: { name: string; map: MapConfig } | null = null;
    const initCrEco = getEconomyForMap(MAP_CATALOG.find((m) => m.id === crMapChoice) ?? MAP_CATALOG[0]);
    let crName = '';
    let crPass = '';
    let crHidden = false;
    let crMaxShips = Math.min(5, serverLimits.maxShipsPerFleet);
    let crMaxTons = serverLimits.maxTotalTons;
    let crEcoBudgetA = initCrEco.budgetA;
    let crEcoBudgetB = initCrEco.budgetB;
    let crEcoFactionA: FactionPool = initCrEco.allowedFactions.teamA;
    let crEcoFactionB: FactionPool = initCrEco.allowedFactions.teamB;
    let crEcoDeploySec = initCrEco.deployTimeSec;
    const initActive = this.callbacks.getActivePreset();
    let chosenPresetKey = initActive.name === '默认预设' ? 'default' : 'custom';
    let chosenPresetName = initActive.name || '默认预设';
    let chosenPresetCfg: BattleConfig = JSON.parse(JSON.stringify(initActive.config));
    let aiRoster: FleetRosterConfig = {
      teamA: ['enterprise', 'iowa', 'helena', 'fletcher'],
      teamB: ['yamato', 'akagi', 'tone', 'yukikaze'],
    };

    const refreshRooms = async () => {
      try {
        const res = await this.client.listRooms();
        publicRooms = res.rooms;
        serverLimits = res.serverLimits;
        statusMsg = '';
      } catch (e: any) {
        statusMsg = e.message;
        statusErr = true;
      }
      render();
    };

    const mapDisplayName = (mapId: MapId, hasCustom?: boolean, customName?: string): string => {
      if (hasCustom || mapId === 'sandbox') {
        return `🛠 ${customName || '自定义地图'}`;
      }
      return MAP_CATALOG.find((m) => m.id === mapId)?.name ?? mapId;
    };

    const refreshCloudSandboxMaps = async () => {
      if (!this.client.isLoggedIn() || cloudSavesFetched) return;
      cloudSavesFetched = true;
      try {
        const res = await this.client.listServerSaves();
        const found: Array<{ id: number; name: string; description: string; map: MapConfig }> = [];
        for (const s of res.slots) {
          try {
            const p = JSON.parse(s.payloadJson) as SavedConfigPayload;
            if (p?.sandboxMap && Array.isArray(p.sandboxMap.islands)) {
              found.push({
                id: s.id,
                name: s.name || p.sandboxMap.name || '云端自定义地图',
                description: s.description || p.sandboxMap.subtitle || '云端存档地图',
                map: p.sandboxMap,
              });
            }
          } catch {
            // ignore malformed cloud slot
          }
        }
        cloudSandboxSaves = found;
        render();
      } catch {
        // silent fallback if offline
      }
    };

    const resolveCustomMapChoice = (choice: string): { map: MapConfig; name: string; description: string } | null => {
      if (choice.startsWith('local:')) {
        const sid = choice.slice(6);
        const found = listLocalSaves().find((s) => s.id === sid);
        if (found?.payload?.sandboxMap) {
          const cloned = JSON.parse(JSON.stringify(found.payload.sandboxMap)) as MapConfig;
          cloned.name = found.name || cloned.name;
          if (found.description) cloned.subtitle = found.description;
          return { map: cloned, name: found.name, description: found.description || cloned.subtitle || '本地存档地图' };
        }
      } else if (choice.startsWith('cloud:')) {
        const cid = Number(choice.slice(6));
        const found = cloudSandboxSaves.find((c) => c.id === cid);
        if (found) {
          const cloned = JSON.parse(JSON.stringify(found.map)) as MapConfig;
          cloned.name = found.name || cloned.name;
          if (found.description) cloned.subtitle = found.description;
          return { map: cloned, name: found.name, description: found.description || '云端存档地图' };
        }
      } else if (choice === 'export' && importedPVPMap) {
        return { map: importedPVPMap.map, name: importedPVPMap.name, description: importedPVPMap.map.subtitle || '' };
      }
      return null;
    };

    const getBundledPresetForMap = (choice: string): PresetSelection | null => {
      const m = resolveCustomMapChoice(choice)?.map;
      if (m?.defaultPreset && typeof m.defaultPreset === 'object') {
        return {
          name: m.defaultPresetName || `${m.name || '自定义地图'}默认预设`,
          config: JSON.parse(JSON.stringify(m.defaultPreset)) as BattleConfig,
        };
      }
      return null;
    };

    const maybeAutoSelectMapPreset = (mapChoice: string) => {
      const bundled = getBundledPresetForMap(mapChoice);
      if (bundled) {
        chosenPresetKey = 'map_bundled';
        chosenPresetName = bundled.name;
        chosenPresetCfg = JSON.parse(JSON.stringify(bundled.config));
        statusMsg = `已自动选用地图附带预设「${bundled.name}」`;
        statusErr = false;
      } else if (chosenPresetKey === 'map_bundled') {
        chosenPresetKey = 'default';
        chosenPresetName = '默认预设';
        chosenPresetCfg = JSON.parse(JSON.stringify(this.callbacks.getDefaultBattleConfig()));
      }
    };

    const syncCreateRoomMapConfig = (mapKey: string) => {
      const chosenMap =
        resolveCustomMapChoice(mapKey)?.map ??
        (MAP_CATALOG.find((m) => m.id === mapKey) ?? MAP_CATALOG[0]);
      const eco = getEconomyForMap(chosenMap);
      crEcoBudgetA = eco.budgetA;
      crEcoBudgetB = eco.budgetB;
      crEcoFactionA = eco.allowedFactions.teamA;
      crEcoFactionB = eco.allowedFactions.teamB;
      crEcoDeploySec = eco.deployTimeSec;
      maybeAutoSelectMapPreset(mapKey);
    };

    const renderPresetBarHtml = (prefix: string, bundled: PresetSelection | null): string => {
      const localPresets = listLocalPresets();
      return `
        <div class="online-box" style="margin-top:10px;padding:10px 12px">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <span style="font-size:12px;font-weight:700;color:#7dd3fc">⚙ 战场预设：</span>
            <select id="${prefix}-preset-sel" class="online-input" style="min-width:185px;padding:4px 8px;font-size:12px">
              <option value="default" ${chosenPresetKey === 'default' ? 'selected' : ''}>默认预设</option>
              ${
                bundled
                  ? `<option value="map_bundled" ${chosenPresetKey === 'map_bundled' ? 'selected' : ''}>🗺 地图附带：${bundled.name}</option>`
                  : ''
              }
              ${
                chosenPresetKey === 'custom'
                  ? `<option value="custom" selected>⚙ 当前：${chosenPresetName}</option>`
                  : ''
              }
              ${localPresets
                .map(
                  (p) =>
                    `<option value="local:${p.id}" ${chosenPresetKey === `local:${p.id}` ? 'selected' : ''}>${p.isDedicatedPreset ? '⚙' : '💾'} ${p.name}</option>`
                )
                .join('')}
            </select>
            <input id="${prefix}-preset-code" class="online-input" placeholder="存档码引用预设" style="width:140px;padding:4px 8px;font-size:12px;text-transform:uppercase" />
            <button class="ctrl-btn" id="${prefix}-preset-code-btn">引用</button>
            <button class="ctrl-btn" id="${prefix}-preset-edit-btn">✏ 自定义 / 新建</button>
          </div>
        </div>`;
    };

    const bindPresetBarHandlers = (prefix: string, bundled: PresetSelection | null) => {
      this.hostEl.querySelector(`#${prefix}-preset-sel`)?.addEventListener('change', (e) => {
        const val = (e.target as HTMLSelectElement).value;
        chosenPresetKey = val;
        if (val === 'default') {
          chosenPresetName = '默认预设';
          chosenPresetCfg = JSON.parse(JSON.stringify(this.callbacks.getDefaultBattleConfig()));
          statusMsg = '已切换为默认预设';
          statusErr = false;
        } else if (val === 'map_bundled' && bundled) {
          chosenPresetName = bundled.name;
          chosenPresetCfg = JSON.parse(JSON.stringify(bundled.config));
          statusMsg = `已切换为地图附带预设「${bundled.name}」`;
          statusErr = false;
        } else if (val.startsWith('local:')) {
          const found = listLocalPresets().find((p) => p.id === val.slice(6));
          if (found) {
            chosenPresetName = found.name;
            chosenPresetCfg = JSON.parse(JSON.stringify(found.config));
            statusMsg = `已载入预设「${found.name}」`;
            statusErr = false;
          }
        }
        render();
      });

      this.hostEl.querySelector(`#${prefix}-preset-code-btn`)?.addEventListener('click', async () => {
        const code = ((this.hostEl.querySelector(`#${prefix}-preset-code`) as HTMLInputElement | null)?.value ?? '').trim();
        if (!code) return;
        try {
          const rec = await this.client.fetchExportByCode(code);
          const payload = JSON.parse(rec.payloadJson) as SavedConfigPayload;
          const cfg = extractPresetConfig(payload);
          if (!cfg) {
            statusMsg = '该存档码不包含战场预设';
            statusErr = true;
          } else {
            chosenPresetKey = 'custom';
            chosenPresetName = rec.title || payload.presetName || code.toUpperCase();
            chosenPresetCfg = cfg;
            statusMsg = `已引用存档码预设「${chosenPresetName}」`;
            statusErr = false;
          }
        } catch (e: any) {
          statusMsg = e.message;
          statusErr = true;
        }
        render();
      });

      this.hostEl.querySelector(`#${prefix}-preset-edit-btn`)?.addEventListener('click', () => {
        this.closeModal();
        this.callbacks.openCustomPresetEditor(
          chosenPresetName,
          chosenPresetCfg,
          (newName, newCfg) => {
            chosenPresetKey = 'custom';
            chosenPresetName = newName;
            chosenPresetCfg = JSON.parse(JSON.stringify(newCfg));
            statusMsg = `已应用预设「${newName}」`;
            statusErr = false;
            render();
          },
          () => render()
        );
      });
    };

    const render = () => {
      const isLoggedIn = this.client.isLoggedIn();
      const nonSandboxMaps = MAP_CATALOG.filter((m) => m.id !== 'sandbox');
      const localSandboxSaves = listLocalSaves().filter((s) => !!s.payload?.sandboxMap);
      const customSaveCardsHtml = (activeKey: string, attrName: string) => {
        const localHtml = localSandboxSaves
          .map(
            (s) => `
          <button class="map-card ${activeKey === `local:${s.id}` ? 'active' : ''}" ${attrName}="local:${s.id}">
            <div class="map-card-name">🛠 ${s.name}</div>
            <div class="map-card-sub">${s.description || '本地存档地图'}</div>
          </button>`
          )
          .join('');
        const cloudHtml = cloudSandboxSaves
          .map(
            (c) => `
          <button class="map-card ${activeKey === `cloud:${c.id}` ? 'active' : ''}" ${attrName}="cloud:${c.id}">
            <div class="map-card-name">☁ ${c.name}</div>
            <div class="map-card-sub">${c.description || '云端存档地图'}</div>
          </button>`
          )
          .join('');
        return localHtml + cloudHtml;
      };
      const isValidChoice = (val: string) =>
        nonSandboxMaps.some((m) => m.id === val) || !!resolveCustomMapChoice(val);
      if (!isValidChoice(demoMapChoice)) demoMapChoice = 'open_ocean';
      if (!isValidChoice(aiMapChoice)) aiMapChoice = 'open_ocean';
      if (!isValidChoice(sandboxBaseMap)) sandboxBaseMap = 'iwo_jima';
      const sbBundled = getBundledPresetForMap(sandboxBaseMap);
      const aiBundled = getBundledPresetForMap(aiMapChoice);
      const crBundled = getBundledPresetForMap(crMapChoice);

      let contentHtml = '';
      if (mode === 'demo') {
        contentHtml = `
          <div class="online-box">
            <div class="online-box-title">🎬 选择战役地图</div>
            <div class="map-selector-grid" style="margin-top:8px">
              ${nonSandboxMaps
                .map(
                  (m) => `
                <button class="map-card ${demoMapChoice === m.id ? 'active' : ''}" data-demo-map="${m.id}">
                  <div class="map-card-name">${m.name}</div>
                  <div class="map-card-sub">${m.subtitle}</div>
                </button>`
                )
                .join('')}
              ${customSaveCardsHtml(demoMapChoice, 'data-demo-map')}
            </div>
            <div style="margin-top:12px;display:flex;justify-content:flex-end;gap:10px">
              <button class="primary-restart" id="hub-enter-demo-btn">⚓ 进入舰队与数值配置 → 开始演示</button>
            </div>
          </div>`;
      } else if (mode === 'sandbox') {
        contentHtml = `
          <div class="online-box">
            <div class="online-box-title">🛠 选择沙盒地图</div>
            <div style="font-size:12px;color:#9bc0e0;margin-bottom:8px">选择基础模板或已保存地图：</div>
            <div class="map-selector-grid">
              ${nonSandboxMaps
                .map(
                  (m) => `
                <button class="map-card ${sandboxBaseMap === m.id ? 'active' : ''}" data-sb-map="${m.id}">
                  <div class="map-card-name">${m.name}</div>
                  <div class="map-card-sub">${m.subtitle}</div>
                </button>`
                )
                .join('')}
              ${customSaveCardsHtml(sandboxBaseMap, 'data-sb-map')}
            </div>
            ${renderPresetBarHtml('sb', sbBundled)}
            <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end">
              <button class="primary-restart" id="hub-sb-terrain-btn">进入地图</button>
            </div>
          </div>`;
      } else {
        // PVP Mode (vs AI or vs Player)
        contentHtml = `
          <div class="online-tabs" style="margin-bottom:10px">
            <button class="online-tab ${pvpSub === 'vs_ai' ? 'active' : ''}" data-psub="vs_ai">🤖 人机对战</button>
            <button class="online-tab ${pvpSub === 'vs_player' ? 'active' : ''}" data-psub="vs_player">🌐 联机对战</button>
          </div>
          ${
            pvpSub === 'vs_ai'
              ? `
            <div class="online-box">
              <div class="online-box-title">🤖 人机对战 · 选择地图与双方舰队</div>
              <div class="map-selector-grid" style="margin-bottom:10px">
                ${nonSandboxMaps
                  .map(
                    (m) => `
                  <button class="map-card ${aiMapChoice === m.id ? 'active' : ''}" data-pvp-map="${m.id}">
                    <div class="map-card-name">${m.name}</div>
                    <div class="map-card-sub">${m.subtitle}</div>
                  </button>`
                  )
                  .join('')}
                ${customSaveCardsHtml(aiMapChoice, 'data-pvp-map')}
              </div>
              ${renderPresetBarHtml('ai', aiBundled)}
              ${(() => {
                const chosenMap =
                  resolveCustomMapChoice(aiMapChoice)?.map ??
                  (MAP_CATALOG.find((m) => m.id === aiMapChoice) ?? MAP_CATALOG[0]);
                const eco = getEconomyForMap(chosenMap);
                const fLbl = (f: FactionPool) => (f === 'allies' ? '同盟国' : f === 'axis' ? '轴心国' : '不限');
                return `
                  <div class="online-box" style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;padding:10px 14px;font-size:12.5px">
                    <span>红方：<strong style="color:#fbbf24">$${eco.budgetA}</strong>（${fLbl(eco.allowedFactions.teamA)}）</span>
                    <span>蓝方：<strong style="color:#fbbf24">$${eco.budgetB}</strong>（${fLbl(eco.allowedFactions.teamB)}）</span>
                    <span>部署时限：<strong style="color:#34d399">${eco.deployTimeSec}s</strong></span>
                  </div>
                `;
              })()}
              <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
                <div style="display:flex;align-items:center;gap:8px;font-size:12.5px">
                  <span style="color:#9cb8d4">人机难度</span>
                  <select id="ai-diff-sel" class="online-input" style="padding:5px 10px;font-size:12.5px">
                    <option value="easy" ${aiDifficulty === 'easy' ? 'selected' : ''}>简单</option>
                    <option value="normal" ${aiDifficulty === 'normal' ? 'selected' : ''}>普通</option>
                    <option value="hard" ${aiDifficulty === 'hard' ? 'selected' : ''}>困难</option>
                    <option value="ace" ${aiDifficulty === 'ace' ? 'selected' : ''}>专家</option>
                  </select>
                </div>
                <button class="primary-restart" id="hub-start-vs-ai-btn">
                  进入部署
                </button>
              </div>
            </div>`
              : !isLoggedIn
              ? `
            <div class="online-box" style="text-align:center;padding:24px">
              <div style="font-size:15px;font-weight:700;color:#fde68a;margin-bottom:8px">🌐 联机对战需要登录账号</div>
              <div style="font-size:12.5px;color:#9cb8d4;margin-bottom:14px">登录后可创建或加入对战房间</div>
              <button class="primary-restart" id="pvp-goto-login-btn">👤 登录 / 注册</button>
            </div>`
              : pvpSubView === 'lobby'
              ? `
            <div class="online-box">
              <div class="online-box-title">
                <span>🌐 联机对战大厅</span>
                <div style="display:flex;gap:6px">
                  <button class="ctrl-btn" id="pvp-refresh-btn">🔄 刷新</button>
                  <button class="primary-restart" id="pvp-open-create-btn" style="padding:5px 12px;font-size:12px">+ 创建房间</button>
                </div>
              </div>
              <div style="display:flex;gap:8px;margin-bottom:10px;align-items:center">
                <input id="pvp-code-search" class="online-input" placeholder="输入房间码加入（如 RM-7K2P9）" style="flex:1;text-transform:uppercase" />
                <button class="ctrl-btn" id="pvp-code-find-btn">🔍 查找房间</button>
              </div>
              ${
                foundRoomByCode
                  ? `
                <div class="online-list-row" style="border-color:#fde047;margin-bottom:10px">
                  <div>
                    <strong style="color:#fde68a">[精准匹配] ${foundRoomByCode.code}</strong> · <strong>${foundRoomByCode.name}</strong>
                    ${foundRoomByCode.hidden ? '<span class="cat-pill" style="background:rgba(168,85,247,0.3);color:#e9d5ff">隐藏房</span>' : ''}
                    ${foundRoomByCode.hasPassword ? '🔒' : ''}
                    <div style="font-size:11.5px;color:#9cb8d4">房主: ${foundRoomByCode.hostName} · 地图: ${mapDisplayName(foundRoomByCode.mapId, foundRoomByCode.hasCustomMap, foundRoomByCode.customMapName)}${foundRoomByCode.presetName ? ` · 预设: ${foundRoomByCode.presetName}` : ''} · ${foundRoomByCode.playerCount}/2 · ≤${foundRoomByCode.limits.maxShipsPerFleet}舰</div>
                  </div>
                  <button class="primary-restart" data-join-room="${foundRoomByCode.id}" data-need-pw="${foundRoomByCode.hasPassword ? '1' : '0'}" style="padding:6px 12px;font-size:12px">加入房间</button>
                </div>`
                  : ''
              }
              <div class="online-list" style="max-height:240px;overflow-y:auto">
                ${
                  publicRooms.length === 0
                    ? '<div class="fleet-empty">当前暂无公开等待房间，可点击右上角创建新房间或输入隐藏房间码加入</div>'
                    : publicRooms
                        .map(
                          (r) => `
                      <div class="online-list-row">
                        <div>
                          <code>${r.code}</code> <strong>${r.name}</strong> ${r.hasPassword ? '🔒' : ''}
                          <span class="cat-pill">${r.status}</span>
                          <div style="font-size:11.5px;color:#8fb0cf">房主: ${r.hostName} · 地图: ${mapDisplayName(r.mapId, r.hasCustomMap, r.customMapName)}${r.presetName ? ` · 预设: ${r.presetName}` : ''} · ${r.playerCount}/${r.maxPlayers} · 限制: ≤${r.limits.maxShipsPerFleet}舰 / ≤${Math.round(r.limits.maxTotalTons / 1000)}kt</div>
                        </div>
                        <button class="ctrl-btn" data-join-room="${r.id}" data-need-pw="${r.hasPassword ? '1' : '0'}" ${r.playerCount >= r.maxPlayers ? 'disabled' : ''}>
                          ${r.playerCount >= r.maxPlayers ? '已满' : '加入对战'}
                        </button>
                      </div>`
                        )
                        .join('')
                }
              </div>
            </div>`
              : `
            <div class="online-box">
              <div class="online-box-title">
                <span>➕ 创建对战房间</span>
                <button class="ctrl-btn" id="pvp-back-lobby-btn">← 返回大厅</button>
              </div>
              <div class="pvp-create-grid">
                <div class="online-form-row">
                  <label>房间名称</label>
                  <input id="cr-name" class="online-input" placeholder="输入房间名称" value="${crName.replace(/"/g, '&quot;')}" />
                </div>
                <div class="online-form-row">
                  <label>对战地图</label>
                  <select id="cr-map" class="online-input">
                    ${nonSandboxMaps.map((m) => `<option value="${m.id}" ${crMapChoice === m.id ? 'selected' : ''}>${m.name}</option>`).join('')}
                    ${localSandboxSaves
                      .map(
                        (s) =>
                          `<option value="local:${s.id}" ${crMapChoice === `local:${s.id}` ? 'selected' : ''}>💾 本地存档：${s.name}</option>`
                      )
                      .join('')}
                    ${cloudSandboxSaves
                      .map(
                        (c) =>
                          `<option value="cloud:${c.id}" ${crMapChoice === `cloud:${c.id}` ? 'selected' : ''}>☁ 云端存档：${c.name}</option>`
                      )
                      .join('')}
                    ${
                      importedPVPMap
                        ? `<option value="export" ${crMapChoice === 'export' ? 'selected' : ''}>🔑 存档码地图：${importedPVPMap.name}</option>`
                        : ''
                    }
                  </select>
                </div>
                <div class="online-form-row">
                  <label>从存档码载入自定义地图（可选）</label>
                  <div style="display:flex;gap:6px">
                    <input id="cr-export-code" class="online-input" autocomplete="off" placeholder="输入存档码（如 BS-7K9M2P）" style="flex:1;text-transform:uppercase" />
                    <button class="ctrl-btn" id="cr-load-export-btn">载入</button>
                  </div>
                </div>
                <div class="online-form-row">
                  <label>房间密码（可选）</label>
                  <input id="cr-pass" type="password" autocomplete="new-password" class="online-input" placeholder="留空无密码" value="${crPass.replace(/"/g, '&quot;')}" />
                </div>
                <div class="online-form-row" style="justify-content:flex-end">
                  <label style="display:flex;align-items:center;gap:6px;cursor:pointer;margin-top:18px">
                    <input type="checkbox" id="cr-hidden" ${crHidden ? 'checked' : ''} /> 🙈 隐藏房间（仅房间码可见）
                  </label>
                </div>
                <div class="online-form-row">
                  <label>单方舰船上限（最大 ${serverLimits.maxShipsPerFleet}）</label>
                  <input id="cr-max-ships" type="number" class="online-input" min="1" max="${serverLimits.maxShipsPerFleet}" value="${Math.min(crMaxShips, serverLimits.maxShipsPerFleet)}" />
                </div>
                <div class="online-form-row">
                  <label>总吨位上限（最大 ${serverLimits.maxTotalTons}t）</label>
                  <input id="cr-max-tons" type="number" class="online-input" min="5000" max="${serverLimits.maxTotalTons}" step="5000" value="${Math.min(crMaxTons, serverLimits.maxTotalTons)}" />
                </div>
                <div class="online-form-row">
                  <label>红方经费</label>
                  <input id="cr-eco-ba" type="number" class="online-input" min="500" step="200" value="${crEcoBudgetA}" />
                </div>
                <div class="online-form-row">
                  <label>蓝方经费</label>
                  <input id="cr-eco-bb" type="number" class="online-input" min="500" step="200" value="${crEcoBudgetB}" />
                </div>
                <div class="online-form-row">
                  <label>红方阵营</label>
                  <select id="cr-eco-fa" class="online-input">
                    <option value="allies" ${crEcoFactionA === 'allies' ? 'selected' : ''}>同盟国</option>
                    <option value="axis" ${crEcoFactionA === 'axis' ? 'selected' : ''}>轴心国</option>
                    <option value="both" ${crEcoFactionA === 'both' ? 'selected' : ''}>不限</option>
                  </select>
                </div>
                <div class="online-form-row">
                  <label>蓝方阵营</label>
                  <select id="cr-eco-fb" class="online-input">
                    <option value="axis" ${crEcoFactionB === 'axis' ? 'selected' : ''}>轴心国</option>
                    <option value="allies" ${crEcoFactionB === 'allies' ? 'selected' : ''}>同盟国</option>
                    <option value="both" ${crEcoFactionB === 'both' ? 'selected' : ''}>不限</option>
                  </select>
                </div>
                <div class="online-form-row">
                  <label>部署时间（秒）</label>
                  <input id="cr-eco-dt" type="number" class="online-input" min="30" max="600" step="10" value="${crEcoDeploySec}" />
                </div>
              </div>
              ${renderPresetBarHtml('cr', crBundled)}
              <div style="font-size:12px;color:#93c5fd;margin:8px 0 6px">⚓ 舰种限制：</div>
              <div class="pvp-cat-limits-row">
                ${ALL_CATS.map((c) => {
                  const srvAllowed = serverLimits.allowedCategories.includes(c.id);
                  const srvMax = serverLimits.maxPerCategory[c.id] ?? serverLimits.maxShipsPerFleet;
                  return `
                    <div class="pvp-cat-box ${srvAllowed ? '' : 'disabled'}">
                      <label><input type="checkbox" data-cr-cat="${c.id}" ${srvAllowed ? 'checked' : 'disabled'} /> ${c.name}</label>
                      <input type="number" data-cr-cat-max="${c.id}" min="0" max="${srvMax}" value="${srvMax}" ${srvAllowed ? '' : 'disabled'} style="width:52px" />
                    </div>`;
                }).join('')}
                ${PVP_EXTRA_UNITS.filter((u) => u.group === 'ship')
                  .map((u) => {
                    const srvList = serverLimits.allowedUnitTypes ?? PVP_EXTRA_UNITS.map((x) => x.id);
                    const srvAllowed =
                      srvList.includes(u.id) || (u.id === 'amphibious_ship' && srvList.includes('landing_craft'));
                    const srvMax = serverLimits.maxPerUnitType?.[u.id] ?? u.defaultMax;
                    return `
                    <div class="pvp-cat-box ${srvAllowed ? '' : 'disabled'}">
                      <label><input type="checkbox" data-cr-unit="${u.id}" ${srvAllowed ? 'checked' : 'disabled'} /> ${u.name}</label>
                      <input type="number" data-cr-unit-max="${u.id}" min="0" max="${srvMax}" value="${srvMax}" ${srvAllowed ? '' : 'disabled'} style="width:52px" title="上限 (${u.unit})" />
                    </div>`;
                  })
                  .join('')}
              </div>
              <div style="font-size:12px;color:#fde68a;margin:10px 0 6px">🏝 陆空与工事单位限制：</div>
              <div class="pvp-cat-limits-row">
                ${PVP_EXTRA_UNITS.filter((u) => u.group !== 'ship')
                  .map((u) => {
                    const srvList = serverLimits.allowedUnitTypes ?? PVP_EXTRA_UNITS.map((x) => x.id);
                    const srvAllowed = srvList.includes(u.id);
                    let srvMax = serverLimits.maxPerUnitType?.[u.id] ?? u.defaultMax;
                    if (u.id === 'trench' && srvMax > 0 && srvMax <= 50) srvMax = u.defaultMax;
                    const stepAttr = u.id === 'trench' ? 'step="50"' : '';
                    const widthPx = u.id === 'trench' ? 66 : 52;
                    return `
                    <div class="pvp-cat-box ${srvAllowed ? '' : 'disabled'}">
                      <label><input type="checkbox" data-cr-unit="${u.id}" ${srvAllowed ? 'checked' : 'disabled'} /> ${u.name}</label>
                      <input type="number" data-cr-unit-max="${u.id}" min="0" max="${srvMax}" ${stepAttr} value="${srvMax}" ${srvAllowed ? '' : 'disabled'} style="width:${widthPx}px" title="上限 (${u.unit})" />
                    </div>`;
                  })
                  .join('')}
              </div>
              <div style="margin-top:12px;display:flex;justify-content:flex-end">
                <button class="primary-restart" id="cr-submit-btn">⚔ 创建并进入房间</button>
              </div>
            </div>`
          }`;
      }

      this.hostEl.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card online-card" style="max-width:960px">
            <div class="modal-title" style="color:#f8fafc">⚓ 选择游戏模式</div>
            <div class="modal-subtitle">演示模式 · 沙盒模式 · 对战模式</div>

            ${statusMsg ? `<div class="online-banner ${statusErr ? 'err' : 'ok'}">${statusMsg}</div>` : ''}

            <div class="online-tabs">
              <button class="online-tab ${mode === 'demo' ? 'active' : ''}" data-gmode="demo">🎬 演示模式</button>
              <button class="online-tab ${mode === 'sandbox' ? 'active' : ''}" data-gmode="sandbox">🛠 沙盒模式</button>
              <button class="online-tab ${mode === 'pvp' ? 'active' : ''}" data-gmode="pvp">⚔ 对战模式</button>
            </div>

            ${contentHtml}

            <div class="modal-actions" style="margin-top:14px">
              <button class="secondary-btn" id="hub-close-btn">${closeLabel}</button>
            </div>
          </div>
        </div>
      `;

      this.hostEl.querySelectorAll('[data-gmode]').forEach((b) => {
        b.addEventListener('click', () => {
          mode = (b as HTMLElement).dataset.gmode as GameMode;
          this.callbacks.onSelectMode(mode);
          statusMsg = '';
          if (mode === 'pvp' && pvpSub === 'vs_player' && isLoggedIn) void refreshRooms();
          else render();
        });
      });

      this.hostEl.querySelectorAll('[data-demo-map]').forEach((b) => {
        b.addEventListener('click', () => {
          const val = (b as HTMLElement).dataset.demoMap || 'open_ocean';
          demoMapChoice = val;
          selectedMapId = val.startsWith('local:') || val.startsWith('cloud:') ? 'sandbox' : (val as MapId);
          render();
        });
      });
      this.hostEl.querySelector('#hub-enter-demo-btn')?.addEventListener('click', () => {
        const custom = resolveCustomMapChoice(demoMapChoice);
        this.closeModal();
        this.callbacks.onStartDemoSetup(custom ? 'sandbox' : (demoMapChoice as MapId), custom?.map);
      });

      if (mode === 'sandbox') {
        bindPresetBarHandlers('sb', sbBundled);
      } else if (mode === 'pvp' && pvpSub === 'vs_ai') {
        bindPresetBarHandlers('ai', aiBundled);
      } else if (mode === 'pvp' && pvpSub === 'vs_player' && pvpSubView === 'create') {
        bindPresetBarHandlers('cr', crBundled);
      }

      this.hostEl.querySelectorAll('[data-sb-map]').forEach((b) => {
        b.addEventListener('click', () => {
          sandboxBaseMap = (b as HTMLElement).dataset.sbMap || 'iwo_jima';
          maybeAutoSelectMapPreset(sandboxBaseMap);
          render();
        });
      });
      this.hostEl.querySelector('#hub-sb-terrain-btn')?.addEventListener('click', () => {
        const custom = resolveCustomMapChoice(sandboxBaseMap);
        let saveSource: SandboxSaveSource | null = null;
        if (custom) {
          if (sandboxBaseMap.startsWith('local:')) {
            const sid = sandboxBaseMap.slice(6);
            const loc = listLocalSaves().find((s) => s.id === sid);
            if (loc) {
              saveSource = { kind: 'local', id: loc.id, name: loc.name, description: loc.description || '' };
            }
          } else if (sandboxBaseMap.startsWith('cloud:')) {
            const cid = Number(sandboxBaseMap.slice(6));
            const cld = cloudSandboxSaves.find((c) => c.id === cid);
            if (cld) {
              saveSource = { kind: 'cloud', id: cld.id, name: cld.name, description: cld.description || '' };
            }
          }
        }
        this.closeModal();
        this.callbacks.onOpenSandboxTerrain(
          custom ? 'sandbox' : (sandboxBaseMap as MapId),
          { name: chosenPresetName, config: chosenPresetCfg },
          custom?.map,
          saveSource
        );
      });
      this.hostEl.querySelector('#hub-sb-deploy-btn')?.addEventListener('click', () => {
        const custom = resolveCustomMapChoice(sandboxBaseMap);
        this.closeModal();
        this.callbacks.onOpenSandboxUnitDeploy(custom ? 'sandbox' : (sandboxBaseMap as MapId), {
          name: chosenPresetName,
          config: chosenPresetCfg,
        });
      });

      this.hostEl.querySelectorAll('[data-psub]').forEach((b) => {
        b.addEventListener('click', () => {
          pvpSub = (b as HTMLElement).dataset.psub as 'vs_ai' | 'vs_player';
          pvpSubView = 'lobby';
          statusMsg = '';
          if (pvpSub === 'vs_player' && isLoggedIn) void refreshRooms();
          else render();
        });
      });

      this.hostEl.querySelectorAll('[data-pvp-map]').forEach((b) => {
        b.addEventListener('click', () => {
          const val = (b as HTMLElement).dataset.pvpMap || 'open_ocean';
          aiMapChoice = val;
          selectedMapId = val.startsWith('local:') ? 'sandbox' : (val as MapId);
          maybeAutoSelectMapPreset(aiMapChoice);
          render();
        });
      });
      this.hostEl.querySelector('#ai-add-a-btn')?.addEventListener('click', () => {
        const cid = (this.hostEl.querySelector('#ai-add-a') as HTMLSelectElement).value as ShipClassId;
        if (aiRoster.teamA.length < 10) {
          aiRoster.teamA.push(cid);
          render();
        }
      });
      this.hostEl.querySelector('#ai-add-b-btn')?.addEventListener('click', () => {
        const cid = (this.hostEl.querySelector('#ai-add-b') as HTMLSelectElement).value as ShipClassId;
        if (aiRoster.teamB.length < 10) {
          aiRoster.teamB.push(cid);
          render();
        }
      });
      this.hostEl.querySelectorAll('[data-ai-rm-a]').forEach((b) => {
        b.addEventListener('click', () => {
          aiRoster.teamA.splice(Number((b as HTMLElement).dataset.aiRmA), 1);
          render();
        });
      });
      this.hostEl.querySelectorAll('[data-ai-rm-b]').forEach((b) => {
        b.addEventListener('click', () => {
          aiRoster.teamB.splice(Number((b as HTMLElement).dataset.aiRmB), 1);
          render();
        });
      });
      this.hostEl.querySelector('#ai-diff-sel')?.addEventListener('change', (e) => {
        aiDifficulty = (e.target as HTMLSelectElement).value as AIDifficulty;
      });
      this.hostEl.querySelector('#hub-start-vs-ai-btn')?.addEventListener('click', () => {
        const custom = resolveCustomMapChoice(aiMapChoice);
        const finalMapId: MapId = custom ? 'sandbox' : (aiMapChoice as MapId);
        this.closeModal();
        this.callbacks.onStartVsAIDeploy(
          finalMapId,
          {
            teamA: [...aiRoster.teamA],
            teamB: [...aiRoster.teamB],
          },
          { name: chosenPresetName, config: chosenPresetCfg },
          custom?.map,
          aiDifficulty
        );
      });

      this.hostEl.querySelector('#pvp-goto-login-btn')?.addEventListener('click', () =>
        this.openAccountModal(() => this.openModeHubModal('pvp', onClose, closeLabel), '← 返回对战大厅')
      );
      this.hostEl.querySelector('#pvp-refresh-btn')?.addEventListener('click', () => void refreshRooms());
      this.hostEl.querySelector('#pvp-open-create-btn')?.addEventListener('click', () => {
        pvpSubView = 'create';
        syncCreateRoomMapConfig(crMapChoice);
        render();
      });
      this.hostEl.querySelector('#pvp-back-lobby-btn')?.addEventListener('click', () => {
        pvpSubView = 'lobby';
        void refreshRooms();
      });

      this.hostEl.querySelector('#pvp-code-find-btn')?.addEventListener('click', async () => {
        const code = (this.hostEl.querySelector('#pvp-code-search') as HTMLInputElement).value.trim();
        if (!code) return;
        try {
          foundRoomByCode = await this.client.findRoomByCode(code);
          statusMsg = `已找到房间 ${foundRoomByCode.code}（${foundRoomByCode.name}）`;
          statusErr = false;
        } catch (e: any) {
          foundRoomByCode = null;
          statusMsg = e.message;
          statusErr = true;
        }
        render();
      });

      this.hostEl.querySelectorAll('[data-join-room]').forEach((b) => {
        b.addEventListener('click', async () => {
          const el = b as HTMLElement;
          const rid = el.dataset.joinRoom!;
          const needPw = el.dataset.needPw === '1';
          const pw = needPw ? window.prompt('该房间已设密码，请输入房间密码：') ?? '' : '';
          if (needPw && !pw) return;
          try {
            const res = await this.client.joinRoom(rid, pw);
            this.closeModal();
            this.callbacks.onJoinOnlineRoom(res.room, res.fleet);
          } catch (e: any) {
            statusMsg = e.message;
            statusErr = true;
            render();
          }
        });
      });

      this.hostEl.querySelector('#cr-name')?.addEventListener('input', (e) => {
        crName = (e.target as HTMLInputElement).value;
      });
      this.hostEl.querySelector('#cr-pass')?.addEventListener('input', (e) => {
        crPass = (e.target as HTMLInputElement).value;
      });
      this.hostEl.querySelector('#cr-hidden')?.addEventListener('change', (e) => {
        crHidden = (e.target as HTMLInputElement).checked;
      });
      this.hostEl.querySelector('#cr-max-ships')?.addEventListener('change', (e) => {
        crMaxShips = Math.max(1, Number((e.target as HTMLInputElement).value) || 5);
      });
      this.hostEl.querySelector('#cr-max-tons')?.addEventListener('change', (e) => {
        crMaxTons = Math.max(5000, Number((e.target as HTMLInputElement).value) || serverLimits.maxTotalTons);
      });
      this.hostEl.querySelector('#cr-eco-ba')?.addEventListener('change', (e) => {
        crEcoBudgetA = Math.max(500, Number((e.target as HTMLInputElement).value) || 6000);
      });
      this.hostEl.querySelector('#cr-eco-bb')?.addEventListener('change', (e) => {
        crEcoBudgetB = Math.max(500, Number((e.target as HTMLInputElement).value) || 6000);
      });
      this.hostEl.querySelector('#cr-eco-fa')?.addEventListener('change', (e) => {
        crEcoFactionA = (e.target as HTMLSelectElement).value as FactionPool;
      });
      this.hostEl.querySelector('#cr-eco-fb')?.addEventListener('change', (e) => {
        crEcoFactionB = (e.target as HTMLSelectElement).value as FactionPool;
      });
      this.hostEl.querySelector('#cr-eco-dt')?.addEventListener('change', (e) => {
        crEcoDeploySec = Math.max(30, Math.min(600, Number((e.target as HTMLInputElement).value) || 120));
      });

      this.hostEl.querySelector('#cr-map')?.addEventListener('change', (e) => {
        crMapChoice = (e.target as HTMLSelectElement).value;
        syncCreateRoomMapConfig(crMapChoice);
        render();
      });

      this.hostEl.querySelector('#cr-load-export-btn')?.addEventListener('click', async () => {
        const code = ((this.hostEl.querySelector('#cr-export-code') as HTMLInputElement | null)?.value ?? '').trim();
        if (!code) return;
        try {
          const rec = await this.client.fetchExportByCode(code);
          const payload = JSON.parse(rec.payloadJson) as SavedConfigPayload;
          if (!payload.sandboxMap) {
            statusMsg = '该存档码不包含自定义沙盒地图';
            statusErr = true;
          } else {
            importedPVPMap = {
              name: rec.title || payload.sandboxMap.name || code.toUpperCase(),
              map: payload.sandboxMap,
            };
            crMapChoice = 'export';
            syncCreateRoomMapConfig('export');
            const bundled = getBundledPresetForMap('export');
            if (bundled) {
              statusMsg = `已载入自定义地图「${importedPVPMap.name}」及附带预设「${bundled.name}」`;
            } else {
              statusMsg = `已载入自定义地图「${importedPVPMap.name}」`;
            }
            statusErr = false;
          }
        } catch (e: any) {
          statusMsg = e.message;
          statusErr = true;
        }
        render();
      });

      this.hostEl.querySelector('#cr-submit-btn')?.addEventListener('click', async () => {
        const name = (this.hostEl.querySelector('#cr-name') as HTMLInputElement).value.trim();
        const rawMapChoice = (this.hostEl.querySelector('#cr-map') as HTMLSelectElement).value;
        crMapChoice = rawMapChoice;
        let mapId: MapId = rawMapChoice as MapId;
        let customMapName: string | undefined;
        let customMapJson: string | undefined;
        const resolvedCustom = resolveCustomMapChoice(rawMapChoice);
        if (resolvedCustom) {
          mapId = 'sandbox';
          customMapName = resolvedCustom.name || resolvedCustom.map.name || '自定义地图';
          customMapJson = JSON.stringify(resolvedCustom.map);
        }
        const password = (this.hostEl.querySelector('#cr-pass') as HTMLInputElement).value;
        const hidden = (this.hostEl.querySelector('#cr-hidden') as HTMLInputElement).checked;
        const maxShipsPerFleet = Math.min(
          serverLimits.maxShipsPerFleet,
          Math.max(1, Number((this.hostEl.querySelector('#cr-max-ships') as HTMLInputElement).value) || 5)
        );
        const maxTotalTons = Math.min(
          serverLimits.maxTotalTons,
          Math.max(5000, Number((this.hostEl.querySelector('#cr-max-tons') as HTMLInputElement).value) || serverLimits.maxTotalTons)
        );
        const allowedCategories: ShipCategory[] = [];
        const maxPerCategory: Record<string, number> = {};
        for (const c of ALL_CATS) {
          const chk = this.hostEl.querySelector(`[data-cr-cat="${c.id}"]`) as HTMLInputElement | null;
          const inp = this.hostEl.querySelector(`[data-cr-cat-max="${c.id}"]`) as HTMLInputElement | null;
          const srvMax = serverLimits.maxPerCategory[c.id] ?? serverLimits.maxShipsPerFleet;
          if (chk?.checked && serverLimits.allowedCategories.includes(c.id)) {
            allowedCategories.push(c.id);
          }
          maxPerCategory[c.id] = Math.min(srvMax, Math.max(0, Number(inp?.value ?? srvMax)));
        }
        const allowedUnitTypes: PVPExtraUnitType[] = [];
        const maxPerUnitType: Record<string, number> = {};
        const srvUnits = serverLimits.allowedUnitTypes ?? PVP_EXTRA_UNITS.map((x) => x.id);
        for (const u of PVP_EXTRA_UNITS) {
          const chk = this.hostEl.querySelector(`[data-cr-unit="${u.id}"]`) as HTMLInputElement | null;
          const inp = this.hostEl.querySelector(`[data-cr-unit-max="${u.id}"]`) as HTMLInputElement | null;
          let srvMax = serverLimits.maxPerUnitType?.[u.id] ?? u.defaultMax;
          if (u.id === 'trench' && srvMax > 0 && srvMax <= 50) srvMax = u.defaultMax;
          const srvAllows =
            srvUnits.includes(u.id) || (u.id === 'amphibious_ship' && srvUnits.includes('landing_craft'));
          if (chk?.checked && srvAllows) {
            allowedUnitTypes.push(u.id);
          }
          maxPerUnitType[u.id] = Math.min(srvMax, Math.max(0, Number(inp?.value ?? srvMax)));
        }
        const ecoBudgetA = Math.max(500, Number((this.hostEl.querySelector('#cr-eco-ba') as HTMLInputElement | null)?.value) || 6000);
        const ecoBudgetB = Math.max(500, Number((this.hostEl.querySelector('#cr-eco-bb') as HTMLInputElement | null)?.value) || 6000);
        const ecoDeploySec = Math.max(30, Math.min(600, Number((this.hostEl.querySelector('#cr-eco-dt') as HTMLInputElement | null)?.value) || 120));
        const ecoFactionA = ((this.hostEl.querySelector('#cr-eco-fa') as HTMLSelectElement | null)?.value || 'allies') as FactionPool;
        const ecoFactionB = ((this.hostEl.querySelector('#cr-eco-fb') as HTMLSelectElement | null)?.value || 'axis') as FactionPool;
        const baseMapForEco =
          resolveCustomMapChoice(rawMapChoice)?.map ??
          (MAP_CATALOG.find((m) => m.id === rawMapChoice) ?? MAP_CATALOG[0]);
        const baseEco = getEconomyForMap(baseMapForEco);
        const ecoCfg: BattleEconomyConfig = {
          ...baseEco,
          budgetA: ecoBudgetA,
          budgetB: ecoBudgetB,
          deployTimeSec: ecoDeploySec,
          allowedFactions: { teamA: ecoFactionA, teamB: ecoFactionB },
        };
        try {
          const res = await this.client.createRoom({
            name,
            mapId,
            customMapName,
            customMapJson,
            presetName: chosenPresetName,
            presetJson: chosenPresetKey === 'default' ? undefined : JSON.stringify(chosenPresetCfg),
            password,
            hidden,
            hostLimits: {
              maxShipsPerFleet,
              maxTotalTons,
              allowedCategories,
              maxPerCategory,
              allowedShipIds: [],
              allowedUnitTypes,
              maxPerUnitType,
              economyConfigJson: JSON.stringify(ecoCfg),
            },
          });
          this.closeModal();
          this.callbacks.onJoinOnlineRoom(res.room, res.fleet);
        } catch (e: any) {
          statusMsg = e.message;
          statusErr = true;
          render();
        }
      });

      this.hostEl.querySelector('#hub-close-btn')?.addEventListener('click', () => {
        this.closeModal();
        onClose?.();
      });
    };

    render();
    void refreshCloudSandboxMaps();
  }

  // =========================================================================
  // 4. ONLINE PVP ROOM LOBBY OVERLAY (Ready + Chat; Units picked in Deployment)
  // =========================================================================
  public renderOnlineRoomLobby(
    state: PVPRoomState,
    myFleet: FleetSide,
    chatLines: Array<{ fleet: FleetSide; sender: string; text: string }>,
    handlers: {
      onUpdateRoster?: (roster: ShipClassId[]) => void;
      onToggleReady: (ready: boolean) => void;
      onSendChat: (text: string) => void;
      onLeave: () => void;
    }
  ): void {
    const me = myFleet === 'teamA' ? state.teamA : state.teamB;
    const opp = myFleet === 'teamA' ? state.teamB : state.teamA;
    const lim = state.limits;
    let ecoSummary = '';
    if (lim.economyConfigJson) {
      try {
        const eco = JSON.parse(lim.economyConfigJson) as BattleEconomyConfig;
        const fLbl = (f: FactionPool) => (f === 'allies' ? '同盟国' : f === 'axis' ? '轴心国' : '不限');
        ecoSummary = `红方 $${eco.budgetA}（${fLbl(eco.allowedFactions.teamA)}） · 蓝方 $${eco.budgetB}（${fLbl(eco.allowedFactions.teamB)}） · 部署时限 ${eco.deployTimeSec}s`;
      } catch {
        // ignore
      }
    }
    const formatUnitLimit = (u: (typeof PVP_EXTRA_UNITS)[number]) => {
      const ok = !lim.allowedUnitTypes || lim.allowedUnitTypes.includes(u.id);
      let cap = lim.maxPerUnitType?.[u.id] ?? u.defaultMax;
      if (u.id === 'trench' && cap > 0 && cap <= 50) cap = u.defaultMax;
      const label = u.name.replace(/^\S+\s+/, '').replace(/\(m\)$/, '');
      const suffix = u.unit === 'm' ? 'm' : '';
      return ok && cap > 0 ? `${label}≤${cap}${suffix}` : `${label}禁用`;
    };
    const shipExtraSummary = PVP_EXTRA_UNITS.filter((u) => u.group === 'ship').map(formatUnitLimit).join(' · ');
    const landAirSummary = PVP_EXTRA_UNITS.filter((u) => u.group !== 'ship').map(formatUnitLimit).join(' · ');

    this.hostEl.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card online-card" style="max-width:900px">
          <div class="modal-title" style="color:#f8fafc">
            ⚔ 联机对战房间：${state.name}
            <span class="cat-pill" style="background:rgba(250,204,21,0.25);color:#fde68a;font-size:13px;margin-left:8px">房间码: ${state.code}</span>
            ${state.hidden ? '<span class="cat-pill" style="background:rgba(168,85,247,0.3);color:#e9d5ff">隐藏房</span>' : ''}
          </div>
          <div class="modal-subtitle">
            地图: ${state.hasCustomMap || state.mapId === 'sandbox' ? `🛠 ${state.customMapName || '自定义地图'}` : (MAP_CATALOG.find((m) => m.id === state.mapId)?.name ?? state.mapId)}${state.presetName ? ` · 预设: ${state.presetName}` : ''}
            ${ecoSummary ? `<br /><span style="color:#86efac">${ecoSummary}</span>` : ''}
            <br />
            舰船限制: ≤${lim.maxShipsPerFleet}艘 / ≤${Math.round(lim.maxTotalTons / 1000)}kt · 舰种: ${lim.allowedCategories.join('/')} · ${shipExtraSummary}
            <br />
            <span style="color:#fde68a">
              陆空/工事限制: ${landAirSummary}
            </span>
          </div>

          <div class="pvp-ai-rosters" style="margin-top:8px">
            <div class="pvp-roster-col">
              <div style="font-weight:700;color:${myFleet === 'teamA' ? '#ff8a70' : '#7dd3fc'};margin-bottom:8px">
                己方阵营：${myFleet === 'teamA' ? '🔴 红方（房主）' : '🔵 蓝方（挑战者）'} · ${me?.ready ? '✅ 已准备' : '⏳ 待准备'}
              </div>
              <div class="online-box" style="padding:12px;font-size:12.5px;color:#cbd5e1;line-height:1.6">
                双方准备就绪后将进入<strong>自由部署阶段</strong>，届时可按经费与房间规则自由购买并摆放舰船、登陆舰艇、陆军与航空兵力。
              </div>
            </div>

            <div class="pvp-roster-col">
              <div style="font-weight:700;color:${myFleet === 'teamA' ? '#7dd3fc' : '#ff8a70'};margin-bottom:8px">
                对手状态：${opp ? `${opp.username} ${opp.ready ? '✅ 已准备' : '⏳ 待准备'}` : '⏳ 等待对手通过房间列表或房间码加入...'}
              </div>
              ${
                opp
                  ? ''
                  : `<div class="fleet-empty" style="margin-bottom:10px">将房间码 <strong>${state.code}</strong> 发给好友即可加入！</div>`
              }
              <div class="online-box" style="padding:8px">
                <div style="max-height:110px;overflow-y:auto;font-size:12px;margin-bottom:6px" id="rm-chat-box">
                  ${chatLines.map((c) => `<div><strong style="color:${c.fleet === 'teamA' ? '#ff8a70' : '#7dd3fc'}">${c.sender}:</strong> ${c.text}</div>`).join('') || '<small style="color:#7c9bb8">房间聊天室</small>'}
                </div>
                <div style="display:flex;gap:6px">
                  <input id="rm-chat-inp" class="online-input" placeholder="发送消息..." style="flex:1;padding:4px 8px" />
                  <button class="ctrl-btn" id="rm-chat-send">发送</button>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-actions" style="margin-top:14px">
            <button class="secondary-btn" id="rm-leave-btn">退出房间</button>
            <button class="primary-restart" id="rm-ready-btn">
              ${me?.ready ? '❌ 取消准备' : '✅ 准备就绪（双方就绪后进入自由部署）'}
            </button>
          </div>
        </div>
      </div>
    `;

    this.hostEl.querySelector('#rm-ready-btn')?.addEventListener('click', () => {
      handlers.onToggleReady(!(me?.ready ?? false));
    });

    this.hostEl.querySelector('#rm-chat-send')?.addEventListener('click', () => {
      const inp = this.hostEl.querySelector('#rm-chat-inp') as HTMLInputElement;
      if (inp.value.trim()) {
        handlers.onSendChat(inp.value.trim());
        inp.value = '';
      }
    });

    this.hostEl.querySelector('#rm-leave-btn')?.addEventListener('click', () => handlers.onLeave());
  }

  // =========================================================================
  // 5. PRE-BATTLE FREE DEPLOYMENT FLOATING PANEL (Sandbox & PVP)
  // =========================================================================
  public showDeploymentPanel(opts: {
    title: string;
    subtitle: string;
    myFleet: FleetSide;
    restrictToFaction: boolean;
    teamA: ShipDeploymentPose[];
    teamB: ShipDeploymentPose[];
    selected: { fleet: FleetSide; idx: number } | null;
    waitingOpponent: boolean;
    onSelect: (fleet: FleetSide, idx: number) => void;
    onRotate: (deltaRad: number) => void;
    onAutoArrange: () => void;
    onConfirm: () => void;
    onCancel: () => void;
  }): void {
    this.deployPanelEl.style.display = 'block';
    const renderFleetList = (fleet: FleetSide, list: ShipDeploymentPose[]) => {
      if (opts.restrictToFaction && fleet !== opts.myFleet) return '';
      return `
        <div class="dep-group-title" style="color:${fleet === 'teamA' ? '#ff8a70' : '#7dd3fc'}">
          ${fleet === 'teamA' ? '🔴 红方待部署战舰' : '🔵 蓝方待部署战舰'} (${list.length})
        </div>
        ${list
          .map((p, idx) => {
            const active = opts.selected?.fleet === fleet && opts.selected?.idx === idx;
            const name = SHIP_CATALOG.find((s) => s.classId === p.classId)?.nameCn ?? p.classId;
            return `
              <button class="dep-ship-item ${active ? 'active' : ''}" data-dep-f="${fleet}" data-dep-i="${idx}">
                <span>#${idx + 1} ${name}</span>
                <small>(${p.x}, ${p.z})</small>
              </button>`;
          })
          .join('')}`;
    };

    this.deployPanelEl.innerHTML = `
      <div class="dep-title">${opts.title}</div>
      <div class="dep-sub">${opts.subtitle}</div>
      <div class="dep-list">
        ${renderFleetList('teamA', opts.teamA)}
        ${renderFleetList('teamB', opts.teamB)}
      </div>
      <div class="dep-tools">
        <button class="ctrl-btn" id="dep-rot-l">↺ 左转 (Q)</button>
        <button class="ctrl-btn" id="dep-rot-r">↻ 右转 (E)</button>
        <button class="ctrl-btn" id="dep-auto">📐 自动列阵</button>
      </div>
      <div class="dep-actions">
        <button class="primary-restart" id="dep-confirm" style="flex:1;padding:8px 12px;font-size:13px" ${opts.waitingOpponent ? 'disabled' : ''}>
          ${opts.waitingOpponent ? '⏳ 已锁定部署，等待对手...' : '⚔ 确认部署并开战'}
        </button>
        <button class="ctrl-btn" id="dep-cancel">取消</button>
      </div>
    `;

    this.deployPanelEl.querySelectorAll('[data-dep-f]').forEach((b) => {
      b.addEventListener('click', () => {
        const el = b as HTMLElement;
        opts.onSelect(el.dataset.depF as FleetSide, Number(el.dataset.depI));
      });
    });
    this.deployPanelEl.querySelector('#dep-rot-l')?.addEventListener('click', () => opts.onRotate(-Math.PI / 12));
    this.deployPanelEl.querySelector('#dep-rot-r')?.addEventListener('click', () => opts.onRotate(Math.PI / 12));
    this.deployPanelEl.querySelector('#dep-auto')?.addEventListener('click', () => opts.onAutoArrange());
    this.deployPanelEl.querySelector('#dep-confirm')?.addEventListener('click', () => opts.onConfirm());
    this.deployPanelEl.querySelector('#dep-cancel')?.addEventListener('click', () => opts.onCancel());
  }

  public hideDeploymentPanel(): void {
    this.deployPanelEl.style.display = 'none';
  }

  public updateDeploymentTimer(timeLeftSec: number): void {
    const el = this.deployPanelEl.querySelector('#dep-timer-txt') as HTMLElement | null;
    if (!el) return;
    const mins = Math.floor(Math.max(0, timeLeftSec) / 60);
    const secs = Math.floor(Math.max(0, timeLeftSec) % 60);
    el.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    el.style.color = timeLeftSec <= 20 ? '#f87171' : '#34d399';
  }

  public showEconomyDeploymentPanel(opts: {
    myFleet: FleetSide;
    economy: BattleEconomyConfig;
    limits?: PVPLimits | null;
    plan: SideDeploymentPlan;
    activeTab: 'sea' | 'land' | 'air' | 'amphib' | 'deployed';
    canBuyAmphib: boolean;
    pendingBuyLabel: string | null;
    selectedUnitId: string | null;
    timeLeftSec: number;
    waitingOpponent: boolean;
    onTab: (tab: 'sea' | 'land' | 'air' | 'amphib' | 'deployed') => void;
    onStartBuyShip: (classId: ShipClassId) => void;
    onStartBuyAmphibShip: (classId: AmphibiousShipClassId) => void;
    onAddPackedCraft: (shipId: string, bundleId: string) => void;
    onAddEmptyCraft: (shipId: string, craftId: LandingCraftClassId) => void;
    onAddCargoToCraft: (shipId: string, craftEntryId: string, item: LandingCraftCargoItem) => void;
    onRemoveCraft: (shipId: string, craftEntryId: string) => void;
    onStartBuyLand: (kind: DeployableLandKind, opts?: { modelId?: string; weapon?: 'mg' | 'mortar' | 'grenade' | 'flamethrower'; caliberMm?: number; label: string; cost: number }) => void;
    onSelectUnit: (id: string) => void;
    onRefundUnit: (id: string) => void;
    onRotate: (deltaRad: number) => void;
    selectedHeadingDeg?: number | null;
    selectedArcInfo?: string | null;
    onSetHeadingDeg?: (deg: number) => void;
    formationId?: NavalFormationId;
    onSetFormation?: (id: NavalFormationId) => void;
    onApplyPackage: (pkgId: string) => void;
    onAdjustAircraft: (modelId: string, delta: number) => void;
    onAutoDeploy: () => void;
    canUndo?: boolean;
    onUndo?: () => void;
    onConfirm: () => void;
    onCancel: () => void;
  }): void {
    this.deployPanelEl.style.display = 'flex';
    const budgetTotal = opts.myFleet === 'teamA' ? opts.economy.budgetA : opts.economy.budgetB;
    const spent = getSidePlanCost(opts.plan);
    const remaining = budgetTotal - spent;
    const mins = Math.floor(Math.max(0, opts.timeLeftSec) / 60);
    const secs = Math.floor(Math.max(0, opts.timeLeftSec) % 60);
    const timerTxt = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    const factionPool = opts.economy.allowedFactions[opts.myFleet];
    const factionLabel = factionPool === 'allies' ? '同盟国' : factionPool === 'axis' ? '轴心国' : '不限';
    const lim = opts.limits ?? null;

    const getUnitCap = (ut: PVPExtraUnitType): number => {
      if (!lim) return Infinity;
      if (lim.allowedUnitTypes && !lim.allowedUnitTypes.includes(ut)) return 0;
      const cap = lim.maxPerUnitType?.[ut];
      if (ut === 'trench' && typeof cap === 'number' && cap > 0 && cap <= 50) return 600;
      return typeof cap === 'number' ? Math.max(0, cap) : Infinity;
    };

    let bodyHtml = '';

    if (opts.activeTab === 'sea') {
      const shipIds = getAllowedShipsForSide(opts.economy, opts.myFleet);
      const curShips = opts.plan.ships;
      const curTotalTons = curShips.reduce((sum, s) => sum + getShipTons(s.classId), 0);
      const catCounts: Record<string, number> = {};
      for (const s of curShips) {
        const cat = getShipCategory(s.classId);
        catCounts[cat] = (catCounts[cat] || 0) + 1;
      }
      const curFormation: NavalFormationId = opts.formationId ?? 'single';
      const formBar = `
        <div style="display:flex;gap:4px;margin-bottom:6px;flex-wrap:wrap">
          ${(Object.keys(NAVAL_FORMATIONS) as NavalFormationId[])
            .map(
              (fid) =>
                `<button type="button" class="ctrl-btn ${curFormation === fid ? 'active' : ''}" data-dep-form="${fid}" style="flex:1;padding:3px 6px;font-size:11px">${NAVAL_FORMATIONS[fid].label}</button>`
            )
            .join('')}
        </div>`;
      bodyHtml = formBar + shipIds
        .map((id) => {
          const meta = SHIP_CATALOG.find((s) => s.classId === id)!;
          const cost = getShipCost(id);
          let blockReason = '';
          if (lim) {
            if (!lim.allowedCategories.includes(meta.category)) {
              blockReason = '禁用';
            } else if (curShips.length >= lim.maxShipsPerFleet) {
              blockReason = '舰数上限';
            } else if (
              lim.maxPerCategory[meta.category] !== undefined &&
              (catCounts[meta.category] || 0) >= lim.maxPerCategory[meta.category]
            ) {
              blockReason = `${meta.category}上限`;
            } else if (lim.maxTotalTons > 0 && curTotalTons + getShipTons(id) > lim.maxTotalTons) {
              blockReason = '超吨位';
            }
          }
          const canBuy = !blockReason && remaining >= cost;
          return `
            <button class="dep-item" data-buy-ship="${id}" ${canBuy ? '' : 'disabled'} style="opacity:${canBuy ? 1 : 0.45}">
              <span><strong>${meta.nameCn}</strong> <small>${meta.categoryCn}${blockReason ? ` · ${blockReason}` : ''}</small></span>
              <span style="color:#fbbf24">$${cost}</span>
            </button>
          `;
        })
        .join('');
    } else if (opts.activeTab === 'land') {
      if (!opts.economy.allowLandUnits) {
        bodyHtml = `<div class="dep-sub">当前地图仅限海上单位</div>`;
      } else {
        const landCounts: Record<string, number> = {};
        for (const l of opts.plan.landUnits) {
          landCounts[l.kind] = (landCounts[l.kind] || 0) + (l.kind === 'trench' ? 30 : 1);
        }
        const items: Array<{ key: string; label: string; tag: string; cost: number; kind: DeployableLandKind; modelId?: string; weapon?: string; caliberMm?: number }> = [];
        for (const tId of getAllowedTanksForSide(opts.economy, opts.myFleet)) {
          items.push({ key: `tank:${tId}`, label: TANK_CATALOG[tId].nameCn, tag: '坦克', cost: getTankCost(tId), kind: 'tank', modelId: tId });
        }
        for (const aId of getAllowedArtilleryForSide(opts.economy, opts.myFleet)) {
          items.push({ key: `art:${aId}`, label: ARTILLERY_CATALOG[aId].nameCn, tag: '火炮', cost: getArtilleryCost(aId), kind: 'artillery', modelId: aId });
        }
        for (const aaId of getAllowedAAGunsForSide(opts.economy, opts.myFleet)) {
          items.push({ key: `aa:${aaId}`, label: AA_GUN_CATALOG[aaId].nameCn, tag: '防空', cost: getAAGunCost(aaId), kind: 'aa_fort', modelId: aaId });
        }
        items.push({ key: 'inf:mg', label: '重机枪班', tag: '步兵', cost: getInfantryCost('mg'), kind: 'infantry', weapon: 'mg' });
        items.push({ key: 'inf:mortar', label: '迫击炮班', tag: '步兵', cost: getInfantryCost('mortar'), kind: 'infantry', weapon: 'mortar' });
        items.push({ key: 'inf:flamethrower', label: '喷火工兵班', tag: '步兵', cost: getInfantryCost('flamethrower'), kind: 'infantry', weapon: 'flamethrower' });
        items.push({ key: 'inf:grenade', label: '手榴弹班', tag: '步兵', cost: getInfantryCost('grenade'), kind: 'infantry', weapon: 'grenade' });
        items.push({ key: 'fort:trench', label: '防御战壕 (30m)', tag: '工事', cost: getFortCost('trench'), kind: 'trench' });
        items.push({ key: 'fort:pillbox', label: '机枪碉堡', tag: '工事', cost: getFortCost('pillbox'), kind: 'pillbox' });
        items.push({ key: 'fort:at_bunker', label: '反坦克碉堡', tag: '工事', cost: getFortCost('at_bunker'), kind: 'at_bunker' });
        for (const cbId of getAllowedCoastalBatteriesForSide(opts.economy, opts.myFleet)) {
          const cb = COASTAL_BATTERY_CATALOG[cbId];
          items.push({
            key: `cb:${cb.id}`,
            label: cb.shortName,
            tag: `${cb.categoryLabel} · ${cb.range}m`,
            cost: cb.cost,
            kind: 'coastal_battery',
            modelId: cb.id,
            caliberMm: cb.caliberMm,
          });
        }
        if (opts.economy.allowAirfields) {
          items.push({ key: 'af', label: '野战机场', tag: '机场', cost: AIRFIELD_BASE_COST, kind: 'airfield' });
        }
        bodyHtml = items
          .map((it) => {
            const cap = getUnitCap(it.kind as PVPExtraUnitType);
            const cur = landCounts[it.kind] || 0;
            const addAmt = it.kind === 'trench' ? 30 : 1;
            const blockReason = cap === 0 ? '禁用' : cur + addAmt > cap ? '已达上限' : '';
            const canBuy = !blockReason && remaining >= it.cost;
            return `
              <button class="dep-item" data-buy-land="${it.key}" ${canBuy ? '' : 'disabled'} style="opacity:${canBuy ? 1 : 0.45}">
                <span><strong>${it.label}</strong> <small>${it.tag}${blockReason ? ` · ${blockReason}` : ''}</small></span>
                <span style="color:#fbbf24">$${it.cost}</span>
              </button>
            `;
          })
          .join('');
      }
    } else if (opts.activeTab === 'air') {
      const carriers = opts.plan.ships.filter((s) => SHIP_CATALOG.find((m) => m.classId === s.classId)?.category === 'CV');
      const airfields = opts.plan.landUnits.filter((l) => l.kind === 'airfield');
      const totalAirAcrossAll =
        carriers.reduce((s, c) => s + getLoadoutTotalCount(c.aircraftLoadout ?? []), 0) +
        airfields.reduce((s, a) => s + getLoadoutTotalCount(a.aircraftLoadout ?? []), 0);
      const roomAirCap = getUnitCap('aircraft');
      const bases: Array<{
        id: string;
        label: string;
        kind: 'carrier' | 'airfield';
        loadout: Array<{ modelId: any; count: number }>;
        capacity: number | null;
        activePackageId?: string;
      }> = [
        ...carriers.map((c) => ({
          id: c.id,
          label: SHIP_CATALOG.find((m) => m.classId === c.classId)?.nameCn || c.classId,
          kind: 'carrier' as const,
          loadout: c.aircraftLoadout ?? [],
          capacity: c.hangarCapacity ?? getCarrierHangarCapacity(c.classId),
          activePackageId: c.activePackageId,
        })),
        ...airfields.map((a) => ({
          id: a.id,
          label: a.label,
          kind: 'airfield' as const,
          loadout: a.aircraftLoadout ?? [],
          capacity: a.hangarCapacity ?? DEFAULT_AIRFIELD_CAPACITY,
          activePackageId: a.activePackageId,
        })),
      ];
      if (bases.length === 0) {
        bodyHtml = `<div class="dep-sub">请先部署航母或机场</div>`;
      } else {
        const curBase = bases.find((b) => b.id === opts.selectedUnitId) ?? bases[0];
        const curUsed = getLoadoutTotalCount(curBase.loadout);
        const curCap = curBase.capacity;
        const roomAirFull = totalAirAcrossAll >= roomAirCap;
        const capFull = (curCap !== null && curUsed >= curCap) || roomAirFull;
        const curLoadoutCost = getLoadoutCost(curBase.loadout);
        const availWithRefund = remaining + curLoadoutCost;
        const pkgs = AIR_WING_PACKAGES.filter(
          (p) => (p.target === 'both' || p.target === curBase.kind) && (factionPool === 'both' || p.faction === factionPool)
        );
        const aircraftIds = getAllowedAircraftForSide(opts.economy, opts.myFleet);
        bodyHtml = `
          <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px">
            ${bases
              .map((b) => {
                const used = getLoadoutTotalCount(b.loadout);
                const capTag = b.capacity !== null ? ` (${used}/${b.capacity})` : ` (${used})`;
                return `<button class="ctrl-btn ${b.id === curBase.id ? 'active' : ''}" data-air-base="${b.id}" style="padding:3px 7px;font-size:11px">${b.label}${capTag}</button>`;
              })
              .join('')}
          </div>
          ${
            curCap !== null
              ? `<div style="font-size:11px;color:${capFull ? '#fbbf24' : '#93c5fd'};margin-bottom:6px">机库容量：${curUsed} / ${curCap} 架${Number.isFinite(roomAirCap) ? ` · 总上限 ${totalAirAcrossAll}/${roomAirCap}` : ''}</div>`
              : Number.isFinite(roomAirCap)
              ? `<div style="font-size:11px;color:${roomAirFull ? '#fbbf24' : '#93c5fd'};margin-bottom:6px">总机库上限：${totalAirAcrossAll} / ${roomAirCap} 架</div>`
              : ''
          }
          <div style="font-size:11px;color:#93c5fd;margin:4px 0">历史编队套餐</div>
          <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:8px">
            ${pkgs
              .map((p) => {
                const c = getLoadoutCost(p.entries);
                const pkgCount = getLoadoutTotalCount(p.entries);
                const overCap = (curCap !== null && pkgCount > curCap) || totalAirAcrossAll - curUsed + pkgCount > roomAirCap;
                const isActive = curBase.activePackageId === p.id;
                const canBuy = !isActive && !overCap && availWithRefund >= c;
                return `<button class="dep-item ${isActive ? 'selected' : ''}" data-air-pkg="${p.id}" ${isActive || !canBuy ? 'disabled' : ''} style="opacity:${isActive || canBuy ? 1 : 0.45}"><span>${p.name}${isActive ? ' <small>已选</small>' : overCap ? ' <small style="color:#f87171">超容</small>' : ''}</span><span style="color:#fbbf24">$${c}</span></button>`;
              })
              .join('')}
          </div>
          <div style="font-size:11px;color:#93c5fd;margin:4px 0">单机增减</div>
          ${aircraftIds
            .map((mid) => {
              const m = getAircraftModel(mid);
              const cost = getAircraftCost(mid);
              const cur = curBase.loadout.find((e) => e.modelId === mid)?.count ?? 0;
              return `
                <div class="dep-item" style="cursor:default">
                  <span><strong>${m.nameCn}</strong> <small style="color:#fbbf24">$${cost}</small></span>
                  <span style="display:flex;align-items:center;gap:4px">
                    <button class="ctrl-btn" data-ac-adj="${mid}" data-ac-d="-1" style="padding:1px 6px;font-size:11px">-</button>
                    <span style="min-width:18px;text-align:center">${cur}</span>
                    <button class="ctrl-btn" data-ac-adj="${mid}" data-ac-d="1" style="padding:1px 6px;font-size:11px" ${remaining >= cost && !capFull ? '' : 'disabled'}>+</button>
                  </span>
                </div>
              `;
            })
            .join('')}
        `;
      }
    } else if (opts.activeTab === 'amphib') {
      const aShips = opts.plan.amphibShips ?? [];
      const curShip = aShips.find((s) => s.id === opts.selectedUnitId) ?? aShips[0];
      const amphibShipCap = getUnitCap('amphibious_ship');
      const landingCraftCap = getUnitCap('landing_craft');
      const totalCraftCount = aShips.reduce((sum, s) => sum + s.craftList.length, 0);
      const amphibShipBlock = amphibShipCap === 0 ? '禁用' : aShips.length >= amphibShipCap ? '已达上限' : '';
      const craftBlock = landingCraftCap === 0 ? '禁用' : totalCraftCount >= landingCraftCap ? '已达上限' : '';
      const shipShopHtml = Object.values(AMPHIBIOUS_SHIP_CATALOG)
        .map((sp) => {
          const canBuy = !amphibShipBlock && remaining >= sp.cost;
          return `
            <button class="dep-item" data-buy-amphib="${sp.id}" ${canBuy ? '' : 'disabled'} style="opacity:${canBuy ? 1 : 0.45}">
              <span><strong>${sp.nameCn}</strong> <small>${sp.shortTag} · ${sp.maxCraftSlots}艇${amphibShipBlock ? ` · ${amphibShipBlock}` : ''}</small></span>
              <span style="color:#fbbf24">$${sp.cost}</span>
            </button>
          `;
        })
        .join('');

      let loadHtml = `<div class="dep-sub" style="margin-top:6px">请先部署两栖运载舰艇</div>`;
      if (curShip) {
        const sp = AMPHIBIOUS_SHIP_CATALOG[curShip.classId];
        const slotsLeft = sp.maxCraftSlots - curShip.craftList.length;
        const bundles = PACKED_CRAFT_BUNDLES.filter((b) => !b.requiresTankCarrier || sp.canCarryTanks);
        loadHtml = `
          <div style="display:flex;flex-wrap:wrap;gap:4px;margin:8px 0 4px">
            ${aShips
              .map((s) => `<button class="ctrl-btn ${s.id === curShip.id ? 'active' : ''}" data-sel-aship="${s.id}" style="padding:3px 7px;font-size:11px">${AMPHIBIOUS_SHIP_CATALOG[s.classId].nameCn} (${s.craftList.length}/${AMPHIBIOUS_SHIP_CATALOG[s.classId].maxCraftSlots})</button>`)
              .join('')}
          </div>
          <div style="font-size:11px;color:#93c5fd;margin:4px 0">打包登陆艇（剩余槽位 ${slotsLeft}${Number.isFinite(landingCraftCap) ? ` · 总登陆艇 ${totalCraftCount}/${landingCraftCap}` : ''}）</div>
          ${bundles
            .map((b) => {
              const ok = !craftBlock && slotsLeft > 0 && remaining >= b.cost;
              return `<button class="dep-item" data-add-bundle="${b.id}" ${ok ? '' : 'disabled'} style="opacity:${ok ? 1 : 0.45}"><span>${b.nameCn}${craftBlock ? ` <small>${craftBlock}</small>` : ''}</span><span style="color:#fbbf24">$${b.cost}</span></button>`;
            })
            .join('')}
          <div style="font-size:11px;color:#93c5fd;margin:6px 0 4px">空登陆艇（自定义装载）</div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px">
            ${sp.allowedCraft
              .map((cid) => {
                const cs = LANDING_CRAFT_CATALOG[cid];
                const ok = !craftBlock && slotsLeft > 0 && remaining >= cs.emptyCost;
                return `<button class="ctrl-btn" data-add-empty="${cid}" ${ok ? '' : 'disabled'} style="padding:3px 7px;font-size:11px">+${cs.nameCn.split(' ')[0]} ($${cs.emptyCost})</button>`;
              })
              .join('')}
          </div>
          ${curShip.craftList
            .map((c) => {
              const cs = LANDING_CRAFT_CATALOG[c.craftId];
              const infCnt = c.cargo.filter((x) => x.kind === 'infantry').length;
              const hasHeavy = c.cargo.some((x) => x.kind === 'tank' || x.kind === 'artillery');
              const canInf = !hasHeavy && infCnt < cs.maxInfantry && remaining >= getInfantryCost('mg');
              const canTank = cs.canCarryTank && c.cargo.length === 0 && sp.canCarryTanks && remaining >= getTankCost('m4_sherman');
              const canArt = cs.canCarryArtillery && c.cargo.length === 0 && sp.canCarryArtillery && remaining >= getArtilleryCost('m2a1_105');
              return `
                <div class="dep-item" style="flex-direction:column;align-items:stretch;gap:4px;cursor:default">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <strong>${c.label} <small>${c.cargo.map((x) => x.label).join('、') || '空艇'}</small></strong>
                    <button class="ctrl-btn" data-rm-craft="${c.id}" style="padding:1px 6px;font-size:10.5px">退还</button>
                  </div>
                  <div style="display:flex;gap:4px;flex-wrap:wrap">
                    <button class="ctrl-btn" data-load-cargo="${c.id}" data-cargo-kind="infantry" data-cargo-w="mg" style="padding:1px 6px;font-size:10.5px" ${canInf ? '' : 'disabled'}>+机枪班</button>
                    <button class="ctrl-btn" data-load-cargo="${c.id}" data-cargo-kind="infantry" data-cargo-w="flamethrower" style="padding:1px 6px;font-size:10.5px" ${canInf ? '' : 'disabled'}>+喷火班</button>
                    ${cs.canCarryTank && sp.canCarryTanks ? `<button class="ctrl-btn" data-load-cargo="${c.id}" data-cargo-kind="tank" data-cargo-m="m4_sherman" style="padding:1px 6px;font-size:10.5px" ${canTank ? '' : 'disabled'}>+坦克</button>` : ''}
                    ${cs.canCarryArtillery && sp.canCarryArtillery ? `<button class="ctrl-btn" data-load-cargo="${c.id}" data-cargo-kind="artillery" data-cargo-m="m2a1_105" style="padding:1px 6px;font-size:10.5px" ${canArt ? '' : 'disabled'}>+火炮</button>` : ''}
                  </div>
                </div>
              `;
            })
            .join('')}
        `;
      }

      bodyHtml = `
        <div style="font-size:11px;color:#93c5fd;margin-bottom:4px">两栖运载舰艇</div>
        ${shipShopHtml}
        ${loadHtml}
      `;
    } else {
      const all: Array<{ id: string; label: string; cost: number; tag: string }> = [
        ...opts.plan.ships.map((s: DeployedShipEntry) => ({
          id: s.id,
          label: SHIP_CATALOG.find((m) => m.classId === s.classId)?.nameCn || s.classId,
          cost: s.cost + getLoadoutCost(s.aircraftLoadout),
          tag: '海上',
        })),
        ...(opts.plan.amphibShips ?? []).map((a) => ({
          id: a.id,
          label: `${AMPHIBIOUS_SHIP_CATALOG[a.classId].nameCn} (${a.craftList.length}艇)`,
          cost: a.cost,
          tag: '两栖',
        })),
        ...opts.plan.landUnits.map((l: DeployedLandEntry) => ({
          id: l.id,
          label: l.label,
          cost: l.cost + getLoadoutCost(l.aircraftLoadout),
          tag: '陆地',
        })),
      ];
      bodyHtml =
        all.length === 0
          ? `<div class="dep-sub">暂未部署单位</div>`
          : all
              .map(
                (u) => `
                  <div class="dep-item ${opts.selectedUnitId === u.id ? 'selected' : ''}" data-sel-dep="${u.id}">
                    <span><strong>${u.label}</strong> <small>${u.tag} · $${u.cost}</small></span>
                    <button class="ctrl-btn" data-del-dep="${u.id}" style="padding:1px 6px;font-size:10.5px">退还</button>
                  </div>
                `
              )
              .join('');
    }

    this.deployPanelEl.innerHTML = `
      <div class="dep-title" style="display:flex;justify-content:space-between;align-items:center">
        <span>${opts.myFleet === 'teamA' ? '红方' : '蓝方'}部署 · ${factionLabel}</span>
        <span id="dep-timer-txt" style="color:${opts.timeLeftSec <= 20 ? '#f87171' : '#34d399'};font-size:13px">${timerTxt}</span>
      </div>
      <div class="dep-sub" style="display:flex;justify-content:space-between">
        <span>经费：<strong style="color:#fbbf24">$${remaining}</strong> / $${budgetTotal}</span>
        <span>${opts.pendingBuyLabel ? `点击放置：${opts.pendingBuyLabel}` : '选择单位或点击移动'}</span>
      </div>
      <div class="dep-tools" style="margin-bottom:6px">
        <button class="ctrl-btn ${opts.activeTab === 'sea' ? 'active' : ''}" data-eco-tab="sea">海上</button>
        <button class="ctrl-btn ${opts.activeTab === 'land' ? 'active' : ''}" data-eco-tab="land">陆地</button>
        <button class="ctrl-btn ${opts.activeTab === 'air' ? 'active' : ''}" data-eco-tab="air">机队</button>
        ${opts.canBuyAmphib ? `<button class="ctrl-btn ${opts.activeTab === 'amphib' ? 'active' : ''}" data-eco-tab="amphib">两栖登陆</button>` : ''}
        <button class="ctrl-btn ${opts.activeTab === 'deployed' ? 'active' : ''}" data-eco-tab="deployed">已部署(${opts.plan.ships.length + opts.plan.landUnits.length + (opts.plan.amphibShips?.length ?? 0)})</button>
      </div>
      <div class="dep-list">${bodyHtml}</div>
      ${
        opts.selectedHeadingDeg !== null && opts.selectedHeadingDeg !== undefined
          ? `<div style="margin:4px 0 2px;padding:6px 8px;background:rgba(15,23,42,0.55);border:1px solid rgba(56,189,248,0.25);border-radius:6px">
              <div style="display:flex;justify-content:space-between;font-size:11px;color:#93c5fd;margin-bottom:3px">
                <span>朝向 <strong id="dep-hdg-val" style="color:#fde68a">${opts.selectedHeadingDeg}°</strong></span>
                <span>${opts.selectedArcInfo || ''}</span>
              </div>
              <input id="dep-hdg-slider" type="range" min="0" max="360" step="1" value="${opts.selectedHeadingDeg}" style="width:100%" />
            </div>`
          : ''
      }
      <div class="dep-tools">
        <button class="ctrl-btn" id="dep-undo" title="撤销购买 (Ctrl+Z)" ${opts.canUndo && !opts.waitingOpponent ? '' : 'disabled'} style="opacity:${opts.canUndo && !opts.waitingOpponent ? 1 : 0.42}">↩ 撤销</button>
        <button class="ctrl-btn" id="dep-rot-l" title="左转 (Q)">↺ 左转</button>
        <button class="ctrl-btn" id="dep-rot-r" title="右转 (E)">↻ 右转</button>
        <button class="ctrl-btn" id="dep-auto">自动部署</button>
      </div>
      <div class="dep-actions">
        <button class="primary-restart" id="dep-confirm" style="flex:1;padding:8px 12px;font-size:13px" ${opts.waitingOpponent ? 'disabled' : ''}>
          ${opts.waitingOpponent ? '等待对手确认...' : '确认部署'}
        </button>
        <button class="ctrl-btn" id="dep-cancel">取消</button>
      </div>
    `;

    this.deployPanelEl.querySelectorAll('[data-eco-tab]').forEach((b) =>
      b.addEventListener('click', () => opts.onTab((b as HTMLElement).dataset.ecoTab as 'sea' | 'land' | 'air' | 'amphib' | 'deployed'))
    );
    this.deployPanelEl.querySelectorAll('[data-buy-amphib]').forEach((b) =>
      b.addEventListener('click', () => opts.onStartBuyAmphibShip((b as HTMLElement).dataset.buyAmphib as AmphibiousShipClassId))
    );
    this.deployPanelEl.querySelectorAll('[data-sel-aship]').forEach((b) =>
      b.addEventListener('click', () => opts.onSelectUnit((b as HTMLElement).dataset.selAship!))
    );
    const activeAShipId =
      (opts.plan.amphibShips ?? []).find((s) => s.id === opts.selectedUnitId)?.id ??
      opts.plan.amphibShips?.[0]?.id;
    this.deployPanelEl.querySelectorAll('[data-add-bundle]').forEach((b) =>
      b.addEventListener('click', () => {
        if (activeAShipId) opts.onAddPackedCraft(activeAShipId, (b as HTMLElement).dataset.addBundle!);
      })
    );
    this.deployPanelEl.querySelectorAll('[data-add-empty]').forEach((b) =>
      b.addEventListener('click', () => {
        if (activeAShipId) opts.onAddEmptyCraft(activeAShipId, (b as HTMLElement).dataset.addEmpty as LandingCraftClassId);
      })
    );
    this.deployPanelEl.querySelectorAll('[data-rm-craft]').forEach((b) =>
      b.addEventListener('click', () => {
        if (activeAShipId) opts.onRemoveCraft(activeAShipId, (b as HTMLElement).dataset.rmCraft!);
      })
    );
    this.deployPanelEl.querySelectorAll('[data-load-cargo]').forEach((b) =>
      b.addEventListener('click', () => {
        if (!activeAShipId) return;
        const el = b as HTMLElement;
        const kind = el.dataset.cargoKind as 'infantry' | 'tank' | 'artillery';
        const item: LandingCraftCargoItem =
          kind === 'tank'
            ? { kind, modelId: el.dataset.cargoM, label: 'M4 谢尔曼' }
            : kind === 'artillery'
            ? { kind, modelId: el.dataset.cargoM, label: '105mm 榴弹炮' }
            : { kind, weapon: el.dataset.cargoW as any, label: el.dataset.cargoW === 'flamethrower' ? '喷火工兵班' : '重机枪班' };
        opts.onAddCargoToCraft(activeAShipId, el.dataset.loadCargo!, item);
      })
    );
    this.deployPanelEl.querySelectorAll('[data-dep-form]').forEach((b) =>
      b.addEventListener('click', () => opts.onSetFormation?.((b as HTMLElement).dataset.depForm as NavalFormationId))
    );
    this.deployPanelEl.querySelectorAll('[data-buy-ship]').forEach((b) =>
      b.addEventListener('click', () => opts.onStartBuyShip((b as HTMLElement).dataset.buyShip as ShipClassId))
    );
    this.deployPanelEl.querySelectorAll('[data-buy-land]').forEach((b) =>
      b.addEventListener('click', () => {
        const key = (b as HTMLElement).dataset.buyLand!;
        if (key.startsWith('tank:')) {
          const id = key.slice(5);
          opts.onStartBuyLand('tank', { modelId: id, label: TANK_CATALOG[id as keyof typeof TANK_CATALOG].nameCn, cost: getTankCost(id) });
        } else if (key.startsWith('art:')) {
          const id = key.slice(4);
          opts.onStartBuyLand('artillery', { modelId: id, label: ARTILLERY_CATALOG[id as keyof typeof ARTILLERY_CATALOG].nameCn, cost: getArtilleryCost(id) });
        } else if (key.startsWith('aa:')) {
          const id = key.slice(3);
          opts.onStartBuyLand('aa_fort', { modelId: id, label: AA_GUN_CATALOG[id as keyof typeof AA_GUN_CATALOG].nameCn, cost: getAAGunCost(id) });
        } else if (key.startsWith('inf:')) {
          const w = key.slice(4) as 'mg' | 'mortar' | 'grenade' | 'flamethrower';
          const names = { mg: '重机枪班', mortar: '迫击炮班', grenade: '手榴弹班', flamethrower: '喷火工兵班' };
          opts.onStartBuyLand('infantry', { weapon: w, label: names[w], cost: getInfantryCost(w) });
        } else if (key.startsWith('fort:')) {
          const f = key.slice(5) as 'trench' | 'pillbox' | 'at_bunker';
          const names = { trench: '防御战壕', pillbox: '机枪碉堡', at_bunker: '反坦克碉堡' };
          opts.onStartBuyLand(f, { label: names[f], cost: getFortCost(f) });
        } else if (key.startsWith('cb:')) {
          const cbKey = key.slice(3);
          if (cbKey in COASTAL_BATTERY_CATALOG) {
            const cb = COASTAL_BATTERY_CATALOG[cbKey as CoastalBatteryModelId];
            opts.onStartBuyLand('coastal_battery', {
              modelId: cb.id,
              caliberMm: cb.caliberMm,
              label: cb.nameCn,
              cost: cb.cost,
            });
          } else {
            const cal = Number(cbKey) || 203;
            opts.onStartBuyLand('coastal_battery', {
              caliberMm: cal,
              label: `${cal}mm 岸防炮`,
              cost: getCoastalBatteryCost(cal),
            });
          }
        } else if (key === 'af') {
          opts.onStartBuyLand('airfield', { label: '野战机场', cost: AIRFIELD_BASE_COST });
        }
      })
    );
    this.deployPanelEl.querySelectorAll('[data-air-base]').forEach((b) =>
      b.addEventListener('click', () => opts.onSelectUnit((b as HTMLElement).dataset.airBase!))
    );
    this.deployPanelEl.querySelectorAll('[data-air-pkg]').forEach((b) =>
      b.addEventListener('click', () => opts.onApplyPackage((b as HTMLElement).dataset.airPkg!))
    );
    this.deployPanelEl.querySelectorAll('[data-ac-adj]').forEach((b) =>
      b.addEventListener('click', () => {
        const el = b as HTMLElement;
        opts.onAdjustAircraft(el.dataset.acAdj!, Number(el.dataset.acD));
      })
    );
    this.deployPanelEl.querySelectorAll('[data-sel-dep]').forEach((b) =>
      b.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('[data-del-dep]')) return;
        opts.onSelectUnit((b as HTMLElement).dataset.selDep!);
      })
    );
    this.deployPanelEl.querySelectorAll('[data-del-dep]').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        opts.onRefundUnit((b as HTMLElement).dataset.delDep!);
      })
    );
    const depHdgSlider = this.deployPanelEl.querySelector('#dep-hdg-slider') as HTMLInputElement | null;
    const depHdgVal = this.deployPanelEl.querySelector('#dep-hdg-val') as HTMLElement | null;
    depHdgSlider?.addEventListener('input', () => {
      const deg = Math.round(Number(depHdgSlider.value) || 0);
      if (depHdgVal) depHdgVal.textContent = `${deg}°`;
      opts.onSetHeadingDeg?.(deg);
    });
    this.deployPanelEl.querySelector('#dep-undo')?.addEventListener('click', () => opts.onUndo?.());
    this.deployPanelEl.querySelector('#dep-rot-l')?.addEventListener('click', () => opts.onRotate(-Math.PI / 12));
    this.deployPanelEl.querySelector('#dep-rot-r')?.addEventListener('click', () => opts.onRotate(Math.PI / 12));
    this.deployPanelEl.querySelector('#dep-auto')?.addEventListener('click', () => opts.onAutoDeploy());
    this.deployPanelEl.querySelector('#dep-confirm')?.addEventListener('click', () => opts.onConfirm());
    this.deployPanelEl.querySelector('#dep-cancel')?.addEventListener('click', () => opts.onCancel());
  }

  // =========================================================================
  // 6. IN-BATTLE RTS COMMAND BAR (Sandbox & PVP Modes)
  // =========================================================================
  public updateRTSBar(opts: {
    visible: boolean;
    modeLabel: string;
    selectedCount: number;
    selectedNames: string[];
    primaryControlMode?: UnitControlMode | null;
    primaryStatusLabel?: string | null;
    primaryStatusClass?: string | null;
    canDeployCraft?: boolean;
    canAirStrike?: boolean;
    airStrikeActive?: boolean;
    onDeployCraft?: () => void;
    onAirStrike?: () => void;
    onSelectAll: () => void;
    onResumeAI: () => void;
    onClearSelect: () => void;
  }): void {
    this.rtsCallbacks = {
      onSelectAll: opts.onSelectAll,
      onResumeAI: opts.onResumeAI,
      onClearSelect: opts.onClearSelect,
      onDeployCraft: opts.onDeployCraft,
      onAirStrike: opts.onAirStrike,
    };

    if (!opts.visible) {
      if (this.rtsBarEl.style.display !== 'none') {
        this.rtsBarEl.style.display = 'none';
      }
      return;
    }

    if (!this.rtsBarInitialized) {
      this.rtsBarInitialized = true;
      this.rtsBarEl.innerHTML = `
        <span class="rts-mode-pill" id="rts-mode-pill"></span>
        <span class="ctrl-badge ctrl-ai" id="rts-ctrl-badge" style="display:none">自主作战</span>
        <span class="rts-sel-info" id="rts-sel-info"></span>
        <span class="rts-hint">左键框选 · 右键机动/拖拽列阵/集火 · Shift排航路 · Alt全局态势</span>
        <div style="display:flex;gap:6px">
          <button class="ctrl-btn" id="rts-strike-btn" style="padding:3px 8px;font-size:11.5px;display:none;border-color:#38bdf8;color:#bae6fd">✈ 航空打击 (G)</button>
          <button class="ctrl-btn" id="rts-deploy-btn" style="padding:3px 8px;font-size:11.5px;display:none;border-color:#fbbf24;color:#fde68a">投放登陆 (L)</button>
          <button class="ctrl-btn" id="rts-all-btn" style="padding:3px 8px;font-size:11.5px">全选 (Ctrl+A)</button>
          <button class="ctrl-btn" id="rts-ai-btn" style="padding:3px 8px;font-size:11.5px">直属指挥 (Z)</button>
          <button class="ctrl-btn" id="rts-clr-btn" style="padding:3px 8px;font-size:11.5px">取消 (Esc)</button>
        </div>
      `;
      this.rtsModePillEl = this.rtsBarEl.querySelector('#rts-mode-pill');
      this.rtsCtrlBadgeEl = this.rtsBarEl.querySelector('#rts-ctrl-badge');
      this.rtsSelInfoEl = this.rtsBarEl.querySelector('#rts-sel-info');
      this.rtsStrikeBtnEl = this.rtsBarEl.querySelector('#rts-strike-btn');
      this.rtsDeployBtnEl = this.rtsBarEl.querySelector('#rts-deploy-btn');
      this.rtsAiBtnEl = this.rtsBarEl.querySelector('#rts-ai-btn');
      this.rtsClrBtnEl = this.rtsBarEl.querySelector('#rts-clr-btn');

      this.rtsStrikeBtnEl?.addEventListener('click', (e) => {
        (e.currentTarget as HTMLElement).blur();
        this.rtsCallbacks?.onAirStrike?.();
      });
      this.rtsDeployBtnEl?.addEventListener('click', (e) => {
        (e.currentTarget as HTMLElement).blur();
        this.rtsCallbacks?.onDeployCraft?.();
      });

      this.rtsBarEl.querySelector('#rts-all-btn')?.addEventListener('click', (e) => {
        (e.currentTarget as HTMLElement).blur();
        this.rtsCallbacks?.onSelectAll();
      });
      this.rtsAiBtnEl?.addEventListener('click', (e) => {
        (e.currentTarget as HTMLElement).blur();
        this.rtsCallbacks?.onResumeAI();
      });
      this.rtsClrBtnEl?.addEventListener('click', (e) => {
        (e.currentTarget as HTMLElement).blur();
        this.rtsCallbacks?.onClearSelect();
      });
    }

    if (this.rtsBarEl.style.display !== 'flex') {
      this.rtsBarEl.style.display = 'flex';
    }
    if (this.rtsModePillEl && this.rtsModePillEl.textContent !== opts.modeLabel) {
      this.rtsModePillEl.textContent = opts.modeLabel;
    }

    if (this.rtsCtrlBadgeEl) {
      if (opts.selectedCount > 0 && opts.primaryControlMode) {
        const fallback = getTacticalStatusDisplay(opts.primaryControlMode);
        const label = opts.primaryStatusLabel ?? fallback.shortLabel;
        const cls = opts.primaryStatusClass ?? fallback.cssClass;
        this.rtsCtrlBadgeEl.style.display = 'inline-block';
        this.rtsCtrlBadgeEl.className = `ctrl-badge ${cls}`;
        this.rtsCtrlBadgeEl.textContent = label;
      } else {
        this.rtsCtrlBadgeEl.style.display = 'none';
      }
    }

    const selTxt =
      opts.selectedCount > 0
        ? `已选 <strong>${opts.selectedCount}</strong> 个单位（${opts.selectedNames.slice(0, 3).join('、')}${opts.selectedNames.length > 3 ? '...' : ''}）`
        : '左键点选单位或兵牌（Shift多选 · 双击同型）';
    if (this.rtsSelInfoEl && this.rtsSelInfoEl.innerHTML !== selTxt) {
      this.rtsSelInfoEl.innerHTML = selTxt;
    }

    const disabled = opts.selectedCount === 0;
    if (this.rtsStrikeBtnEl) {
      const wantDisplay = opts.canAirStrike ? 'inline-block' : 'none';
      if (this.rtsStrikeBtnEl.style.display !== wantDisplay) {
        this.rtsStrikeBtnEl.style.display = wantDisplay;
      }
      this.rtsStrikeBtnEl.classList.toggle('active', !!opts.airStrikeActive);
      this.rtsStrikeBtnEl.textContent = opts.airStrikeActive ? '✈ 选择空袭目标 (Esc取消)' : '✈ 航空打击 (G)';
    }
    if (this.rtsDeployBtnEl) {
      const wantDisplay = opts.canDeployCraft ? 'inline-block' : 'none';
      if (this.rtsDeployBtnEl.style.display !== wantDisplay) {
        this.rtsDeployBtnEl.style.display = wantDisplay;
      }
    }
    if (this.rtsAiBtnEl) {
      if (this.rtsAiBtnEl.disabled !== disabled) {
        this.rtsAiBtnEl.disabled = disabled;
      }
      const btnText =
        opts.primaryControlMode === 'MANUAL_LOCKED'
          ? '恢复自主作战 (Z)'
          : opts.primaryControlMode === 'MANUAL_TEMP'
          ? '转入自主作战 (Z)'
          : '直属指挥 (Z)';
      if (this.rtsAiBtnEl.textContent !== btnText) {
        this.rtsAiBtnEl.textContent = btnText;
      }
    }
    if (this.rtsClrBtnEl && this.rtsClrBtnEl.disabled !== disabled) {
      this.rtsClrBtnEl.disabled = disabled;
    }
  }
}
