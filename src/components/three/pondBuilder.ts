import * as THREE from 'three';
import { StudioTextureBundle } from './pondTextures';

export interface PondAssemblyOptions {
  radius: number;
  height: number;
  withFrame?: boolean;
  withSeamCloseUpStrip?: boolean;
  highDetailWater?: boolean;
  enableFish?: boolean;
  isSoftwareGl?: boolean;
}

export interface ArticulatedFish {
  root: THREE.Group;
  tailPivot: THREE.Group;
  leftFin: THREE.Mesh;
  rightFin: THREE.Mesh;
  orbitRadius: number;
  orbitSpeed: number;
  phaseOffset: number;
  baseDepthY: number;
  figure8Amp: number;
}

export interface WaterShaderHandle {
  uTime: { value: number };
  uAmp: { value: number };
}

export interface PondHandle {
  root: THREE.Group;
  padGroup: THREE.Group;
  talangGroup: THREE.Group;
  cageGroup: THREE.Group;
  tarpGroup: THREE.Group;
  rimGroup: THREE.Group;
  waterGroup: THREE.Group;
  waterColumn: THREE.Mesh;
  waterSurface: THREE.Mesh;
  waterShaderHandle: WaterShaderHandle | null;
  causticFloor: THREE.Mesh;
  fishes: ArticulatedFish[];
  radius: number;
  height: number;
  setAssemblyProgress: (
    padP: number,
    talangP: number,
    cageP: number,
    tarpP: number,
    rimP: number
  ) => void;
  setWaterFill: (level: number, elapsedSec: number, waveAmp?: number) => void;
  updateFish: (elapsedSec: number, visibleRatio: number) => void;
}

const _fishPos = new THREE.Vector3();
const _fishNext = new THREE.Vector3();

function attachWaveShader(
  material: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial,
  baseAmp: number
): WaterShaderHandle {
  const handle: WaterShaderHandle = {
    uTime: { value: 0 },
    uAmp: { value: baseAmp },
  };

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = handle.uTime;
    shader.uniforms.uAmp = handle.uAmp;

    shader.vertexShader =
      'uniform float uTime;\nuniform float uAmp;\n' + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      float rDist = length(transformed.xy);
      float ripple1 = sin(rDist * 7.5 - uTime * 2.8) * 0.55;
      float ripple2 = sin(transformed.x * 5.2 + transformed.y * 4.1 + uTime * 2.1) * 0.35;
      float ripple3 = cos(transformed.x * 9.0 - transformed.y * 6.5 - uTime * 3.1) * 0.18;
      transformed.z += (ripple1 + ripple2 + ripple3) * uAmp;
      `
    );
  };
  material.customProgramCacheKey = () => 'kavana_water_wave_v1';

  return handle;
}

function createArticulatedFish(
  bodyColor: number,
  finColor: number,
  scale = 1
): ArticulatedFish {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  // Streamlined fish body via LatheGeometry rotated along X axis
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.13), // snout tip
    new THREE.Vector2(0.022, 0.105),
    new THREE.Vector2(0.036, 0.055),
    new THREE.Vector2(0.038, 0.0), // widest torso
    new THREE.Vector2(0.03, -0.055),
    new THREE.Vector2(0.017, -0.105),
    new THREE.Vector2(0.008, -0.145), // tail peduncle
  ];
  const bodyGeo = new THREE.LatheGeometry(points, 16);
  bodyGeo.rotateZ(-Math.PI / 2); // now +X is nose, -X is tail
  bodyGeo.scale(1.0, 1.25, 0.72); // laterally compressed realistic profile

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: bodyColor,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });

  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = false;
  root.add(bodyMesh);

  const finMat = new THREE.MeshStandardMaterial({
    color: finColor,
    roughness: 0.38,
    metalness: 0.05,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });

  // Dorsal fin
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0.03, 0.036);
  dorsalShape.quadraticCurveTo(-0.01, 0.088, -0.08, 0.048);
  dorsalShape.lineTo(-0.07, 0.026);
  dorsalShape.closePath();
  const dorsalGeo = new THREE.ShapeGeometry(dorsalShape);
  const dorsalMesh = new THREE.Mesh(dorsalGeo, finMat);
  root.add(dorsalMesh);

  // Articulated caudal tail pivot
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.14, 0, 0);
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0.008);
  tailShape.lineTo(-0.072, 0.048);
  tailShape.quadraticCurveTo(-0.052, 0, -0.072, -0.048);
  tailShape.lineTo(0, -0.008);
  tailShape.closePath();
  const tailGeo = new THREE.ShapeGeometry(tailShape);
  const tailMesh = new THREE.Mesh(tailGeo, finMat);
  tailPivot.add(tailMesh);
  root.add(tailPivot);

  // Pectoral fins
  const pecShape = new THREE.Shape();
  pecShape.moveTo(0, 0);
  pecShape.quadraticCurveTo(-0.02, -0.032, -0.05, -0.024);
  pecShape.lineTo(-0.015, 0.005);
  pecShape.closePath();
  const pecGeo = new THREE.ShapeGeometry(pecShape);
  pecGeo.rotateX(Math.PI / 2);

  const leftFin = new THREE.Mesh(pecGeo, finMat);
  leftFin.position.set(0.028, -0.016, 0.024);
  root.add(leftFin);

  const rightFin = new THREE.Mesh(pecGeo, finMat);
  rightFin.position.set(0.028, -0.016, -0.024);
  rightFin.scale.z = -1;
  root.add(rightFin);

  // Glossy dark eyes
  const eyeGeo = new THREE.SphereGeometry(0.007, 10, 10);
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.12,
    metalness: 0.1,
  });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(0.09, 0.01, 0.017);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.09, 0.01, -0.017);
  root.add(eyeL, eyeR);

  return {
    root,
    tailPivot,
    leftFin,
    rightFin,
    orbitRadius: 0.5,
    orbitSpeed: 0.5,
    phaseOffset: 0,
    baseDepthY: 0.4,
    figure8Amp: 0.1,
  };
}

export function createTarpaulinPond(
  textures: StudioTextureBundle,
  options: PondAssemblyOptions
): PondHandle {
  const {
    radius,
    height,
    withFrame = true,
    withSeamCloseUpStrip = false,
    highDetailWater = false,
    enableFish = false,
    isSoftwareGl = false,
  } = options;

  const root = new THREE.Group();

  // 1. Foundation Pad & Contact Grounding + White PVC Central Drain
  const padGroup = new THREE.Group();
  const shadowGeo = new THREE.PlaneGeometry(radius * 2.55, radius * 2.55);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.position.y = 0.002;
  padGroup.add(shadowMesh);

  // Subtle leveling floor ring mat
  const padGeo = new THREE.CylinderGeometry(radius * 1.03, radius * 1.045, 0.016, 48);
  const padMat = new THREE.MeshStandardMaterial({
    color: 0xe2ecf6,
    roughness: 0.82,
    metalness: 0.02,
  });
  const padMesh = new THREE.Mesh(padGeo, padMat);
  padMesh.position.y = 0.008;
  padMesh.receiveShadow = !isSoftwareGl;
  padGroup.add(padMesh);

  // Central Drain PVC Flange + Strainer Cap
  const pvcWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.34,
    metalness: 0.05,
  });
  const drainFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.085, radius * 0.095, 0.022, 24),
    pvcWhiteMat
  );
  drainFlange.position.y = 0.022;
  padGroup.add(drainFlange);

  const drainCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.052, radius * 0.058, 0.036, 20),
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.38,
      metalness: 0.1,
    })
  );
  drainCap.position.y = 0.036;
  padGroup.add(drainCap);

  // External outlet PVC drain pipe stub
  const outletPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, radius * 0.28, 16),
    pvcWhiteMat
  );
  outletPipe.rotation.z = Math.PI / 2;
  outletPipe.position.set(radius * 1.05, 0.032, 0);
  padGroup.add(outletPipe);
  root.add(padGroup);

  // 2. Corrugated Karpet Talang Protective Inner Wall
  const talangGroup = new THREE.Group();
  const talangWallGeo = new THREE.CylinderGeometry(
    radius * 0.992,
    radius * 0.992,
    height * 0.94,
    56,
    1,
    true
  );
  const talangMat = new THREE.MeshStandardMaterial({
    map: textures.talang.map,
    normalMap: textures.talang.normalMap,
    roughnessMap: textures.talang.roughnessMap,
    roughness: 0.72,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const talangWall = new THREE.Mesh(talangWallGeo, talangMat);
  talangWall.position.y = height * 0.48;
  talangWall.castShadow = !isSoftwareGl;
  talangWall.receiveShadow = !isSoftwareGl;
  talangGroup.add(talangWall);
  root.add(talangGroup);

  // 3. Galvanized Steel Wiremesh M6 Structural Cage (InstancedMesh for crisp PBR steel)
  const cageGroup = new THREE.Group();
  if (withFrame) {
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xdbe5f0,
      metalness: 0.88,
      roughness: 0.24,
    });

    const ringCount = 5;
    const ringGeo = new THREE.TorusGeometry(radius * 1.01, 0.0085, 8, 64);
    ringGeo.rotateX(Math.PI / 2);
    const ringInst = new THREE.InstancedMesh(ringGeo, steelMat, ringCount);
    ringInst.castShadow = !isSoftwareGl;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < ringCount; i++) {
      const y = 0.06 + (i / (ringCount - 1)) * (height * 0.9);
      dummy.position.set(0, y, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      ringInst.setMatrixAt(i, dummy.matrix);
    }
    ringInst.instanceMatrix.needsUpdate = true;
    cageGroup.add(ringInst);

    const barCount = Math.max(24, Math.round(radius * 32));
    const barGeo = new THREE.CylinderGeometry(0.007, 0.007, height * 0.98, 8);
    const barInst = new THREE.InstancedMesh(barGeo, steelMat, barCount);
    barInst.castShadow = !isSoftwareGl;
    for (let i = 0; i < barCount; i++) {
      const ang = (i / barCount) * Math.PI * 2;
      dummy.position.set(
        Math.cos(ang) * radius * 1.01,
        height * 0.5,
        Math.sin(ang) * radius * 1.01
      );
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      barInst.setMatrixAt(i, dummy.matrix);
    }
    barInst.instanceMatrix.needsUpdate = true;
    cageGroup.add(barInst);
  }
  root.add(cageGroup);

  // 4. Orchid Blue PVC Tarpaulin Liner (precision Lathe profile + welded seam strip)
  const tarpGroup = new THREE.Group();
  const innerR = radius * 0.978;
  const outerLipR = radius * 1.024;
  const linerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0.022), // center floor
    new THREE.Vector2(innerR * 0.93, 0.022), // flat floor
    new THREE.Vector2(innerR * 0.985, 0.048), // smooth cove radius
    new THREE.Vector2(innerR, 0.11),
    new THREE.Vector2(innerR, height * 0.965), // inner vertical wall
    new THREE.Vector2(radius * 1.0, height * 1.008), // rounded top lip crest
    new THREE.Vector2(outerLipR, height * 0.985), // outer folded collar drop
    new THREE.Vector2(outerLipR, height * 0.87), // folded cuff bottom
  ];

  const tarpGeo = new THREE.LatheGeometry(linerProfile, 64);
  const tarpMat = new THREE.MeshPhysicalMaterial({
    map: textures.tarp.map,
    normalMap: textures.tarp.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.tarp.roughnessMap,
    roughness: 0.36,
    metalness: 0.04,
    clearcoat: 0.32,
    clearcoatRoughness: 0.24,
    side: THREE.DoubleSide,
  });
  const tarpMesh = new THREE.Mesh(tarpGeo, tarpMat);
  tarpMesh.castShadow = !isSoftwareGl;
  tarpMesh.receiveShadow = !isSoftwareGl;
  tarpGroup.add(tarpMesh);

  // High-detail macro vertical heat-welded seam strip for close-up inspection (Scene 3)
  if (withSeamCloseUpStrip) {
    const seamHeight = height * 0.92;
    const seamArcGeo = new THREE.CylinderGeometry(
      outerLipR + 0.003,
      innerR + 0.003,
      seamHeight,
      24,
      1,
      true,
      0.58, // angled toward front-right camera
      0.42
    );
    const macroMat = new THREE.MeshPhysicalMaterial({
      map: textures.tarp.macroMap,
      normalMap: textures.tarp.macroNormalMap,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughnessMap: textures.tarp.macroRoughnessMap,
      roughness: 0.34,
      metalness: 0.06,
      clearcoat: 0.38,
      clearcoatRoughness: 0.2,
      side: THREE.DoubleSide,
    });
    const seamOverlay = new THREE.Mesh(seamArcGeo, macroMat);
    seamOverlay.position.y = height * 0.5;
    tarpGroup.add(seamOverlay);
  }
  root.add(tarpGroup);

  // 5. Top Rim Rope + Brass Grommet Eyelets (InstancedMesh)
  const rimGroup = new THREE.Group();
  const topRopeGeo = new THREE.TorusGeometry(outerLipR + 0.004, 0.009, 10, 72);
  topRopeGeo.rotateX(Math.PI / 2);
  const topRopeMat = new THREE.MeshStandardMaterial({
    color: 0xe8f3ff,
    roughness: 0.62,
    metalness: 0.04,
  });
  const topRope = new THREE.Mesh(topRopeGeo, topRopeMat);
  topRope.position.y = height * 0.94;
  rimGroup.add(topRope);

  const eyeletCount = Math.max(16, Math.round(radius * 22));
  const eyeletGeo = new THREE.TorusGeometry(0.015, 0.0042, 8, 16);
  const eyeletMat = new THREE.MeshStandardMaterial({
    color: 0xe6b85c,
    metalness: 0.88,
    roughness: 0.22,
  });
  const eyeletInst = new THREE.InstancedMesh(eyeletGeo, eyeletMat, eyeletCount);
  const eDummy = new THREE.Object3D();
  for (let i = 0; i < eyeletCount; i++) {
    const ang = (i / eyeletCount) * Math.PI * 2;
    eDummy.position.set(
      Math.cos(ang) * (outerLipR + 0.002),
      height * 0.935,
      Math.sin(ang) * (outerLipR + 0.002)
    );
    eDummy.rotation.set(0, -ang + Math.PI / 2, 0);
    eDummy.updateMatrix();
    eyeletInst.setMatrixAt(i, eDummy.matrix);
  }
  eyeletInst.instanceMatrix.needsUpdate = true;
  rimGroup.add(eyeletInst);
  root.add(rimGroup);

  // 6. Dynamic Water Volume + Rippling Water Surface + Floor Caustics
  const waterGroup = new THREE.Group();
  const waterRadius = innerR * 0.992;

  const waterColGeo = new THREE.CylinderGeometry(
    waterRadius,
    waterRadius * 0.985,
    1,
    48,
    1,
    false
  );
  // Translate so bottom sits at y=0
  waterColGeo.translate(0, 0.5, 0);
  const waterColMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.14,
    metalness: 0.0,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const waterColumn = new THREE.Mesh(waterColGeo, waterColMat);
  waterColumn.position.y = 0.024;
  waterGroup.add(waterColumn);

  const surfaceSegs = highDetailWater ? 72 : 40;
  const surfaceGeo = new THREE.CircleGeometry(waterRadius, surfaceSegs);
  const waterSurfaceMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    normalMap: textures.waterNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.07,
    metalness: 0.02,
    ior: 1.333,
    reflectivity: 0.92,
    clearcoat: 0.8,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.78,
  });

  const waterShaderHandle = attachWaveShader(
    waterSurfaceMat,
    highDetailWater ? 0.014 : 0.008
  );

  const waterSurface = new THREE.Mesh(surfaceGeo, waterSurfaceMat);
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.y = 0.025;
  waterGroup.add(waterSurface);

  // Subtle translucent caustic glow ring on pond floor
  const causticFloor = new THREE.Mesh(
    new THREE.RingGeometry(waterRadius * 0.18, waterRadius * 0.88, 48),
    new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    })
  );
  causticFloor.rotation.x = -Math.PI / 2;
  causticFloor.position.y = 0.028;
  waterGroup.add(causticFloor);
  root.add(waterGroup);

  // 7. Realistic Articulated 3D Fish inside water column
  const fishes: ArticulatedFish[] = [];
  if (enableFish) {
    const palette = [
      { body: 0xea580c, fin: 0xfdba74, scale: 1.05 }, // Koi orange
      { body: 0xf8fafc, fin: 0xfb923c, scale: 0.95 }, // Kohaku white-orange
      { body: 0xdc2626, fin: 0xfecaca, scale: 0.88 }, // Red tilapia / koi
      { body: 0x334155, fin: 0x94a3b8, scale: 1.12 }, // Dark gurame/catfish
      { body: 0xf59e0b, fin: 0xfef3c7, scale: 0.82 }, // Golden nila
      { body: 0xf97316, fin: 0xfed7aa, scale: 0.92 },
      { body: 0xe2e8f0, fin: 0x38bdf8, scale: 0.86 },
    ];

    palette.forEach((p, idx) => {
      const fish = createArticulatedFish(p.body, p.fin, p.scale * (radius * 0.85));
      fish.orbitRadius = waterRadius * (0.28 + ((idx * 0.13) % 0.46));
      fish.orbitSpeed = (idx % 2 === 0 ? 1 : -1) * (0.42 + (idx % 3) * 0.12);
      fish.phaseOffset = (idx / palette.length) * Math.PI * 2;
      fish.baseDepthY = height * (0.44 + (idx % 3) * 0.12);
      fish.figure8Amp = waterRadius * 0.08;
      fish.root.visible = false;
      waterGroup.add(fish.root);
      fishes.push(fish);
    });
  }

  const setAssemblyProgress = (
    padP: number,
    talangP: number,
    cageP: number,
    tarpP: number,
    rimP: number
  ) => {
    const applyDrop = (grp: THREE.Group, p: number, dropH: number) => {
      const clamped = Math.max(0, Math.min(1, p));
      grp.visible = clamped > 0.01;
      const eased = 1 - Math.pow(1 - clamped, 3);
      grp.position.y = (1 - eased) * dropH;
      const s = 0.92 + 0.08 * eased;
      grp.scale.set(s, eased, s);
    };

    const padClamped = Math.max(0, Math.min(1, padP));
    padGroup.visible = padClamped > 0.01;
    padGroup.scale.setScalar(0.85 + 0.15 * (1 - Math.pow(1 - padClamped, 3)));
    padGroup.position.y = (1 - padClamped) * 0.15;

    applyDrop(talangGroup, talangP, 0.75);
    applyDrop(cageGroup, cageP, 0.95);
    applyDrop(tarpGroup, tarpP, 1.05);
    applyDrop(rimGroup, rimP, 0.55);
  };

  const setWaterFill = (level: number, elapsedSec: number, waveAmp = 0.012) => {
    const clamped = Math.max(0, Math.min(1, level));
    if (clamped <= 0.005) {
      waterGroup.visible = false;
      return;
    }
    waterGroup.visible = true;
    const maxWaterH = height * 0.86;
    const currentH = Math.max(0.01, maxWaterH * clamped);
    waterColumn.scale.set(1, currentH, 1);
    waterSurface.position.y = 0.024 + currentH;
    causticFloor.material.opacity = 0.06 + clamped * 0.14;

    if (waterShaderHandle) {
      waterShaderHandle.uTime.value = elapsedSec;
      waterShaderHandle.uAmp.value = waveAmp * Math.min(1, clamped * 2);
    }

    textures.waterNormal.offset.x = (elapsedSec * 0.035) % 1;
    textures.waterNormal.offset.y = (elapsedSec * 0.022) % 1;
  };

  const updateFish = (elapsedSec: number, visibleRatio: number) => {
    if (fishes.length === 0) return;
    const activeCount = Math.round(fishes.length * Math.max(0, Math.min(1, visibleRatio)));

    fishes.forEach((fish, idx) => {
      if (idx >= activeCount) {
        fish.root.visible = false;
        return;
      }
      fish.root.visible = true;

      const t = elapsedSec * fish.orbitSpeed + fish.phaseOffset;
      const dt = 0.05 * Math.sign(fish.orbitSpeed);

      const getPos = (timeVal: number, out: THREE.Vector3) => {
        const r =
          fish.orbitRadius + Math.sin(timeVal * 1.7 + idx) * fish.figure8Amp;
        const x = Math.cos(timeVal) * r;
        const z = Math.sin(timeVal) * r;
        const y =
          fish.baseDepthY + Math.sin(timeVal * 2.1 + idx * 1.3) * (height * 0.05);
        out.set(x, y, z);
      };

      getPos(t, _fishPos);
      getPos(t + Math.abs(dt), _fishNext);

      fish.root.position.copy(_fishPos);
      const dx = _fishNext.x - _fishPos.x;
      const dz = _fishNext.z - _fishPos.z;
      const dy = _fishNext.y - _fishPos.y;
      const heading = Math.atan2(-dz, dx);
      fish.root.rotation.y = heading;
      fish.root.rotation.z = Math.atan2(dy, Math.hypot(dx, dz)) * 0.65;

      // Tail + pectoral fin swimming motion
      const swimFreq = 8.5 + (idx % 3) * 1.4;
      const wag = Math.sin(elapsedSec * swimFreq + idx * 1.7);
      fish.tailPivot.rotation.y = wag * 0.42;
      fish.root.rotation.y += wag * 0.04;
      fish.leftFin.rotation.z = Math.sin(elapsedSec * 5 + idx) * 0.25;
      fish.rightFin.rotation.z = -Math.sin(elapsedSec * 5 + idx) * 0.25;
    });
  };

  return {
    root,
    padGroup,
    talangGroup,
    cageGroup,
    tarpGroup,
    rimGroup,
    waterGroup,
    waterColumn,
    waterSurface,
    waterShaderHandle,
    causticFloor,
    fishes,
    radius,
    height,
    setAssemblyProgress,
    setWaterFill,
    updateFish,
  };
}

export function createRectangularPond(
  textures: StudioTextureBundle,
  width: number,
  height: number,
  depth: number,
  isSoftwareGl = false
): THREE.Group {
  const group = new THREE.Group();

  // Contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.35, depth * 1.35),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  group.add(shadow);

  // Tarp box walls (4 panels + floor)
  const wallMat = new THREE.MeshPhysicalMaterial({
    map: textures.tarp.map,
    normalMap: textures.tarp.normalMap,
    roughnessMap: textures.tarp.roughnessMap,
    roughness: 0.36,
    metalness: 0.04,
    clearcoat: 0.28,
    side: THREE.DoubleSide,
  });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.02, depth), wallMat);
  floor.position.y = 0.01;
  group.add(floor);

  const wallThickness = 0.018;
  const frontWall = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, wallThickness),
    wallMat
  );
  frontWall.position.set(0, height / 2, depth / 2);
  frontWall.castShadow = !isSoftwareGl;

  const backWall = frontWall.clone();
  backWall.position.z = -depth / 2;

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(wallThickness, height, depth),
    wallMat
  );
  leftWall.position.set(-width / 2, height / 2, 0);
  leftWall.castShadow = !isSoftwareGl;

  const rightWall = leftWall.clone();
  rightWall.position.x = width / 2;
  group.add(frontWall, backWall, leftWall, rightWall);

  // Galvanized steel frame posts & top rail
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xdbe5f0,
    metalness: 0.86,
    roughness: 0.26,
  });

  const postGeo = new THREE.CylinderGeometry(0.016, 0.016, height * 1.05, 10);
  const corners: [number, number][] = [
    [-width / 2, -depth / 2],
    [width / 2, -depth / 2],
    [-width / 2, depth / 2],
    [width / 2, depth / 2],
    [0, -depth / 2],
    [0, depth / 2],
  ];
  corners.forEach(([cx, cz]) => {
    const post = new THREE.Mesh(postGeo, steelMat);
    post.position.set(cx, height * 0.52, cz);
    post.castShadow = !isSoftwareGl;
    group.add(post);
  });

  const railX = new THREE.CylinderGeometry(0.013, 0.013, width + 0.04, 10);
  railX.rotateZ(Math.PI / 2);
  const topF = new THREE.Mesh(railX, steelMat);
  topF.position.set(0, height * 1.01, depth / 2);
  const topB = topF.clone();
  topB.position.z = -depth / 2;

  const railZ = new THREE.CylinderGeometry(0.013, 0.013, depth + 0.04, 10);
  railZ.rotateX(Math.PI / 2);
  const topL = new THREE.Mesh(railZ, steelMat);
  topL.position.set(-width / 2, height * 1.01, 0);
  const topR = topL.clone();
  topR.position.x = width / 2;
  group.add(topF, topB, topL, topR);

  // Shimmering water inside rectangular pond
  const waterSurf = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.03, depth - 0.03, 24, 16),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      normalMap: textures.waterNormal,
      roughness: 0.08,
      metalness: 0.02,
      ior: 1.333,
      clearcoat: 0.78,
      transparent: true,
      opacity: 0.82,
    })
  );
  waterSurf.rotation.x = -Math.PI / 2;
  waterSurf.position.y = height * 0.82;
  group.add(waterSurf);

  return group;
}
