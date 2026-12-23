import * as THREE from 'three';
import {
  CameraControlSettings,
  DEFAULT_CAMERA_SETTINGS,
  isKeyDownMatching,
  matchesKeyBinding,
  sanitizeCameraSettings,
} from '../config/cameraSettings';

export interface CameraBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Optional dynamic max zoom-out override for very large maps */
  maxDistance?: number;
}

export interface RtsCameraControllerOptions {
  camera: THREE.PerspectiveCamera;
  domElement: HTMLElement;
  getTerrainHeight: (x: number, z: number) => number;
  /** Optional scene raycast (terrain first, sea fallback) used for accurate Zoom-to-Cursor elevation */
  raycastGround?: (clientX: number, clientY: number) => THREE.Vector3 | null;
  /** Return true while a blocking modal/menu/keybind-capture is active so camera ignores input */
  shouldIgnoreKeyboard?: () => boolean;
  /** Return true if pointer event should NOT drive camera (e.g. pointer over UI panel or modal) */
  shouldIgnorePointer?: (target: EventTarget | null) => boolean;
  /** Called whenever user actively pans/rotates/zooms/focuses (e.g. to switch cameraMode -> 'free') */
  onUserInteract?: () => void;
  /** Called when the Focus key (default F) is pressed */
  onFocusRequest?: () => void;
  settings?: CameraControlSettings;
  seaLevel?: number;
}

const HARD_MIN_PITCH_RAD = THREE.MathUtils.degToRad(18);
const HARD_MAX_PITCH_RAD = THREE.MathUtils.degToRad(85);

/**
 * Standalone, frame-rate independent spherical orbital RTS camera controller.
 * Features:
 * - Exponential damping between desired and current spherical states (target, yaw, pitch, distance)
 * - Altitude-adaptive WASD (+ Arrow) horizontal panning with Shift boost
 * - Q/E yaw orbit, Middle-mouse drag orbit, Alt+Left-mouse drag orbit (RMB kept free by default)
 * - Exponential scroll-wheel zoom with exact Zoom-to-Cursor and overrideable Zoom-Pitch coupling
 * - Smooth terrain anti-clipping clearance lift & dynamic map boundary clamping
 * - Strict UI/form input isolation
 */
export class RtsCameraController {
  private camera: THREE.PerspectiveCamera;
  private domElement: HTMLElement;
  private getTerrainHeight: (x: number, z: number) => number;
  private raycastGround?: (clientX: number, clientY: number) => THREE.Vector3 | null;
  private shouldIgnoreKeyboard?: () => boolean;
  private shouldIgnorePointer?: (target: EventTarget | null) => boolean;
  private onUserInteract?: () => void;
  private onFocusRequest?: () => void;
  private seaLevel: number;
  private settings: CameraControlSettings;

  // Desired vs Current spherical state
  private desiredTarget = new THREE.Vector3(0, 0, 0);
  private currentTarget = new THREE.Vector3(0, 0, 0);
  private desiredYaw = 0;
  private currentYaw = 0;
  private desiredPitch = THREE.MathUtils.degToRad(50);
  private currentPitch = THREE.MathUtils.degToRad(50);
  private desiredDistance = 2600;
  private currentDistance = 2600;

  // Smooth terrain anti-clipping lift
  private currentClearanceLift = 0;

  // Manual pitch override (cleared on resetView)
  private manualPitchOverride = false;

  // Default home pose
  private defaultTarget = new THREE.Vector3(0, 0, 0);
  private defaultYaw = 0;
  private defaultPitch = THREE.MathUtils.degToRad(54);
  private defaultDistance = 2900;

  // Map boundary box
  private bounds: CameraBounds = {
    minX: -5000,
    maxX: 5000,
    minZ: -5000,
    maxZ: 5000,
  };

  // Input state
  private enabled = true;
  private keysDown = new Set<string>();
  private orbitDragging = false;
  private orbitButton = -1;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Reusable math temporaries (zero per-frame allocations)
  private tempRaycaster = new THREE.Raycaster();
  private tempNdc = new THREE.Vector2();
  private tempPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private tempHitA = new THREE.Vector3();
  private tempHitB = new THREE.Vector3();
  private tempVirtualCam: THREE.PerspectiveCamera;

  constructor(opts: RtsCameraControllerOptions) {
    this.camera = opts.camera;
    this.domElement = opts.domElement;
    this.getTerrainHeight = opts.getTerrainHeight;
    this.raycastGround = opts.raycastGround;
    this.shouldIgnoreKeyboard = opts.shouldIgnoreKeyboard;
    this.shouldIgnorePointer = opts.shouldIgnorePointer;
    this.onUserInteract = opts.onUserInteract;
    this.onFocusRequest = opts.onFocusRequest;
    this.seaLevel = opts.seaLevel ?? 0;
    this.settings = sanitizeCameraSettings(opts.settings ?? DEFAULT_CAMERA_SETTINGS);
    this.tempVirtualCam = this.camera.clone();

    this.attachEvents();
  }

  // =========================================================================
  // Public API
  // =========================================================================

  public setSettings(settings: CameraControlSettings): void {
    this.settings = sanitizeCameraSettings(settings);
    this.clampDesiredState();
  }

  public getSettings(): CameraControlSettings {
    return this.settings;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.orbitDragging = false;
      this.orbitButton = -1;
      this.keysDown.clear();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isOrbitDragging(): boolean {
    return this.orbitDragging;
  }

  public getTarget(): THREE.Vector3 {
    return this.currentTarget;
  }

  public getDesiredTarget(): THREE.Vector3 {
    return this.desiredTarget;
  }

  public getDistance(): number {
    return this.currentDistance;
  }

  public setBounds(bounds: CameraBounds): void {
    this.bounds = {
      minX: Math.min(bounds.minX, bounds.maxX),
      maxX: Math.max(bounds.minX, bounds.maxX),
      minZ: Math.min(bounds.minZ, bounds.maxZ),
      maxZ: Math.max(bounds.minZ, bounds.maxZ),
      maxDistance: bounds.maxDistance,
    };
    this.clampDesiredState();
  }

  public setDefaultView(
    center: { x: number; z: number },
    distance: number,
    yaw = 0,
    pitchDeg = 54
  ): void {
    this.defaultTarget.set(center.x, 0, center.z);
    this.defaultYaw = yaw;
    this.defaultPitch = this.clampPitch(THREE.MathUtils.degToRad(pitchDeg));
    this.defaultDistance = this.clampDistance(distance);
  }

  /**
   * Smoothly resets camera to the default North-facing overview pose.
   */
  public resetView(): void {
    this.manualPitchOverride = false;
    this.desiredTarget.copy(this.defaultTarget);
    this.desiredYaw = this.defaultYaw;
    this.desiredPitch = this.defaultPitch;
    this.desiredDistance = this.defaultDistance;
    this.clampDesiredState();
    this.onUserInteract?.();
  }

  /**
   * Smoothly flies the camera to focus on a world position at a comfortable viewing distance.
   */
  public focusOn(
    worldPos: { x: number; y?: number; z: number },
    distance = 520,
    pitchDeg?: number
  ): void {
    this.desiredTarget.set(worldPos.x, 0, worldPos.z);
    this.desiredDistance = this.clampDistance(distance);
    if (pitchDeg !== undefined) {
      this.desiredPitch = this.clampPitch(THREE.MathUtils.degToRad(pitchDeg));
    } else if (!this.manualPitchOverride && this.settings.zoomPitchCoupling) {
      this.desiredPitch = this.computeCoupledPitch(this.desiredDistance);
    }
    this.clampDesiredState();
    this.onUserInteract?.();
  }

  /**
   * Immediately snaps both desired & current spherical pose to match a given target and camera position.
   * Useful on mode transitions (entering Sandbox, Deployment, or switching from Overview/Follow -> Free).
   */
  public setPoseImmediate(target: THREE.Vector3, position: THREE.Vector3): void {
    const dx = position.x - target.x;
    const dy = Math.max(10, position.y - target.y);
    const dz = position.z - target.z;
    const horiz = Math.max(1, Math.hypot(dx, dz));
    const dist = this.clampDistance(Math.hypot(horiz, dy));
    const yaw = Math.atan2(dx, dz);
    const pitch = this.clampPitch(Math.atan2(dy, horiz));

    this.desiredTarget.set(target.x, 0, target.z);
    this.clampDesiredState();
    this.currentTarget.copy(this.desiredTarget);

    this.desiredYaw = yaw;
    this.currentYaw = yaw;
    this.desiredPitch = pitch;
    this.currentPitch = pitch;
    this.desiredDistance = dist;
    this.currentDistance = dist;
    this.currentClearanceLift = 0;

    this.applyCameraTransform(0.016, true);
  }

  /**
   * Adopts the live Three.js camera position & look target into the spherical controller
   * without visual jump (used when switching from Overview/Cinematic/Follow to Free mode).
   */
  public syncFromCamera(lookTarget: THREE.Vector3): void {
    this.setPoseImmediate(lookTarget, this.camera.position);
  }

  /**
   * Main per-frame update. Advances keyboard pan/rotate, applies frame-rate independent
   * exponential damping, enforces terrain anti-clipping, and updates camera transform.
   */
  public update(dt: number): void {
    const safeDt = Math.min(Math.max(dt, 0.0001), 0.1);

    if (this.enabled && !this.isKeyboardBlocked()) {
      this.stepKeyboardInput(safeDt);
    }

    this.clampDesiredState();

    // Frame-rate independent exponential smoothing
    const t = 1 - Math.exp(-this.settings.damping * safeDt);
    this.currentTarget.lerp(this.desiredTarget, t);
    this.currentYaw += (this.desiredYaw - this.currentYaw) * t;
    this.currentPitch += (this.desiredPitch - this.currentPitch) * t;
    this.currentDistance += (this.desiredDistance - this.currentDistance) * t;

    this.applyCameraTransform(safeDt, false);
  }

  public dispose(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    window.removeEventListener('pointerdown', this.handlePointerDown, true);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('wheel', this.handleWheel, true);
  }

  // =========================================================================
  // Core Math & Anti-Clipping
  // =========================================================================

  private getEffectiveMaxDistance(): number {
    return Math.max(this.settings.maxDistance, this.bounds.maxDistance ?? 0);
  }

  private clampPitch(rad: number): number {
    const minRad = Math.max(HARD_MIN_PITCH_RAD, THREE.MathUtils.degToRad(this.settings.minPitchDeg));
    const maxRad = Math.min(HARD_MAX_PITCH_RAD, THREE.MathUtils.degToRad(this.settings.maxPitchDeg));
    return THREE.MathUtils.clamp(rad, minRad, Math.max(minRad + 0.05, maxRad));
  }

  private clampDistance(d: number): number {
    return THREE.MathUtils.clamp(d, this.settings.minDistance, this.getEffectiveMaxDistance());
  }

  private clampDesiredState(): void {
    this.desiredTarget.x = THREE.MathUtils.clamp(this.desiredTarget.x, this.bounds.minX, this.bounds.maxX);
    this.desiredTarget.z = THREE.MathUtils.clamp(this.desiredTarget.z, this.bounds.minZ, this.bounds.maxZ);
    this.desiredTarget.y = 0;
    this.desiredPitch = this.clampPitch(this.desiredPitch);
    this.desiredDistance = this.clampDistance(this.desiredDistance);
  }

  private computeCoupledPitch(distance: number): number {
    const minD = Math.max(10, this.settings.minDistance);
    const maxD = Math.max(minD + 100, this.getEffectiveMaxDistance());
    const u = THREE.MathUtils.clamp(
      (Math.log(distance) - Math.log(minD)) / (Math.log(maxD) - Math.log(minD)),
      0,
      1
    );
    // Low altitude ~28° (shallow tactical angle) -> High altitude ~74° (strategic top-down)
    const targetDeg = THREE.MathUtils.lerp(28, 74, Math.pow(u, 0.85));
    return this.clampPitch(THREE.MathUtils.degToRad(targetDeg));
  }

  private computeSphericalPosition(
    target: THREE.Vector3,
    yaw: number,
    pitch: number,
    distance: number,
    out: THREE.Vector3
  ): THREE.Vector3 {
    const horiz = distance * Math.cos(pitch);
    const cx = target.x + horiz * Math.sin(yaw);
    const cy = target.y + distance * Math.sin(pitch);
    const cz = target.z + horiz * Math.cos(yaw);
    return out.set(cx, cy, cz);
  }

  private sampleSafeGroundHeight(x: number, z: number): number {
    let maxH = Math.max(this.seaLevel, this.getTerrainHeight(x, z));
    // Sample small safety collar around camera so near-plane never clips steep slopes
    const pad = 10;
    const h1 = this.getTerrainHeight(x + pad, z);
    const h2 = this.getTerrainHeight(x - pad, z);
    const h3 = this.getTerrainHeight(x, z + pad);
    const h4 = this.getTerrainHeight(x, z - pad);
    if (h1 > maxH) maxH = h1;
    if (h2 > maxH) maxH = h2;
    if (h3 > maxH) maxH = h3;
    if (h4 > maxH) maxH = h4;
    return maxH;
  }

  private applyCameraTransform(dt: number, immediate: boolean): void {
    const pos = this.computeSphericalPosition(
      this.currentTarget,
      this.currentYaw,
      this.currentPitch,
      this.currentDistance,
      this.camera.position
    );

    const groundY = this.sampleSafeGroundHeight(pos.x, pos.z);
    const minAllowedY = groundY + this.settings.minClearance;
    const neededLift = Math.max(0, minAllowedY - pos.y);

    if (immediate) {
      this.currentClearanceLift = neededLift;
    } else {
      // Lift up rapidly to prevent clipping, settle down gently after clearing peaks
      const rate = neededLift > this.currentClearanceLift ? 18 : 7;
      const alpha = 1 - Math.exp(-rate * dt);
      this.currentClearanceLift += (neededLift - this.currentClearanceLift) * alpha;
    }

    const liftedY = pos.y + this.currentClearanceLift;
    // Hard floor guard so fast spikes can never pierce terrain or sea
    pos.y = Math.max(liftedY, groundY + this.settings.minClearance * 0.88);
    this.camera.lookAt(this.currentTarget);
  }

  private stepKeyboardInput(dt: number): void {
    const kb = this.settings.keybindings;

    // 1. Horizontal Pan (WASD + optional Arrow keys) along yaw projection, independent of pitch
    let moveF = 0;
    let moveR = 0;
    if (isKeyDownMatching(this.keysDown, kb.panForward) || (this.settings.allowArrowPan && this.keysDown.has('ArrowUp'))) {
      moveF += 1;
    }
    if (isKeyDownMatching(this.keysDown, kb.panBackward) || (this.settings.allowArrowPan && this.keysDown.has('ArrowDown'))) {
      moveF -= 1;
    }
    if (isKeyDownMatching(this.keysDown, kb.panRight) || (this.settings.allowArrowPan && this.keysDown.has('ArrowRight'))) {
      moveR += 1;
    }
    if (isKeyDownMatching(this.keysDown, kb.panLeft) || (this.settings.allowArrowPan && this.keysDown.has('ArrowLeft'))) {
      moveR -= 1;
    }

    if (moveF !== 0 || moveR !== 0) {
      this.onUserInteract?.();
      const len = Math.hypot(moveF, moveR);
      moveF /= len;
      moveR /= len;

      // Forward horizontal direction from camera toward target = (-sin(yaw), 0, -cos(yaw))
      // Right horizontal direction = (cos(yaw), 0, -sin(yaw))
      const sinY = Math.sin(this.currentYaw);
      const cosY = Math.cos(this.currentYaw);
      const dirX = -sinY * moveF + cosY * moveR;
      const dirZ = -cosY * moveF - sinY * moveR;

      const baseSpeed = THREE.MathUtils.clamp(this.currentDistance * 0.45, 25, 1200) * this.settings.panSpeedScale;
      const boost = isKeyDownMatching(this.keysDown, kb.boost) ? this.settings.boostMultiplier : 1.0;
      const step = baseSpeed * boost * dt;

      this.desiredTarget.x += dirX * step;
      this.desiredTarget.z += dirZ * step;
    }

    // 2. Smooth Q/E yaw orbit around target
    let rotYaw = 0;
    if (isKeyDownMatching(this.keysDown, kb.rotateLeft)) rotYaw += 1;
    if (isKeyDownMatching(this.keysDown, kb.rotateRight)) rotYaw -= 1;

    if (rotYaw !== 0) {
      this.onUserInteract?.();
      const radPerSec = THREE.MathUtils.degToRad(this.settings.keyRotateSpeedDeg);
      this.desiredYaw += rotYaw * radPerSec * dt;
    }
  }

  // =========================================================================
  // Input Isolation Helpers
  // =========================================================================

  private isTypingInForm(): boolean {
    const el = document.activeElement as HTMLElement | null;
    if (!el) return false;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (el.isContentEditable) return true;
    return false;
  }

  private isKeyboardBlocked(): boolean {
    if (this.isTypingInForm()) return true;
    if (this.shouldIgnoreKeyboard?.()) return true;
    return false;
  }

  private isPointerAllowed(target: EventTarget | null): boolean {
    if (this.shouldIgnorePointer?.(target)) return false;
    if (target === this.domElement) return true;
    // Allow wheel zoom & Alt/Middle orbit over 2D sandbox tactical icons floating above the map
    if (target instanceof Element && target.closest('#sb-tactical-icons-layer') !== null) {
      return true;
    }
    return false;
  }

  // =========================================================================
  // Event Listeners
  // =========================================================================

  private attachEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    window.addEventListener('pointerdown', this.handlePointerDown, true);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('wheel', this.handleWheel, { passive: false, capture: true });
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (!this.enabled || this.isKeyboardBlocked()) return;
    if (e.ctrlKey || e.metaKey) return;

    const kb = this.settings.keybindings;
    const isCameraKey =
      matchesKeyBinding(e.code, kb.panForward) ||
      matchesKeyBinding(e.code, kb.panBackward) ||
      matchesKeyBinding(e.code, kb.panLeft) ||
      matchesKeyBinding(e.code, kb.panRight) ||
      matchesKeyBinding(e.code, kb.rotateLeft) ||
      matchesKeyBinding(e.code, kb.rotateRight) ||
      matchesKeyBinding(e.code, kb.boost) ||
      (this.settings.allowArrowPan &&
        (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight'));

    if (isCameraKey) {
      this.keysDown.add(e.code);
    }

    if (matchesKeyBinding(e.code, kb.resetView)) {
      e.preventDefault();
      this.resetView();
      return;
    }

    if (matchesKeyBinding(e.code, kb.focusTarget)) {
      this.onFocusRequest?.();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keysDown.delete(e.code);
  };

  private handleWindowBlur = (): void => {
    this.keysDown.clear();
    this.orbitDragging = false;
    this.orbitButton = -1;
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (!this.enabled) return;
    if (!this.isPointerAllowed(e.target)) return;

    const isMiddle = e.button === 1;
    const isAltLeft = e.button === 0 && e.altKey;
    const isRmbOrbit = e.button === 2 && this.settings.allowRmbRotate;

    if (isMiddle || isAltLeft || isRmbOrbit) {
      this.orbitDragging = true;
      this.orbitButton = e.button;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.onUserInteract?.();
      if (isMiddle) {
        // Prevent browser auto-scroll icon on middle click
        e.preventDefault();
      }
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.orbitDragging) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    const sens = 0.0052 * this.settings.mouseRotateSensitivity;
    this.desiredYaw -= dx * sens;
    this.desiredPitch = this.clampPitch(this.desiredPitch + dy * sens);
    if (Math.abs(dy) > 1.2) {
      this.manualPitchOverride = true;
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (this.orbitDragging && (e.button === this.orbitButton || e.buttons === 0)) {
      this.orbitDragging = false;
      this.orbitButton = -1;
    }
  };

  private raycastVirtualPoseOntoPlane(
    ndc: THREE.Vector2,
    target: THREE.Vector3,
    yaw: number,
    pitch: number,
    distance: number,
    planeY: number,
    out: THREE.Vector3
  ): boolean {
    this.tempVirtualCam.fov = this.camera.fov;
    this.tempVirtualCam.aspect = this.camera.aspect;
    this.tempVirtualCam.near = this.camera.near;
    this.tempVirtualCam.far = this.camera.far;
    this.tempVirtualCam.updateProjectionMatrix();

    this.computeSphericalPosition(target, yaw, pitch, distance, this.tempVirtualCam.position);
    this.tempVirtualCam.lookAt(target);
    this.tempVirtualCam.updateMatrixWorld(true);

    this.tempRaycaster.setFromCamera(ndc, this.tempVirtualCam);
    this.tempPlane.set(new THREE.Vector3(0, 1, 0), -planeY);
    const hit = this.tempRaycaster.ray.intersectPlane(this.tempPlane, out);
    return hit !== null;
  }

  private handleWheel = (e: WheelEvent): void => {
    if (!this.enabled) return;
    if (!this.isPointerAllowed(e.target)) return;
    if (Math.abs(e.deltaY) < 0.01) return;

    e.preventDefault();
    this.onUserInteract?.();

    const rect = this.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    this.tempNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    // 1. Sample exact reference elevation under cursor (terrain first, sea fallback y = 0)
    let refPlaneY = this.seaLevel;
    if (this.settings.zoomToCursor && this.raycastGround) {
      const groundHit = this.raycastGround(e.clientX, e.clientY);
      if (groundHit) {
        refPlaneY = Math.max(this.seaLevel, groundHit.y);
      }
    }

    const oldDist = this.desiredDistance;
    const oldPitch = this.desiredPitch;

    // 2. Capture exact intersection point BEFORE zoom using desired pose (eliminates multi-notch drift!)
    const hasBefore =
      this.settings.zoomToCursor &&
      this.raycastVirtualPoseOntoPlane(
        this.tempNdc,
        this.desiredTarget,
        this.desiredYaw,
        oldPitch,
        oldDist,
        refPlaneY,
        this.tempHitA
      );

    // 3. Exponential distance zoom step
    const zoomIn = e.deltaY < 0;
    const rawNotches = e.deltaMode === 1 ? Math.abs(e.deltaY) / 3 : Math.abs(e.deltaY) / 100;
    const notchScale = THREE.MathUtils.clamp(rawNotches, 0.35, 2.2);
    const factor = zoomIn
      ? Math.pow(this.settings.zoomStepFactor, notchScale)
      : Math.pow(1 / this.settings.zoomStepFactor, notchScale);

    const newDist = this.clampDistance(oldDist * factor);
    this.desiredDistance = newDist;

    // 4. Gentle zoom-pitch auto-coupling (only on wheel zoom, respects manual pitch override!)
    let newPitch = oldPitch;
    if (this.settings.zoomPitchCoupling && !this.manualPitchOverride) {
      const targetCurvePitch = this.computeCoupledPitch(newDist);
      newPitch = this.clampPitch(THREE.MathUtils.lerp(oldPitch, targetCurvePitch, 0.32));
      this.desiredPitch = newPitch;
    }

    // 5. Zoom-to-Cursor: shift desiredTarget so cursor stays pinned on the exact same world point!
    if (hasBefore && (Math.abs(newDist - oldDist) > 0.01 || Math.abs(newPitch - oldPitch) > 0.0001)) {
      const hasAfter = this.raycastVirtualPoseOntoPlane(
        this.tempNdc,
        this.desiredTarget,
        this.desiredYaw,
        newPitch,
        newDist,
        refPlaneY,
        this.tempHitB
      );
      if (hasAfter) {
        const shiftX = this.tempHitA.x - this.tempHitB.x;
        const shiftZ = this.tempHitA.z - this.tempHitB.z;
        // Guard against extreme horizon grazing-angle jumps
        const maxShift = Math.max(oldDist, newDist) * 1.4;
        const shiftLen = Math.hypot(shiftX, shiftZ);
        const scale = shiftLen > maxShift ? maxShift / shiftLen : 1;
        this.desiredTarget.x += shiftX * scale;
        this.desiredTarget.z += shiftZ * scale;
      }
    }

    this.clampDesiredState();
  };
}
