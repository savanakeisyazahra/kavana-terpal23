import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  PondHandle,
  createRectangularPond,
  createTarpaulinPond,
} from './pondBuilder';
import { createStudioTextureBundle } from './pondTextures';

export interface NarrationSegment {
  id: string;
  startMs: number;
  endMs: number;
  label: string;
  narrationText: string;
}

export const COMMERCIAL_DURATION_MS = 35000;

export const NARRATION_SEGMENTS: NarrationSegment[] = [
  {
    id: 'seg-identitas',
    startMs: 0,
    endMs: 5500,
    label: 'Identitas Kavana Terpal',
    narrationText:
      'Selamat datang di Kavana Terpal Sukoharjo, spesialis kolam terpal berkualitas tinggi.',
  },
  {
    id: 'seg-perakitan',
    startMs: 5500,
    endMs: 12000,
    label: 'Proses Perakitan Struktur',
    narrationText:
      'Setiap kolam dirakit presisi dari saluran pembuangan, karpet talang, hingga rangka wiremesh galvanis.',
  },
  {
    id: 'seg-material-press',
    startMs: 12000,
    endMs: 17500,
    label: 'Bahan & Sambungan Press',
    narrationText:
      'Lapisan terpal Orchid dan Korea disatukan mesin press pemanas ganda agar anti bocor.',
  },
  {
    id: 'seg-ragam-ukuran',
    startMs: 17500,
    endMs: 23000,
    label: 'Variasi Ukuran Lengkap',
    narrationText:
      'Tersedia lengkap ukuran bulat D1 hingga D5 serta kolam kotak sesuai kebutuhan lahan.',
  },
  {
    id: 'seg-uji-air-ikan',
    startMs: 23000,
    endMs: 29500,
    label: 'Kesiapan Air & Budidaya',
    narrationText:
      'Mampu menampung air penuh dengan stabil dan aman untuk pertumbuhan ikan air tawar.',
  },
  {
    id: 'seg-kontak-resmi',
    startMs: 29500,
    endMs: 35000,
    label: 'Pemesanan & Garansi Resmi',
    narrationText:
      'Pesan sekarang melalui WhatsApp resmi Kavana Terpal, siap kirim dan bergaransi.',
  },
];

export interface DirectorCallbacks {
  onFrameUpdate: (timeMs: number, segmentIndex: number) => void;
  onWebGLUnavailable: () => void;
}

const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function afterDraw(renderer: THREE.WebGLRenderer, cb: () => void) {
  const gl = renderer.getContext();
  if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (sync) {
      gl.flush();
      const poll = () => {
        if (gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED) {
          gl.deleteSync(sync);
          cb();
        } else {
          setTimeout(poll, 12);
        }
      };
      setTimeout(poll, 12);
      return;
    }
  }
  setTimeout(cb, 80);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function getSegmentIndexAtMs(ms: number): number {
  const w = ((ms % COMMERCIAL_DURATION_MS) + COMMERCIAL_DURATION_MS) % COMMERCIAL_DURATION_MS;
  for (let i = 0; i < NARRATION_SEGMENTS.length; i++) {
    if (w >= NARRATION_SEGMENTS[i].startMs && w < NARRATION_SEGMENTS[i].endMs) {
      return i;
    }
  }
  return NARRATION_SEGMENTS.length - 1;
}

export class CommercialDirector {
  private container: HTMLElement;
  private callbacks: DirectorCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private textureBundle!: ReturnType<typeof createStudioTextureBundle>;

  // Continuous single-take camera spline
  private posCurve!: THREE.CatmullRomCurve3;
  private targetCurve!: THREE.CatmullRomCurve3;

  // Unified studio world actors
  private waveMesh!: THREE.Mesh;
  private waveBaseY!: Float32Array;
  private heroPond!: PondHandle;
  private showcasePonds: PondHandle[] = [];
  private keyLight!: THREE.DirectionalLight;

  // Runtime state
  private isSoftwareGl = false;
  private isPlaying = true;
  private reducedMotion = false;
  private currentMs = 0;
  private lastTickPerf = 0;
  private disposed = false;
  private contextLost = false;
  private rafId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private softLoopActive = false;

  constructor(
    container: HTMLElement,
    callbacks: DirectorCallbacks,
    initialPlaying: boolean,
    reducedMotion: boolean
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.isPlaying = initialPlaying && !reducedMotion;
    this.reducedMotion = reducedMotion;

    this.init();
  }

  private init() {
    this.isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      this.callbacks.onWebGLUnavailable();
      return;
    }

    this.renderer = renderer;
    const width = Math.max(320, this.container.clientWidth || 960);
    const height = Math.max(180, this.container.clientHeight || 540);

    renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = !this.isSoftwareGl;
    if (!this.isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    this.container.replaceChildren(renderer.domElement);

    renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored, false);

    // Scene & Camera
    this.scene = new THREE.Scene();
    const bgColor = new THREE.Color(0xeef6ff);
    this.scene.background = bgColor;
    this.scene.fog = new THREE.Fog(0xeef6ff, 12.0, 26);

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.08, 60);

    // Continuous unbroken single-take Steadicam spline (0s -> 35s)
    this.posCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.35, 1.18, 6.2),   // 0s: Over opening blue waves
        new THREE.Vector3(0.55, 2.08, 4.55),   // ~4.5s: Rising smoothly toward studio stage
        new THREE.Vector3(2.45, 1.92, 3.35),   // ~9.5s: Orbiting as pond assembles piece by piece
        new THREE.Vector3(1.42, 0.68, 1.38),   // ~13.8s: Pushing in close to welded seam & tarp weave
        new THREE.Vector3(1.56, 1.04, 1.24),   // ~16.5s: Gliding up to brass grommets & rope hem
        new THREE.Vector3(-1.45, 2.85, 6.5),   // ~20.2s: Pulling smoothly back across full pond lineup
        new THREE.Vector3(-3.05, 2.55, 5.25),  // ~23.2s: Sweeping left wing sizes & rectangular pond
        new THREE.Vector3(0.65, 2.48, 3.15),   // ~27.0s: Returning over Hero D3 as water fills & fish swim
        new THREE.Vector3(1.42, 2.15, 3.85),   // ~30.8s: Smooth orbit over shimmering fish pond
        new THREE.Vector3(1.55, 1.92, 4.75),   // 35.0s: Clean hero shot with right negative space
      ],
      false,
      'catmullrom',
      0.45
    );

    this.targetCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.0, 0.36, 0.0),
        new THREE.Vector3(0.0, 0.52, 0.0),
        new THREE.Vector3(0.0, 0.54, 0.0),
        new THREE.Vector3(0.99, 0.58, 0.99),
        new THREE.Vector3(1.01, 0.90, 0.97),
        new THREE.Vector3(-2.05, 0.46, 0.25),
        new THREE.Vector3(-1.35, 0.50, 0.12),
        new THREE.Vector3(0.0, 0.64, 0.0),
        new THREE.Vector3(0.45, 0.58, 0.0),
        new THREE.Vector3(1.12, 0.56, 0.0),
      ],
      false,
      'catmullrom',
      0.45
    );

    // PMREM Studio Reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xf8fbff, 0xbfdbfe, 0.92);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight(0xfffcf5, 1.95);
    this.keyLight.position.set(5.2, 7.6, 5.8);
    if (!this.isSoftwareGl) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(2048, 2048);
      this.keyLight.shadow.camera.near = 1;
      this.keyLight.shadow.camera.far = 24;
      this.keyLight.shadow.camera.left = -7.5;
      this.keyLight.shadow.camera.right = 5.5;
      this.keyLight.shadow.camera.top = 5.5;
      this.keyLight.shadow.camera.bottom = -5.5;
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.05);
    rimLight.position.set(-5.5, 4.4, -4.8);
    this.scene.add(rimLight);

    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const overheadSoftbox = new THREE.RectAreaLight(0xffffff, 2.35, 8.5, 3.5);
      overheadSoftbox.position.set(-1.0, 5.6, 0.8);
      overheadSoftbox.lookAt(-1.0, 0.5, 0);
      this.scene.add(overheadSoftbox);
    }

    // Textures & Studio Floor
    this.textureBundle = createStudioTextureBundle(renderer);

    const studioFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(44, 44),
      new THREE.MeshStandardMaterial({
        color: 0xf4f9ff,
        roughness: 0.78,
        metalness: 0.02,
      })
    );
    studioFloor.rotation.x = -Math.PI / 2;
    studioFloor.receiveShadow = !this.isSoftwareGl;
    this.scene.add(studioFloor);

    const cycGeo = new THREE.CylinderGeometry(
      14.5,
      14.5,
      9.0,
      48,
      1,
      true,
      Math.PI * 0.65,
      Math.PI * 0.7
    );
    const cycMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.BackSide,
    });
    const cycloramaBackdrop = new THREE.Mesh(cycGeo, cycMat);
    cycloramaBackdrop.position.set(-1.2, 4.4, 0);
    this.scene.add(cycloramaBackdrop);

    // Foreground Corporate Blue Sculpted Studio Waves (settles seamlessly below floor after intro)
    const waveSegX = this.isSoftwareGl ? 64 : 112;
    const waveSegZ = this.isSoftwareGl ? 32 : 56;
    const waveGeo = new THREE.PlaneGeometry(24, 12, waveSegX, waveSegZ);
    waveGeo.rotateX(-Math.PI / 2);

    const posAttr = waveGeo.attributes.position as THREE.BufferAttribute;
    this.waveBaseY = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) {
      this.waveBaseY[i] = posAttr.getY(i);
    }

    const waveMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      emissive: 0x062a56,
      emissiveIntensity: 0.16,
      normalMap: this.textureBundle.waterNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.09,
      metalness: 0.05,
      ior: 1.333,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.9,
    });

    this.waveMesh = new THREE.Mesh(waveGeo, waveMat);
    this.waveMesh.position.set(0, 0.28, 3.2);
    this.scene.add(this.waveMesh);

    // Centerpiece Hero KAVANA D3 Pond at (0, 0, 0)
    this.heroPond = createTarpaulinPond(this.textureBundle, {
      radius: 1.42,
      height: 1.02,
      withFrame: true,
      withSeamCloseUpStrip: true,
      highDetailWater: !this.isSoftwareGl,
      enableFish: true,
      isSoftwareGl: this.isSoftwareGl,
    });
    this.scene.add(this.heroPond.root);

    // Companion Multi-Size Studio Lineup arranged permanently in the left studio wing
    // (out of frame during macro/hero close-up, seamlessly revealed during the pull-back sweep!)
    const lineupSpecs = [
      { radius: 0.88, height: 0.92, x: -2.65, z: 0.35, withFrame: true, water: 0.82 },
      { radius: 0.54, height: 0.52, x: -4.15, z: 0.85, withFrame: true, water: 0.78 },
      { radius: 0.75, height: 0.62, x: -3.45, z: -1.15, withFrame: false, water: 0.75 },
    ];
    lineupSpecs.forEach((spec) => {
      const p = createTarpaulinPond(this.textureBundle, {
        radius: spec.radius,
        height: spec.height,
        withFrame: spec.withFrame,
        withSeamCloseUpStrip: false,
        highDetailWater: false,
        enableFish: false,
        isSoftwareGl: this.isSoftwareGl,
      });
      p.root.position.set(spec.x, 0, spec.z);
      p.setAssemblyProgress(1, 1, 1, 1, 1);
      p.setWaterFill(spec.water, 0, 0.008);
      this.showcasePonds.push(p);
      this.scene.add(p.root);
    });

    const rectPond = createRectangularPond(
      this.textureBundle,
      1.85,
      0.56,
      1.05,
      this.isSoftwareGl
    );
    rectPond.position.set(-5.35, 0, 0.15);
    rectPond.rotation.y = 0.24;
    this.scene.add(rectPond);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.container);
    }

    this.applyTimelineState(this.currentMs);
    this.renderFrame();
    this.startLoop();
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
    this.stopLoop();
  };

  private handleContextRestored = () => {
    this.contextLost = false;
    this.applyTimelineState(this.currentMs);
    this.renderFrame();
    this.startLoop();
  };

  private handleResize() {
    if (this.disposed || !this.renderer) return;
    const width = Math.max(320, this.container.clientWidth || 960);
    const height = Math.max(180, this.container.clientHeight || 540);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.renderFrame();
  }

  private updateWaves(elapsedSec: number, waveStrength: number, partingAmt: number) {
    const pos = this.waveMesh.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const swell =
        Math.sin(x * 0.62 - elapsedSec * 2.15) * 0.24 +
        Math.cos(z * 0.78 + elapsedSec * 1.65) * 0.16 +
        Math.sin((x + z) * 1.15 - elapsedSec * 2.7) * 0.08;

      const centerDist = Math.abs(x);
      const mask = Math.max(0, 1 - partingAmt * Math.exp(-centerDist * 0.45));
      pos.setY(i, this.waveBaseY[i] + swell * mask * waveStrength - (1 - mask) * 0.45);
    }
    pos.needsUpdate = true;
    this.waveMesh.geometry.computeVertexNormals();
    this.textureBundle.waterNormal.offset.x = (elapsedSec * 0.04) % 1;
    this.textureBundle.waterNormal.offset.y = (elapsedSec * 0.025) % 1;
  }

  private applyTimelineState(ms: number) {
    const wrappedMs = ((ms % COMMERCIAL_DURATION_MS) + COMMERCIAL_DURATION_MS) % COMMERCIAL_DURATION_MS;
    const elapsedSec = wrappedMs / 1000;
    const u = clamp01(wrappedMs / COMMERCIAL_DURATION_MS);
    const segmentIndex = getSegmentIndexAtMs(wrappedMs);

    // 1. Continuous camera trajectory along the unbroken 35s spline
    this.posCurve.getPoint(u, _camPos);
    this.targetCurve.getPoint(u, _camTarget);
    this.camera.position.copy(_camPos);
    this.camera.lookAt(_camTarget);

    // 2. Foreground opening waves smoothly part & recede beneath studio floor by ~6.5s
    const waveMat = this.waveMesh.material as THREE.MeshPhysicalMaterial;
    const wavePart = easeInOutCubic((elapsedSec - 2.4) / 3.8);
    const waveDrop = easeInOutCubic((elapsedSec - 4.2) / 2.6);
    if (elapsedSec < 7.2) {
      this.waveMesh.visible = true;
      this.waveMesh.position.y = 0.28 - waveDrop * 0.65;
      waveMat.opacity = Math.max(0.01, 0.9 * (1 - waveDrop));
      this.updateWaves(elapsedSec, 1.0 - waveDrop * 0.6, wavePart);
    } else {
      this.waveMesh.visible = false;
    }

    // 3. Hero pond piece-by-piece assembly runs continuously from 3.5s -> 11.8s
    const padP = clamp01((elapsedSec - 3.2) / 2.0);
    const talangP = clamp01((elapsedSec - 5.2) / 2.2);
    const cageP = clamp01((elapsedSec - 6.8) / 2.2);
    const tarpP = clamp01((elapsedSec - 8.4) / 2.2);
    const rimP = clamp01((elapsedSec - 10.0) / 1.8);
    this.heroPond.setAssemblyProgress(padP, talangP, cageP, tarpP, rimP);

    // 4. Water fills Hero D3 smoothly from 23.2s -> 27.6s, and fish swim naturally from 25.5s -> 35.0s
    const fillLevel = easeOutCubic((elapsedSec - 23.2) / 4.4);
    const fishAppear = clamp01((elapsedSec - 25.5) / 2.5);
    const waveAmp = 0.014 + (1 - fillLevel) * 0.01;
    this.heroPond.setWaterFill(fillLevel, elapsedSec, waveAmp);
    this.heroPond.updateFish(elapsedSec, fishAppear);

    // 5. Companion lineup ponds stay gently rippled at all times
    this.showcasePonds.forEach((p, idx) => {
      p.setWaterFill(0.76 + (idx % 2) * 0.08, elapsedSec + idx * 0.6, 0.008);
    });

    this.callbacks.onFrameUpdate(wrappedMs, segmentIndex);
  }

  private renderFrame() {
    if (this.disposed || this.contextLost || !this.renderer) return;
    this.renderer.render(this.scene, this.camera);
  }

  private startLoop() {
    if (this.disposed || this.contextLost || !this.renderer) return;
    this.lastTickPerf = performance.now();

    if (this.isSoftwareGl) {
      if (this.softLoopActive) return;
      this.softLoopActive = true;
      const stepSoftware = () => {
        if (this.disposed || this.contextLost || !this.softLoopActive) return;
        const now = performance.now();
        const dt = Math.min(120, Math.max(0, now - this.lastTickPerf));
        this.lastTickPerf = now;

        if (this.isPlaying && !this.reducedMotion) {
          this.currentMs = (this.currentMs + dt) % COMMERCIAL_DURATION_MS;
        }
        this.applyTimelineState(this.currentMs);
        this.renderFrame();
        afterDraw(this.renderer, stepSoftware);
      };
      afterDraw(this.renderer, stepSoftware);
    } else {
      if (this.rafId !== null) return;
      const stepRaf = (now: number) => {
        if (this.disposed || this.contextLost) return;
        const dt = Math.min(80, Math.max(0, now - this.lastTickPerf));
        this.lastTickPerf = now;

        if (this.isPlaying && !this.reducedMotion) {
          this.currentMs = (this.currentMs + dt) % COMMERCIAL_DURATION_MS;
        }
        this.applyTimelineState(this.currentMs);
        this.renderFrame();
        this.rafId = window.requestAnimationFrame(stepRaf);
      };
      this.rafId = window.requestAnimationFrame(stepRaf);
    }
  }

  private stopLoop() {
    this.softLoopActive = false;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public setPlaying(playing: boolean) {
    this.isPlaying = playing && !this.reducedMotion;
  }

  public seekToMs(ms: number) {
    const clamped = Math.max(0, Math.min(COMMERCIAL_DURATION_MS - 10, ms));
    this.currentMs = clamped;
    this.applyTimelineState(this.currentMs);
    this.renderFrame();
  }

  public getCurrentMs(): number {
    return this.currentMs;
  }

  public dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.stopLoop();

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    if (this.renderer) {
      this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
      this.renderer.domElement.removeEventListener(
        'webglcontextrestored',
        this.handleContextRestored
      );
    }

    if (this.scene) {
      this.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) {
          mesh.geometry.dispose();
        }
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
    }

    if (this.textureBundle) {
      this.textureBundle.dispose();
    }
    if (this.envRT) {
      this.envRT.dispose();
      this.envRT = null;
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}
