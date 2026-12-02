import { ISLAND_DESTINATIONS, type IslandId } from "../destinations";
import { tileUv, type TileIndex } from "./textures";

export type Vec3 = [number, number, number];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = Number.parseInt(clean, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function noise2D(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = noise2D(ix, iy);
  const b = noise2D(ix + 1, iy);
  const c = noise2D(ix, iy + 1);
  const d = noise2D(ix + 1, iy + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

export function fbm(x: number, y: number): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i += 1) {
    v += amp * (smoothNoise(x * freq, y * freq) * 2 - 1);
    freq *= 2.05;
    amp *= 0.5;
  }
  return v;
}

/** Vertex stride = 12 floats: pos3 + norm3 + uv2 + tint3 + emissive1 */
export class RichMeshBuilder {
  data: number[] = [];

  pushVertex(
    pos: Vec3,
    norm: Vec3,
    uv: [number, number],
    tint: [number, number, number],
    emissive: number,
  ) {
    this.data.push(
      pos[0], pos[1], pos[2],
      norm[0], norm[1], norm[2],
      uv[0], uv[1],
      tint[0], tint[1], tint[2],
      emissive,
    );
  }

  pushTri(
    a: Vec3,
    b: Vec3,
    c: Vec3,
    tile: TileIndex,
    uvA: [number, number],
    uvB: [number, number],
    uvC: [number, number],
    tintHex = "#FFFFFF",
    ao = 1,
    emissive = 0,
    nA?: Vec3,
    nB?: Vec3,
    nC?: Vec3,
  ) {
    let nx = 0;
    let ny = 1;
    let nz = 0;
    if (!nA || !nB || !nC) {
      const ux = b[0] - a[0];
      const uy = b[1] - a[1];
      const uz = b[2] - a[2];
      const vx = c[0] - a[0];
      const vy = c[1] - a[1];
      const vz = c[2] - a[2];
      nx = uy * vz - uz * vy;
      ny = uz * vx - ux * vz;
      nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;
    }
    const rgb = hexToRgb(tintHex);
    const tinted: [number, number, number] = [rgb[0] * ao, rgb[1] * ao, rgb[2] * ao];
    const tA = tileUv(tile, uvA[0], uvA[1]);
    const tB = tileUv(tile, uvB[0], uvB[1]);
    const tC = tileUv(tile, uvC[0], uvC[1]);

    this.pushVertex(a, nA ?? [nx, ny, nz], tA, tinted, emissive);
    this.pushVertex(b, nB ?? [nx, ny, nz], tB, tinted, emissive);
    this.pushVertex(c, nC ?? [nx, ny, nz], tC, tinted, emissive);
  }

  addBox(
    cx: number,
    cy: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    tile: TileIndex,
    tintHex = "#FFFFFF",
    emissive = 0,
    ry = 0,
    uvScaleX = 1,
    uvScaleY = 1,
    ao = 1,
  ) {
    const hw = w * 0.5;
    const hh = h * 0.5;
    const hd = d * 0.5;
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const pt = (lx: number, ly: number, lz: number): Vec3 => [
      cx + lx * c - lz * s,
      cy + ly,
      cz + lx * s + lz * c,
    ];

    const p0 = pt(-hw, -hh, hd);
    const p1 = pt(hw, -hh, hd);
    const p2 = pt(hw, hh, hd);
    const p3 = pt(-hw, hh, hd);
    const p4 = pt(-hw, -hh, -hd);
    const p5 = pt(hw, -hh, -hd);
    const p6 = pt(hw, hh, -hd);
    const p7 = pt(-hw, hh, -hd);

    const u = Math.min(1, uvScaleX);
    const v = Math.min(1, uvScaleY);
    const quad = (q0: Vec3, q1: Vec3, q2: Vec3, q3: Vec3, qAo: number) => {
      this.pushTri(q0, q1, q2, tile, [0, v], [u, v], [u, 0], tintHex, qAo, emissive);
      this.pushTri(q0, q2, q3, tile, [0, v], [u, 0], [0, 0], tintHex, qAo, emissive);
    };

    quad(p0, p1, p2, p3, ao);
    quad(p5, p4, p7, p6, ao * 0.92);
    quad(p3, p2, p6, p7, ao * 1.04);
    quad(p4, p5, p1, p0, ao * 0.72);
    quad(p1, p5, p6, p2, ao * 0.96);
    quad(p4, p0, p3, p7, ao * 0.94);
  }

  /** Curved storybook roof with flared eaves */
  addCurvedRoof(
    cx: number,
    cy: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    tile: TileIndex,
    tintHex = "#FFFFFF",
    ry = 0,
  ) {
    const hw = w * 0.5;
    const hd = d * 0.5;
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const pt = (lx: number, ly: number, lz: number): Vec3 => [
      cx + lx * c - lz * s,
      cy + ly,
      cz + lx * s + lz * c,
    ];

    const segs = 5;
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < segs; i += 1) {
        const t0 = i / segs;
        const t1 = (i + 1) / segs;
        // Flared curved slope
        const x0 = side * lerp(hw, 0, t0);
        const x1 = side * lerp(hw, 0, t1);
        const y0 = Math.pow(t0, 1.35) * h;
        const y1 = Math.pow(t1, 1.35) * h;

        const a = pt(x0, y0, hd);
        const b = pt(x1, y1, hd);
        const cPt = pt(x1, y1, -hd);
        const dPt = pt(x0, y0, -hd);
        const ao = lerp(0.84, 1.0, t0);

        if (side > 0) {
          this.pushTri(a, dPt, cPt, tile, [0, 1 - t0], [1, 1 - t0], [1, 1 - t1], tintHex, ao);
          this.pushTri(a, cPt, b, tile, [0, 1 - t0], [1, 1 - t1], [0, 1 - t1], tintHex, ao);
        } else {
          this.pushTri(a, b, cPt, tile, [0, 1 - t0], [0, 1 - t1], [1, 1 - t1], tintHex, ao);
          this.pushTri(a, cPt, dPt, tile, [0, 1 - t0], [1, 1 - t1], [1, 1 - t0], tintHex, ao);
        }
      }
    }

    // Gable ends
    const fl = pt(-hw * 0.92, 0, hd * 0.95);
    const fr = pt(hw * 0.92, 0, hd * 0.95);
    const fApex = pt(0, h * 0.98, hd * 0.95);
    this.pushTri(fl, fr, fApex, 3, [0, 1], [1, 1], [0.5, 0], "#FAF3EC", 0.95);

    const bl = pt(-hw * 0.92, 0, -hd * 0.95);
    const br = pt(hw * 0.92, 0, -hd * 0.95);
    const bApex = pt(0, h * 0.98, -hd * 0.95);
    this.pushTri(br, bl, bApex, 3, [0, 1], [1, 1], [0.5, 0], "#FAF3EC", 0.92);
  }

  addCylinder(
    cx: number,
    cy: number,
    cz: number,
    rxTop: number,
    rzTop: number,
    rxBot: number,
    rzBot: number,
    h: number,
    sides: number,
    tile: TileIndex,
    tintHex = "#FFFFFF",
    emissive = 0,
    ao = 1,
  ) {
    const hh = h * 0.5;
    for (let i = 0; i < sides; i += 1) {
      const a0 = (i / sides) * Math.PI * 2;
      const a1 = ((i + 1) / sides) * Math.PI * 2;
      const u0 = i / sides;
      const u1 = (i + 1) / sides;
      const t0: Vec3 = [cx + Math.cos(a0) * rxTop, cy + hh, cz + Math.sin(a0) * rzTop];
      const t1: Vec3 = [cx + Math.cos(a1) * rxTop, cy + hh, cz + Math.sin(a1) * rzTop];
      const b0: Vec3 = [cx + Math.cos(a0) * rxBot, cy - hh, cz + Math.sin(a0) * rzBot];
      const b1: Vec3 = [cx + Math.cos(a1) * rxBot, cy - hh, cz + Math.sin(a1) * rzBot];
      const n0: Vec3 = [Math.cos(a0), 0.15, Math.sin(a0)];
      const n1: Vec3 = [Math.cos(a1), 0.15, Math.sin(a1)];

      this.pushTri(b0, b1, t1, tile, [u0, 1], [u1, 1], [u1, 0], tintHex, ao, emissive, n0, n1, n1);
      this.pushTri(b0, t1, t0, tile, [u0, 1], [u1, 0], [u0, 0], tintHex, ao, emissive, n0, n1, n0);
      this.pushTri([cx, cy + hh, cz], t0, t1, tile, [0.5, 0.5], [0, 0], [1, 0], tintHex, ao * 1.03, emissive);
    }
  }

  addDome(
    cx: number,
    cy: number,
    cz: number,
    rx: number,
    ry: number,
    rz: number,
    tile: TileIndex,
    tintHex = "#FFFFFF",
    emissive = 0,
    rings = 7,
    segs = 14,
  ) {
    const pt = (lat: number, lon: number): [Vec3, Vec3] => {
      const cl = Math.cos(lat);
      const sl = Math.sin(lat);
      const pos: Vec3 = [cx + cl * Math.cos(lon) * rx, cy + sl * ry, cz + cl * Math.sin(lon) * rz];
      const n: Vec3 = [cl * Math.cos(lon), sl, cl * Math.sin(lon)];
      return [pos, n];
    };

    for (let r = 0; r < rings; r += 1) {
      const lat0 = (r / rings) * (Math.PI * 0.5);
      const lat1 = ((r + 1) / rings) * (Math.PI * 0.5);
      for (let s = 0; s < segs; s += 1) {
        const lon0 = (s / segs) * Math.PI * 2;
        const lon1 = ((s + 1) / segs) * Math.PI * 2;
        const [p00, n00] = pt(lat0, lon0);
        const [p10, n10] = pt(lat0, lon1);
        const [p01, n01] = pt(lat1, lon0);
        const [p11, n11] = pt(lat1, lon1);
        const u0 = s / segs;
        const u1 = (s + 1) / segs;
        const v0 = 1 - r / rings;
        const v1 = 1 - (r + 1) / rings;
        this.pushTri(p00, p01, p11, tile, [u0, v0], [u0, v1], [u1, v1], tintHex, 1, emissive, n00, n01, n11);
        if (r < rings - 1) {
          this.pushTri(p00, p11, p10, tile, [u0, v0], [u1, v1], [u1, v0], tintHex, 1, emissive, n00, n11, n10);
        }
      }
    }
  }

  /** Curved tree trunk + organic branches (foliage canopy rendered via soft blossom sprites) */
  addTreeTrunk(cx: number, cy: number, cz: number, scale: number, tint = "#755246"): Vec3[] {
    const h = 0.34 * scale;
    const lean = Math.sin(cx * 3.1 + cz * 2.3) * 0.04 * scale;
    this.addCylinder(cx + lean * 0.4, cy + h * 0.45, cz, 0.032 * scale, 0.032 * scale, 0.058 * scale, 0.058 * scale, h, 8, 6, tint, 0, 0.92);
    // Branches
    this.addBox(cx + lean + 0.06 * scale, cy + h * 0.85, cz + 0.03 * scale, 0.14 * scale, 0.025 * scale, 0.025 * scale, 6, tint, 0, 0.45, 1, 1, 0.9);
    this.addBox(cx + lean - 0.05 * scale, cy + h * 0.82, cz - 0.04 * scale, 0.12 * scale, 0.024 * scale, 0.024 * scale, 6, tint, 0, -0.5, 1, 1, 0.9);
    return [
      [cx + lean, cy + h + 0.08 * scale, cz],
      [cx + lean + 0.12 * scale, cy + h + 0.03 * scale, cz + 0.06 * scale],
      [cx + lean - 0.11 * scale, cy + h + 0.02 * scale, cz - 0.05 * scale],
      [cx + lean, cy + h + 0.18 * scale, cz - 0.02 * scale],
    ];
  }

  addLanternPost(cx: number, cy: number, cz: number, h = 0.2) {
    this.addCylinder(cx, cy + h * 0.5, cz, 0.014, 0.014, 0.022, 0.022, h, 6, 6, "#49352F", 0, 0.9);
    this.addBox(cx, cy + h + 0.025, cz, 0.055, 0.065, 0.055, 5, "#FFE8A8", 1.15, 0, 1, 1, 1);
    this.addCurvedRoof(cx, cy + h + 0.056, cz, 0.085, 0.04, 0.085, 4, "#49352F");
  }

  addFlowerPot(cx: number, cy: number, cz: number, flowerHex: string) {
    this.addCylinder(cx, cy + 0.032, cz, 0.045, 0.045, 0.03, 0.03, 0.064, 8, 4, "#D68A76", 0, 0.95);
    this.addDome(cx, cy + 0.064, cz, 0.055, 0.045, 0.055, 0, flowerHex, 0.15, 4, 8);
  }
}

/** Organic heightfield for island top meadow */
export function islandSurfaceHeight(localX: number, localZ: number, radiusX: number, radiusZ: number, seed: number): number {
  const r = Math.hypot(localX / radiusX, localZ / radiusZ);
  const dome = Math.max(0, 1 - r * r) * 0.11;
  const ripple = fbm(localX * 1.4 + seed, localZ * 1.4 - seed) * 0.045 * Math.max(0, 1 - r * 0.7);
  return 0.05 + dome + ripple;
}

/** Sculpted smooth high-resolution organic floating island */
function addOrganicIslandTerrain(
  m: RichMeshBuilder,
  rx: number,
  rz: number,
  depth: number,
  seed: number,
) {
  const segs = 34;
  const topRings = 5;
  const cliffRings = 11;

  // Build smooth top meadow surface
  const topGrid: Vec3[][] = [];
  const topNorms: Vec3[][] = [];
  for (let r = 0; r <= topRings; r += 1) {
    const t = r / topRings;
    const row: Vec3[] = [];
    const nRow: Vec3[] = [];
    for (let s = 0; s <= segs; s += 1) {
      const a = (s / segs) * Math.PI * 2;
      const edgeNoise = 1 + fbm(Math.cos(a) * 1.9 + seed, Math.sin(a) * 1.9 - seed) * 0.11 * t;
      const px = Math.cos(a) * rx * t * edgeNoise;
      const pz = Math.sin(a) * rz * t * edgeNoise;
      const py = islandSurfaceHeight(px, pz, rx, rz, seed);
      row.push([px, py, pz]);
      nRow.push([Math.cos(a) * 0.18 * t, 0.98, Math.sin(a) * 0.18 * t]);
    }
    topGrid.push(row);
    topNorms.push(nRow);
  }

  for (let r = 0; r < topRings; r += 1) {
    for (let s = 0; s < segs; s += 1) {
      const p00 = topGrid[r][s];
      const p10 = topGrid[r][s + 1];
      const p01 = topGrid[r + 1][s];
      const p11 = topGrid[r + 1][s + 1];
      const n00 = topNorms[r][s];
      const n10 = topNorms[r][s + 1];
      const n01 = topNorms[r + 1][s];
      const n11 = topNorms[r + 1][s + 1];
      const ao = lerp(1.03, 0.94, r / topRings);
      const u0 = (p00[0] / (rx * 2) + 0.5) % 1;
      const v0 = (p00[2] / (rz * 2) + 0.5) % 1;
      const u1 = (p11[0] / (rx * 2) + 0.5) % 1;
      const v1 = (p11[2] / (rz * 2) + 0.5) % 1;
      m.pushTri(p00, p01, p11, 0, [u0, v0], [u0, v1], [u1, v1], "#FFFFFF", ao, 0, n00, n01, n11);
      m.pushTri(p00, p11, p10, 0, [u0, v0], [u1, v1], [u1, v0], "#FFFFFF", ao, 0, n00, n11, n10);
    }
  }

  // Overhanging mossy lip + stratified stalactite cliff base
  const cliffGrid: Vec3[][] = [topGrid[topRings]];
  const cliffNorms: Vec3[][] = [];
  for (let c = 1; c <= cliffRings; c += 1) {
    const t = c / cliffRings;
    const row: Vec3[] = [];
    for (let s = 0; s <= segs; s += 1) {
      const a = (s / segs) * Math.PI * 2;
      const rimPt = topGrid[topRings][s];
      // Overhang lip then organic taper into stalactite rock tip
      const lipCurve = t < 0.14 ? 1.03 : Math.pow(1 - (t - 0.14) / 0.86, 0.72);
      const crag = 1 + fbm(Math.cos(a) * 2.6 + seed + t * 2.1, Math.sin(a) * 2.6 - seed) * 0.22 * (1 - t * 0.45);
      const spireTwist = Math.sin(a * 3 + seed) * 0.14 * t;
      const px = rimPt[0] * lipCurve * crag + spireTwist;
      const pz = rimPt[2] * lipCurve * crag + Math.cos(a * 2 + seed) * 0.1 * t;
      const py = rimPt[1] - Math.pow(t, 0.92) * depth - Math.abs(fbm(a * 2.2, t * 3 + seed)) * 0.12;
      row.push([px, py, pz]);
    }
    cliffGrid.push(row);
  }

  for (let c = 0; c <= cliffRings; c += 1) {
    const nRow: Vec3[] = [];
    for (let s = 0; s <= segs; s += 1) {
      const a = (s / segs) * Math.PI * 2;
      const t = c / cliffRings;
      nRow.push([Math.cos(a) * 0.85, lerp(0.15, -0.65, t), Math.sin(a) * 0.85]);
    }
    cliffNorms.push(nRow);
  }

  for (let c = 0; c < cliffRings; c += 1) {
    const t0 = c / cliffRings;
    const t1 = (c + 1) / cliffRings;
    const ao0 = lerp(0.95, 0.56, t0);
    const ao1 = lerp(0.95, 0.52, t1);
    const tint = c === 0 ? "#DCE5C8" : "#FFFFFF";
    for (let s = 0; s < segs; s += 1) {
      const p00 = cliffGrid[c][s];
      const p10 = cliffGrid[c][s + 1];
      const p01 = cliffGrid[c + 1][s];
      const p11 = cliffGrid[c + 1][s + 1];
      const n00 = cliffNorms[c][s];
      const n10 = cliffNorms[c][s + 1];
      const n01 = cliffNorms[c + 1][s];
      const n11 = cliffNorms[c + 1][s + 1];
      const u0 = (s / segs) * 2 % 1;
      const u1 = ((s + 1) / segs) * 2 % 1 || 1;
      m.pushTri(p00, p10, p11, 2, [u0, t0], [u1, t0], [u1, t1], tint, (ao0 + ao1) * 0.5, 0, n00, n10, n11);
      m.pushTri(p00, p11, p01, 2, [u0, t0], [u1, t1], [u0, t1], tint, (ao0 + ao1) * 0.5, 0, n00, n11, n01);
    }
  }
}

/** Winding cobblestone path + stone steps on an island */
function addCobblePath(m: RichMeshBuilder, points: Vec3[], width = 0.2) {
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const dx = b[0] - a[0];
    const dz = b[2] - a[2];
    const len = Math.hypot(dx, dz) || 1;
    const px = (-dz / len) * (width * 0.5);
    const pz = (dx / len) * (width * 0.5);
    const q0: Vec3 = [a[0] - px, a[1] + 0.014, a[2] - pz];
    const q1: Vec3 = [a[0] + px, a[1] + 0.014, a[2] + pz];
    const q2: Vec3 = [b[0] + px, b[1] + 0.014, b[2] + pz];
    const q3: Vec3 = [b[0] - px, b[1] + 0.014, b[2] - pz];
    m.pushTri(q0, q3, q2, 1, [0, 1], [0, 0], [1, 0], "#FFFFFF", 0.98);
    m.pushTri(q0, q2, q1, 1, [0, 1], [1, 0], [1, 1], "#FFFFFF", 0.98);
  }
}

export type BlossomCluster = {
  islandIdx: number;
  pos: Vec3;
  scale: number;
  tint: [number, number, number];
};

export type IslandBuildOutput = {
  verts: Float32Array;
  blossoms: BlossomCluster[];
};

export function buildDetailedIsland(id: IslandId, islandIdx: number): IslandBuildOutput {
  const m = new RichMeshBuilder();
  const blossoms: BlossomCluster[] = [];

  const addTree = (cx: number, cz: number, rx: number, rz: number, seed: number, scale: number, tintHex: string) => {
    const y = islandSurfaceHeight(cx, cz, rx, rz, seed) - 0.02;
    const tips = m.addTreeTrunk(cx, y, cz, scale);
    const rgb = hexToRgb(tintHex);
    for (let i = 0; i < tips.length; i += 1) {
      blossoms.push({
        islandIdx,
        pos: tips[i],
        scale: (0.28 + (i % 2) * 0.08) * scale,
        tint: rgb,
      });
    }
  };

  if (id === "flower-garden") {
    const rx = 1.12;
    const rz = 0.96;
    const seed = 11.4;
    addOrganicIslandTerrain(m, rx, rz, 1.08, seed);

    const gY = islandSurfaceHeight(-0.08, -0.08, rx, rz, seed);
    // Stone foundation
    m.addBox(-0.08, gY + 0.06, -0.08, 0.88, 0.14, 0.66, 1, "#F7ECF0", 0, 0, 1, 0.5, 0.92);
    // Victorian Conservatory main hall (glowing golden glass + cream ironwork frame)
    m.addBox(-0.08, gY + 0.28, -0.08, 0.78, 0.34, 0.56, 5, "#FFEFC7", 0.72, 0, 1, 1, 1);
    // Cream timber ribs around greenhouse
    for (let x = -0.46; x <= 0.31; x += 0.25) {
      m.addBox(x, gY + 0.3, 0.21, 0.035, 0.4, 0.03, 3, "#FFF8FA", 0, 0, 0.3, 1);
      m.addBox(x, gY + 0.3, -0.37, 0.035, 0.4, 0.03, 3, "#FFF8FA", 0, 0, 0.3, 1);
    }
    m.addCurvedRoof(-0.08, gY + 0.45, -0.08, 0.88, 0.28, 0.64, 7, "#FFE8F0");
    // Side conservatory wing + striped market stall awning
    m.addBox(0.45, gY + 0.21, 0.04, 0.34, 0.28, 0.38, 3, "#FAF3EC", 0.12, 0, 1, 1);
    m.addCurvedRoof(0.45, gY + 0.35, 0.04, 0.42, 0.18, 0.44, 4, "#EAB7C7");
    m.addBox(0.45, gY + 0.24, 0.3, 0.38, 0.06, 0.16, 7, "#FFFFFF", 0, 0, 1, 0.5);
    // Wooden flower market cart & bouquets out front
    m.addBox(-0.34, gY + 0.09, 0.34, 0.28, 0.08, 0.16, 6, "#A6765C", 0, 0.2);
    m.addFlowerPot(-0.4, gY + 0.13, 0.34, "#F49AB8");
    m.addFlowerPot(-0.28, gY + 0.13, 0.33, "#FFD97D");
    m.addFlowerPot(0.18, gY + 0.03, 0.38, "#E989A9");
    m.addFlowerPot(0.46, gY + 0.03, 0.38, "#FAD2E0");
    // Garden path + stone steps + lanterns
    addCobblePath(m, [
      [-0.08, gY, 0.2],
      [0.05, gY - 0.01, 0.48],
      [0.36, gY - 0.03, 0.7],
    ]);
    m.addLanternPost(-0.22, gY, 0.42, 0.18);
    m.addLanternPost(0.32, gY - 0.02, 0.56, 0.18);

    addTree(-0.68, -0.22, rx, rz, seed, 1.05, "#F9C5D5");
    addTree(0.72, -0.25, rx, rz, seed, 0.92, "#F4A4C0");
    addTree(-0.52, 0.42, rx, rz, seed, 0.72, "#FAD8E4");
  } else if (id === "jewellery-studio") {
    const rx = 1.08;
    const rz = 0.94;
    const seed = 23.8;
    addOrganicIslandTerrain(m, rx, rz, 1.04, seed);

    const gY = islandSurfaceHeight(0, -0.06, rx, rz, seed);
    // Stone plinth
    m.addBox(0, gY + 0.06, -0.06, 0.92, 0.14, 0.68, 1, "#FAF3EE", 0, 0, 1, 0.5, 0.94);
    // Main two-tier pastel jewellery boutique
    m.addBox(0, gY + 0.27, -0.06, 0.82, 0.34, 0.58, 3, "#FFF6F8", 0.12);
    // Glowing bay showcase windows
    m.addBox(-0.22, gY + 0.25, 0.24, 0.24, 0.22, 0.04, 5, "#FFEAA8", 0.9);
    m.addBox(0.22, gY + 0.25, 0.24, 0.24, 0.22, 0.04, 5, "#FFEAA8", 0.9);
    m.addBox(0, gY + 0.22, 0.24, 0.15, 0.26, 0.04, 6, "#5C3D34");
    // Mansard curved shingle roof + golden cupola tower
    m.addCurvedRoof(0, gY + 0.44, -0.06, 0.92, 0.26, 0.66, 4, "#DF9CB0");
    m.addCylinder(0, gY + 0.68, -0.06, 0.16, 0.16, 0.2, 0.2, 0.22, 10, 3, "#FFF6F8", 0.2);
    m.addDome(0, gY + 0.79, -0.06, 0.19, 0.17, 0.19, 4, "#EAB7C7", 0.15);
    m.addCylinder(0, gY + 1.0, -0.06, 0.015, 0.015, 0.03, 0.03, 0.14, 6, 4, "#F4C26B", 0.45);
    // Striped boutique awning & flower window boxes
    m.addBox(0, gY + 0.38, 0.28, 0.72, 0.05, 0.14, 7, "#FFFFFF");
    m.addFlowerPot(-0.42, gY + 0.02, 0.32, "#F49AB8");
    m.addFlowerPot(0.42, gY + 0.02, 0.32, "#FFE08C");
    addCobblePath(m, [
      [0, gY, 0.25],
      [-0.18, gY - 0.01, 0.5],
      [-0.4, gY - 0.03, 0.68],
    ]);
    m.addLanternPost(-0.32, gY, 0.42, 0.19);
    m.addLanternPost(0.32, gY, 0.42, 0.19);

    addTree(-0.64, -0.22, rx, rz, seed, 1.0, "#F6B5CB");
    addTree(0.65, -0.24, rx, rz, seed, 0.96, "#FAD8E4");
  } else if (id === "gift-village") {
    const rx = 1.24;
    const rz = 1.08;
    const seed = 37.2;
    addOrganicIslandTerrain(m, rx, rz, 1.22, seed);

    const gY = islandSurfaceHeight(0, -0.08, rx, rz, seed);
    // Grand stone terrace plaza
    m.addCylinder(0, gY + 0.05, -0.02, 0.78, 0.66, 0.84, 0.72, 0.12, 16, 1, "#FAF3EE", 0, 0.95);
    // Two-story storybook gift cottage
    m.addBox(0, gY + 0.3, -0.1, 0.92, 0.42, 0.66, 3, "#FFF5F7", 0.12);
    // Glowing arched entrance & cottage display windows
    m.addBox(0, gY + 0.24, 0.24, 0.22, 0.28, 0.04, 5, "#FFE8A3", 0.95);
    m.addBox(-0.29, gY + 0.3, 0.24, 0.2, 0.2, 0.04, 5, "#FFE498", 0.9);
    m.addBox(0.29, gY + 0.3, 0.24, 0.2, 0.2, 0.04, 5, "#FFE498", 0.9);
    m.addBox(-0.47, gY + 0.3, -0.1, 0.04, 0.2, 0.24, 5, "#FFE498", 0.85);
    m.addBox(0.47, gY + 0.3, -0.1, 0.04, 0.2, 0.24, 5, "#FFE498", 0.85);
    // Curved rose-crimson roof + dormer + stone chimney
    m.addCurvedRoof(0, gY + 0.51, -0.1, 1.04, 0.36, 0.76, 4, "#D16D8D");
    m.addBox(0.3, gY + 0.72, -0.22, 0.13, 0.26, 0.13, 2, "#C9A5A8");
    // Sculpted 3D satin ribbon bow draped across Gift Village rooftop
    m.addBox(0, gY + 0.69, -0.1, 0.16, 0.38, 0.78, 7, "#E97B9F", 0.15);
    m.addDome(-0.17, gY + 0.88, -0.1, 0.17, 0.11, 0.12, 7, "#F49EB9", 0.22);
    m.addDome(0.17, gY + 0.88, -0.1, 0.17, 0.11, 0.12, 7, "#F49EB9", 0.22);
    m.addDome(0, gY + 0.88, -0.1, 0.08, 0.08, 0.08, 4, "#D65A80", 0.24);
    // Outdoor gift display tables with miniature wrapped gift boxes
    m.addBox(-0.42, gY + 0.14, 0.36, 0.22, 0.1, 0.14, 6, "#A6765C");
    m.addBox(-0.46, gY + 0.22, 0.36, 0.07, 0.07, 0.07, 7, "#FAD2E0", 0.15);
    m.addBox(-0.37, gY + 0.21, 0.36, 0.06, 0.06, 0.06, 4, "#FFE08C", 0.15);
    m.addBox(0.42, gY + 0.14, 0.36, 0.22, 0.1, 0.14, 6, "#A6765C");
    m.addFlowerPot(0.38, gY + 0.19, 0.36, "#F49AB8");
    m.addFlowerPot(0.46, gY + 0.19, 0.36, "#FAD2E0");

    // Four cobblestone paths radiating to bridges
    addCobblePath(m, [
      [0, gY + 0.01, 0.25],
      [0, gY, 0.72],
    ], 0.24);
    addCobblePath(m, [
      [-0.45, gY, 0.05],
      [-0.9, gY - 0.04, 0.1],
    ], 0.18);
    addCobblePath(m, [
      [0.45, gY, 0.05],
      [0.9, gY - 0.04, 0.1],
    ], 0.18);

    m.addLanternPost(-0.3, gY + 0.02, 0.56, 0.2);
    m.addLanternPost(0.3, gY + 0.02, 0.56, 0.2);

    addTree(-0.78, -0.28, rx, rz, seed, 1.06, "#F4A4C0");
    addTree(0.78, -0.26, rx, rz, seed, 1.02, "#F9C5D5");
    addTree(-0.72, 0.42, rx, rz, seed, 0.78, "#FAD8E4");
    addTree(0.72, 0.42, rx, rz, seed, 0.78, "#F6B5CB");
  } else if (id === "art-craft-studio") {
    const rx = 1.08;
    const rz = 0.94;
    const seed = 51.6;
    addOrganicIslandTerrain(m, rx, rz, 1.1, seed);

    const gY = islandSurfaceHeight(-0.08, -0.06, rx, rz, seed);
    m.addBox(-0.1, gY + 0.05, -0.06, 0.84, 0.12, 0.64, 1, "#EFE5DF", 0, 0, 1, 0.5, 0.92);
    m.addBox(-0.1, gY + 0.26, -0.06, 0.74, 0.36, 0.54, 3, "#FAF3EC", 0.1);
    m.addBox(-0.1, gY + 0.28, 0.22, 0.32, 0.24, 0.04, 5, "#FFE49E", 0.9);
    m.addCurvedRoof(-0.1, gY + 0.44, -0.06, 0.86, 0.29, 0.64, 4, "#9A747D");
    // Wooden veranda + outdoor painter's easel & palette display
    m.addBox(0.38, gY + 0.06, 0.14, 0.44, 0.06, 0.42, 6, "#A6765C");
    m.addBox(0.46, gY + 0.2, 0.18, 0.04, 0.28, 0.04, 6, "#6D4B3B", 0, -0.25);
    m.addBox(0.46, gY + 0.28, 0.2, 0.22, 0.22, 0.03, 3, "#FFF5F7", 0.25, -0.25);
    m.addBox(0.46, gY + 0.29, 0.22, 0.15, 0.14, 0.02, 7, "#EAB7C7", 0.2, -0.25);
    m.addFlowerPot(0.34, gY + 0.09, 0.32, "#FFD97D");
    m.addFlowerPot(-0.44, gY + 0.02, 0.36, "#F49AB8");
    addCobblePath(m, [
      [-0.1, gY, 0.24],
      [0.14, gY - 0.01, 0.48],
      [0.42, gY - 0.03, 0.64],
    ]);
    m.addLanternPost(-0.28, gY, 0.44, 0.19);

    addTree(-0.66, -0.2, rx, rz, seed, 1.0, "#F6B5CB");
    addTree(0.64, -0.28, rx, rz, seed, 0.9, "#FAD8E4");
  } else {
    // Cozy Home
    const rx = 1.08;
    const rz = 0.94;
    const seed = 64.9;
    addOrganicIslandTerrain(m, rx, rz, 1.06, seed);

    const gY = islandSurfaceHeight(0, -0.06, rx, rz, seed);
    m.addBox(0, gY + 0.05, -0.06, 0.88, 0.12, 0.66, 1, "#F4EAE4", 0, 0, 1, 0.5, 0.93);
    m.addBox(0, gY + 0.27, -0.06, 0.78, 0.36, 0.56, 3, "#FAF4EE", 0.12);
    m.addBox(-0.21, gY + 0.26, 0.23, 0.2, 0.2, 0.04, 5, "#FFD87D", 0.94);
    m.addBox(0.21, gY + 0.26, 0.23, 0.2, 0.2, 0.04, 5, "#FFD87D", 0.94);
    m.addBox(0, gY + 0.22, 0.23, 0.14, 0.26, 0.04, 6, "#6B4435");
    m.addCurvedRoof(0, gY + 0.45, -0.06, 0.9, 0.28, 0.66, 4, "#DC8E86");
    // Stone chimney
    m.addBox(0.26, gY + 0.64, -0.18, 0.12, 0.26, 0.12, 2, "#C2A19E");
    // Wooden porch & bench
    m.addBox(0, gY + 0.08, 0.34, 0.64, 0.06, 0.24, 6, "#9B6D56");
    m.addFlowerPot(-0.26, gY + 0.11, 0.4, "#F49AB8");
    m.addFlowerPot(0.26, gY + 0.11, 0.4, "#FFE08C");
    addCobblePath(m, [
      [0, gY, 0.44],
      [-0.22, gY - 0.02, 0.62],
    ]);
    m.addLanternPost(-0.34, gY + 0.02, 0.48, 0.19);
    m.addLanternPost(0.34, gY + 0.02, 0.48, 0.19);

    addTree(-0.65, -0.2, rx, rz, seed, 1.0, "#F4A4C0");
    addTree(0.65, -0.22, rx, rz, seed, 0.94, "#F9C5D5");
  }

  return { verts: new Float32Array(m.data), blossoms };
}

export function buildWorldScenery(): { verts: Float32Array; blossoms: BlossomCluster[] } {
  const m = new RichMeshBuilder();
  const blossoms: BlossomCluster[] = [];

  // 1. Foreground lower garden pier islet
  const pierM = new RichMeshBuilder();
  addOrganicIslandTerrain(pierM, 0.78, 0.66, 0.72, 91.2);
  pierM.addBox(0, 0.15, 0.15, 0.56, 0.06, 0.54, 6, "#A4745C");
  pierM.addLanternPost(-0.28, 0.16, 0.36, 0.17);
  pierM.addLanternPost(0.28, 0.16, 0.36, 0.17);
  pierM.addFlowerPot(-0.42, 0.08, 0.14, "#F49AB8");
  pierM.addFlowerPot(0.42, 0.08, 0.14, "#FAD2E0");
  for (let i = 0; i < pierM.data.length; i += 12) {
    m.data.push(
      pierM.data[i] + 0,
      pierM.data[i + 1] - 1.72,
      pierM.data[i + 2] + 1.25,
      pierM.data[i + 3],
      pierM.data[i + 4],
      pierM.data[i + 5],
      pierM.data[i + 6],
      pierM.data[i + 7],
      pierM.data[i + 8],
      pierM.data[i + 9],
      pierM.data[i + 10],
      pierM.data[i + 11],
    );
  }

  // 2. Arched catenary wooden suspension bridges with fairy string lights
  const bridgePairs: Array<[Vec3, Vec3]> = [
    [[-2.02, 1.32, -0.05], [-0.88, 0.42, 0.25]], // Flower Garden <-> Gift Village
    [[1.96, 1.36, -0.08], [0.88, 0.42, 0.25]], // Jewellery Studio <-> Gift Village
    [[-2.24, -0.56, 0.42], [-0.88, 0.28, 0.52]], // Art & Craft Studio <-> Gift Village
    [[2.18, -0.5, 0.46], [0.88, 0.28, 0.52]], // Cozy Home <-> Gift Village
    [[0.0, 0.24, 0.98], [0.0, -1.56, 1.18]], // Gift Village <-> Lower Pier
  ];

  for (const [a, b] of bridgePairs) {
    const steps = 16;
    const dx = b[0] - a[0];
    const dz = b[2] - a[2];
    const yaw = Math.atan2(dx, dz);
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const arch = Math.sin(t * Math.PI) * 0.22;
      const px = lerp(a[0], b[0], t);
      const py = lerp(a[1], b[1], t) + arch;
      const pz = lerp(a[2], b[2], t);
      m.addBox(px, py, pz, 0.22, 0.036, 0.12, 6, "#A6765C", 0, yaw);

      if (i % 4 === 0) {
        const postH = 0.14;
        const ox = Math.cos(yaw) * 0.11;
        const oz = -Math.sin(yaw) * 0.11;
        m.addBox(px + ox, py + postH * 0.5, pz + oz, 0.024, postH, 0.024, 6, "#6E4838", 0, yaw);
        m.addBox(px - ox, py + postH * 0.5, pz - oz, 0.024, postH, 0.024, 6, "#6E4838", 0, yaw);
        if (i === 4 || i === 12) {
          m.addDome(px + ox, py + postH + 0.025, pz + oz, 0.026, 0.03, 0.026, 5, "#FFE8A3", 1.1, 4, 6);
          m.addDome(px - ox, py + postH + 0.025, pz - oz, 0.026, 0.03, 0.026, 5, "#FFE8A3", 1.1, 4, 6);
        }
      } else if (i % 2 === 1) {
        // Tiny warm fairy bulbs along rope handrail
        const ox = Math.cos(yaw) * 0.11;
        const oz = -Math.sin(yaw) * 0.11;
        m.addDome(px + ox, py + 0.11, pz + oz, 0.014, 0.014, 0.014, 5, "#FFF0B8", 1.2, 3, 5);
        m.addDome(px - ox, py + 0.11, pz - oz, 0.014, 0.014, 0.014, 5, "#FFF0B8", 1.2, 3, 5);
      }
    }
  }

  // 3. Distant floating background islands & fairytale pastel castles for continuous horizon depth
  const distantCastles = [
    { x: 3.6, y: 2.55, z: -5.4, s: 1.05, seed: 5.1 },
    { x: -2.2, y: 2.45, z: -6.2, s: 0.92, seed: 9.7 },
    { x: -5.4, y: 1.55, z: -5.2, s: 0.78, seed: 13.3 },
    { x: 5.6, y: 1.35, z: -5.6, s: 0.8, seed: 17.8 },
  ];

  for (const dc of distantCastles) {
    const tmp = new RichMeshBuilder();
    addOrganicIslandTerrain(tmp, 1.1 * dc.s, 0.85 * dc.s, 1.0 * dc.s, dc.seed);
    tmp.addBox(0, 0.32 * dc.s, 0, 0.72 * dc.s, 0.45 * dc.s, 0.42 * dc.s, 3, "#FCE7EF", 0.15);
    tmp.addCylinder(-0.34 * dc.s, 0.45 * dc.s, 0, 0.14 * dc.s, 0.14 * dc.s, 0.16 * dc.s, 0.16 * dc.s, 0.72 * dc.s, 10, 3, "#FCE7EF", 0.15);
    tmp.addDome(-0.34 * dc.s, 0.81 * dc.s, 0, 0.18 * dc.s, 0.34 * dc.s, 0.18 * dc.s, 4, "#DFA3BA", 0.18);
    tmp.addCylinder(0.34 * dc.s, 0.45 * dc.s, 0, 0.14 * dc.s, 0.14 * dc.s, 0.16 * dc.s, 0.16 * dc.s, 0.72 * dc.s, 10, 3, "#FCE7EF", 0.15);
    tmp.addDome(0.34 * dc.s, 0.81 * dc.s, 0, 0.18 * dc.s, 0.34 * dc.s, 0.18 * dc.s, 4, "#DFA3BA", 0.18);
    tmp.addCylinder(0, 0.62 * dc.s, 0, 0.18 * dc.s, 0.18 * dc.s, 0.2 * dc.s, 0.2 * dc.s, 0.92 * dc.s, 10, 3, "#FFF0F5", 0.2);
    tmp.addDome(0, 1.08 * dc.s, 0, 0.24 * dc.s, 0.46 * dc.s, 0.24 * dc.s, 4, "#D78CA7", 0.2);
    tmp.addBox(0, 0.38 * dc.s, 0.22 * dc.s, 0.14 * dc.s, 0.2 * dc.s, 0.02, 5, "#FFE8A8", 0.7);
    for (let i = 0; i < tmp.data.length; i += 12) {
      m.data.push(
        tmp.data[i] + dc.x,
        tmp.data[i + 1] + dc.y,
        tmp.data[i + 2] + dc.z,
        tmp.data[i + 3],
        tmp.data[i + 4],
        tmp.data[i + 5],
        tmp.data[i + 6],
        tmp.data[i + 7],
        tmp.data[i + 8],
        tmp.data[i + 9],
        tmp.data[i + 10],
        tmp.data[i + 11],
      );
    }
    blossoms.push({
      islandIdx: -1,
      pos: [dc.x - 0.7 * dc.s, dc.y + 0.22 * dc.s, dc.z + 0.1],
      scale: 0.4 * dc.s,
      tint: hexToRgb("#FAD2E0"),
    });
    blossoms.push({
      islandIdx: -1,
      pos: [dc.x + 0.7 * dc.s, dc.y + 0.22 * dc.s, dc.z + 0.1],
      scale: 0.4 * dc.s,
      tint: hexToRgb("#F6B5CB"),
    });
  }

  return { verts: new Float32Array(m.data), blossoms };
}

export function buildBalloonMesh(): Float32Array {
  const m = new RichMeshBuilder();
  m.addDome(0, 0.22, 0, 0.24, 0.28, 0.24, 7, "#F7B5C9", 0.18, 8, 16);
  m.addCylinder(0, 0.12, 0, 0.22, 0.22, 0.12, 0.12, 0.22, 14, 7, "#F29CB9", 0.15);
  m.addBox(0, -0.14, 0, 0.1, 0.08, 0.1, 6, "#9B6D56");
  return new Float32Array(m.data);
}

/** Instanced flower & grass mesh (5-petal blossom + short stem) */
export function buildFlowerTemplateMesh(): Float32Array {
  const m = new RichMeshBuilder();
  // Stem & two leaves
  m.addBox(0, 0.032, 0, 0.008, 0.064, 0.008, 0, "#759262", 0, 0, 1, 1, 0.9);
  // 5-petal blossom crown
  for (let p = 0; p < 5; p += 1) {
    const a = (p / 5) * Math.PI * 2;
    const px = Math.cos(a) * 0.017;
    const pz = Math.sin(a) * 0.017;
    m.pushTri(
      [0, 0.066, 0],
      [px + Math.cos(a + 0.6) * 0.016, 0.072, pz + Math.sin(a + 0.6) * 0.016],
      [px + Math.cos(a - 0.6) * 0.016, 0.072, pz + Math.sin(a - 0.6) * 0.016],
      0,
      [0.5, 0.5],
      [0.8, 0.2],
      [0.2, 0.2],
      "#FFFFFF",
      1,
      0.16,
    );
  }
  return new Float32Array(m.data);
}

/** Generates ~3,100 instanced flowers & lush plants distributed across the 5 islands */
export function buildInstancedFlowers(): Float32Array {
  // stride 8 per instance: localPos3 + scale1 + color3 + islandIdx1
  const out: number[] = [];
  const palette = [
    hexToRgb("#FFF0F3"),
    hexToRgb("#F7B8CC"),
    hexToRgb("#E989A9"),
    hexToRgb("#FFE08C"),
    hexToRgb("#C8B4E3"),
    hexToRgb("#A6AD91"),
    hexToRgb("#FAD2E0"),
  ];

  const configs: Array<{ id: IslandId; rx: number; rz: number; seed: number; count: number }> = [
    { id: "flower-garden", rx: 1.06, rz: 0.9, seed: 11.4, count: 780 },
    { id: "jewellery-studio", rx: 1.02, rz: 0.88, seed: 23.8, count: 520 },
    { id: "gift-village", rx: 1.18, rz: 1.02, seed: 37.2, count: 720 },
    { id: "art-craft-studio", rx: 1.02, rz: 0.88, seed: 51.6, count: 540 },
    { id: "cozy-home", rx: 1.02, rz: 0.88, seed: 64.9, count: 540 },
  ];

  let s = 918273;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  for (let idx = 0; idx < configs.length; idx += 1) {
    const cfg = configs[idx];
    const base = ISLAND_DESTINATIONS[idx].position;
    let placed = 0;
    let guard = 0;
    while (placed < cfg.count && guard < cfg.count * 4) {
      guard += 1;
      const angle = rand() * Math.PI * 2;
      const rad = Math.sqrt(rand());
      const lx = Math.cos(angle) * cfg.rx * rad * 0.94;
      const lz = Math.sin(angle) * cfg.rz * rad * 0.94;
      if (Math.abs(lx) < 0.44 && Math.abs(lz + 0.06) < 0.36) continue;
      const ly = islandSurfaceHeight(lx, lz, cfg.rx, cfg.rz, cfg.seed);
      const col = palette[Math.floor(rand() * palette.length)];
      const sc = 0.78 + rand() * 0.88;
      out.push(base[0] + lx, base[1] + ly, base[2] + lz, sc, col[0], col[1], col[2], idx);
      placed += 1;
    }
  }

  return new Float32Array(out);
}
