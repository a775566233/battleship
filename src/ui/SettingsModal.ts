import {
  CameraControlSettings,
  CameraKeybindings,
  DEFAULT_CAMERA_SETTINGS,
  formatKeyCodeLabel,
  sanitizeCameraSettings,
  saveCameraSettings,
} from '../config/cameraSettings';

interface KeybindRowDef {
  id: keyof CameraKeybindings;
  label: string;
}

const KEYBIND_ROWS: KeybindRowDef[] = [
  { id: 'panForward', label: '镜头前移' },
  { id: 'panBackward', label: '镜头后移' },
  { id: 'panLeft', label: '镜头左移' },
  { id: 'panRight', label: '镜头右移' },
  { id: 'rotateLeft', label: '镜头左旋' },
  { id: 'rotateRight', label: '镜头右旋' },
  { id: 'boost', label: '加速巡航' },
  { id: 'resetView', label: '复位视角' },
  { id: 'focusTarget', label: '聚焦选中目标' },
  { id: 'rotateUnit', label: '旋转单位 / 翻转阵线' },
  { id: 'firepowerWeb', label: '透视全图火力网' },
];

export class SettingsModal {
  private overlayEl: HTMLDivElement;
  private settings: CameraControlSettings;
  private onChange: (next: CameraControlSettings) => void;
  private activeTab: 'keys' | 'camera' = 'keys';
  private capturingKey: keyof CameraKeybindings | null = null;
  private openState = false;

  constructor(initialSettings: CameraControlSettings, onChange: (next: CameraControlSettings) => void) {
    this.settings = sanitizeCameraSettings(initialSettings);
    this.onChange = onChange;

    this.overlayEl = document.createElement('div');
    this.overlayEl.id = 'settings-modal-overlay';
    this.overlayEl.className = 'settings-modal-overlay';
    this.overlayEl.style.display = 'none';
    this.overlayEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.target === this.overlayEl && !this.capturingKey) {
        this.close();
      }
    });
    this.overlayEl.addEventListener('wheel', (e) => e.stopPropagation());
    document.body.appendChild(this.overlayEl);
  }

  public isOpen(): boolean {
    return this.openState;
  }

  public open(current?: CameraControlSettings): void {
    if (current) {
      this.settings = sanitizeCameraSettings(current);
    }
    this.capturingKey = null;
    this.openState = true;
    this.overlayEl.style.display = 'flex';
    window.addEventListener('keydown', this.handleCaptureKeyDown, true);
    this.render();
  }

  public close(): void {
    this.capturingKey = null;
    this.openState = false;
    this.overlayEl.style.display = 'none';
    window.removeEventListener('keydown', this.handleCaptureKeyDown, true);
  }

  private commit(): void {
    this.settings = sanitizeCameraSettings(this.settings);
    saveCameraSettings(this.settings);
    this.onChange(this.settings);
  }

  private handleCaptureKeyDown = (e: KeyboardEvent): void => {
    if (!this.openState) return;
    if (this.capturingKey) {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        this.capturingKey = null;
        this.render();
        return;
      }
      const targetId = this.capturingKey;
      const newCode = e.code;
      const prevCode = this.settings.keybindings[targetId];
      // If another action already uses this key, swap cleanly
      for (const row of KEYBIND_ROWS) {
        if (row.id !== targetId && this.settings.keybindings[row.id] === newCode) {
          this.settings.keybindings[row.id] = prevCode;
        }
      }
      this.settings.keybindings[targetId] = newCode;
      this.capturingKey = null;
      this.commit();
      this.render();
      return;
    }

    if (e.code === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.close();
    }
  };

  private render(): void {
    const s = this.settings;
    // Map zoomStepFactor (0.94 subtle .. 0.72 fast) to intuitive 1..10 display value
    const zoomStrength = Math.round(((0.96 - s.zoomStepFactor) / (0.96 - 0.72)) * 100);

    const keysTabHtml = `
      <div class="set-keys-list">
        ${KEYBIND_ROWS.map((row) => {
          const isCap = this.capturingKey === row.id;
          const keyLbl = isCap ? '请按键… (ESC 取消)' : formatKeyCodeLabel(s.keybindings[row.id]);
          return `
            <div class="set-row">
              <span class="set-label">${row.label}</span>
              <button type="button" class="set-key-btn ${isCap ? 'capturing' : ''}" data-bind-key="${row.id}">${keyLbl}</button>
            </div>
          `;
        }).join('')}
      </div>
      <div class="set-mouse-note">
        <span>滚轮：向光标处缩放</span>
        <span>中键 / Alt+左键拖拽：旋转视角</span>
      </div>
    `;

    const cameraTabHtml = `
      <div class="set-params-list">
        <div class="set-row">
          <span class="set-label">平滑阻尼</span>
          <div class="set-range-wrap">
            <input type="range" id="set-damping" min="4" max="24" step="1" value="${s.damping}" />
            <span class="set-val" id="set-damping-v">${s.damping}</span>
          </div>
        </div>
        <div class="set-row">
          <span class="set-label">平移速度倍率</span>
          <div class="set-range-wrap">
            <input type="range" id="set-pan" min="0.4" max="2.5" step="0.1" value="${s.panSpeedScale}" />
            <span class="set-val" id="set-pan-v">${s.panSpeedScale.toFixed(1)}x</span>
          </div>
        </div>
        <div class="set-row">
          <span class="set-label">加速巡航倍率</span>
          <div class="set-range-wrap">
            <input type="range" id="set-boost" min="1.2" max="3.5" step="0.1" value="${s.boostMultiplier}" />
            <span class="set-val" id="set-boost-v">${s.boostMultiplier.toFixed(1)}x</span>
          </div>
        </div>
        <div class="set-row">
          <span class="set-label">鼠标旋转灵敏度</span>
          <div class="set-range-wrap">
            <input type="range" id="set-mrot" min="0.3" max="2.5" step="0.1" value="${s.mouseRotateSensitivity}" />
            <span class="set-val" id="set-mrot-v">${s.mouseRotateSensitivity.toFixed(1)}x</span>
          </div>
        </div>
        <div class="set-row">
          <span class="set-label">键盘旋转速度</span>
          <div class="set-range-wrap">
            <input type="range" id="set-krot" min="25" max="180" step="5" value="${s.keyRotateSpeedDeg}" />
            <span class="set-val" id="set-krot-v">${s.keyRotateSpeedDeg}°/s</span>
          </div>
        </div>
        <div class="set-row">
          <span class="set-label">滚轮缩放灵敏度</span>
          <div class="set-range-wrap">
            <input type="range" id="set-zoom" min="10" max="100" step="5" value="${Math.max(10, Math.min(100, zoomStrength))}" />
            <span class="set-val" id="set-zoom-v">${Math.max(10, Math.min(100, zoomStrength))}%</span>
          </div>
        </div>
        <div class="set-row">
          <span class="set-label">俯仰角范围</span>
          <div class="set-num-pair">
            <input type="number" id="set-pmin" min="18" max="60" step="1" value="${Math.round(s.minPitchDeg)}" />°
            <span>~</span>
            <input type="number" id="set-pmax" min="35" max="85" step="1" value="${Math.round(s.maxPitchDeg)}" />°
          </div>
        </div>
        <div class="set-row">
          <span class="set-label">视距范围 (m)</span>
          <div class="set-num-pair">
            <input type="number" id="set-dmin" min="40" max="300" step="10" value="${Math.round(s.minDistance)}" />
            <span>~</span>
            <input type="number" id="set-dmax" min="1500" max="12000" step="200" value="${Math.round(s.maxDistance)}" />
          </div>
        </div>
        <div class="set-row">
          <span class="set-label">地形最小净空 (m)</span>
          <div class="set-range-wrap">
            <input type="range" id="set-clear" min="6" max="60" step="2" value="${s.minClearance}" />
            <span class="set-val" id="set-clear-v">${s.minClearance}m</span>
          </div>
        </div>
        <div class="set-divider"></div>
        <label class="set-check-row">
          <span>向光标处缩放</span>
          <input type="checkbox" id="set-ztc" ${s.zoomToCursor ? 'checked' : ''} />
        </label>
        <label class="set-check-row">
          <span>缩放与俯仰角自动联动</span>
          <input type="checkbox" id="set-zpc" ${s.zoomPitchCoupling ? 'checked' : ''} />
        </label>
        <label class="set-check-row">
          <span>允许方向键平移镜头</span>
          <input type="checkbox" id="set-arrows" ${s.allowArrowPan ? 'checked' : ''} />
        </label>
        <label class="set-check-row">
          <span>允许右键拖拽旋转视角</span>
          <input type="checkbox" id="set-rmb" ${s.allowRmbRotate ? 'checked' : ''} />
        </label>
      </div>
    `;

    this.overlayEl.innerHTML = `
      <div class="settings-modal-card">
        <div class="set-header">
          <div class="set-title">⚙ 操控与镜头设置</div>
          <button type="button" class="sb-dd-close" id="set-close-x" title="关闭">×</button>
        </div>

        <div class="set-tabs">
          <button type="button" class="set-tab ${this.activeTab === 'keys' ? 'active' : ''}" data-set-tab="keys">按键设置</button>
          <button type="button" class="set-tab ${this.activeTab === 'camera' ? 'active' : ''}" data-set-tab="camera">镜头参数</button>
        </div>

        <div class="set-body">
          ${this.activeTab === 'keys' ? keysTabHtml : cameraTabHtml}
        </div>

        <div class="set-footer">
          <button type="button" class="ctrl-btn" id="set-reset-btn">恢复默认</button>
          <button type="button" class="primary-restart" style="padding:7px 18px;font-size:12.5px" id="set-done-btn">完成</button>
        </div>
      </div>
    `;

    this.overlayEl.querySelector('#set-close-x')?.addEventListener('click', () => this.close());
    this.overlayEl.querySelector('#set-done-btn')?.addEventListener('click', () => this.close());
    this.overlayEl.querySelector('#set-reset-btn')?.addEventListener('click', () => {
      this.settings = sanitizeCameraSettings(DEFAULT_CAMERA_SETTINGS);
      this.capturingKey = null;
      this.commit();
      this.render();
    });

    this.overlayEl.querySelectorAll('[data-set-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = (btn as HTMLElement).dataset.setTab as 'keys' | 'camera';
        this.capturingKey = null;
        this.render();
      });
    });

    // Keybinding capture triggers
    this.overlayEl.querySelectorAll('[data-bind-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = (btn as HTMLElement).dataset.bindKey as keyof CameraKeybindings;
        this.capturingKey = this.capturingKey === id ? null : id;
        this.render();
      });
    });

    // Camera parameter bindings
    const bindRange = (id: string, valId: string, fmt: (v: number) => string, apply: (v: number) => void) => {
      const el = this.overlayEl.querySelector(`#${id}`) as HTMLInputElement | null;
      const valEl = this.overlayEl.querySelector(`#${valId}`);
      if (!el) return;
      el.addEventListener('input', () => {
        const v = Number(el.value);
        if (valEl) valEl.textContent = fmt(v);
        apply(v);
        this.commit();
      });
    };

    bindRange('set-damping', 'set-damping-v', (v) => String(Math.round(v)), (v) => (this.settings.damping = v));
    bindRange('set-pan', 'set-pan-v', (v) => `${v.toFixed(1)}x`, (v) => (this.settings.panSpeedScale = v));
    bindRange('set-boost', 'set-boost-v', (v) => `${v.toFixed(1)}x`, (v) => (this.settings.boostMultiplier = v));
    bindRange('set-mrot', 'set-mrot-v', (v) => `${v.toFixed(1)}x`, (v) => (this.settings.mouseRotateSensitivity = v));
    bindRange('set-krot', 'set-krot-v', (v) => `${Math.round(v)}°/s`, (v) => (this.settings.keyRotateSpeedDeg = v));
    bindRange(
      'set-zoom',
      'set-zoom-v',
      (v) => `${Math.round(v)}%`,
      (v) => {
        // 10% -> 0.936, 100% -> 0.72
        this.settings.zoomStepFactor = Math.max(0.72, Math.min(0.94, 0.96 - (v / 100) * (0.96 - 0.72)));
      }
    );
    bindRange('set-clear', 'set-clear-v', (v) => `${Math.round(v)}m`, (v) => (this.settings.minClearance = v));

    const bindNum = (id: string, apply: (v: number) => void) => {
      const el = this.overlayEl.querySelector(`#${id}`) as HTMLInputElement | null;
      if (!el) return;
      el.addEventListener('change', () => {
        apply(Number(el.value));
        this.commit();
        this.render();
      });
    };
    bindNum('set-pmin', (v) => (this.settings.minPitchDeg = v));
    bindNum('set-pmax', (v) => (this.settings.maxPitchDeg = v));
    bindNum('set-dmin', (v) => (this.settings.minDistance = v));
    bindNum('set-dmax', (v) => (this.settings.maxDistance = v));

    const bindCheck = (id: string, apply: (checked: boolean) => void) => {
      const el = this.overlayEl.querySelector(`#${id}`) as HTMLInputElement | null;
      if (!el) return;
      el.addEventListener('change', () => {
        apply(el.checked);
        this.commit();
      });
    };
    bindCheck('set-ztc', (c) => (this.settings.zoomToCursor = c));
    bindCheck('set-zpc', (c) => (this.settings.zoomPitchCoupling = c));
    bindCheck('set-arrows', (c) => (this.settings.allowArrowPan = c));
    bindCheck('set-rmb', (c) => (this.settings.allowRmbRotate = c));
  }
}
