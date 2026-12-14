import { Battleship } from '../simulation/Battleship';
import { CompartmentState, SubsystemState } from '../types';

function getSubsystemColor(sub: SubsystemState): { bg: string; border: string; text: string; status: string } {
  if (sub.boilerExploded) {
    return { bg: 'rgba(153, 27, 27, 0.55)', border: '#f97316', text: '#fed7aa', status: '进水爆炸' };
  }
  if (sub.floodedOut) {
    return { bg: 'rgba(6, 182, 212, 0.25)', border: '#06b6d4', text: '#67e8f9', status: '注水报废' };
  }
  if (sub.destroyed || sub.integrity <= 0.05) {
    return { bg: 'rgba(24, 24, 30, 0.85)', border: '#ef4444', text: '#f87171', status: '永久损毁' };
  }
  if (sub.integrity < 0.45) {
    return { bg: 'rgba(239, 68, 68, 0.26)', border: '#ef4444', text: '#fca5a5', status: `重创 ${Math.round(sub.integrity * 100)}%` };
  }
  if (sub.integrity < 0.85) {
    return { bg: 'rgba(234, 179, 8, 0.24)', border: '#eab308', text: '#fde047', status: `受损 ${Math.round(sub.integrity * 100)}%` };
  }
  return { bg: 'rgba(34, 197, 94, 0.2)', border: '#22c55e', text: '#86efac', status: '完好' };
}

function getCompartmentCellStyle(c: CompartmentState): { bg: string; border: string; icon: string } {
  const floodRatio = c.side === 'super' ? 0 : c.waterM3 / c.volumeM3;
  let icon = '';
  if (c.dcTask === 'firefighting') icon = '🧯';
  else if (c.dcTask === 'patching') icon = '🔧';
  else if (c.dcTask === 'pumping') icon = '💧';
  else if (c.dcTask === 'sealing') icon = '🔒';
  else if (c.counterFlooded) icon = '⚖';
  else if (c.fireIntensity > 0.05) icon = '🔥';
  else if (c.breachAreaM2 > 0.08) icon = '⚠';

  if (c.fireIntensity > 0.05) {
    const alpha = (0.3 + c.fireIntensity * 0.55).toFixed(2);
    return {
      bg: `rgba(239, 68, 68, ${alpha})`,
      border: c.temperatureC > 220 ? '#ff3b00' : '#f97316',
      icon,
    };
  }
  if (floodRatio > 0.04) {
    const alpha = (0.25 + floodRatio * 0.6).toFixed(2);
    return {
      bg: c.counterFlooded ? `rgba(6, 182, 212, ${alpha})` : `rgba(14, 165, 233, ${alpha})`,
      border: c.counterFlooded ? '#22d3ee' : '#38bdf8',
      icon,
    };
  }
  if (c.armorIntegrity < 0.72) {
    return {
      bg: 'rgba(234, 179, 8, 0.22)',
      border: '#eab308',
      icon,
    };
  }
  return {
    bg: c.zone === 'citadel' ? 'rgba(51, 65, 85, 0.55)' : 'rgba(30, 41, 59, 0.48)',
    border: c.zone === 'citadel' ? 'rgba(148, 163, 184, 0.45)' : 'rgba(100, 116, 139, 0.3)',
    icon,
  };
}

export class XRayPanel {
  private host: HTMLElement;
  private visible = false;
  private infoHidden = false;
  private selectedAId: string | null = null;
  private selectedBId: string | null = null;
  private lastTeamA: Battleship[] = [];
  private lastTeamB: Battleship[] = [];
  private refreshAccum = 0;

  constructor(host: HTMLElement) {
    this.host = host;
    // Use pointerdown so periodic HUD refreshes can NEVER swallow a click mid-press!
    this.host.addEventListener('pointerdown', (e) => {
      const target = e.target as HTMLElement;
      const toggleBtn = target.closest('[data-xray-toggle-info]') as HTMLElement | null;
      if (toggleBtn) {
        e.preventDefault();
        e.stopPropagation();
        this.infoHidden = !this.infoHidden;
        this.renderNow();
        return;
      }
      const selBtn = target.closest('[data-xray-select]') as HTMLElement | null;
      if (!selBtn) return;
      e.preventDefault();
      e.stopPropagation();
      const fleet = selBtn.dataset.xrayFleet;
      const id = selBtn.dataset.xraySelect!;
      if (fleet === 'teamA') this.selectedAId = id;
      else if (fleet === 'teamB') this.selectedBId = id;
      this.renderNow();
    });
  }

  public setVisible(visible: boolean): void {
    this.visible = visible;
    this.host.style.display = visible ? 'block' : 'none';
    if (visible) this.renderNow();
  }

  public setInfoHidden(hidden: boolean): void {
    this.infoHidden = hidden;
    if (this.visible) this.renderNow();
  }

  public isInfoHidden(): boolean {
    return this.infoHidden;
  }

  public isVisible(): boolean {
    return this.visible;
  }

  public update(teamA: Battleship[], teamB: Battleship[]): void {
    this.lastTeamA = teamA;
    this.lastTeamB = teamB;
    if (!this.visible) return;
    // Throttle X-Ray full re-render to ~3 Hz (every 3rd HUD tick) for ultra-smooth scrolling & hover tooltips
    this.refreshAccum++;
    if (this.refreshAccum < 3 && this.host.innerHTML.length > 0) return;
    this.refreshAccum = 0;
    this.renderNow();
  }

  private renderNow(): void {
    const teamA = this.lastTeamA;
    const teamB = this.lastTeamB;
    if (!this.visible || teamA.length === 0 || teamB.length === 0) return;

    // Pure 3D War Thunder X-Ray Mode: hide info panel so user sees unobstructed 3D colored ships!
    if (this.infoHidden) {
      this.host.innerHTML = `
        <div class="xray-mini-bar">
          <span class="xray-mini-title">🔍 纯 3D 毁伤透视</span>
          <span class="xray-legend">
            <span class="xl-dot" style="background:#22c55e"></span>完好
            <span class="xl-dot" style="background:#eab308"></span>受损
            <span class="xl-dot" style="background:#ef4444"></span>重创/火
            <span class="xl-dot" style="background:#0ea5e9"></span>进水
            <span class="xl-dot" style="background:#18181e;border:1px solid #ef4444"></span>损毁
          </span>
          <button class="ctrl-btn xray-mini-btn" data-xray-toggle-info="1">展开详情面板</button>
        </div>
      `;
      return;
    }

    const shipA = teamA.find((s) => s.config.id === this.selectedAId) ?? teamA[0];
    const shipB = teamB.find((s) => s.config.id === this.selectedBId) ?? teamB[0];
    if (!shipA || !shipB) return;

    this.selectedAId = shipA.config.id;
    this.selectedBId = shipB.config.id;

    const tabsA =
      teamA.length > 1
        ? `<div class="xray-tabs">${teamA
            .map(
              (s) =>
                `<button class="xray-tab ${s.config.id === shipA.config.id ? 'active' : ''}" data-xray-fleet="teamA" data-xray-select="${s.config.id}">${s.config.nameCn}</button>`
            )
            .join('')}</div>`
        : '';

    const tabsB =
      teamB.length > 1
        ? `<div class="xray-tabs">${teamB
            .map(
              (s) =>
                `<button class="xray-tab ${s.config.id === shipB.config.id ? 'active' : ''}" data-xray-fleet="teamB" data-xray-select="${s.config.id}">${s.config.nameCn}</button>`
            )
            .join('')}</div>`
        : '';

    this.host.innerHTML = `
      <div class="xray-overlay">
        <div class="xray-header">
          <span class="xray-title">🔍 战争雷霆风格 X-Ray 内部毁伤透视</span>
          <div class="xray-header-right">
            <span class="xray-legend">
              <span class="xl-dot" style="background:#22c55e"></span>完好
              <span class="xl-dot" style="background:#eab308"></span>受损
              <span class="xl-dot" style="background:#ef4444"></span>重创/火
              <span class="xl-dot" style="background:#0ea5e9"></span>进水
              <span class="xl-dot" style="background:#06b6d4"></span>注水配平
              <span class="xl-dot" style="background:#18181e;border:1px solid #ef4444"></span>损毁
            </span>
            <button class="ctrl-btn xray-hide-info-btn" data-xray-toggle-info="1">👁 隐藏信息面板（看3D船体）</button>
          </div>
        </div>
        <div class="xray-ships-grid">
          <div>${tabsA}${this.renderShipXRay(shipA)}</div>
          <div>${tabsB}${this.renderShipXRay(shipB)}</div>
        </div>
      </div>
    `;
  }

  private renderShipXRay(ship: Battleship): string {
    const stab = ship.damage.stability;
    const met = ship.damage.metrics;

    const rows: Array<{ side: 'port' | 'center' | 'starboard'; label: string }> = [
      { side: 'port', label: '左舷' },
      { side: 'center', label: '中舱' },
      { side: 'starboard', label: '右舷' },
    ];

    const gridRowsHtml = rows
      .map((r) => {
        const cells: string[] = [];
        for (let s = 0; s < 9; s++) {
          const c = ship.damage.compartmentMap.get(`c_${s}_${r.side}`)!;
          const st = getCompartmentCellStyle(c);
          const floodPct = Math.round((c.waterM3 / c.volumeM3) * 100);
          const tip = `${c.label} | 进水:${floodPct}% (${Math.round(c.waterM3)}m³) | 破口:${c.breachAreaM2.toFixed(2)}m² | 温度:${Math.round(c.temperatureC)}°C | 装甲:${Math.round(c.armorIntegrity * 100)}%`;
          cells.push(`
            <div class="xray-cell" title="${tip}" style="background:${st.bg};border-color:${st.border}">
              <span class="xray-cell-icon">${st.icon || (floodPct > 0 ? `${floodPct}%` : '')}</span>
            </div>
          `);
        }
        return `<div class="xray-row"><span class="xray-row-label">${r.label}</span>${cells.join('')}</div>`;
      })
      .join('');

    const subChips = ship.damage.subsystems
      .map((sub) => {
        const col = getSubsystemColor(sub);
        return `
          <div class="xray-sub-chip" style="background:${col.bg};border-color:${col.border};color:${col.text}">
            <span>${sub.label}</span>
            <span>${col.status}</span>
          </div>
        `;
      })
      .join('');

    const primaryTurretChips = ship.model.turrets
      .filter((t) => t.spec.category === 'main' || t.spec.category === 'torpedo')
      .map((t) => {
        let bg = 'rgba(34,197,94,0.2)', border = '#22c55e', text = '#86efac', st = '完好';
        if (t.destroyed) {
          bg = 'rgba(24,24,30,0.85)'; border = '#ef4444'; text = '#f87171'; st = '永久损毁';
        } else if (t.ammoLost) {
          bg = 'rgba(6,182,212,0.25)'; border = '#06b6d4'; text = '#67e8f9'; st = '弹药库注水';
        } else if (t.jammedTimer > 0) {
          bg = 'rgba(249,115,22,0.26)'; border = '#f97316'; text = '#fdba74'; st = `卡滞 ${Math.ceil(t.jammedTimer)}s`;
        } else if (t.integrity < 0.85) {
          bg = 'rgba(234,179,8,0.24)'; border = '#eab308'; text = '#fde047'; st = `受损 ${Math.round(t.integrity * 100)}%`;
        }
        return `
          <div class="xray-sub-chip" style="background:${bg};border-color:${border};color:${text}">
            <span>${t.spec.label}</span>
            <span>${st}</span>
          </div>
        `;
      })
      .join('');

    const fcsText =
      met.fcsMode === 'central_radar'
        ? '雷达主火控'
        : met.fcsMode === 'central_optical'
        ? '光学主火控'
        : '本地光学(降级)';
    const steerText =
      met.steeringMode === 'normal'
        ? '舵机正常'
        : met.steeringMode === 'differential_prop'
        ? '双桨差速(降级)'
        : '失舵';

    return `
      <div class="xray-ship-box">
        <div class="xray-ship-head">
          <strong style="color:${ship.config.accentColor}">${ship.config.nameCn} (${ship.config.categoryCn})</strong>
          <span class="xray-metrics-inline">
            浮力 ${Math.round(stab.reserveBuoyancyRatio * 100)}% ·
            横倾 ${stab.listAngleDeg >= 0 ? '右' : '左'}${Math.abs(stab.listAngleDeg).toFixed(1)}° ·
            蒸汽 ${Math.round(met.steamOutput * 100)}% ·
            供电 ${Math.round(met.electricalPower * 100)}% ·
            ${fcsText} · ${steerText}
          </span>
        </div>
        <div class="xray-axis-labels">
          <span>← 舰首 (Bow)</span>
          <span>核心区 (Citadel)</span>
          <span>舰尾 (Stern) →</span>
        </div>
        <div class="xray-hull-grid">${gridRowsHtml}</div>
        <div class="xray-sub-grid">${primaryTurretChips}${subChips}</div>
      </div>
    `;
  }
}
