import * as THREE from 'three';
import { IslandSpec, MapConfig } from '../types';

export interface IslandObstacle {
  id: string;
  x: number;
  z: number;
  radius: number;
}

/**
 * Generates realistic 3D sculpted islands, Mount Suribachi volcanic terrain, beaches,
 * and flattened airfield plateaus, with fast analytical `getTerrainHeight(x, z)` queries!
 */
export class IslandTerrainManager {
  private scene: THREE.Scene;
  private root = new THREE.Group();
  private islands: IslandSpec[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.scene.add(this.root);
  }

  public loadMap(map: MapConfig): void {
    this.clear();
    this.islands = map.islands;
    for (const isl of this.islands) {
      this.buildIslandMesh(isl);
    }
  }

  public clear(): void {
    while (this.root.children.length > 0) {
      const child = this.root.children.pop()!;
      this.root.remove(child);
    }
    this.islands = [];
  }

  public getIslandObstacles(): IslandObstacle[] {
    return this.islands.map((i) => ({
      id: i.id,
      x: i.x,
      z: i.z,
      radius: i.avoidRadius,
    }));
  }

  /**
   * Computes exact 3D terrain elevation at world (x, z).
   * Returns < 0 underwater, >= 0 on land.
   */
  public getTerrainHeight(x: number, z: number): number {
    let bestH = -22;

    for (const isl of this.islands) {
      const dxIsl = x - isl.x;
      const dzIsl = z - isl.z;
      const maxCheck = isl.avoidRadius * 1.45;
      if (dxIsl * dxIsl + dzIsl * dzIsl > maxCheck * maxCheck) continue;

      let h = -20;
      for (const pk of isl.peaks) {
        const px = x - (isl.x + pk.dx);
        const pz = z - (isl.z + pk.dz);
        const normSq = (px * px) / (pk.radiusX * pk.radiusX) + (pz * pz) / (pk.radiusZ * pk.radiusZ);
        if (normSq < 2.6) {
          const contrib = pk.height * Math.exp(-normSq * 1.45);
          // Smooth union of overlapping volcanic cones/plateaus
          h = Math.max(h, -18 + contrib + (h > -16 ? Math.min(contrib, h + 18) * 0.22 : 0));
        }
      }

      // Subtle deterministic volcanic ridge micro-detail
      if (h > -8) {
        const detail =
          Math.sin(x * 0.025 + z * 0.019) * 2.2 +
          Math.cos(x * 0.055 - z * 0.048) * 1.1;
        h += detail * THREE.MathUtils.clamp((h + 8) / 25, 0, 1);
      }

      // Flatten plateaus smoothly around ALL island airfields so concrete runways lie flat!
      const allAfs = [...(isl.airfield ? [isl.airfield] : []), ...(isl.airfields ?? [])];
      for (const af of allAfs) {
        const ax = x - af.x;
        const az = z - af.z;
        const cos = Math.cos(-af.heading);
        const sin = Math.sin(-af.heading);
        const lx = ax * cos - az * sin;
        const lz = ax * sin + az * cos;
        const halfW = 62;
        const halfL = af.length * 0.62;
        const edgeDist = Math.max(Math.abs(lx) - halfW, Math.abs(lz) - halfL);
        if (edgeDist < 95) {
          const blend = 1 - THREE.MathUtils.clamp(edgeDist / 95, 0, 1);
          const smooth = blend * blend * (3 - 2 * blend);
          h = THREE.MathUtils.lerp(h, 34, smooth);
        }
      }

      if (h > bestH) bestH = h;
    }

    return bestH;
  }

  public isLand(x: number, z: number): boolean {
    return this.getTerrainHeight(x, z) >= 0.2;
  }

  private buildIslandMesh(isl: IslandSpec): void {
    const size = isl.avoidRadius * 2.45;
    const segs = 120;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const col = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const wx = isl.x + lx;
      const wz = isl.z + lz;
      const h = this.getTerrainHeight(wx, wz);
      pos.setY(i, h);

      // Biome-authentic vertex coloring by elevation!
      if (isl.biome === 'volcanic_black') {
        // Iwo Jima: Dark volcanic black-sand beaches, charcoal ash slopes, scorched basalt Mount Suribachi
        if (h < 0.8) {
          col.setHex(0x1f2428); // Wet black volcanic shoal
        } else if (h < 7.5) {
          col.setHex(0x3a3733); // Volcanic black-grey landing beach sand
        } else if (h < 32) {
          col.setHex(0x524c42); // Ash plateau & sparse scrub
        } else if (h < 85) {
          col.setHex(0x4c523b); // Scorched scrub & volcanic slopes
        } else {
          col.setHex(0x3c3a39); // Mount Suribachi basalt peak!
        }
      } else if (isl.biome === 'tropical') {
        if (h < 0.8) {
          col.setHex(0x3d7b7a); // Shallow turquoise coral shelf
        } else if (h < 6.5) {
          col.setHex(0xd6c398); // Golden sandy beach
        } else if (h < 45) {
          col.setHex(0x3e6b35); // Lush tropical jungle
        } else {
          col.setHex(0x545e4a); // Volcanic ridge rock
        }
      } else {
        // Rocky strait fortress
        if (h < 1.2) {
          col.setHex(0x4c5257);
        } else if (h < 10) {
          col.setHex(0x7c7669);
        } else if (h < 50) {
          col.setHex(0x535e47);
        } else {
          col.setHex(0x5e6266);
        }
      }

      // Subtle per-vertex natural tone jitter
      const jitter = (Math.sin(wx * 0.13) * Math.cos(wz * 0.11)) * 0.04;
      colors[i * 3] = THREE.MathUtils.clamp(col.r + jitter, 0, 1);
      colors[i * 3 + 1] = THREE.MathUtils.clamp(col.g + jitter, 0, 1);
      colors[i * 3 + 2] = THREE.MathUtils.clamp(col.b + jitter, 0, 1);
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.04,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(isl.x, 0, isl.z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    this.root.add(mesh);

    // Build visual Airfield Runway, Hangars & Control Tower for all airfields on island
    const allAfs = [...(isl.airfield ? [isl.airfield] : []), ...(isl.airfields ?? [])];
    for (const af of allAfs) {
      this.buildAirfieldVisual(af);
    }
  }

  private buildAirfieldVisual(af: NonNullable<IslandSpec['airfield']>): void {
    const g = new THREE.Group();
    const groundY = this.getTerrainHeight(af.x, af.z);
    g.position.set(af.x, groundY + 0.6, af.z);
    g.rotation.y = af.heading;

    // Concrete / compacted ash runway strip
    const runway = new THREE.Mesh(
      new THREE.BoxGeometry(36, 1.2, af.length),
      new THREE.MeshStandardMaterial({ color: 0x3f4348, roughness: 0.9 })
    );
    runway.receiveShadow = true;
    g.add(runway);

    // White painted centerline dashes
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    for (let z = -af.length * 0.44; z <= af.length * 0.44; z += 24) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 12), stripeMat);
      dash.position.set(0, 0.68, z);
      g.add(dash);
    }

    // Airfield Hangars & Control Tower alongside runway
    const hangarMat = new THREE.MeshStandardMaterial({ color: 0x5c6358, roughness: 0.8 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2c3036, roughness: 0.7 });
    for (const hz of [-45, 35]) {
      const hangar = new THREE.Mesh(new THREE.BoxGeometry(24, 10, 32), hangarMat);
      hangar.position.set(34, 5, hz);
      hangar.castShadow = true;
      g.add(hangar);
    }
    const tower = new THREE.Mesh(new THREE.BoxGeometry(9, 18, 9), hangarMat);
    tower.position.set(32, 9, -5);
    tower.castShadow = true;
    g.add(tower);
    const towerCab = new THREE.Mesh(new THREE.BoxGeometry(11, 4, 11), darkMat);
    towerCab.position.set(32, 18.5, -5);
    g.add(towerCab);

    this.root.add(g);
  }
}
