import * as THREE from 'three';

export interface NavalTextureSet {
  woodDeck: THREE.CanvasTexture;
  steelDeck: THREE.CanvasTexture;
  hullSteel: THREE.CanvasTexture;
  superStructure: THREE.CanvasTexture;
  turretArmor: THREE.CanvasTexture;
  usnFlightDeck: THREE.CanvasTexture;
  ijnFlightDeck: THREE.CanvasTexture;
}

let cachedTextures: NavalTextureSet | null = null;

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, repeatX: number, repeatY: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp, realistic procedural warship textures once and caches them:
 * - Teak wood deck planking with caulking lines & plank variations
 * - Non-slip steel deck plates with subtle grid/rivets
 * - Riveted warship hull plates with porthole rows & waterline salt/rust weathering
 * - Armored superstructure with bridge slit windows, hatches & louvers
 */
export function getNavalTextures(): NavalTextureSet {
  if (cachedTextures) return cachedTextures;

  // 1. Teak Wood Deck Planking
  const [woodC, wCtx] = createCanvas(512, 512);
  wCtx.fillStyle = '#a8906e';
  wCtx.fillRect(0, 0, 512, 512);
  const plankW = 16;
  for (let x = 0; x < 512; x += plankW) {
    const shade = 148 + Math.floor((Math.sin(x * 0.7) * 0.5 + 0.5) * 26);
    wCtx.fillStyle = `rgb(${shade + 12}, ${shade - 4}, ${shade - 28})`;
    wCtx.fillRect(x, 0, plankW - 1, 512);
    // Dark caulking seam
    wCtx.fillStyle = 'rgba(42, 32, 22, 0.55)';
    wCtx.fillRect(x + plankW - 1, 0, 1.5, 512);
    // Plank butt joints
    for (let y = (x * 7) % 96; y < 512; y += 96) {
      wCtx.fillStyle = 'rgba(35, 25, 16, 0.45)';
      wCtx.fillRect(x, y, plankW, 1.5);
    }
  }
  // Subtle deck weathering grime
  for (let i = 0; i < 600; i++) {
    wCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(30,22,14,0.04)';
    wCtx.fillRect(Math.random() * 512, Math.random() * 512, 3, 28);
  }
  const woodDeck = finalizeTexture(woodC, 5, 14);

  // 2. Painted Steel Deck (Destroyers / Torpedo Boats)
  const [steelC, sCtx] = createCanvas(256, 256);
  sCtx.fillStyle = '#9aa5b0';
  sCtx.fillRect(0, 0, 256, 256);
  sCtx.strokeStyle = 'rgba(35, 42, 50, 0.35)';
  sCtx.lineWidth = 1.5;
  for (let x = 0; x < 256; x += 32) {
    sCtx.beginPath();
    sCtx.moveTo(x, 0);
    sCtx.lineTo(x, 256);
    sCtx.stroke();
  }
  for (let y = 0; y < 256; y += 32) {
    sCtx.beginPath();
    sCtx.moveTo(0, y);
    sCtx.lineTo(256, y);
    sCtx.stroke();
  }
  const steelDeck = finalizeTexture(steelC, 4, 12);

  // 3. Riveted Steel Hull Plating + Portholes + Waterline Weathering
  const [hullC, hCtx] = createCanvas(512, 256);
  hCtx.fillStyle = '#c8d0d8';
  hCtx.fillRect(0, 0, 512, 256);
  // Horizontal strake plating seams
  for (let y = 0; y < 256; y += 32) {
    const delta = (y % 64 === 0 ? 6 : -6);
    hCtx.fillStyle = `rgb(${198 + delta}, ${205 + delta}, ${212 + delta})`;
    hCtx.fillRect(0, y, 512, 31);
    hCtx.fillStyle = 'rgba(40, 48, 58, 0.32)';
    hCtx.fillRect(0, y + 31, 512, 1.5);
  }
  // Vertical plate butt seams
  for (let x = 0; x < 512; x += 64) {
    hCtx.fillStyle = 'rgba(45, 52, 62, 0.24)';
    hCtx.fillRect(x, 0, 1.5, 256);
  }
  // Two rows of naval portholes (scuttles) along upper hull
  for (let x = 18; x < 512; x += 34) {
    for (const py of [58, 108]) {
      hCtx.fillStyle = 'rgba(18, 24, 30, 0.85)';
      hCtx.beginPath();
      hCtx.arc(x, py, 3.6, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.strokeStyle = 'rgba(235, 242, 248, 0.35)';
      hCtx.lineWidth = 1;
      hCtx.stroke();
    }
  }
  // Subtle salt spray & rust streaks near lower waterline
  const grad = hCtx.createLinearGradient(0, 180, 0, 256);
  grad.addColorStop(0, 'rgba(92, 68, 52, 0)');
  grad.addColorStop(1, 'rgba(72, 54, 42, 0.38)');
  hCtx.fillStyle = grad;
  hCtx.fillRect(0, 180, 512, 76);
  const hullSteel = finalizeTexture(hullC, 4, 1);

  // 4. Armored Superstructure (Bridge Slits, Bulkhead Doors, Louvers)
  const [supC, supCtx] = createCanvas(256, 256);
  supCtx.fillStyle = '#cdd5dd';
  supCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 42) {
    supCtx.fillStyle = 'rgba(30, 38, 46, 0.22)';
    supCtx.fillRect(0, y, 256, 2);
    // Bridge window slits & bulkhead hatches
    for (let x = 14; x < 248; x += 28) {
      supCtx.fillStyle = 'rgba(16, 24, 32, 0.78)';
      supCtx.fillRect(x, y + 12, 14, 7);
    }
  }
  const superStructure = finalizeTexture(supC, 2, 2);

  // 5. Heavy Cast Turret Armor Plate
  const [turC, tCtx] = createCanvas(256, 256);
  tCtx.fillStyle = '#c4ccd4';
  tCtx.fillRect(0, 0, 256, 256);
  tCtx.strokeStyle = 'rgba(32, 38, 45, 0.35)';
  tCtx.lineWidth = 2;
  tCtx.strokeRect(8, 8, 240, 240);
  // Armored rangefinder hatch & bolt dots
  for (let x = 20; x < 240; x += 24) {
    tCtx.fillStyle = 'rgba(40, 48, 55, 0.45)';
    tCtx.fillRect(x, 16, 4, 4);
    tCtx.fillRect(x, 236, 4, 4);
  }
  const turretArmor = finalizeTexture(turC, 1, 1);

  // 6. USN Flight Deck (USS Enterprise CV-6: Blue-Grey stained deck + centerline + elevators + "6")
  const [usC, uCtx] = createCanvas(256, 1024);
  uCtx.fillStyle = '#4e5d6c';
  uCtx.fillRect(0, 0, 256, 1024);
  for (let x = 0; x < 256; x += 8) {
    uCtx.fillStyle = x % 16 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
    uCtx.fillRect(x, 0, 7, 1024);
  }
  // White dashed runway centerline
  uCtx.fillStyle = 'rgba(240, 245, 250, 0.85)';
  for (let y = 70; y < 960; y += 36) {
    uCtx.fillRect(125, y, 6, 22);
  }
  // Deck edge white safety stripes
  uCtx.fillStyle = 'rgba(235, 240, 245, 0.45)';
  uCtx.fillRect(12, 20, 4, 984);
  uCtx.fillRect(240, 20, 4, 984);
  // Three aircraft elevators
  uCtx.strokeStyle = 'rgba(20, 28, 36, 0.75)';
  uCtx.lineWidth = 4;
  for (const ey of [220, 490, 750]) {
    uCtx.strokeRect(86, ey, 84, 72);
  }
  // Bow hull number "6"
  uCtx.fillStyle = 'rgba(245, 248, 252, 0.9)';
  uCtx.font = 'bold 58px sans-serif';
  uCtx.textAlign = 'center';
  uCtx.fillText('6', 128, 125);
  const usnFlightDeck = finalizeTexture(usC, 1, 1);

  // 7. IJN Flight Deck (IJN Akagi: Pale wood deck + Hinomaru red sun disc + centerline + stern stripes)
  const [ijC, iCtx] = createCanvas(256, 1024);
  iCtx.fillStyle = '#b99f77';
  iCtx.fillRect(0, 0, 256, 1024);
  for (let x = 0; x < 256; x += 8) {
    iCtx.fillStyle = x % 16 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(55,38,18,0.08)';
    iCtx.fillRect(x, 0, 7, 1024);
  }
  // White centerline
  iCtx.fillStyle = 'rgba(250, 250, 250, 0.85)';
  for (let y = 190; y < 910; y += 38) {
    iCtx.fillRect(125, y, 6, 24);
  }
  // Iconic bow Hinomaru red sun identification circle!
  iCtx.fillStyle = '#c42b2b';
  iCtx.beginPath();
  iCtx.arc(128, 128, 44, 0, Math.PI * 2);
  iCtx.fill();
  // Elevators
  iCtx.strokeStyle = 'rgba(55, 42, 24, 0.7)';
  iCtx.lineWidth = 4;
  for (const ey of [250, 500, 740]) {
    iCtx.strokeRect(88, ey, 80, 68);
  }
  // Stern red/white landing stripes
  iCtx.fillStyle = '#c42b2b';
  iCtx.fillRect(28, 935, 200, 14);
  iCtx.fillStyle = '#f8fafc';
  iCtx.fillRect(28, 955, 200, 14);
  const ijnFlightDeck = finalizeTexture(ijC, 1, 1);

  cachedTextures = { woodDeck, steelDeck, hullSteel, superStructure, turretArmor, usnFlightDeck, ijnFlightDeck };
  return cachedTextures;
}
