export interface CameraKeybindings {
  panForward: string;
  panBackward: string;
  panLeft: string;
  panRight: string;
  rotateLeft: string;
  rotateRight: string;
  boost: string;
  resetView: string;
  focusTarget: string;
  rotateUnit: string;
  firepowerWeb: string;
}

export interface CameraControlSettings {
  damping: number;
  panSpeedScale: number;
  boostMultiplier: number;
  keyRotateSpeedDeg: number;
  mouseRotateSensitivity: number;
  zoomStepFactor: number;
  zoomToCursor: boolean;
  zoomPitchCoupling: boolean;
  minPitchDeg: number;
  maxPitchDeg: number;
  minDistance: number;
  maxDistance: number;
  minClearance: number;
  allowRmbRotate: boolean;
  allowArrowPan: boolean;
  keybindings: CameraKeybindings;
}

export const DEFAULT_CAMERA_KEYBINDINGS: CameraKeybindings = {
  panForward: 'KeyW',
  panBackward: 'KeyS',
  panLeft: 'KeyA',
  panRight: 'KeyD',
  rotateLeft: 'KeyQ',
  rotateRight: 'KeyE',
  boost: 'ShiftLeft',
  resetView: 'Home',
  focusTarget: 'KeyF',
  rotateUnit: 'KeyR',
  firepowerWeb: 'AltLeft',
};

export const DEFAULT_CAMERA_SETTINGS: CameraControlSettings = {
  damping: 11,
  panSpeedScale: 1.0,
  boostMultiplier: 2.0,
  keyRotateSpeedDeg: 85,
  mouseRotateSensitivity: 1.0,
  zoomStepFactor: 0.85,
  zoomToCursor: true,
  zoomPitchCoupling: true,
  minPitchDeg: 18,
  maxPitchDeg: 85,
  minDistance: 60,
  maxDistance: 4500,
  minClearance: 18,
  allowRmbRotate: false,
  allowArrowPan: true,
  keybindings: { ...DEFAULT_CAMERA_KEYBINDINGS },
};

const STORAGE_KEY = 'battleship_camera_settings_v1';

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return Math.max(min, Math.min(max, n));
}

export function sanitizeCameraSettings(raw?: Partial<CameraControlSettings> | null): CameraControlSettings {
  const src = raw ?? {};
  const kbSrc = (src.keybindings ?? {}) as Partial<CameraKeybindings>;
  const minPitchDeg = clampNum(src.minPitchDeg, 18, 60, DEFAULT_CAMERA_SETTINGS.minPitchDeg);
  const maxPitchDeg = Math.max(minPitchDeg + 10, clampNum(src.maxPitchDeg, 35, 85, DEFAULT_CAMERA_SETTINGS.maxPitchDeg));
  const minDistance = clampNum(src.minDistance, 40, 300, DEFAULT_CAMERA_SETTINGS.minDistance);
  const maxDistance = Math.max(minDistance + 400, clampNum(src.maxDistance, 1500, 12000, DEFAULT_CAMERA_SETTINGS.maxDistance));

  const validCode = (c: unknown, def: string) =>
    typeof c === 'string' && c.trim().length > 0 ? c.trim() : def;

  return {
    damping: clampNum(src.damping, 4, 24, DEFAULT_CAMERA_SETTINGS.damping),
    panSpeedScale: clampNum(src.panSpeedScale, 0.4, 2.5, DEFAULT_CAMERA_SETTINGS.panSpeedScale),
    boostMultiplier: clampNum(src.boostMultiplier, 1.2, 3.5, DEFAULT_CAMERA_SETTINGS.boostMultiplier),
    keyRotateSpeedDeg: clampNum(src.keyRotateSpeedDeg, 25, 180, DEFAULT_CAMERA_SETTINGS.keyRotateSpeedDeg),
    mouseRotateSensitivity: clampNum(src.mouseRotateSensitivity, 0.3, 2.5, DEFAULT_CAMERA_SETTINGS.mouseRotateSensitivity),
    zoomStepFactor: clampNum(src.zoomStepFactor, 0.72, 0.94, DEFAULT_CAMERA_SETTINGS.zoomStepFactor),
    zoomToCursor: typeof src.zoomToCursor === 'boolean' ? src.zoomToCursor : DEFAULT_CAMERA_SETTINGS.zoomToCursor,
    zoomPitchCoupling:
      typeof src.zoomPitchCoupling === 'boolean' ? src.zoomPitchCoupling : DEFAULT_CAMERA_SETTINGS.zoomPitchCoupling,
    minPitchDeg,
    maxPitchDeg,
    minDistance,
    maxDistance,
    minClearance: clampNum(src.minClearance, 6, 60, DEFAULT_CAMERA_SETTINGS.minClearance),
    allowRmbRotate: typeof src.allowRmbRotate === 'boolean' ? src.allowRmbRotate : DEFAULT_CAMERA_SETTINGS.allowRmbRotate,
    allowArrowPan: typeof src.allowArrowPan === 'boolean' ? src.allowArrowPan : DEFAULT_CAMERA_SETTINGS.allowArrowPan,
    keybindings: {
      panForward: validCode(kbSrc.panForward, DEFAULT_CAMERA_KEYBINDINGS.panForward),
      panBackward: validCode(kbSrc.panBackward, DEFAULT_CAMERA_KEYBINDINGS.panBackward),
      panLeft: validCode(kbSrc.panLeft, DEFAULT_CAMERA_KEYBINDINGS.panLeft),
      panRight: validCode(kbSrc.panRight, DEFAULT_CAMERA_KEYBINDINGS.panRight),
      rotateLeft: validCode(kbSrc.rotateLeft, DEFAULT_CAMERA_KEYBINDINGS.rotateLeft),
      rotateRight: validCode(kbSrc.rotateRight, DEFAULT_CAMERA_KEYBINDINGS.rotateRight),
      boost: validCode(kbSrc.boost, DEFAULT_CAMERA_KEYBINDINGS.boost),
      resetView: validCode(kbSrc.resetView, DEFAULT_CAMERA_KEYBINDINGS.resetView),
      focusTarget: validCode(kbSrc.focusTarget, DEFAULT_CAMERA_KEYBINDINGS.focusTarget),
      rotateUnit: validCode(kbSrc.rotateUnit, DEFAULT_CAMERA_KEYBINDINGS.rotateUnit),
      firepowerWeb: validCode(kbSrc.firepowerWeb, DEFAULT_CAMERA_KEYBINDINGS.firepowerWeb),
    },
  };
}

export function loadCameraSettings(): CameraControlSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return sanitizeCameraSettings(JSON.parse(raw) as Partial<CameraControlSettings>);
    }
  } catch {
    // ignore invalid saved settings
  }
  return sanitizeCameraSettings(DEFAULT_CAMERA_SETTINGS);
}

export function saveCameraSettings(settings: CameraControlSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeCameraSettings(settings)));
  } catch {
    // ignore storage errors
  }
}

export function matchesKeyBinding(eventCode: string, boundCode: string): boolean {
  if (eventCode === boundCode) return true;
  if ((boundCode === 'ShiftLeft' || boundCode === 'ShiftRight') && (eventCode === 'ShiftLeft' || eventCode === 'ShiftRight')) {
    return true;
  }
  if ((boundCode === 'AltLeft' || boundCode === 'AltRight') && (eventCode === 'AltLeft' || eventCode === 'AltRight')) {
    return true;
  }
  if ((boundCode === 'ControlLeft' || boundCode === 'ControlRight') && (eventCode === 'ControlLeft' || eventCode === 'ControlRight')) {
    return true;
  }
  return false;
}

export function isKeyDownMatching(keysDown: Set<string>, boundCode: string): boolean {
  if (keysDown.has(boundCode)) return true;
  if (boundCode === 'ShiftLeft' || boundCode === 'ShiftRight') {
    return keysDown.has('ShiftLeft') || keysDown.has('ShiftRight');
  }
  if (boundCode === 'AltLeft' || boundCode === 'AltRight') {
    return keysDown.has('AltLeft') || keysDown.has('AltRight');
  }
  if (boundCode === 'ControlLeft' || boundCode === 'ControlRight') {
    return keysDown.has('ControlLeft') || keysDown.has('ControlRight');
  }
  return false;
}

export function formatKeyCodeLabel(code: string): string {
  if (code.startsWith('Key') && code.length === 4) return code.slice(3);
  if (code.startsWith('Digit') && code.length === 6) return code.slice(5);
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
  if (code === 'AltLeft' || code === 'AltRight') return 'Alt';
  if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
  if (code === 'Space') return 'Space';
  if (code === 'ArrowUp') return '↑';
  if (code === 'ArrowDown') return '↓';
  if (code === 'ArrowLeft') return '←';
  if (code === 'ArrowRight') return '→';
  if (code === 'BracketLeft') return '[';
  if (code === 'BracketRight') return ']';
  if (code === 'Backquote') return '`';
  return code;
}
