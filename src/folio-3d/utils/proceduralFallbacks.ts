import * as THREE from 'three';

interface MatcapSpec {
  base: string;
  shadow: string;
  highlight: string;
  rim: string;
  spec: number;
  shininess: number;
  rimStr: number;
}

const MATCAP_SPECS: Record<string, MatcapSpec> = {
  beige:        { base: '#e8d0b5', shadow: '#b99776', highlight: '#f7ece0', rim: '#f5dec2', spec: 0.12, shininess: 12, rimStr: 0.10 },
  black:        { base: '#4c4440', shadow: '#2d2623', highlight: '#7a6f6a', rim: '#d99a6c', spec: 0.18, shininess: 16, rimStr: 0.12 },
  blue:         { base: '#4a90d9', shadow: '#26538a', highlight: '#a8d1ff', rim: '#ffe4c4', spec: 0.20, shininess: 16, rimStr: 0.12 },
  brown:        { base: '#c79871', shadow: '#966844', highlight: '#e3be9e', rim: '#f2d9bf', spec: 0.12, shininess: 10, rimStr: 0.12 },
  emeraldGreen: { base: '#3cb882', shadow: '#1f704e', highlight: '#9ef0c8', rim: '#fef0b8', spec: 0.20, shininess: 16, rimStr: 0.12 },
  gold:         { base: '#eab33b', shadow: '#a66f14', highlight: '#fff0b3', rim: '#fff4df', spec: 0.48, shininess: 24, rimStr: 0.16 },
  gray:         { base: '#b5afa9', shadow: '#7d756f', highlight: '#e3deda', rim: '#f5dec2', spec: 0.14, shininess: 14, rimStr: 0.10 },
  green:        { base: '#d9df72', shadow: '#aab34c', highlight: '#edf1a6', rim: '#f5e4aa', spec: 0.10, shininess: 10, rimStr: 0.10 },
  treeGreen:    { base: '#d9df72', shadow: '#a3ad45', highlight: '#eff2ac', rim: '#f5e4aa', spec: 0.08, shininess: 8, rimStr: 0.10 },
  metal:        { base: '#cfd4db', shadow: '#7c828d', highlight: '#f2f4f7', rim: '#f5dfc7', spec: 0.55, shininess: 28, rimStr: 0.18 },
  orange:       { base: '#f09a5b', shadow: '#c46c31', highlight: '#fad0a7', rim: '#fce3c7', spec: 0.12, shininess: 10, rimStr: 0.12 },
  purple:       { base: '#9e76cf', shadow: '#654094', highlight: '#d8c2f5', rim: '#f5dec2', spec: 0.20, shininess: 16, rimStr: 0.12 },
  red:          { base: '#ea7c6a', shadow: '#b34b3b', highlight: '#f7b9ad', rim: '#f5dec2', spec: 0.16, shininess: 12, rimStr: 0.12 },
  white:        { base: '#f2ebe3', shadow: '#c9b7a7', highlight: '#faf6f2', rim: '#f5dfc7', spec: 0.08, shininess: 8, rimStr: 0.08 },
  yellow:       { base: '#f5d45b', shadow: '#c49123', highlight: '#fff3ba', rim: '#fff5d9', spec: 0.18, shininess: 14, rimStr: 0.12 },
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/**
 * Generates a zero-dependency studio-lit matcap texture in memory so shader
 * materials NEVER sample an unloaded black (0,0,0) texture on mobile/Vercel.
 */
export function createProceduralMatcapTexture(key: string): THREE.DataTexture {
  const spec = MATCAP_SPECS[key] ?? MATCAP_SPECS.white;
  const size = 128;
  const data = new Uint8Array(size * size * 4);

  const keyLen = Math.hypot(-0.42, 0.56, 0.71);
  const K = [-0.42 / keyLen, 0.56 / keyLen, 0.71 / keyLen];
  const fillLen = Math.hypot(0.65, -0.45, 0.61);
  const F = [0.65 / fillLen, -0.45 / fillLen, 0.61 / fillLen];
  const hLen = Math.hypot(K[0], K[1], K[2] + 1);
  const H = [K[0] / hLen, K[1] / hLen, (K[2] + 1) / hLen];

  const baseC = hexToRgb(spec.base);
  const shdC = hexToRgb(spec.shadow);
  const hiC = hexToRgb(spec.highlight);
  const rimC = hexToRgb(spec.rim);

  for (let py = 0; py < size; py++) {
    // Bottom-to-top rows match Three.js DataTexture default flipY = false
    const ny = ((py + 0.5) / size) * 2 - 1;
    for (let px = 0; px < size; px++) {
      const nx = ((px + 0.5) / size) * 2 - 1;
      const r2 = nx * nx + ny * ny;
      let sx = nx;
      let sy = ny;
      let sz = 0;
      if (r2 > 1.0) {
        const rl = Math.sqrt(r2);
        sx = nx / rl;
        sy = ny / rl;
      } else {
        sz = Math.sqrt(1.0 - r2);
      }

      const ndotl = clamp01(sx * K[0] + sy * K[1] + sz * K[2]);
      const ndotf = clamp01(sx * F[0] + sy * F[1] + sz * F[2]);
      const ndoth = clamp01(sx * H[0] + sy * H[1] + sz * H[2]);
      const fresnel = Math.pow(1.0 - clamp01(sz), 2.6);

      const wrapKey = clamp01((sx * K[0] + sy * K[1] + sz * K[2] + 0.35) / 1.35);
      let col = mixRgb(shdC, baseC, wrapKey);
      col = mixRgb(col, hiC, Math.pow(ndotl, 1.45) * 0.62);
      col = mixRgb(col, hiC, ndotf * 0.16);
      const sp = Math.pow(ndoth, spec.shininess) * spec.spec;
      col = [
        col[0] + (255 - col[0]) * sp,
        col[1] + (255 - col[1]) * sp,
        col[2] + (255 - col[2]) * sp,
      ];
      col = mixRgb(col, rimC, fresnel * spec.rimStr);

      const idx = (py * size + px) * 4;
      data[idx] = Math.round(clamp01(col[0] / 255) * 255);
      data[idx + 1] = Math.round(clamp01(col[1] / 255) * 255);
      data[idx + 2] = Math.round(clamp01(col[2] / 255) * 255);
      data[idx + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/**
 * 1x1 white fallback for FloorShadow shader: (1.0 - r) = 0.0 -> invisible shadow
 * instead of a solid orange rectangle when floorShadow.png is unavailable.
 */
export function createWhite1x1Texture(): THREE.DataTexture {
  const data = new Uint8Array([255, 255, 255, 255]);
  const texture = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Checks whether a loaded HTMLImageElement actually decoded with valid pixels.
 */
export function isValidLoadedImage(img: unknown): img is HTMLImageElement {
  return (
    typeof img === 'object' &&
    img !== null &&
    'naturalWidth' in img &&
    typeof (img as HTMLImageElement).naturalWidth === 'number' &&
    (img as HTMLImageElement).naturalWidth > 0 &&
    (img as HTMLImageElement).naturalHeight > 0
  );
}

/**
 * Creates a procedural framed 3D display board mesh group used when
 * /folio-3d/models/projects/board/*.glb files are unavailable or empty.
 */
export function createFallbackBoardPlaneMesh(): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.0, 2.5),
    new THREE.MeshBasicMaterial({ color: '#6e4733' }),
  );
  mesh.position.set(0, 0, 2.15);
  mesh.rotation.x = Math.PI * 0.42;
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  return mesh;
}

export function createFallbackBoardFrame(x: number, y: number): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, y, 0);

  const frameMat = new THREE.MeshBasicMaterial({ color: '#26120c' });
  const accentMat = new THREE.MeshBasicMaterial({ color: '#d97706' });
  const postMat = new THREE.MeshBasicMaterial({ color: '#452014' });

  // Two vertical support legs grounded flush at z = 0
  const postGeo = new THREE.BoxGeometry(0.18, 0.18, 1.35);
  const leftPost = new THREE.Mesh(postGeo, postMat);
  leftPost.position.set(-1.55, 0.18, 0.675);
  const rightPost = new THREE.Mesh(postGeo, postMat);
  rightPost.position.set(1.55, 0.18, 0.675);
  group.add(leftPost, rightPost);

  // Subtle amber grounding plinth bars
  const footGeo = new THREE.BoxGeometry(0.45, 0.85, 0.08);
  const leftFoot = new THREE.Mesh(footGeo, accentMat);
  leftFoot.position.set(-1.55, 0.12, 0.04);
  const rightFoot = new THREE.Mesh(footGeo, accentMat);
  rightFoot.position.set(1.55, 0.12, 0.04);
  group.add(leftFoot, rightFoot);

  // Tilted backing board aligned right behind the photo plane
  const boardHolder = new THREE.Group();
  boardHolder.position.set(0, 0.02, 2.15);
  boardHolder.rotation.x = Math.PI * 0.42;

  const backing = new THREE.Mesh(new THREE.BoxGeometry(4.28, 2.78, 0.14), frameMat);
  backing.position.set(0, 0, -0.09);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(4.36, 2.86, 0.06), accentMat);
  rim.position.set(0, 0, -0.14);
  boardHolder.add(backing, rim);

  group.add(boardHolder);
  group.matrixAutoUpdate = false;
  group.updateMatrix();
  return group;
}
