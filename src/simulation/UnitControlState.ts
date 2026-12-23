export type UnitControlMode = 'AI_AUTO' | 'MANUAL_TEMP' | 'MANUAL_LOCKED';

export interface WaypointNode {
  x: number;
  z: number;
  /** Optional desired final heading (rad) once arriving at this node (e.g., from RMB battle-line drag) */
  desiredHeading?: number;
  /** Optional queued focus-fire target ID */
  attackTargetId?: string;
}

export interface ControlModeBadgeInfo {
  mode: UnitControlMode;
  shortLabel: string;
  cssClass: 'ctrl-ai' | 'ctrl-temp' | 'ctrl-locked';
}

export interface TacticalStatusContext {
  moving?: boolean;
  hasAttackTarget?: boolean;
  hasBattleLineHeading?: boolean;
  isAmphibiousAssault?: boolean;
  isAmphibiousCarrier?: boolean;
}

/**
 * Maps internal control state + live tactical activity to immersive WWII naval RTS labels
 * (zero raw debug terms like "AI", "手动", or "手操中").
 */
export function getTacticalStatusDisplay(
  mode: UnitControlMode,
  ctx: TacticalStatusContext = {}
): ControlModeBadgeInfo {
  if (mode === 'MANUAL_TEMP') {
    if (ctx.isAmphibiousAssault) {
      return { mode, shortLabel: '两栖突击', cssClass: 'ctrl-temp' };
    }
    if (ctx.hasAttackTarget && !ctx.moving) {
      return { mode, shortLabel: '集火炮击', cssClass: 'ctrl-temp' };
    }
    if (ctx.hasBattleLineHeading && ctx.moving) {
      return { mode, shortLabel: '列阵航行', cssClass: 'ctrl-temp' };
    }
    return { mode, shortLabel: '全速机动', cssClass: 'ctrl-temp' };
  }
  if (mode === 'MANUAL_LOCKED') {
    if (ctx.isAmphibiousAssault) {
      return { mode, shortLabel: '两栖突击', cssClass: 'ctrl-temp' };
    }
    if (ctx.hasAttackTarget && !ctx.moving) {
      return { mode, shortLabel: '集火炮击', cssClass: 'ctrl-locked' };
    }
    if (ctx.moving) {
      return { mode, shortLabel: ctx.hasBattleLineHeading ? '列阵航行' : '直属指挥', cssClass: 'ctrl-locked' };
    }
    return {
      mode,
      shortLabel: ctx.isAmphibiousCarrier ? '锚泊待命' : '坚守阵位',
      cssClass: 'ctrl-locked',
    };
  }
  return { mode, shortLabel: '自主作战', cssClass: 'ctrl-ai' };
}

export function getControlModeBadge(mode: UnitControlMode, ctx?: TacticalStatusContext): ControlModeBadgeInfo {
  return getTacticalStatusDisplay(mode, ctx);
}

/**
 * Unified 3-state control state machine shared by all movable units (warships, amphibious carriers,
 * landing craft, ground units, and aircraft):
 * - AI_AUTO: Autonomous tactical AI; issuing a move/formation/attack order transitions to MANUAL_TEMP.
 * - MANUAL_TEMP: Strictly executes player-issued waypoints/target without AI override; auto-returns to
 *   AI_AUTO once all waypoints are reached and manual target is cleared/destroyed.
 * - MANUAL_LOCKED: Strictly manual; holds station/guards after completing orders and never auto-returns
 *   to AI until the player explicitly toggles AI back on (default for amphibious carriers).
 */
export class UnitControlState {
  public mode: UnitControlMode;
  public waypoints: WaypointNode[] = [];
  public attackTargetId: string | null = null;
  public desiredFinalHeading: number | null = null;

  constructor(defaultMode: UnitControlMode = 'AI_AUTO') {
    this.mode = defaultMode;
  }

  public issueMoveOrder(node: WaypointNode, append = false): void {
    if (!Number.isFinite(node.x) || !Number.isFinite(node.z)) return;
    if (this.mode === 'AI_AUTO') {
      this.mode = 'MANUAL_TEMP';
    }
    if (!append) {
      this.waypoints = [{ ...node }];
      this.desiredFinalHeading =
        node.desiredHeading !== undefined && Number.isFinite(node.desiredHeading)
          ? node.desiredHeading
          : null;
    } else {
      if (this.waypoints.length < 24) {
        this.waypoints.push({ ...node });
      }
      if (node.desiredHeading !== undefined && Number.isFinite(node.desiredHeading)) {
        this.desiredFinalHeading = node.desiredHeading;
      }
    }
  }

  public issueAttackOrder(targetId: string, append = false): void {
    if (this.mode === 'AI_AUTO') {
      this.mode = 'MANUAL_TEMP';
    }
    if (!append) {
      this.attackTargetId = targetId;
    } else if (this.waypoints.length === 0) {
      this.attackTargetId = targetId;
    } else {
      this.waypoints[this.waypoints.length - 1].attackTargetId = targetId;
    }
  }

  public getCurrentWaypoint(): WaypointNode | null {
    return this.waypoints.length > 0 ? this.waypoints[0] : null;
  }

  /**
   * Advances the waypoint queue when the unit reaches its active waypoint.
   * Returns true if the unit automatically returned from MANUAL_TEMP -> AI_AUTO.
   */
  public onWaypointReached(): boolean {
    const reached = this.waypoints.shift();
    if (reached?.attackTargetId) {
      this.attackTargetId = reached.attackTargetId;
    }
    if (this.waypoints.length === 0) {
      if (!this.attackTargetId && this.mode === 'MANUAL_TEMP') {
        this.mode = 'AI_AUTO';
        this.desiredFinalHeading = null;
        return true;
      }
    }
    return false;
  }

  /**
   * Called when the player-assigned manual attack target is destroyed or lost.
   * Returns true if the unit automatically returned from MANUAL_TEMP -> AI_AUTO.
   */
  public onAttackTargetLost(): boolean {
    if (!this.attackTargetId) return false;
    this.attackTargetId = null;
    if (this.waypoints.length === 0 && this.mode === 'MANUAL_TEMP') {
      this.mode = 'AI_AUTO';
      this.desiredFinalHeading = null;
      return true;
    }
    return false;
  }

  /**
   * Explicit Z-key / button toggle:
   * - AI_AUTO -> MANUAL_LOCKED (cancel AI takeover, hold station)
   * - MANUAL_TEMP -> AI_AUTO (cancel temp order, immediately return to AI)
   * - MANUAL_LOCKED -> AI_AUTO (restore AI autonomy)
   */
  public toggleWithKey(): UnitControlMode {
    if (this.mode === 'AI_AUTO') {
      this.mode = 'MANUAL_LOCKED';
      this.waypoints = [];
      this.attackTargetId = null;
      this.desiredFinalHeading = null;
    } else {
      this.mode = 'AI_AUTO';
      this.waypoints = [];
      this.attackTargetId = null;
      this.desiredFinalHeading = null;
    }
    return this.mode;
  }

  public setMode(mode: UnitControlMode, clearOrders = false): void {
    this.mode = mode;
    if (clearOrders) {
      this.waypoints = [];
      this.attackTargetId = null;
      this.desiredFinalHeading = null;
    }
  }

  public clearOrders(): void {
    this.waypoints = [];
    this.attackTargetId = null;
    this.desiredFinalHeading = null;
  }
}
