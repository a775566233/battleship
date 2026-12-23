import * as THREE from 'three';
import { FleetSide, SelectableUnitKind } from '../types';

export type BattleIconMarkerKind = 'none' | 'anchor' | 'pip';

export interface BattleIconItem {
  id: string;
  kind: SelectableUnitKind;
  fleet: FleetSide | 'neutral';
  /** Strict visibility flag: enemy units NEVER receive control markers, group tags, or destination labels */
  isFriendly: boolean;
  label: string;
  typeKey: string;
  position: THREE.Vector3;
  heightOffset: number;
  selected: boolean;
  /** Minimalist friendly-only marker: 'none' (autonomous/moving), 'anchor' (holding station), 'pip' (direct move) */
  markerKind: BattleIconMarkerKind;
  controlGroup?: number | null;
  /** Optional concise friendly-only wave progress counter while actively launching craft (e.g. "2/6"), NEVER raw island IDs */
  waveTag?: string | null;
}

export interface BattleOverlayCallbacks {
  onIconClick: (id: string, shiftKey: boolean) => void;
  onIconDoubleClick: (id: string, typeKey: string) => void;
  onIconRightClick: (id: string, shiftKey: boolean) => void;
  onIconHover?: (id: string | null) => void;
}

const KIND_SVG: Record<SelectableUnitKind, string> = {
  ship: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 16l3-6h12l3 6-2 3H5l-2-3z"/><path d="M9 10V6h6v4"/></svg>`,
  landing_craft: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 15l2-5h14l2 5-2 3H5l-2-3z"/><path d="M8 10V7h8v3"/></svg>`,
  ground: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4" y="12" width="16" height="6" rx="2"/><path d="M8 12V8h7v4"/><path d="M15 9.5h5"/></svg>`,
  aircraft: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 3v18M4 12l8-3 8 3M8 19l4-2 4 2"/></svg>`,
  battery: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="11" cy="14" r="4.5"/><path d="M14 11l6-5"/><path d="M5 19h14"/></svg>`,
  airfield: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 3v18M5 11l7-3 7 3"/></svg>`,
  fortification: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 18V9l4-3h8l4 3v9H4z"/></svg>`,
  capture_point: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 21V4"/><path d="M6 5h12l-2.5 4L18 13H6"/></svg>`,
};

/**
 * In-battle 2D Minimalist Tactical Icon & Cursor Hint Overlay.
 * - Mounted at z-index 4..8 (strictly below #hud-root z-index: 10).
 * - Strict faction information isolation: enemy units only show faction color + unit silhouette icon.
 * - Immersive WWII naval presentation: zero raw debug labels ("AI" / "手动" / "手操中" / internal island IDs).
 */
export class BattleOverlayUI {
  private iconsLayer: HTMLDivElement;
  private hintPill: HTMLDivElement;
  private iconMap = new Map<
    string,
    {
      el: HTMLButtonElement;
      anchorEl: HTMLSpanElement;
      pipEl: HTMLSpanElement;
      groupEl: HTMLSpanElement;
      waveEl: HTMLSpanElement;
      typeKey: string;
    }
  >();
  private callbacks: BattleOverlayCallbacks;
  private visible = false;

  constructor(callbacks: BattleOverlayCallbacks) {
    this.callbacks = callbacks;

    this.iconsLayer = document.createElement('div');
    this.iconsLayer.id = 'battle-tactical-icons-layer';
    this.iconsLayer.className = 'battle-icons-layer';
    this.iconsLayer.style.display = 'none';
    document.body.appendChild(this.iconsLayer);

    this.hintPill = document.createElement('div');
    this.hintPill.id = 'battle-hint-pill';
    this.hintPill.className = 'dep-hint-pill';
    this.hintPill.style.display = 'none';
    document.body.appendChild(this.hintPill);
  }

  public setVisible(visible: boolean): void {
    this.visible = visible;
    this.iconsLayer.style.display = visible ? 'block' : 'none';
    if (!visible) {
      this.hintPill.style.display = 'none';
      this.clearIcons();
      this.callbacks.onIconHover?.(null);
    }
  }

  public clearIcons(): void {
    this.iconsLayer.innerHTML = '';
    this.iconMap.clear();
  }

  public showCursorHint(
    clientX: number,
    clientY: number,
    text: string | null,
    accent: 'cyan' | 'amber' | 'red' = 'cyan'
  ): void {
    if (!text || !this.visible) {
      this.hintPill.style.display = 'none';
      return;
    }
    this.hintPill.textContent = text;
    this.hintPill.classList.toggle('invalid', accent === 'red');
    this.hintPill.classList.toggle('amber', accent === 'amber');
    this.hintPill.style.display = 'block';
    this.hintPill.style.left = `${Math.min(window.innerWidth - 260, clientX + 18)}px`;
    this.hintPill.style.top = `${Math.max(16, clientY - 36)}px`;
  }

  public sync(
    items: BattleIconItem[],
    camera: THREE.Camera,
    cameraDistance: number,
    vw: number,
    vh: number
  ): void {
    if (!this.visible) return;

    const altitudeOpacity = THREE.MathUtils.clamp((cameraDistance - 140) / 360, 0.44, 1.0);
    const activeIds = new Set<string>();
    const proj = new THREE.Vector3();

    for (const item of items) {
      if (!Number.isFinite(item.position.x) || !Number.isFinite(item.position.z)) continue;
      activeIds.add(item.id);
      proj.set(item.position.x, item.position.y + item.heightOffset, item.position.z).project(camera);
      const inView = proj.z >= -1 && proj.z <= 1;
      const sx = (proj.x * 0.5 + 0.5) * vw;
      const sy = (-proj.y * 0.5 + 0.5) * vh;

      let ref = this.iconMap.get(item.id);
      if (!ref) {
        const btn = document.createElement('button');
        btn.type = 'button';
        const fleetCls =
          item.fleet === 'teamA' ? 'fleet-red' : item.fleet === 'teamB' ? 'fleet-blue' : 'fleet-neutral';
        btn.className = `battle-tactical-icon ${fleetCls} kind-${item.kind}`;
        btn.title = item.label;
        btn.innerHTML = `
          <span class="bti-svg">${KIND_SVG[item.kind] ?? KIND_SVG.ship}</span>
          <span class="bti-anchor-badge" style="display:none" title="待命 / 坚守阵位">⚓</span>
          <span class="bti-pip-dot" style="display:none" title="直属指挥"></span>
          <span class="bti-grp-badge" style="display:none"></span>
          <span class="bti-wave-tag" style="display:none"></span>
        `;
        const id = item.id;
        btn.addEventListener('pointerdown', (ev) => {
          ev.stopPropagation();
        });
        btn.addEventListener('pointerenter', () => {
          this.callbacks.onIconHover?.(id);
        });
        btn.addEventListener('pointerleave', () => {
          this.callbacks.onIconHover?.(null);
        });
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          (ev.currentTarget as HTMLElement).blur();
          this.callbacks.onIconClick(id, ev.shiftKey);
        });
        btn.addEventListener('dblclick', (ev) => {
          ev.stopPropagation();
          (ev.currentTarget as HTMLElement).blur();
          const cur = this.iconMap.get(id);
          this.callbacks.onIconDoubleClick(id, cur?.typeKey ?? item.typeKey);
        });
        btn.addEventListener('contextmenu', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          this.callbacks.onIconRightClick(id, ev.shiftKey);
        });
        this.iconsLayer.appendChild(btn);
        ref = {
          el: btn,
          anchorEl: btn.querySelector('.bti-anchor-badge')!,
          pipEl: btn.querySelector('.bti-pip-dot')!,
          groupEl: btn.querySelector('.bti-grp-badge')!,
          waveEl: btn.querySelector('.bti-wave-tag')!,
          typeKey: item.typeKey,
        };
        this.iconMap.set(item.id, ref);
      }
      ref.typeKey = item.typeKey;

      if (!inView || sx < -32 || sx > vw + 32 || sy < -32 || sy > vh + 32) {
        ref.el.style.display = 'none';
        continue;
      }

      ref.el.style.display = 'flex';
      ref.el.style.opacity = item.selected ? '1' : String(altitudeOpacity.toFixed(2));
      ref.el.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -50%)`;
      ref.el.classList.toggle('selected', item.selected);

      // Strict faction visibility isolation: enemy icons NEVER display control status, group numbers, or wave tags!
      if (!item.isFriendly) {
        ref.anchorEl.style.display = 'none';
        ref.pipEl.style.display = 'none';
        ref.groupEl.style.display = 'none';
        ref.waveEl.style.display = 'none';
        continue;
      }

      ref.anchorEl.style.display = item.markerKind === 'anchor' ? 'inline-flex' : 'none';
      ref.pipEl.style.display = item.markerKind === 'pip' ? 'inline-block' : 'none';

      if (item.controlGroup && item.controlGroup >= 1 && item.controlGroup <= 9) {
        ref.groupEl.style.display = 'inline-block';
        const gTxt = String(item.controlGroup);
        if (ref.groupEl.textContent !== gTxt) ref.groupEl.textContent = gTxt;
      } else {
        ref.groupEl.style.display = 'none';
      }

      if (item.waveTag) {
        ref.waveEl.style.display = 'inline-block';
        if (ref.waveEl.textContent !== item.waveTag) ref.waveEl.textContent = item.waveTag;
      } else {
        ref.waveEl.style.display = 'none';
      }
    }

    for (const [id, ref] of this.iconMap.entries()) {
      if (!activeIds.has(id)) {
        ref.el.remove();
        this.iconMap.delete(id);
      }
    }
  }
}
