import * as THREE from 'three';

/**
 * Shared palette & PBR materials harmonized with the warm orange/terracotta
 * 3D world while retaining crisp recognizable ULIS accents.
 */
interface StatueMaterialSet {
  cream: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  terracottaLight: THREE.MeshStandardMaterial;
  ulisBlue: THREE.MeshStandardMaterial;
  ulisNavy: THREE.MeshStandardMaterial;
  heartRed: THREE.MeshStandardMaterial;
  pigeonSlate: THREE.MeshStandardMaterial;
  pigeonDark: THREE.MeshStandardMaterial;
  pigeonIridescent: THREE.MeshStandardMaterial;
  pigeonLeg: THREE.MeshStandardMaterial;
  beakDark: THREE.MeshStandardMaterial;
  eyeAmber: THREE.MeshStandardMaterial;
  eyePupil: THREE.MeshStandardMaterial;
  goldWarm: THREE.MeshStandardMaterial;
  plinthWhite: THREE.MeshStandardMaterial;
  ribbonTextureMat: THREE.MeshStandardMaterial;
  chestBadgeMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function makeCanvasLabelMaterial(
  text: string,
  opts: {
    width: number;
    height: number;
    bg: string;
    fg: string;
    font: string;
    border?: string;
    borderWidth?: number;
  },
): THREE.MeshStandardMaterial {
  const canvas = document.createElement('canvas');
  canvas.width = opts.width;
  canvas.height = opts.height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = opts.bg;
    ctx.fillRect(0, 0, opts.width, opts.height);
    if (opts.border && opts.borderWidth) {
      ctx.strokeStyle = opts.border;
      ctx.lineWidth = opts.borderWidth;
      ctx.strokeRect(
        opts.borderWidth / 2,
        opts.borderWidth / 2,
        opts.width - opts.borderWidth,
        opts.height - opts.borderWidth,
      );
    }
    ctx.fillStyle = opts.fg;
    ctx.font = opts.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, opts.width / 2, opts.height / 2 + 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  return new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.72,
    metalness: 0.04,
    flatShading: true,
  });
}

function createStatueMaterials(): StatueMaterialSet {
  const make = (
    color: number,
    roughness = 0.78,
    metalness = 0.06,
  ): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      flatShading: true,
    });

  const set: Omit<StatueMaterialSet, 'dispose'> = {
    cream: make(0xede2d4, 0.86, 0.02),
    terracotta: make(0xd96832, 0.84, 0.03),
    terracottaLight: make(0xeb9860, 0.84, 0.03),
    ulisBlue: make(0x285bb0, 0.84, 0.04),
    ulisNavy: make(0x213b72, 0.84, 0.05),
    heartRed: make(0xd93f4a, 0.78, 0.04),
    pigeonSlate: make(0x88919e, 0.86, 0.02),
    pigeonDark: make(0x474f5c, 0.86, 0.02),
    pigeonIridescent: make(0x458e80, 0.68, 0.14),
    pigeonLeg: make(0xdc7f76, 0.84, 0.02),
    beakDark: make(0x322b2c, 0.78, 0.06),
    eyeAmber: make(0xe89238, 0.62, 0.04),
    eyePupil: make(0x1e1412, 0.54, 0.06),
    goldWarm: make(0xeab54d, 0.66, 0.16),
    plinthWhite: make(0xe8dfd5, 0.88, 0.02),
    ribbonTextureMat: makeCanvasLabelMaterial('OPPORTUNITAS', {
      width: 512,
      height: 112,
      bg: '#ede2d4',
      fg: '#213b72',
      font: 'bold 54px "Be Vietnam Pro", Arial, sans-serif',
      border: '#d96832',
      borderWidth: 8,
    }),
    chestBadgeMat: makeCanvasLabelMaterial('ULIS', {
      width: 192,
      height: 72,
      bg: '#285bb0',
      fg: '#f3ece4',
      font: 'bold 46px "Be Vietnam Pro", Arial, sans-serif',
    }),
  };

  return {
    ...set,
    dispose: () => {
      Object.values(set).forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
    },
  };
}

function enableShadows(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

function extrudeShape(
  shape: THREE.Shape,
  depth: number,
  bevelSize = 0.025,
  bevelThickness = 0.025,
  curveSegments = 8,
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelSize > 0,
    bevelSegments: 1,
    steps: 1,
    bevelSize,
    bevelThickness,
    curveSegments,
  });
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates clean 2D low-poly star Shape centered at (0,0).
 */
function createStarShape(outerR: number, innerR: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/**
 * Generates a heraldic ULIS shield shape (symmetric, pointed bottom, gentle peak on top).
 */
function createShieldShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 1.55 * scale);
  s.lineTo(0.45 * scale, 1.38 * scale);
  s.lineTo(1.15 * scale, 1.24 * scale);
  s.lineTo(1.1 * scale, 0.25 * scale);
  s.quadraticCurveTo(1.0 * scale, -0.78 * scale, 0, -1.45 * scale);
  s.quadraticCurveTo(-1.0 * scale, -0.78 * scale, -1.1 * scale, 0.25 * scale);
  s.lineTo(-1.15 * scale, 1.24 * scale);
  s.lineTo(-0.45 * scale, 1.38 * scale);
  s.closePath();
  return s;
}

/**
 * Builds crisp extruded block letters for U, L, I, S centered vertically from y=0 to y=H.
 */
function createBlockLetter(
  letter: 'U' | 'L' | 'I' | 'S',
  material: THREE.Material,
  height = 1.0,
  depth = 0.24,
  bevel = 0.02,
): THREE.Group {
  const g = new THREE.Group();
  const addBar = (w: number, h: number, x: number, y: number, d = depth) => {
    const geo = new THREE.BoxGeometry(w, h, d + bevel * 0.4);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, 0);
    g.add(mesh);
  };

  const t = height * 0.24; // stroke thickness
  if (letter === 'I') {
    const w = height * 0.56;
    addBar(w, t * 0.85, 0, height - t * 0.425);
    addBar(t, height, 0, height * 0.5);
    addBar(w, t * 0.85, 0, t * 0.425);
  } else if (letter === 'L') {
    const w = height * 0.68;
    addBar(t, height, -w * 0.5 + t * 0.5, height * 0.5);
    addBar(w, t * 0.92, 0, t * 0.46);
  } else if (letter === 'U') {
    const w = height * 0.78;
    const legH = height - t * 0.5;
    addBar(t, legH, -w * 0.5 + t * 0.5, height - legH * 0.5);
    addBar(t, legH, w * 0.5 - t * 0.5, height - legH * 0.5);
    addBar(w * 0.86, t * 0.95, 0, t * 0.475);
    // Low-poly bottom corner chamfers
    const cornerGeo = new THREE.CylinderGeometry(t * 0.52, t * 0.52, depth + bevel * 0.4, 6);
    cornerGeo.rotateX(Math.PI / 2);
    const cL = new THREE.Mesh(cornerGeo, material);
    cL.position.set(-w * 0.5 + t * 0.55, t * 0.52, 0);
    const cR = new THREE.Mesh(cornerGeo, material);
    cR.position.set(w * 0.5 - t * 0.55, t * 0.52, 0);
    g.add(cL, cR);
  } else if (letter === 'S') {
    const w = height * 0.7;
    addBar(w, t * 0.88, 0, height - t * 0.44);
    addBar(t, height * 0.44, -w * 0.5 + t * 0.5, height * 0.72);
    addBar(w, t * 0.88, 0, height * 0.5);
    addBar(t, height * 0.44, w * 0.5 - t * 0.5, height * 0.28);
    addBar(w, t * 0.88, 0, t * 0.44);
  }
  return g;
}

/**
 * 1. Tượng Khiên Logo ULIS (from ULIS-logo-2023_a84ca322.png)
 * Built completely in procedural Three.js geometry (Y-up, facing +Z).
 */
export function createUlisShieldStatue(mats: StatueMaterialSet): THREE.Group {
  const root = new THREE.Group();
  root.name = 'statue_ulis_shield';

  // Grounded stepped plinth base on top of the white pedestal
  const baseBottom = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.22, 1.1), mats.plinthWhite);
  baseBottom.position.set(0, 0.11, 0);
  const baseStep = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.16, 0.82), mats.terracotta);
  baseStep.position.set(0, 0.3, 0);
  root.add(baseBottom, baseStep);

  const shieldPivot = new THREE.Group();
  shieldPivot.position.set(0, 2.08, 0);
  root.add(shieldPivot);

  // Outer cream-white heraldic shield with thick raised bevel
  const outerShape = createShieldShape(1.06);
  const outerGeo = extrudeShape(outerShape, 0.38, 0.04, 0.04, 6);
  outerGeo.translate(0, 0, -0.19);
  const outerMesh = new THREE.Mesh(outerGeo, mats.cream);
  shieldPivot.add(outerMesh);

  // Inner recessed navy-blue shield face (front)
  const innerShape = createShieldShape(0.92);
  const innerGeo = extrudeShape(innerShape, 0.08, 0.02, 0.02, 6);
  innerGeo.translate(0, 0, 0.19);
  const innerMesh = new THREE.Mesh(innerGeo, mats.ulisNavy);
  shieldPivot.add(innerMesh);

  // Decorative terracotta backplate crest so viewing from behind also looks sculpted
  const backInnerGeo = extrudeShape(createShieldShape(0.9), 0.06, 0.02, 0.02, 6);
  backInnerGeo.translate(0, 0, -0.25);
  const backInnerMesh = new THREE.Mesh(backInnerGeo, mats.terracottaLight);
  shieldPivot.add(backInnerMesh);

  // Stylized 3-peak mountain range (matches ULIS logo chevron)
  const mtShape = new THREE.Shape();
  mtShape.moveTo(-0.88, -0.25);
  mtShape.lineTo(-0.46, 0.02);
  mtShape.lineTo(-0.28, -0.08);
  mtShape.lineTo(0, 0.24);
  mtShape.lineTo(0.28, -0.06);
  mtShape.lineTo(0.46, 0.05);
  mtShape.lineTo(0.88, -0.25);
  mtShape.lineTo(0.82, -0.37);
  mtShape.lineTo(0.46, -0.1);
  mtShape.lineTo(0.28, -0.21);
  mtShape.lineTo(0, 0.09);
  mtShape.lineTo(-0.28, -0.22);
  mtShape.lineTo(-0.46, -0.11);
  mtShape.lineTo(-0.82, -0.37);
  mtShape.closePath();
  const mtMesh = new THREE.Mesh(extrudeShape(mtShape, 0.08, 0.015, 0.015, 2), mats.cream);
  mtMesh.position.set(0, -0.08, 0.26);
  shieldPivot.add(mtMesh);

  // 3 low-poly five-pointed stars on the right side (triangular cluster)
  const starGeo = extrudeShape(createStarShape(0.11, 0.046, 5), 0.07, 0.01, 0.01, 1);
  const starCoords: [number, number][] = [
    [0.52, 0.65],
    [0.37, 0.42],
    [0.67, 0.42],
  ];
  for (const [sx, sy] of starCoords) {
    const star = new THREE.Mesh(starGeo, mats.goldWarm);
    star.position.set(sx, sy, 0.26);
    shieldPivot.add(star);
  }

  // Stylized low-poly Chim Lạc (Lac bird) flying right above the mountains
  const bird = new THREE.Group();
  bird.position.set(-0.08, 0.56, 0.28);

  // Sweeping body + S-neck
  const birdBodyShape = new THREE.Shape();
  birdBodyShape.moveTo(-0.78, -0.02);
  birdBodyShape.lineTo(-0.18, -0.06);
  birdBodyShape.lineTo(0.08, 0.06);
  birdBodyShape.lineTo(0.22, 0.32);
  birdBodyShape.lineTo(0.32, 0.42);
  birdBodyShape.lineTo(0.84, 0.48); // long beak tip pointing right
  birdBodyShape.lineTo(0.32, 0.3);
  birdBodyShape.lineTo(0.22, 0.14);
  birdBodyShape.lineTo(0.06, -0.08);
  birdBodyShape.lineTo(-0.22, -0.17);
  birdBodyShape.lineTo(-0.78, -0.18);
  birdBodyShape.closePath();
  bird.add(new THREE.Mesh(extrudeShape(birdBodyShape, 0.07, 0.012, 0.012, 2), mats.cream));

  // Head crest feather
  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.07), mats.cream);
  crest.position.set(0.09, 0.44, 0.035);
  crest.rotation.z = 0.42;
  bird.add(crest);

  // Geometric upper & lower stylized wing fins
  const upperWing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.07), mats.cream);
  upperWing.position.set(-0.12, 0.2, 0.035);
  upperWing.rotation.z = 0.16;
  const lowerWing = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.07), mats.cream);
  lowerWing.position.set(-0.1, -0.22, 0.035);
  lowerWing.rotation.z = -0.18;
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.06), mats.terracottaLight);
  tailBar.position.set(-0.5, -0.1, 0.05);
  const eyeDot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), mats.ulisNavy);
  eyeDot.position.set(0.27, 0.36, 0.075);
  bird.add(upperWing, lowerWing, tailBar, eyeDot);

  shieldPivot.add(bird);

  // Raised 3D block "ULIS" letters nested under the central mountain peak
  const ulisRow = new THREE.Group();
  const ulisChars: Array<'U' | 'L' | 'I' | 'S'> = ['U', 'L', 'I', 'S'];
  const letterH = 0.29;
  const offsets = [-0.42, -0.14, 0.1, 0.35];
  ulisChars.forEach((ch, idx) => {
    const l = createBlockLetter(ch, mats.cream, letterH, 0.07, 0.008);
    l.position.set(offsets[idx], 0, 0);
    ulisRow.add(l);
  });
  ulisRow.position.set(0, -0.68, 0.29);
  shieldPivot.add(ulisRow);

  // Curved swallowtail bottom ribbon banner with crisp "OPPORTUNITAS" plaque
  const ribbonGroup = new THREE.Group();
  ribbonGroup.position.set(0, -1.04, 0.32);

  // Left & right ribbon tail flaps angled backward
  const makeTail = (side: -1 | 1) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.22);
    s.lineTo(side * 0.56, 0.32);
    s.lineTo(side * 0.44, 0.06);
    s.lineTo(side * 0.56, -0.2);
    s.lineTo(0, -0.22);
    s.closePath();
    const tail = new THREE.Mesh(extrudeShape(s, 0.09, 0.014, 0.014, 2), mats.cream);
    tail.position.set(side * 0.92, -0.02, -0.16);
    tail.rotation.y = side * -0.26;
    return tail;
  };
  ribbonGroup.add(makeTail(-1), makeTail(1));

  // Main front curved ribbon plate with crisp CanvasTexture typography
  const ribbonBody = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.44, 0.12), mats.cream);
  const ribbonFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.86, 0.39),
    mats.ribbonTextureMat,
  );
  ribbonFace.position.set(0, 0, 0.065);
  ribbonGroup.add(ribbonBody, ribbonFace);

  shieldPivot.add(ribbonGroup);

  // Support struts connecting shield neatly to base step
  const strutGeo = new THREE.CylinderGeometry(0.14, 0.2, 0.6, 6);
  const sL = new THREE.Mesh(strutGeo, mats.terracotta);
  sL.position.set(-0.55, 0.58, 0);
  const sR = new THREE.Mesh(strutGeo, mats.terracotta);
  sR.position.set(0.55, 0.58, 0);
  root.add(sL, sR);

  enableShadows(root);
  return root;
}

/**
 * 2. Tượng Cụm Chữ "I ❤️ ULIS" (from Screenshot_2026-12-28-20-15-13-708_com.android.chrome_04511e49.jpg)
 * Thick 3D extruded block letters + beveled heart resting on a bright horizontal plinth bar.
 */
export function createILoveUlisStatue(mats: StatueMaterialSet): THREE.Group {
  const root = new THREE.Group();
  root.name = 'statue_i_love_ulis';

  // Horizontal bright base bar inspired by the outdoor ULIS campus sign
  const plinthBar = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.28, 0.72), mats.plinthWhite);
  plinthBar.position.set(0, 0.14, 0);
  const blueBand = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.14, 0.56), mats.ulisBlue);
  blueBand.position.set(0, 0.35, 0);
  root.add(plinthBar, blueBand);

  const rowY = 0.42;

  // "I" (left) with crisp white outline backing plate
  const letterI = createBlockLetter('I', mats.ulisBlue, 1.28, 0.3, 0.02);
  letterI.position.set(-1.74, rowY, 0.03);
  const iBack = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.4, 0.18), mats.cream);
  iBack.position.set(-1.74, rowY + 0.65, -0.09);
  root.add(iBack, letterI);

  // Sculpted 3D Heart (extruded smooth Bezier shape with crisp flat facets)
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.58);
  heartShape.bezierCurveTo(0.08, -0.5, 0.68, -0.06, 0.68, 0.38);
  heartShape.bezierCurveTo(0.68, 0.76, 0.24, 0.86, 0, 0.54);
  heartShape.bezierCurveTo(-0.24, 0.86, -0.68, 0.76, -0.68, 0.38);
  heartShape.bezierCurveTo(-0.68, -0.06, -0.08, -0.5, 0, -0.58);

  const heartGeo = extrudeShape(heartShape, 0.34, 0.055, 0.055, 7);
  heartGeo.translate(0, 0, -0.17);
  const heartMesh = new THREE.Mesh(heartGeo, mats.heartRed);
  heartMesh.position.set(-0.78, rowY + 0.68, 0.05);

  const heartBackGeo = extrudeShape(heartShape, 0.16, 0.09, 0.02, 7);
  heartBackGeo.translate(0, 0, -0.08);
  const heartBack = new THREE.Mesh(heartBackGeo, mats.cream);
  heartBack.position.set(-0.78, rowY + 0.68, -0.08);
  root.add(heartBack, heartMesh);

  // "ULIS" thick extruded letters on the right
  const rightBackdrop = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.38, 0.18), mats.cream);
  rightBackdrop.position.set(1.06, rowY + 0.66, -0.09);
  root.add(rightBackdrop);

  const ulisSpecs: Array<{ ch: 'U' | 'L' | 'I' | 'S'; x: number }> = [
    { ch: 'U', x: 0.24 },
    { ch: 'L', x: 0.9 },
    { ch: 'I', x: 1.44 },
    { ch: 'S', x: 1.96 },
  ];
  for (const spec of ulisSpecs) {
    const mesh = createBlockLetter(spec.ch, mats.ulisBlue, 1.24, 0.28, 0.02);
    mesh.position.set(spec.x, rowY, 0.03);
    root.add(mesh);
  }

  enableShadows(root);
  return root;
}

/**
 * 3. Tượng Chim Bồ Câu Mặc Áo Polo ULIS (from Screenshot_2026-12-28-20-15-29-998_com.android.chrome_9a4c7366.jpg)
 * Plump upright low-poly pigeon wearing a boxy collared royal-blue ULIS polo shirt.
 */
export function createUlisPigeonStatue(mats: StatueMaterialSet): THREE.Group {
  const root = new THREE.Group();
  root.name = 'statue_ulis_pigeon_polo';

  // Grounded circular stepped pedestal cap
  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.18, 10), mats.plinthWhite);
  baseDisc.position.set(0, 0.09, 0);
  const baseTrim = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.12, 0.08, 10), mats.terracottaLight);
  baseTrim.position.set(0, 0.2, 0);
  root.add(baseDisc, baseTrim);

  const standY = 0.24;

  // Two coral-pink legs & 3-toed webbed feet
  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.34, standY, 0.04);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.56, 6), mats.pigeonLeg);
    shin.position.set(0, 0.28, 0);
    leg.add(shin);

    // Three low-poly front toes + one rear toe
    const toeAngles = [-0.45, 0, 0.45];
    for (const a of toeAngles) {
      const toe = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.32), mats.pigeonLeg);
      toe.position.set(Math.sin(a) * 0.14, 0.025, Math.cos(a) * 0.14);
      toe.rotation.y = a;
      leg.add(toe);
    }
    const backToe = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.05, 0.18), mats.pigeonLeg);
    backToe.position.set(0, 0.025, -0.1);
    leg.add(backToe);

    return leg;
  };
  root.add(makeLeg(-1), makeLeg(1));

  // Plump grey lower belly peeking beneath polo shirt
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.68, 8, 7), mats.pigeonSlate);
  belly.scale.set(1.0, 0.72, 0.86);
  belly.position.set(0, standY + 0.72, 0);
  root.add(belly);

  // Dark tapered tail feathers protruding at the back/bottom
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.18), mats.pigeonDark);
  tail.position.set(0, standY + 0.52, -0.58);
  tail.rotation.x = 0.28;
  root.add(tail);

  // Boxy comedic royal-blue ULIS Polo shirt torso
  const poloBody = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.38, 1.12), mats.ulisBlue);
  poloBody.position.set(0, standY + 1.54, 0);
  const poloHem = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 1.16), mats.ulisNavy);
  poloHem.position.set(0, standY + 0.88, 0);
  const poloShoulder = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.26, 1.02), mats.ulisBlue);
  poloShoulder.position.set(0, standY + 2.18, 0);
  root.add(poloBody, poloHem, poloShoulder);

  // Two funny boxy short sleeves angled slightly out
  const makeSleeve = (side: -1 | 1) => {
    const sleeve = new THREE.Group();
    sleeve.position.set(side * 0.94, standY + 1.72, 0);
    sleeve.rotation.z = side * 0.12;

    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.88, 0.78), mats.ulisBlue);
    const cuffRim = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.1, 0.82), mats.ulisNavy);
    cuffRim.position.set(0, -0.42, 0);
    // Wingtip feathers peeking out beneath the sleeve
    const wingTip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.64, 0.54), mats.pigeonDark);
    wingTip.position.set(side * -0.05, -0.68, -0.04);
    wingTip.rotation.z = side * -0.14;
    sleeve.add(cuff, cuffRim, wingTip);
    return sleeve;
  };
  root.add(makeSleeve(-1), makeSleeve(1));

  // Fold-down polo collar wings + placket + 3 tiny button spheres
  const collarL = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.2, 0.34), mats.ulisNavy);
  collarL.position.set(-0.24, standY + 2.34, 0.24);
  collarL.rotation.z = -0.32;
  collarL.rotation.y = 0.25;
  const collarR = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.2, 0.34), mats.ulisNavy);
  collarR.position.set(0.24, standY + 2.34, 0.24);
  collarR.rotation.z = 0.32;
  collarR.rotation.y = -0.25;
  const collarBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.28), mats.ulisNavy);
  collarBack.position.set(0, standY + 2.36, -0.24);
  root.add(collarL, collarR, collarBack);

  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.64, 0.08), mats.ulisNavy);
  placket.position.set(0, standY + 1.92, 0.56);
  root.add(placket);
  for (let b = 0; b < 3; b++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), mats.cream);
    btn.position.set(0, standY + 2.12 - b * 0.2, 0.61);
    root.add(btn);
  }

  // Crisp "ULIS" chest logo patch
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.17), mats.chestBadgeMat);
  badge.position.set(0.4, standY + 1.88, 0.57);
  root.add(badge);

  // Iridescent teal-green neck ring + slate pigeon neck
  const neckBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.44, 0.54, 7),
    mats.pigeonIridescent,
  );
  neckBase.position.set(0, standY + 2.54, 0.02);
  const neckMid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.32, 0.42, 7),
    mats.pigeonSlate,
  );
  neckMid.position.set(0, standY + 2.94, 0.04);
  root.add(neckBase, neckMid);

  // Small rounded low-poly pigeon head
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), mats.pigeonSlate);
  head.scale.set(0.95, 1.0, 1.12);
  head.position.set(0, standY + 3.24, 0.08);
  root.add(head);

  // Distinctive white cere + sharp dark beak
  const cere = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.12), mats.cream);
  cere.position.set(0, standY + 3.24, 0.39);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 5), mats.beakDark);
  beak.rotation.x = Math.PI * 0.54;
  beak.position.set(0, standY + 3.19, 0.5);
  root.add(cere, beak);

  // Expressive amber-orange pigeon eyes
  for (const side of [-1, 1] as const) {
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), mats.eyeAmber);
    iris.position.set(side * 0.23, standY + 3.28, 0.26);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 6), mats.eyePupil);
    pupil.position.set(side * 0.265, standY + 3.28, 0.29);
    root.add(iris, pupil);
  }

  enableShadows(root);
  return root;
}

/**
 * Minimal stepped architectural cap for auxiliary rear pedestals so all 5 white
 * pedestals in Crossroads look clean and cohesive without leftover old statues.
 */
export function createMinimalPlinthCap(mats: StatueMaterialSet): THREE.Group {
  const g = new THREE.Group();
  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 3.2), mats.cream);
  tier1.position.set(0, 0.08, 0);
  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.2, 2.1), mats.terracottaLight);
  tier2.position.set(0, 0.26, 0);
  const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), mats.terracotta);
  jewel.position.set(0, 0.86, 0);
  g.add(tier1, tier2, jewel);
  enableShadows(g);
  return g;
}

/**
 * Wraps a Y-up / +Z-front sculpture into the Folio3D Z-up world, seated flush
 * at `z = topZ` and facing toward the default South-East isometric camera.
 */
function mountOnPedestal(
  sculpture: THREE.Group,
  x: number,
  y: number,
  topZ: number,
  scale: number,
  yawRad: number,
): THREE.Group {
  const outer = new THREE.Group();
  outer.position.set(x, y, topZ);
  outer.rotation.z = yawRad;

  const upright = new THREE.Group();
  upright.rotation.x = Math.PI * 0.5;
  upright.scale.setScalar(scale);
  upright.add(sculpture);

  outer.add(upright);
  return outer;
}

export interface CrossroadsStatuesResult {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Builds and positions the 3 hero ULIS low-poly sculptures onto the Crossroads
 * white pedestals (top surface Z = 0.9545, local coordinates matching base.glb).
 */
export function createUlisCrossroadsStatues(): CrossroadsStatuesResult {
  const mats = createStatueMaterials();
  const group = new THREE.Group();
  group.name = 'ulis_crossroads_statues';

  // Camera default angle vector in Camera.js is (1.135, -1.45, 1.15)
  const faceCameraYaw = Math.atan2(1.135, 1.45);
  const pedestalTopZ = 0.9545;

  // Center pedestal (0, 0): Hero ULIS Shield Crest
  const shield = createUlisShieldStatue(mats);
  group.add(mountOnPedestal(shield, 0, 0, pedestalTopZ, 1.38, faceCameraYaw));

  // Front-Left (SW) pedestal (-9, -9): Iconic "I ❤️ ULIS" campus sculpture
  const iLoveUlis = createILoveUlisStatue(mats);
  group.add(mountOnPedestal(iLoveUlis, -9, -9, pedestalTopZ, 1.05, faceCameraYaw + 0.14));

  // Front-Right (SE) pedestal (9, -9): Pigeon wearing ULIS royal-blue polo shirt
  const pigeon = createUlisPigeonStatue(mats);
  group.add(mountOnPedestal(pigeon, 9, -9, pedestalTopZ, 1.28, faceCameraYaw - 0.18));

  // Rear pedestals (NW & NE): minimal stepped terracotta display plinth caps
  group.add(mountOnPedestal(createMinimalPlinthCap(mats), -9, 9, pedestalTopZ, 1.0, 0));
  group.add(mountOnPedestal(createMinimalPlinthCap(mats), 9, 9, pedestalTopZ, 1.0, 0));

  return {
    group,
    dispose: () => {
      const geometries = new Set<THREE.BufferGeometry>();
      group.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh && mesh.geometry) {
          geometries.add(mesh.geometry);
        }
      });
      geometries.forEach((geo) => geo.dispose());
      mats.dispose();
    },
  };
}
