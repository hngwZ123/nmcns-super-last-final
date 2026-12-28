import * as THREE from 'three';

/**
 * Optional shared matcap materials passed from World.materials.shades.items
 * so custom procedural sculptures match the exact soft pastel clay shading
 * of Bruno Simon's original portfolio with ZERO blowout or harsh contrast.
 */
export interface MatcapPalette {
  white?: THREE.Material;
  orange?: THREE.Material;
  beige?: THREE.Material;
  brown?: THREE.Material;
  gray?: THREE.Material;
  red?: THREE.Material;
  treeGreen?: THREE.Material;
}

function makeStdMat(
  color: number | string,
  opts?: {
    roughness?: number;
    metalness?: number;
    flatShading?: boolean;
    side?: THREE.Side;
  },
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts?.roughness ?? 0.84,
    metalness: opts?.metalness ?? 0.02,
    flatShading: opts?.flatShading ?? true,
    side: opts?.side ?? THREE.FrontSide,
  });
}

function createExtrude(
  shape: THREE.Shape,
  depth: number,
  bevelSize = 0.025,
  bevelThickness = 0.025,
  curveSegments = 6,
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelSize > 0,
    bevelThickness,
    bevelSize,
    bevelSegments: 1,
    steps: 1,
    curveSegments,
  });
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates crisp bold block-letter 3D geometry (Y-up, facing +Z, bottom flush at y=0,
 * centered horizontally around x=0, centered in depth around z=0) supporting
 * full Vietnamese characters used in TUẤN HƯNG / SINH VIÊN.
 * Uses the exact same white MatcapMaterial as the original BRUNO SIMON 3D letters!
 */
export function createExtrudedBlockLetter(
  char: string,
  opts?: {
    height?: number;
    depth?: number;
    material?: THREE.Material;
    color?: number | string;
    sideColor?: number | string;
  },
): { meshGroup: THREE.Group; width: number; height: number; depth: number; dispose: () => void } {
  const H = opts?.height ?? 1.55;
  const D = opts?.depth ?? 0.44;
  const ownedMats: THREE.Material[] = [];

  let letterMat: THREE.Material;
  if (opts?.material) {
    letterMat = opts.material;
  } else {
    const fallbackMat = new THREE.MeshStandardMaterial({
      color: opts?.color ?? 0xede4db,
      roughness: 0.86,
      metalness: 0.02,
      flatShading: false,
    });
    ownedMats.push(fallbackMat);
    letterMat = fallbackMat;
  }

  const group = new THREE.Group();
  const c = char.toUpperCase();
  const shapes: THREE.Shape[] = [];

  const rectShape = (x0: number, y0: number, w: number, h: number): THREE.Shape => {
    const s = new THREE.Shape();
    s.moveTo(x0, y0);
    s.lineTo(x0 + w, y0);
    s.lineTo(x0 + w, y0 + h);
    s.lineTo(x0, y0 + h);
    s.closePath();
    return s;
  };

  const addCircumflex = (cx: number, baseY: number, scale = 1.0) => {
    const s = new THREE.Shape();
    const w = 0.28 * scale;
    const h = 0.17 * scale;
    const t = 0.075 * scale;
    s.moveTo(cx - w, baseY);
    s.lineTo(cx, baseY + h);
    s.lineTo(cx + w, baseY);
    s.lineTo(cx + w - t, baseY - t * 0.65);
    s.lineTo(cx, baseY + h - t * 1.15);
    s.lineTo(cx - w + t, baseY - t * 0.65);
    s.closePath();
    shapes.push(s);
  };

  const addAcute = (cx: number, baseY: number, scale = 1.0) => {
    const s = new THREE.Shape();
    s.moveTo(cx - 0.06 * scale, baseY);
    s.lineTo(cx + 0.13 * scale, baseY + 0.19 * scale);
    s.lineTo(cx + 0.21 * scale, baseY + 0.13 * scale);
    s.lineTo(cx + 0.04 * scale, baseY - 0.04 * scale);
    s.closePath();
    shapes.push(s);
  };

  // All glyph coordinates designed in normalized height 0..1.0, scaled by H
  let normW = 0.72;
  const stroke = 0.21;

  if (c === 'T') {
    normW = 0.74;
    const s = new THREE.Shape();
    s.moveTo(0, 1 - stroke);
    s.lineTo(0.37 - stroke * 0.5, 1 - stroke);
    s.lineTo(0.37 - stroke * 0.5, 0);
    s.lineTo(0.37 + stroke * 0.5, 0);
    s.lineTo(0.37 + stroke * 0.5, 1 - stroke);
    s.lineTo(0.74, 1 - stroke);
    s.lineTo(0.74, 1);
    s.lineTo(0, 1);
    s.closePath();
    shapes.push(s);
  } else if (c === 'U' || c === 'Ư') {
    normW = 0.74;
    const s = new THREE.Shape();
    s.moveTo(0, 1);
    s.lineTo(stroke, 1);
    s.lineTo(stroke, stroke + 0.08);
    s.quadraticCurveTo(stroke, stroke, 0.28, stroke);
    s.lineTo(normW - 0.28, stroke);
    s.quadraticCurveTo(normW - stroke, stroke, normW - stroke, stroke + 0.08);
    s.lineTo(normW - stroke, 1);
    s.lineTo(normW, 1);
    s.lineTo(normW, 0.28);
    s.quadraticCurveTo(normW, 0, normW - 0.28, 0);
    s.lineTo(0.28, 0);
    s.quadraticCurveTo(0, 0, 0, 0.28);
    s.closePath();
    shapes.push(s);

    if (c === 'Ư') {
      // Crisp Vietnamese horn attached cleanly to top-right stem of U
      const horn = new THREE.Shape();
      horn.moveTo(normW - 0.05, 0.88);
      horn.lineTo(normW + 0.08, 0.88);
      horn.quadraticCurveTo(normW + 0.16, 0.88, normW + 0.16, 1.04);
      horn.lineTo(normW + 0.16, 1.15);
      horn.lineTo(normW + 0.05, 1.15);
      horn.lineTo(normW + 0.05, 1.02);
      horn.quadraticCurveTo(normW + 0.05, 0.96, normW - 0.05, 0.96);
      horn.closePath();
      shapes.push(horn);
      normW = 0.84;
    }
  } else if (c === 'A' || c === 'Ấ') {
    normW = 0.82;
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(stroke * 0.96, 0);
    s.lineTo(0.28, 0.24);
    s.lineTo(normW - 0.28, 0.24);
    s.lineTo(normW - stroke * 0.96, 0);
    s.lineTo(normW, 0);
    s.lineTo(normW * 0.5 + 0.1, 1);
    s.lineTo(normW * 0.5 - 0.1, 1);
    s.closePath();

    const hole = new THREE.Path();
    hole.moveTo(normW * 0.5, 0.72);
    hole.lineTo(normW * 0.5 - 0.11, 0.42);
    hole.lineTo(normW * 0.5 + 0.11, 0.42);
    hole.closePath();
    s.holes.push(hole);
    shapes.push(s);

    if (c === 'Ấ') {
      addCircumflex(normW * 0.5, 1.08, 0.92);
      addAcute(normW * 0.5 + 0.12, 1.27, 0.82);
    }
  } else if (c === 'N') {
    normW = 0.76;
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(stroke, 0);
    s.lineTo(stroke, 0.62);
    s.lineTo(normW - stroke, 0);
    s.lineTo(normW, 0);
    s.lineTo(normW, 1);
    s.lineTo(normW - stroke, 1);
    s.lineTo(normW - stroke, 0.38);
    s.lineTo(stroke, 1);
    s.lineTo(0, 1);
    s.closePath();
    shapes.push(s);
  } else if (c === 'H') {
    normW = 0.74;
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(stroke, 0);
    s.lineTo(stroke, 0.41);
    s.lineTo(normW - stroke, 0.41);
    s.lineTo(normW - stroke, 0);
    s.lineTo(normW, 0);
    s.lineTo(normW, 1);
    s.lineTo(normW - stroke, 1);
    s.lineTo(normW - stroke, 0.6);
    s.lineTo(stroke, 0.6);
    s.lineTo(stroke, 1);
    s.lineTo(0, 1);
    s.closePath();
    shapes.push(s);
  } else if (c === 'G') {
    normW = 0.76;
    const s = new THREE.Shape();
    s.moveTo(0.28, 0);
    s.lineTo(normW - 0.16, 0);
    s.quadraticCurveTo(normW, 0, normW, 0.24);
    s.lineTo(normW, 0.56);
    s.lineTo(0.4, 0.56);
    s.lineTo(0.4, 0.39);
    s.lineTo(normW - stroke, 0.39);
    s.lineTo(normW - stroke, 0.22);
    s.quadraticCurveTo(normW - stroke, stroke, 0.46, stroke);
    s.lineTo(0.28, stroke);
    s.quadraticCurveTo(stroke, stroke, stroke, 0.32);
    s.lineTo(stroke, 0.68);
    s.quadraticCurveTo(stroke, 1 - stroke, 0.28, 1 - stroke);
    s.lineTo(normW - 0.04, 1 - stroke);
    s.lineTo(normW - 0.04, 1);
    s.lineTo(0.26, 1);
    s.quadraticCurveTo(0, 1, 0, 0.72);
    s.lineTo(0, 0.28);
    s.quadraticCurveTo(0, 0, 0.28, 0);
    s.closePath();
    shapes.push(s);
  } else if (c === 'S') {
    normW = 0.72;
    const s = new THREE.Shape();
    s.moveTo(0.03, 0.19);
    s.lineTo(0.18, 0.28);
    s.quadraticCurveTo(0.26, 0.17, 0.38, 0.17);
    s.quadraticCurveTo(0.53, 0.17, 0.53, 0.29);
    s.quadraticCurveTo(0.53, 0.39, 0.36, 0.43);
    s.lineTo(0.24, 0.46);
    s.quadraticCurveTo(0.03, 0.52, 0.03, 0.74);
    s.quadraticCurveTo(0.03, 1.0, 0.37, 1.0);
    s.quadraticCurveTo(0.57, 1.0, 0.70, 0.85);
    s.lineTo(0.56, 0.73);
    s.quadraticCurveTo(0.47, 0.82, 0.36, 0.82);
    s.quadraticCurveTo(0.22, 0.82, 0.22, 0.72);
    s.quadraticCurveTo(0.22, 0.63, 0.37, 0.60);
    s.lineTo(0.49, 0.57);
    s.quadraticCurveTo(0.72, 0.51, 0.72, 0.29);
    s.quadraticCurveTo(0.72, 0.0, 0.38, 0.0);
    s.quadraticCurveTo(0.15, 0.0, 0.03, 0.19);
    s.closePath();
    shapes.push(s);
  } else if (c === 'I') {
    normW = 0.32;
    shapes.push(rectShape(0.04, 0, 0.24, 1.0));
  } else if (c === 'V') {
    normW = 0.80;
    const s = new THREE.Shape();
    s.moveTo(0, 1);
    s.lineTo(0.22, 1);
    s.lineTo(0.40, 0.29);
    s.lineTo(0.58, 1);
    s.lineTo(0.80, 1);
    s.lineTo(0.50, 0);
    s.lineTo(0.30, 0);
    s.closePath();
    shapes.push(s);
  } else if (c === 'E' || c === 'Ê') {
    normW = 0.68;
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(normW, 0);
    s.lineTo(normW, stroke * 0.88);
    s.lineTo(stroke, stroke * 0.88);
    s.lineTo(stroke, 0.42);
    s.lineTo(normW - 0.08, 0.42);
    s.lineTo(normW - 0.08, 0.59);
    s.lineTo(stroke, 0.59);
    s.lineTo(stroke, 1 - stroke * 0.88);
    s.lineTo(normW, 1 - stroke * 0.88);
    s.lineTo(normW, 1);
    s.lineTo(0, 1);
    s.closePath();
    shapes.push(s);

    if (c === 'Ê') {
      addCircumflex(normW * 0.5, 1.08, 0.92);
    }
  } else {
    normW = 0.65;
    shapes.push(rectShape(0, 0, normW, 1));
  }

  // Build meshes centered at X=0, bottom at Y=0, centered in depth Z=0
  const baseWidth = normW;
  const geometries: THREE.BufferGeometry[] = [];

  for (const sh of shapes) {
    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: D / H,
      bevelEnabled: true,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      bevelSegments: 1,
      steps: 1,
      curveSegments: 8,
    });
    geo.translate(-baseWidth * 0.5, 0, -(D / H) * 0.5);
    geo.scale(H, H, H);
    geo.computeVertexNormals();
    geometries.push(geo);

    const mesh = new THREE.Mesh(geo, letterMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  return {
    meshGroup: group,
    width: baseWidth * H,
    height: H,
    depth: D,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      ownedMats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Iconic stylized low-poly pastel chartreuse tapered tree (matches Bruno Simon's original trees).
 * Built in Z-up world coordinates, bottom flush at z=0. Uses shared matcap materials when provided.
 */
export function createStylizedTree(
  scale = 1,
  tint = 0xd9df72,
  palette?: MatcapPalette,
): THREE.Group {
  const root = new THREE.Group();
  const trunkMat = palette?.brown ?? makeStdMat(0xc79871, { roughness: 0.88, metalness: 0.02 });
  const leafMat = palette?.treeGreen ?? makeStdMat(tint, { roughness: 0.86, metalness: 0.01 });

  const trunk = new THREE.Mesh(
    new THREE.BoxGeometry(0.28 * scale, 0.28 * scale, 1.32 * scale),
    trunkMat,
  );
  trunk.position.set(0, 0, 0.66 * scale);
  root.add(trunk);

  // Tapered angled crown geometry (flat-faceted trapezoidal prism like original trees)
  const crownGeo = new THREE.CylinderGeometry(0.72 * scale, 0.42 * scale, 2.2 * scale, 4, 1);
  crownGeo.rotateX(Math.PI * 0.5);
  crownGeo.rotateZ(Math.PI * 0.25);
  const pos = crownGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getZ(i) > 0.2 * scale) {
      pos.setZ(i, pos.getZ(i) + pos.getX(i) * 0.26);
    }
  }
  const nonIndexed = crownGeo.toNonIndexed();
  crownGeo.dispose();
  nonIndexed.computeVertexNormals();

  const crown = new THREE.Mesh(nonIndexed, leafMat);
  crown.position.set(0, 0, 2.08 * scale);
  root.add(crown);

  root.userData.sharedMaterials = Boolean(palette?.brown || palette?.treeGreen);
  return root;
}

/**
 * Faceted low-poly matte off-white rock (Z-up, flush at z=0).
 */
export function createLowPolyRock(
  scale = 1,
  elongated = false,
  palette?: MatcapPalette,
): THREE.Group {
  const root = new THREE.Group();
  const rockMat = palette?.white ?? makeStdMat(0xebe3da, { roughness: 0.88, metalness: 0.01 });
  const rawGeo = elongated
    ? new THREE.DodecahedronGeometry(0.55 * scale, 0)
    : new THREE.DodecahedronGeometry(0.62 * scale, 0);
  if (elongated) {
    rawGeo.scale(0.85, 0.72, 1.65);
  } else {
    rawGeo.scale(1.15, 0.96, 0.72);
  }
  const geo = rawGeo.toNonIndexed();
  rawGeo.dispose();
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, rockMat);
  mesh.position.set(0, 0, (elongated ? 0.6 : 0.3) * scale);
  root.add(mesh);
  return root;
}

/**
 * Tiny scattered matte off-white pebble cluster (matches original ground detail around rocks/paths).
 */
export function createPebbleCluster(
  count = 4,
  spread = 0.9,
  palette?: MatcapPalette,
): THREE.Group {
  const root = new THREE.Group();
  const pebbleMat = palette?.white ?? makeStdMat(0xe8dfd6, { roughness: 0.9, metalness: 0.01 });
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (i % 2) * 0.45;
    const r = (0.35 + ((i * 37) % 10) * 0.065) * spread;
    const s = 0.09 + ((i * 19) % 5) * 0.025;
    const rawGeo = new THREE.DodecahedronGeometry(s, 0);
    rawGeo.scale(1.15, 0.9, 0.65);
    const geo = rawGeo.toNonIndexed();
    rawGeo.dispose();
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, pebbleMat);
    m.position.set(Math.cos(a) * r, Math.sin(a) * r, s * 0.38);
    m.rotation.z = a * 1.7;
    root.add(m);
  }
  return root;
}

/**
 * Clean wooden directional signpost (matches original INFORMATION / PROJECTS / PLAYGROUND posts).
 */
export function createWoodenSignpost(
  label: string,
  direction: 'left' | 'right' = 'right',
  palette?: MatcapPalette,
): { group: THREE.Group; dispose: () => void } {
  const geometries: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const postMat = palette?.brown ?? makeStdMat(0xc79871, { roughness: 0.88, metalness: 0.02 });
  const boardMat = palette?.white ?? makeStdMat(0xefe6dc, { roughness: 0.86, metalness: 0.02 });

  const yUp = new THREE.Group();

  const postGeo = new THREE.BoxGeometry(0.16, 2.35, 0.16);
  geometries.push(postGeo);
  const post = new THREE.Mesh(postGeo, postMat);
  post.position.set(0, 1.175, 0);
  yUp.add(post);

  // Tapered arrow sign plaque
  const s = new THREE.Shape();
  const dir = direction === 'right' ? 1 : -1;
  s.moveTo(-1.05 * dir, -0.26);
  s.lineTo(0.82 * dir, -0.26);
  s.lineTo(1.12 * dir, 0);
  s.lineTo(0.82 * dir, 0.26);
  s.lineTo(-1.05 * dir, 0.26);
  s.closePath();
  const plaqueGeo = createExtrude(s, 0.1, 0.015, 0.015, 1);
  plaqueGeo.translate(0, 0, -0.05);
  geometries.push(plaqueGeo);
  const plaque = new THREE.Mesh(plaqueGeo, boardMat);
  plaque.position.set(0, 1.98, 0.1);
  yUp.add(plaque);

  // Crisp Vietnamese text on front face
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = '#4a3526';
    ctx.font = '800 56px "Be Vietnam Pro", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 246, 68);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  textures.push(tex);

  const textMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  ownedMats.push(textMat);
  const faceGeo = new THREE.PlaneGeometry(1.78, 0.44);
  geometries.push(faceGeo);
  const face = new THREE.Mesh(faceGeo, textMat);
  face.position.set(-0.08 * dir, 1.98, 0.17);
  yUp.add(face);

  const wrapper = new THREE.Group();
  yUp.rotation.x = Math.PI * 0.5;
  wrapper.add(yUp);

  return {
    group: wrapper,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      textures.forEach((t) => t.dispose());
      ownedMats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Creates the Hoan Kiem Lake jade-emerald oval island mound (Z-up, flush at z=0)
 * ready to seat the real imported Tháp Rùa 3D model (`/folio-3d/models/thapRua/thap_rua.glb`).
 */
export function createHoanKiemIsland(): {
  group: THREE.Group;
  topZ: number;
  dispose: () => void;
} {
  const mats = {
    water: makeStdMat(0x5ea396, { roughness: 0.62, metalness: 0.03, flatShading: true }),
    waterRim: makeStdMat(0x8bc7b8, { roughness: 0.68, metalness: 0.02, flatShading: true }),
    mossStone: makeStdMat(0xb8ac96, { roughness: 0.9, metalness: 0.01 }),
    grass: makeStdMat(0xb9cc68, { roughness: 0.9, metalness: 0.01 }),
  };

  const yUp = new THREE.Group();
  yUp.name = 'hoan_kiem_island';

  const waterBase = new THREE.Mesh(new THREE.CylinderGeometry(5.45, 5.62, 0.08, 36), mats.water);
  waterBase.scale.set(1.2, 1, 1.0);
  waterBase.position.set(0, 0.04, 0);
  yUp.add(waterBase);

  const rippleRing = new THREE.Mesh(new THREE.TorusGeometry(4.68, 0.085, 8, 36), mats.waterRim);
  rippleRing.rotation.x = Math.PI * 0.5;
  rippleRing.scale.set(1.19, 0.99, 1);
  rippleRing.position.set(0, 0.09, 0);
  yUp.add(rippleRing);

  const islandBase = new THREE.Mesh(new THREE.CylinderGeometry(4.12, 4.52, 0.34, 32), mats.mossStone);
  islandBase.scale.set(1.2, 1, 1.0);
  islandBase.position.set(0, 0.2, 0);
  yUp.add(islandBase);

  const grassTop = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 4.12, 0.16, 32), mats.grass);
  grassTop.scale.set(1.2, 1, 1.0);
  grassTop.position.set(0, 0.43, 0);
  yUp.add(grassTop);

  yUp.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = false;
      o.receiveShadow = true;
    }
  });

  const wrapper = new THREE.Group();
  wrapper.name = 'hoan_kiem_island_wrapper';
  yUp.rotation.x = Math.PI * 0.5;
  wrapper.add(yUp);

  return {
    group: wrapper,
    topZ: 0.5,
    dispose: () => {
      const geos = new Set<THREE.BufferGeometry>();
      wrapper.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh && m.geometry) geos.add(m.geometry);
      });
      geos.forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    },
  };
}

/**
 * Grounds, scales, and harmonizes materials of the imported real Tháp Rùa 3D model
 * (`/folio-3d/models/thapRua/thap_rua.glb`) into the Folio3D Z-up scene.
 */
export function mountRealThapRuaModel(
  gltfScene: THREE.Object3D,
  opts?: { targetHeight?: number; groundZ?: number },
): { group: THREE.Group; dispose: () => void } {
  const targetHeight = opts?.targetHeight ?? 5.5;
  const groundZ = opts?.groundZ ?? 0.5;
  const cloned = gltfScene.clone(true);
  const ownedMats: THREE.Material[] = [];

  cloned.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const srcMats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const tunedMats = srcMats.map((src) => {
      if (src instanceof THREE.MeshStandardMaterial) {
        const m = src.clone();
        // Blend weathered masonry & dragon ornaments harmoniously with soft pastel daylight
        m.color.set('#fff3e4');
        m.metalness = 0.0;
        m.roughness = 0.92;
        m.envMapIntensity = 0.25;
        if (m.normalScale) {
          m.normalScale.set(0.4, 0.4);
        }
        m.needsUpdate = true;
        ownedMats.push(m);
        return m;
      }
      return src;
    });
    mesh.material = Array.isArray(mesh.material) ? tunedMats : tunedMats[0];
  });

  // Compute Y-up bounds before rotating into Z-up world so tower centers & grounds flush
  cloned.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(cloned);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scale = size.y > 0.001 ? targetHeight / size.y : 1;
  cloned.scale.setScalar(scale);
  cloned.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

  const yUp = new THREE.Group();
  yUp.name = 'thap_rua_real_yup';
  yUp.add(cloned);
  // Rotate Y-up GLB cleanly into Folio3D Z-up world facing south (-Y camera)
  yUp.rotation.x = Math.PI * 0.5;

  const wrapper = new THREE.Group();
  wrapper.name = 'thap_rua_real_wrapper';
  wrapper.position.set(0, 0, groundZ);
  wrapper.add(yUp);

  return {
    group: wrapper,
    dispose: () => {
      ownedMats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Backwards-compatible helper returning the Hoan Kiem island mound alone.
 * The real `.glb` tower model is mounted via `mountRealThapRuaModel()`.
 */
export function createThapRuaModel(): { group: THREE.Group; dispose: () => void } {
  return createHoanKiemIsland();
}

/**
 * Generates an instant crisp procedural Vietnam Flag texture (red field + 5-pointed yellow star)
 * so frame 1 is never blank, and upgrades smoothly with /assets/aistudio/image_0414b9b8.png.
 */
function createProceduralVietnamFlagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#da251d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 5-pointed golden yellow star centered
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const outerR = 96;
  const innerR = outerR * 0.381966;
  ctx.fillStyle = '#ffff00';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Tall white flagpole with waving animated Vietnam Flag (replaces French flag).
 */
export function createVietnamFlag(): {
  group: THREE.Group;
  update: (elapsedMs: number) => void;
  dispose: () => void;
} {
  const poleMat = makeStdMat(0xefe6dc, { roughness: 0.8, metalness: 0.04 });
  const finialMat = makeStdMat(0xe5bd45, { roughness: 0.5, metalness: 0.24 });

  const flagTex = createProceduralVietnamFlagTexture();
  const flagMat = new THREE.MeshStandardMaterial({
    map: flagTex,
    roughness: 0.82,
    metalness: 0.01,
    side: THREE.DoubleSide,
  });

  // Upgrade with user-provided flag asset if available
  const img = new Image();
  img.addEventListener('load', () => {
    const loadedTex = new THREE.Texture(img);
    loadedTex.colorSpace = THREE.SRGBColorSpace;
    loadedTex.anisotropy = 4;
    loadedTex.needsUpdate = true;
    flagMat.map = loadedTex;
    flagMat.needsUpdate = true;
  });
  img.src = '/assets/aistudio/image_0414b9b8.png';

  const yUp = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 5.2, 8), poleMat);
  pole.position.set(0, 2.6, 0);
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.16, 10), poleMat);
  basePlate.position.set(0, 0.08, 0);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), finialMat);
  finial.position.set(0, 5.28, 0);
  yUp.add(pole, basePlate, finial);

  const flagW = 2.4;
  const flagH = 1.6;
  const flagGeo = new THREE.PlaneGeometry(flagW, flagH, 14, 6);
  // Shift pivot to left edge so flagpole side stays fixed while the free edge ripples
  flagGeo.translate(flagW * 0.5 + 0.06, 0, 0);
  const basePositions = new Float32Array(flagGeo.attributes.position.array);

  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0, 4.25, 0);
  yUp.add(flagMesh);

  yUp.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  const wrapper = new THREE.Group();
  yUp.rotation.x = Math.PI * 0.5;
  wrapper.add(yUp);

  const update = (elapsedMs: number) => {
    const t = elapsedMs * 0.0042;
    const pos = flagGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const bx = basePositions[i * 3];
      const by = basePositions[i * 3 + 1];
      const dist = Math.max(0, bx / flagW);
      const wave =
        Math.sin(dist * 4.4 - t) * 0.16 * dist +
        Math.sin(by * 2.2 - t * 0.7) * 0.03 * dist;
      pos.setZ(i, wave);
    }
    pos.needsUpdate = true;
    flagGeo.computeVertexNormals();
  };

  return {
    group: wrapper,
    update,
    dispose: () => {
      flagGeo.dispose();
      flagMat.map?.dispose();
      flagTex.dispose();
      flagMat.dispose();
      poleMat.dispose();
      finialMat.dispose();
    },
  };
}

/**
 * Iconic soft coral-red 3D Map Pin matching original InformationSection landmark.
 */
export function createMapPin3D(palette?: MatcapPalette): { group: THREE.Group; dispose: () => void } {
  const ownMat = palette?.red ? null : makeStdMat(0xe07564, { roughness: 0.78, metalness: 0.02 });
  const pinMat = palette?.red ?? ownMat!;

  const pinShape = new THREE.Shape();
  pinShape.moveTo(0, -1.05);
  pinShape.bezierCurveTo(0.24, -0.58, 0.72, -0.05, 0.72, 0.36);
  pinShape.absarc(0, 0.36, 0.72, 0, Math.PI, false);
  pinShape.bezierCurveTo(-0.72, -0.05, -0.24, -0.58, 0, -1.05);

  const hole = new THREE.Path();
  hole.absarc(0, 0.36, 0.28, 0, Math.PI * 2, true);
  pinShape.holes.push(hole);

  const geo = createExtrude(pinShape, 0.38, 0.06, 0.06, 12);
  geo.translate(0, 1.05, -0.19);
  const pinMesh = new THREE.Mesh(geo, pinMat);

  const yUp = new THREE.Group();
  yUp.add(pinMesh);
  yUp.rotation.x = Math.PI * 0.5;
  yUp.rotation.y = 0.22;
  const wrapper = new THREE.Group();
  wrapper.add(yUp);
  return {
    group: wrapper,
    dispose: () => {
      geo.dispose();
      ownMat?.dispose();
    },
  };
}

/**
 * Helper: rounded-square 2D shape centered at (0, 0).
 */
function createRoundedRectShape(size: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const h = size * 0.5;
  const r = Math.min(radius, h);
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);
  return s;
}

/**
 * Social pedestal with clean matte off-white beveled plinth and 3D sculpted
 * monochrome warm terracotta/peach clay statue matching Bruno Simon's original
 * Twitter bird, GitHub, LinkedIn "in" & Mailbox pedestals!
 */
export function createSocialPedestal(
  kind: 'facebook' | 'instagram' | 'mail',
  palette?: MatcapPalette,
): { group: THREE.Group; dispose: () => void } {
  const ownedMats: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const plinthMat =
    palette?.white ??
    (() => {
      const m = makeStdMat(0xebe3da, { roughness: 0.88, metalness: 0.01 });
      ownedMats.push(m);
      return m;
    })();
  const clayMat =
    palette?.orange ??
    (() => {
      const m = makeStdMat(0xea9354, { roughness: 0.82, metalness: 0.02 });
      ownedMats.push(m);
      return m;
    })();

  const yUp = new THREE.Group();

  // Clean beveled matte off-white pedestal box (never blinding #FFFFFF!)
  const plinthShape = createRoundedRectShape(1.74, 0.08);
  const plinthGeo = createExtrude(plinthShape, 0.82, 0.04, 0.04, 3);
  plinthGeo.rotateX(-Math.PI * 0.5);
  plinthGeo.translate(0, 0.04, 0);
  geometries.push(plinthGeo);
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  yUp.add(plinth);

  const iconBaseY = 0.9;

  if (kind === 'facebook') {
    // 3D monochrome terracotta/orange clay sculpted rounded-square block
    // with bold cut-out lowercase "f" (matches original LinkedIn "in" sculpture!)
    // Oriented facing South (+Z before yUp.rotation.x = +90deg -> -Y world):
    // +X stays right, +Y maps up (+Z world), so "f" hook curls RIGHT — ZERO mirroring!
    const tileShape = createRoundedRectShape(1.28, 0.28);

    const fHole = new THREE.Path();
    // Trace bold classic lowercase Facebook "f" curling right at the top
    fHole.moveTo(-0.08, -0.58);
    fHole.lineTo(0.14, -0.58);
    fHole.lineTo(0.14, -0.02);
    fHole.lineTo(0.32, -0.02);
    fHole.lineTo(0.35, 0.16);
    fHole.lineTo(0.14, 0.16);
    fHole.lineTo(0.14, 0.27);
    fHole.quadraticCurveTo(0.14, 0.36, 0.24, 0.36);
    fHole.lineTo(0.36, 0.36);
    fHole.lineTo(0.36, 0.54);
    fHole.lineTo(0.19, 0.54);
    fHole.quadraticCurveTo(-0.08, 0.54, -0.08, 0.27);
    fHole.lineTo(-0.08, 0.16);
    fHole.lineTo(-0.24, 0.16);
    fHole.lineTo(-0.24, -0.02);
    fHole.lineTo(-0.08, -0.02);
    fHole.closePath();
    tileShape.holes.push(fHole);

    const tileGeo = createExtrude(tileShape, 0.32, 0.04, 0.04, 6);
    tileGeo.translate(0, 0, -0.16);
    geometries.push(tileGeo);
    const tileMesh = new THREE.Mesh(tileGeo, clayMat);
    tileMesh.position.set(0, iconBaseY + 0.72, 0);
    yUp.add(tileMesh);

    // Subtle sculpted base fillet anchoring the badge cleanly to the pedestal top
    const footGeo = new THREE.BoxGeometry(0.92, 0.1, 0.3);
    geometries.push(footGeo);
    const foot = new THREE.Mesh(footGeo, clayMat);
    foot.position.set(0, iconBaseY + 0.04, 0);
    yUp.add(foot);
  } else if (kind === 'instagram') {
    // 3D monochrome terracotta/orange clay sculpted Instagram camera statue
    // Matching the exact style of the original social icons!
    const outerShape = createRoundedRectShape(1.3, 0.32);

    // Cut-out inner rounded frame border (sculpted silhouette read from any angle)
    const innerHole = new THREE.Path();
    const ih = 0.44;
    const ir = 0.16;
    innerHole.moveTo(-ih + ir, -ih);
    innerHole.lineTo(ih - ir, -ih);
    innerHole.quadraticCurveTo(ih, -ih, ih, -ih + ir);
    innerHole.lineTo(ih, ih - ir);
    innerHole.quadraticCurveTo(ih, ih, ih - ir, ih);
    innerHole.lineTo(-ih + ir, ih);
    innerHole.quadraticCurveTo(-ih, ih, -ih, ih - ir);
    innerHole.lineTo(-ih, -ih + ir);
    innerHole.quadraticCurveTo(-ih, -ih, -ih + ir, -ih);
    outerShape.holes.push(innerHole);

    const frameGeo = createExtrude(outerShape, 0.3, 0.035, 0.035, 6);
    frameGeo.translate(0, 0, -0.15);
    geometries.push(frameGeo);
    const frameMesh = new THREE.Mesh(frameGeo, clayMat);
    frameMesh.position.set(0, iconBaseY + 0.72, 0);
    yUp.add(frameMesh);

    // Solid sculpted clay inner plate slightly recessed for depth contrast
    const backShape = createRoundedRectShape(0.96, 0.2);
    const backGeo = createExtrude(backShape, 0.14, 0.01, 0.01, 5);
    backGeo.translate(0, 0, -0.07);
    geometries.push(backGeo);
    const backMesh = new THREE.Mesh(backGeo, clayMat);
    backMesh.position.set(0, iconBaseY + 0.72, -0.02);
    yUp.add(backMesh);

    // Raised circular camera lens ring on front (+Z -> faces South camera!)
    const lensRingGeo = new THREE.TorusGeometry(0.24, 0.068, 10, 20);
    geometries.push(lensRingGeo);
    const lensRing = new THREE.Mesh(lensRingGeo, clayMat);
    lensRing.position.set(0, iconBaseY + 0.72, 0.12);
    yUp.add(lensRing);

    // Raised little camera flash dot in top-right corner (+X, +Y)
    const flashGeo = new THREE.SphereGeometry(0.075, 10, 10);
    geometries.push(flashGeo);
    const flash = new THREE.Mesh(flashGeo, clayMat);
    flash.position.set(0.29, iconBaseY + 1.0, 0.12);
    yUp.add(flash);

    const footGeo = new THREE.BoxGeometry(0.92, 0.1, 0.28);
    geometries.push(footGeo);
    const foot = new THREE.Mesh(footGeo, clayMat);
    foot.position.set(0, iconBaseY + 0.04, 0);
    yUp.add(foot);
  } else {
    // Classic warm terracotta/orange arched 3D mailbox with open front lid & cream envelope
    const postGeo = new THREE.BoxGeometry(0.24, 0.56, 0.24);
    geometries.push(postGeo);
    const post = new THREE.Mesh(postGeo, clayMat);
    post.position.set(0, iconBaseY + 0.28, -0.05);
    yUp.add(post);

    const bodyGeo = new THREE.BoxGeometry(0.84, 0.5, 1.2);
    geometries.push(bodyGeo);
    const body = new THREE.Mesh(bodyGeo, clayMat);
    body.position.set(0, iconBaseY + 0.76, -0.05);
    yUp.add(body);

    const roofGeo = new THREE.CylinderGeometry(0.42, 0.42, 1.2, 12, 1, false, 0, Math.PI);
    roofGeo.rotateZ(Math.PI * 0.5);
    roofGeo.rotateY(Math.PI * 0.5);
    geometries.push(roofGeo);
    const roof = new THREE.Mesh(roofGeo, clayMat);
    roof.position.set(0, iconBaseY + 1.01, -0.05);
    yUp.add(roof);

    // Open front lid tilted forward toward the camera
    const lidGeo = new THREE.BoxGeometry(0.76, 0.48, 0.08);
    geometries.push(lidGeo);
    const lid = new THREE.Mesh(lidGeo, clayMat);
    lid.position.set(0, iconBaseY + 0.52, 0.74);
    lid.rotation.x = Math.PI * 0.42;
    yUp.add(lid);

    // Crisp off-white envelope peeking out
    const envGeo = new THREE.BoxGeometry(0.56, 0.34, 0.05);
    geometries.push(envGeo);
    const env = new THREE.Mesh(envGeo, plinthMat);
    env.position.set(0.02, iconBaseY + 0.78, 0.62);
    env.rotation.x = 0.25;
    env.rotation.z = -0.08;
    yUp.add(env);

    // Little raised mailbox side flag
    const fPostGeo = new THREE.BoxGeometry(0.06, 0.46, 0.06);
    const fTopGeo = new THREE.BoxGeometry(0.06, 0.16, 0.22);
    geometries.push(fPostGeo, fTopGeo);
    const fPost = new THREE.Mesh(fPostGeo, plinthMat);
    fPost.position.set(0.46, iconBaseY + 1.02, 0.22);
    const fTop = new THREE.Mesh(fTopGeo, plinthMat);
    fTop.position.set(0.46, iconBaseY + 1.18, 0.12);
    yUp.add(fPost, fTop);
  }

  const wrapper = new THREE.Group();
  yUp.rotation.x = Math.PI * 0.5;
  wrapper.add(yUp);

  return {
    group: wrapper,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      ownedMats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Composite wooden jump ramp (matching Image 2) built in Z-up world with shared matcap materials.
 * Slopes UP along +X by default; caller can rotate around Z.
 */
export function createWoodenRamp(
  width = 3.2,
  length = 4.2,
  height = 1.65,
  plankCount = 3,
  palette?: MatcapPalette,
): { group: THREE.Group; slopeAngle: number; dispose: () => void } {
  const ownedMats: THREE.Material[] = [];
  const plankMat =
    palette?.white ??
    (() => {
      const m = makeStdMat(0xf0e5d9, { roughness: 0.86, metalness: 0.01 });
      ownedMats.push(m);
      return m;
    })();
  const frameMat =
    palette?.brown ??
    (() => {
      const m = makeStdMat(0xc89a72, { roughness: 0.88, metalness: 0.02 });
      ownedMats.push(m);
      return m;
    })();

  const geometries: THREE.BufferGeometry[] = [];
  const group = new THREE.Group();

  const slopeAngle = Math.atan2(height, length);
  const slopeLen = Math.hypot(length, height);

  // Triangular side/center support ribs under the deck
  const ribShape = new THREE.Shape();
  ribShape.moveTo(0, 0);
  ribShape.lineTo(length, 0);
  ribShape.lineTo(length, height);
  ribShape.closePath();

  const ribGeo = new THREE.ExtrudeGeometry(ribShape, {
    depth: 0.22,
    bevelEnabled: false,
  });
  ribGeo.rotateX(Math.PI * 0.5);
  ribGeo.translate(-length * 0.5, 0.11, 0);
  geometries.push(ribGeo);

  const ribCount = Math.max(2, Math.round(width / 0.85));
  for (let i = 0; i < ribCount; i++) {
    const t = ribCount === 1 ? 0 : i / (ribCount - 1) - 0.5;
    const rib = new THREE.Mesh(ribGeo, frameMat);
    rib.position.set(0, t * (width - 0.34), 0);
    group.add(rib);
  }

  // Horizontal wooden slats across the back truss
  if (height > 0.9) {
    const crossCount = 3;
    for (let c = 1; c <= crossCount; c++) {
      const z = (height * c) / (crossCount + 0.5);
      const xStart = -length * 0.5 + (z / height) * length;
      const barGeo = new THREE.BoxGeometry(0.18, width - 0.1, 0.18);
      geometries.push(barGeo);
      const bar = new THREE.Mesh(barGeo, frameMat);
      bar.position.set(xStart + 0.12, 0, z - 0.12);
      group.add(bar);
    }
  }

  // Soft matte cream top deck planks
  const deckGroup = new THREE.Group();
  deckGroup.position.set(0, 0, height * 0.5);
  deckGroup.rotation.y = -slopeAngle;

  const gap = 0.08;
  const plankLen = (slopeLen - gap * (plankCount - 1)) / plankCount;
  const plankGeo = new THREE.BoxGeometry(plankLen, width, 0.16);
  geometries.push(plankGeo);

  for (let p = 0; p < plankCount; p++) {
    const px = -slopeLen * 0.5 + plankLen * 0.5 + p * (plankLen + gap);
    const plank = new THREE.Mesh(plankGeo, plankMat);
    plank.position.set(px, 0, 0.08);
    deckGroup.add(plank);
  }
  group.add(deckGroup);

  return {
    group,
    slopeAngle,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      ownedMats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Soft coral-red & cream H-shaped rugby/football goalpost next to the ramps (matching Image 2).
 * Built in Z-up world, bottom flush at z=0.
 */
export function createGoalpost(palette?: MatcapPalette): { group: THREE.Group; dispose: () => void } {
  const ownedMats: THREE.Material[] = [];
  const poleMat =
    palette?.white ??
    (() => {
      const m = makeStdMat(0xf0e5d9, { roughness: 0.84, metalness: 0.02 });
      ownedMats.push(m);
      return m;
    })();
  const padMat =
    palette?.brown ??
    (() => {
      const m = makeStdMat(0xc89a72, { roughness: 0.88, metalness: 0.02 });
      ownedMats.push(m);
      return m;
    })();
  const redMat =
    palette?.red ??
    (() => {
      const m = makeStdMat(0xe57867, { roughness: 0.82, metalness: 0.02 });
      ownedMats.push(m);
      return m;
    })();

  const geometries: THREE.BufferGeometry[] = [];
  const group = new THREE.Group();

  const stemGeo = new THREE.CylinderGeometry(0.28, 0.30, 1.35, 10);
  stemGeo.rotateX(Math.PI * 0.5);
  geometries.push(stemGeo);
  const stem = new THREE.Mesh(stemGeo, padMat);
  stem.position.set(0, 0, 0.675);
  group.add(stem);

  const riserGeo = new THREE.CylinderGeometry(0.14, 0.14, 1.15, 8);
  riserGeo.rotateX(Math.PI * 0.5);
  geometries.push(riserGeo);
  const riser = new THREE.Mesh(riserGeo, poleMat);
  riser.position.set(0, 0, 1.8);
  group.add(riser);

  const crossGeo = new THREE.CylinderGeometry(0.14, 0.14, 3.2, 8);
  geometries.push(crossGeo);
  const cross = new THREE.Mesh(crossGeo, poleMat);
  cross.position.set(0, 0, 2.35);
  group.add(cross);

  const uprightGeo = new THREE.CylinderGeometry(0.22, 0.22, 2.45, 10);
  uprightGeo.rotateX(Math.PI * 0.5);
  geometries.push(uprightGeo);

  for (const sy of [-1.55, 1.55]) {
    const up = new THREE.Mesh(uprightGeo, redMat);
    up.position.set(0, sy, 3.55);
    group.add(up);
  }

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      ownedMats.forEach((m) => m.dispose());
    },
  };
}
