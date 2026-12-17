import * as THREE from 'three';

export interface TarpTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  macroMap: THREE.CanvasTexture;
  macroNormalMap: THREE.CanvasTexture;
  macroRoughnessMap: THREE.CanvasTexture;
}

export interface TalangTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export interface StudioTextureBundle {
  tarp: TarpTextureSet;
  talang: TalangTextureSet;
  waterNormal: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function heightBufferToNormalCanvas(
  heights: Float32Array,
  size: number,
  strength: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  for (let y = 0; y < size; y++) {
    const yUp = (y - 1 + size) % size;
    const yDown = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xLeft = (x - 1 + size) % size;
      const xRight = (x + 1) % size;

      const hL = heights[y * size + xLeft];
      const hR = heights[y * size + xRight];
      const hU = heights[yUp * size + x];
      const hD = heights[yDown * size + x];

      const dx = (hL - hR) * strength;
      const dy = (hU - hD) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((dx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function createOrchidBlueTarpMaps(
  size: number,
  repeatX: number,
  repeatY: number,
  anisotropy: number,
  includeSeamBand: boolean
): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const heights = new Float32Array(size * size);
  const aImg = aCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const pitch = includeSeamBand ? 8 : 10; // Scrim cross-weave frequency

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const u = x / size;
      const v = y / size;

      // Cross-weave HDPE + thick Orchid PVC coating feel
      const warpPhase = ((x % pitch) / pitch) * Math.PI * 2;
      const weftPhase = ((y % pitch) / pitch) * Math.PI * 2;
      const cellParity = ((Math.floor(x / pitch) + Math.floor(y / pitch)) & 1) === 0;

      const weaveBump = cellParity
        ? Math.sin(warpPhase * 0.5) * 0.35 + Math.cos(weftPhase) * 0.15
        : Math.sin(weftPhase * 0.5) * 0.35 + Math.cos(warpPhase) * 0.15;

      // Subtle PVC coat micro grain (deterministic trig hash)
      const micro =
        Math.sin(x * 0.71 + y * 1.13) * 0.08 +
        Math.cos(x * 1.73 - y * 0.89) * 0.06;

      // Heat-welded double seam ridge along u ~ [0.46..0.54]
      let seamLift = 0;
      let seamShade = 0;
      let seamSmooth = 0;
      if (includeSeamBand) {
        const distFromCenter = Math.abs(u - 0.5);
        if (distFromCenter < 0.055) {
          // Raised double-weld overlap lip
          seamLift = 0.9 * (1 - Math.pow(distFromCenter / 0.055, 4));
          // Two parallel heat-roller pressure tracks
          const trackA = Math.exp(-Math.pow((u - 0.472) / 0.004, 2));
          const trackB = Math.exp(-Math.pow((u - 0.528) / 0.004, 2));
          seamLift -= (trackA + trackB) * 0.35;
          seamShade = (trackA + trackB) * 14 - seamLift * 6;
          seamSmooth = 0.14;
        }
      }

      const h = weaveBump * 0.55 + micro + seamLift;
      heights[y * size + x] = h;

      // Corporate Royal/Ocean Orchid Blue (#08529E -> #0B63BC)
      const tonalShift = Math.sin(v * Math.PI * 2) * 3 + weaveBump * 11 - seamShade;
      const rCol = Math.max(0, Math.min(255, Math.round(9 + tonalShift * 0.35)));
      const gCol = Math.max(0, Math.min(255, Math.round(86 + tonalShift * 0.8)));
      const bCol = Math.max(0, Math.min(255, Math.round(168 + tonalShift * 1.0)));

      aImg.data[idx] = rCol;
      aImg.data[idx + 1] = gCol;
      aImg.data[idx + 2] = bCol;
      aImg.data[idx + 3] = 255;

      // Roughness: satin PVC (0.28..0.44), slightly smoother along thermal press tracks
      const roughVal = Math.max(
        42,
        Math.min(130, Math.round((0.35 - weaveBump * 0.05 - seamSmooth + micro * 0.08) * 255))
      );
      rImg.data[idx] = roughVal;
      rImg.data[idx + 1] = roughVal;
      rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normalCanvas = heightBufferToNormalCanvas(
    heights,
    size,
    includeSeamBand ? 3.4 : 2.1
  );

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = anisotropy;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(repeatX, repeatY);
  normalMap.anisotropy = anisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);
  roughnessMap.anisotropy = anisotropy;

  return { map, normalMap, roughnessMap };
}

function createCorrugatedTalangMaps(anisotropy: number): TalangTextureSet {
  const size = 256;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const heights = new Float32Array(size * size);
  const aImg = aCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      // Vertical corrugated ribs
      const rib = Math.sin((x / size) * Math.PI * 24);
      const grain = Math.sin(x * 1.4 + y * 0.9) * 0.08;
      heights[y * size + x] = rib * 0.8 + grain;

      const base = 28 + rib * 9 + grain * 10;
      aImg.data[idx] = Math.max(12, Math.min(58, Math.round(base * 0.9)));
      aImg.data[idx + 1] = Math.max(16, Math.min(64, Math.round(base * 1.02)));
      aImg.data[idx + 2] = Math.max(22, Math.min(78, Math.round(base * 1.18)));
      aImg.data[idx + 3] = 255;

      const rough = Math.round((0.68 - rib * 0.08) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normalCanvas = heightBufferToNormalCanvas(heights, size, 2.8);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 1);
  map.anisotropy = anisotropy;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(6, 1);
  normalMap.anisotropy = anisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(6, 1);
  roughnessMap.anisotropy = anisotropy;

  return { map, normalMap, roughnessMap };
}

function createWaterNormalTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const heights = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = (y / size) * Math.PI * 2;
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const h =
        Math.sin(u * 3 + v * 2) * 0.35 +
        Math.cos(u * 5 - v * 4) * 0.25 +
        Math.sin(u * 8 + v * 7) * 0.14 +
        Math.cos(u * 2 + v * 6) * 0.2;
      heights[y * size + x] = h;
    }
  }

  const canvas = heightBufferToNormalCanvas(heights, size, 1.8);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = anisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, size * 0.08, cx, cx, size * 0.49);
  grad.addColorStop(0, 'rgba(6, 36, 76, 0.56)');
  grad.addColorStop(0.55, 'rgba(8, 48, 98, 0.32)');
  grad.addColorStop(0.84, 'rgba(14, 74, 140, 0.1)');
  grad.addColorStop(1, 'rgba(14, 74, 140, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStudioTextureBundle(renderer: THREE.WebGLRenderer): StudioTextureBundle {
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const standardTarp = createOrchidBlueTarpMaps(512, 8, 2, anisotropy, false);
  const macroTarp = createOrchidBlueTarpMaps(512, 1, 1, anisotropy, true);
  const talang = createCorrugatedTalangMaps(anisotropy);
  const waterNormal = createWaterNormalTexture(anisotropy);
  const contactShadow = createContactShadowTexture();

  return {
    tarp: {
      map: standardTarp.map,
      normalMap: standardTarp.normalMap,
      roughnessMap: standardTarp.roughnessMap,
      macroMap: macroTarp.map,
      macroNormalMap: macroTarp.normalMap,
      macroRoughnessMap: macroTarp.roughnessMap,
    },
    talang,
    waterNormal,
    contactShadow,
    dispose: () => {
      standardTarp.map.dispose();
      standardTarp.normalMap.dispose();
      standardTarp.roughnessMap.dispose();
      macroTarp.map.dispose();
      macroTarp.normalMap.dispose();
      macroTarp.roughnessMap.dispose();
      talang.map.dispose();
      talang.normalMap.dispose();
      talang.roughnessMap.dispose();
      waterNormal.dispose();
      contactShadow.dispose();
    },
  };
}
