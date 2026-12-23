import * as THREE from 'three';
import { OceanBathymetryPayload } from './IslandTerrain';

export class OceanEnvironment {
  public readonly oceanMesh: THREE.Mesh;
  public readonly skyMesh: THREE.Mesh;
  public readonly sunDirection = new THREE.Vector3(0.55, 0.28, -0.78).normalize();

  private fallbackBathymetryTex: THREE.DataTexture;
  private activeBathymetryTex: THREE.DataTexture | null = null;

  private oceanUniforms: {
    uTime: { value: number };
    uSunDir: { value: THREE.Vector3 };
    uSunColor: { value: THREE.Color };
    uSkyColor: { value: THREE.Color };
    uDeepColor: { value: THREE.Color };
    uShallowColor: { value: THREE.Color };
    uFogColor: { value: THREE.Color };
    uFogDensity: { value: number };
    uBathymetryMap: { value: THREE.DataTexture };
    uBathymetryBounds: { value: THREE.Vector4 };
    uHasBathymetry: { value: number };
  };

  constructor(scene: THREE.Scene) {
    const fogColor = new THREE.Color(0x9fb5c8);
    scene.fog = new THREE.FogExp2(fogColor.getHex(), 0.000052);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xcbe2f5, 0x162b3d, 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    sunLight.position.copy(this.sunDirection).multiplyScalar(2500);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 200;
    sunLight.shadow.camera.far = 5500;
    const d = 1600;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // Subtle cool rim/fill light from opposite side
    const fillLight = new THREE.DirectionalLight(0x7aa6cc, 0.55);
    fillLight.position.set(-1200, 600, 1400);
    scene.add(fillLight);

    // Sky Dome
    const skyGeo = new THREE.SphereGeometry(34000, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uSunDir: { value: this.sunDirection.clone() },
        uTopColor: { value: new THREE.Color(0x2d537a) },
        uMidColor: { value: new THREE.Color(0x6e92b0) },
        uHorizonColor: { value: fogColor.clone() },
        uSunColor: { value: new THREE.Color(0xffeed4) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunColor;
        varying vec3 vWorldPos;

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.22, h));
          sky = mix(sky, uTopColor, smoothstep(0.18, 0.75, h));

          float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
          sky += uSunColor * pow(sunAmt, 14.0) * 0.35;
          sky += uSunColor * smoothstep(0.997, 0.9994, sunAmt) * 1.4;

          // Subtle overcast cloud bands
          float cloud = sin(dir.x * 7.0 + dir.z * 5.0) * cos(dir.z * 9.0 - dir.x * 4.0);
          float cloudMask = smoothstep(0.04, 0.35, h) * (1.0 - smoothstep(0.45, 0.9, h));
          sky = mix(sky, vec3(0.78, 0.84, 0.90), clamp(cloud * 0.5 + 0.5, 0.0, 1.0) * cloudMask * 0.22);

          gl_FragColor = vec4(sky, 1.0);
        }
      `,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    scene.add(this.skyMesh);

    // Ocean Surface (expanded for large Carrier / Fleet / Massive Island theater!)
    const oceanGeo = new THREE.PlaneGeometry(46000, 46000, 220, 220);
    oceanGeo.rotateX(-Math.PI / 2);

    this.fallbackBathymetryTex = new THREE.DataTexture(new Uint8Array([0, 0, 128, 255]), 1, 1, THREE.RGBAFormat);
    this.fallbackBathymetryTex.needsUpdate = true;

    this.oceanUniforms = {
      uTime: { value: 0 },
      uSunDir: { value: this.sunDirection.clone() },
      uSunColor: { value: new THREE.Color(0xfff0d6) },
      uSkyColor: { value: new THREE.Color(0x7ca2c2) },
      uDeepColor: { value: new THREE.Color(0x0b2238) },
      uShallowColor: { value: new THREE.Color(0x184361) },
      uFogColor: { value: fogColor.clone() },
      uFogDensity: { value: 0.000052 },
      uBathymetryMap: { value: this.fallbackBathymetryTex },
      uBathymetryBounds: { value: new THREE.Vector4(0, 0, 1, 1) },
      uHasBathymetry: { value: 0 },
    };

    const oceanMat = new THREE.ShaderMaterial({
      uniforms: this.oceanUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying float vWaveHeight;

        float wave(vec2 p, float t) {
          float h = 0.0;
          h += sin(p.x * 0.017 + p.y * 0.011 + t * 1.15) * 1.15;
          h += sin(p.x * -0.024 + p.y * 0.019 + t * 1.45) * 0.72;
          h += sin(p.x * 0.009 - p.y * 0.031 + t * 0.92) * 0.55;
          h += cos(p.x * 0.048 + p.y * 0.041 - t * 2.05) * 0.24;
          return h;
        }

        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          float h = wave(wp.xz, uTime);
          wp.y += h;
          vWorldPos = wp.xyz;
          vWaveHeight = h;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uSkyColor;
        uniform vec3 uDeepColor;
        uniform vec3 uShallowColor;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        uniform sampler2D uBathymetryMap;
        uniform vec4 uBathymetryBounds;
        uniform float uHasBathymetry;

        varying vec3 vWorldPos;
        varying float vWaveHeight;

        float oHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float oNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(oHash(i), oHash(i + vec2(1.0, 0.0)), u.x),
            mix(oHash(i + vec2(0.0, 1.0)), oHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        vec3 getNormal(vec2 p, float t) {
          float eps = 1.6;
          float hL =
            sin((p.x - eps) * 0.017 + p.y * 0.011 + t * 1.15) * 1.15 +
            sin((p.x - eps) * -0.024 + p.y * 0.019 + t * 1.45) * 0.72 +
            sin((p.x - eps) * 0.009 - p.y * 0.031 + t * 0.92) * 0.55 +
            cos((p.x - eps) * 0.048 + p.y * 0.041 - t * 2.05) * 0.24 +
            sin((p.x - eps) * 0.14 + p.y * 0.11 + t * 2.8) * 0.12;
          float hR =
            sin((p.x + eps) * 0.017 + p.y * 0.011 + t * 1.15) * 1.15 +
            sin((p.x + eps) * -0.024 + p.y * 0.019 + t * 1.45) * 0.72 +
            sin((p.x + eps) * 0.009 - p.y * 0.031 + t * 0.92) * 0.55 +
            cos((p.x + eps) * 0.048 + p.y * 0.041 - t * 2.05) * 0.24 +
            sin((p.x + eps) * 0.14 + p.y * 0.11 + t * 2.8) * 0.12;
          float hD =
            sin(p.x * 0.017 + (p.y - eps) * 0.011 + t * 1.15) * 1.15 +
            sin(p.x * -0.024 + (p.y - eps) * 0.019 + t * 1.45) * 0.72 +
            sin(p.x * 0.009 - (p.y - eps) * 0.031 + t * 0.92) * 0.55 +
            cos(p.x * 0.048 + (p.y - eps) * 0.041 - t * 2.05) * 0.24 +
            sin(p.x * 0.14 + (p.y - eps) * 0.11 + t * 2.8) * 0.12;
          float hU =
            sin(p.x * 0.017 + (p.y + eps) * 0.011 + t * 1.15) * 1.15 +
            sin(p.x * -0.024 + (p.y + eps) * 0.019 + t * 1.45) * 0.72 +
            sin(p.x * 0.009 - (p.y + eps) * 0.031 + t * 0.92) * 0.55 +
            cos(p.x * 0.048 + (p.y + eps) * 0.041 - t * 2.05) * 0.24 +
            sin(p.x * 0.14 + (p.y + eps) * 0.11 + t * 2.8) * 0.12;
          return normalize(vec3(hL - hR, 2.0 * eps, hD - hU));
        }

        void main() {
          vec3 N = getNormal(vWorldPos.xz, uTime);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(uSunDir);

          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);
          fresnel = clamp(0.06 + fresnel * 0.85, 0.0, 1.0);

          float heightMix = smoothstep(-1.8, 2.1, vWaveHeight);
          vec3 waterColor = mix(uDeepColor, uShallowColor, heightMix * 0.65);

          float shallowFactor = 0.0;
          float reefFactor = 0.0;
          float shoreFoam = 0.0;
          if (uHasBathymetry > 0.5) {
            vec2 buv = (vWorldPos.xz - uBathymetryBounds.xy) * uBathymetryBounds.zw;
            if (buv.x >= 0.0 && buv.x <= 1.0 && buv.y >= 0.0 && buv.y <= 1.0) {
              vec4 bathy = texture2D(uBathymetryMap, buv);
              float bedY = mix(-22.0, 4.0, bathy.r);
              float waterDepth = max(0.0, -bedY);
              float reefMask = bathy.g;
              float biomeT = bathy.b; // 0 = volcanic, 0.5 = rocky, 1.0 = tropical

              // Depth-aware coastal color ramp: deep blue (>6m, including beach approach channels) -> aqua/turquoise shallow & reef
              shallowFactor = 1.0 - smoothstep(0.4, 6.2, waterDepth);
              reefFactor = clamp(reefMask * (1.0 - smoothstep(0.6, 5.2, waterDepth)), 0.0, 1.0);

              float nCoral = oNoise(vWorldPos.xz * 0.038) * 0.65 + oNoise(vWorldPos.xz * 0.12) * 0.35;
              vec3 coastalShallowCol = mix(vec3(0.11, 0.36, 0.44), vec3(0.14, 0.58, 0.62), biomeT);
              vec3 reefTurquoiseCol = mix(vec3(0.15, 0.54, 0.58), vec3(0.16, 0.80, 0.72), biomeT);
              reefTurquoiseCol *= (0.86 + 0.26 * nCoral);

              waterColor = mix(waterColor, coastalShallowCol, shallowFactor * 0.72);
              waterColor = mix(waterColor, reefTurquoiseCol, smoothstep(0.06, 0.65, reefFactor) * 0.86);

              // Subtle animated shoreline surf & reef crest foam
              float surfWave = sin(waterDepth * 2.6 - uTime * 2.3 + nCoral * 3.0) * 0.5 + 0.5;
              float nearShore = (1.0 - smoothstep(0.15, 2.2, waterDepth)) * smoothstep(0.0, 0.12, waterDepth + 0.15);
              float reefCrest = smoothstep(0.52, 0.88, reefFactor * (0.65 + 0.5 * nCoral));
              shoreFoam = clamp(nearShore * (0.45 + 0.45 * surfWave) + reefCrest * 0.38, 0.0, 0.85);
            }
          }

          float diff = max(dot(N, L), 0.0);
          waterColor *= (0.66 + diff * 0.50);

          // Slightly reduce Fresnel sky glare over shallow reefs so turquoise reefs & dark-blue channels stay crystal-clear overhead
          float fresnelAtten = 1.0 - max(shallowFactor * 0.35, reefFactor * 0.52);
          vec3 color = mix(waterColor, uSkyColor, fresnel * 0.72 * fresnelAtten);
          color = mix(color, vec3(0.86, 0.94, 0.96), shoreFoam * 0.52);

          // Sun specular glitter
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), 160.0);
          float broadSpec = pow(max(dot(N, H), 0.0), 22.0);
          color += uSunColor * (spec * 1.5 + broadSpec * 0.14);

          // Subtle whitecaps on high crests
          float crest = smoothstep(1.65, 2.45, vWaveHeight + (1.0 - N.y) * 2.2);
          color = mix(color, vec3(0.84, 0.90, 0.95), crest * 0.35);

          // Exponential squared fog matching Three.js FogExp2
          float dist = length(cameraPosition - vWorldPos);
          float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
          color = mix(color, uFogColor, clamp(fogFactor, 0.0, 1.0));

          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });

    this.oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    this.oceanMesh.receiveShadow = true;
    scene.add(this.oceanMesh);
  }

  public setBathymetry(payload: OceanBathymetryPayload | null): void {
    if (this.activeBathymetryTex && this.activeBathymetryTex !== payload?.texture) {
      this.activeBathymetryTex.dispose();
      this.activeBathymetryTex = null;
    }
    if (!payload) {
      this.oceanUniforms.uBathymetryMap.value = this.fallbackBathymetryTex;
      this.oceanUniforms.uHasBathymetry.value = 0;
      return;
    }
    this.activeBathymetryTex = payload.texture;
    this.oceanUniforms.uBathymetryMap.value = payload.texture;
    this.oceanUniforms.uBathymetryBounds.value.set(
      payload.minX,
      payload.minZ,
      1 / Math.max(1, payload.spanX),
      1 / Math.max(1, payload.spanZ)
    );
    this.oceanUniforms.uHasBathymetry.value = 1;
  }

  public update(time: number, centerPos?: THREE.Vector3): void {
    this.oceanUniforms.uTime.value = time;
    if (centerPos) {
      // Snap ocean grid in coarse steps so vertices don't swim
      const step = 120;
      this.oceanMesh.position.x = Math.round(centerPos.x / step) * step;
      this.oceanMesh.position.z = Math.round(centerPos.z / step) * step;
      this.skyMesh.position.set(centerPos.x, 0, centerPos.z);
    }
  }

  public getWaveHeight(x: number, z: number, t: number): number {
    return (
      Math.sin(x * 0.017 + z * 0.011 + t * 1.15) * 1.15 +
      Math.sin(x * -0.024 + z * 0.019 + t * 1.45) * 0.72 +
      Math.sin(x * 0.009 - z * 0.031 + t * 0.92) * 0.55 +
      Math.cos(x * 0.048 + z * 0.041 - t * 2.05) * 0.24
    );
  }
}
