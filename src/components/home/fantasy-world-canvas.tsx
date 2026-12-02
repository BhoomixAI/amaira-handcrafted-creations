"use client";

import { useEffect, useRef, useState } from "react";
import { ISLAND_DESTINATIONS, type IslandId } from "./destinations";
import {
  buildBalloonMesh,
  buildDetailedIsland,
  buildFlowerTemplateMesh,
  buildInstancedFlowers,
  buildWorldScenery,
  type BlossomCluster,
  type Vec3,
} from "./world/geometry";
import {
  createAtlasTexture,
  createBlossomSpriteTexture,
  createCloudSpriteTexture,
} from "./world/textures";

export type ProjectedPin = {
  id: IslandId;
  topX: number;
  topY: number;
  labelX: number;
  labelY: number;
  scale: number;
  visible: boolean;
};

type FantasyWorldCanvasProps = {
  hoveredId: IslandId | null;
  focusedId: IslandId | null;
  tourActive: boolean;
  onHoverIsland: (id: IslandId | null) => void;
  onSelectIsland: (id: IslandId) => void;
  onPinsUpdate: (pins: Record<IslandId, ProjectedPin>) => void;
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mat4Identity(): Float32Array {
  const m = new Float32Array(16);
  m[0] = 1;
  m[5] = 1;
  m[10] = 1;
  m[15] = 1;
  return m;
}

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}

function mat4Ortho(
  left: number,
  right: number,
  bottom: number,
  top: number,
  near: number,
  far: number,
): Float32Array {
  const m = new Float32Array(16);
  m[0] = 2 / (right - left);
  m[5] = 2 / (top - bottom);
  m[10] = -2 / (far - near);
  m[12] = -(right + left) / (right - left);
  m[13] = -(top + bottom) / (top - bottom);
  m[14] = -(far + near) / (far - near);
  m[15] = 1;
  return m;
}

function mat4LookAt(eye: Vec3, target: Vec3, up: Vec3): Float32Array {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len;
  zy /= len;
  zz /= len;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len;
  xy /= len;
  xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const m = new Float32Array(16);
  m[0] = xx;
  m[1] = yx;
  m[2] = zx;
  m[4] = xy;
  m[5] = yy;
  m[6] = zy;
  m[8] = xz;
  m[9] = yz;
  m[10] = zz;
  m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  m[15] = 1;
  return m;
}

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col += 1) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function mat4TranslateRotateScale(
  tx: number,
  ty: number,
  tz: number,
  ry: number,
  sx = 1,
  sy = 1,
  sz = 1,
): Float32Array {
  const c = Math.cos(ry);
  const s = Math.sin(ry);
  const m = new Float32Array(16);
  m[0] = c * sx;
  m[2] = -s * sx;
  m[5] = sy;
  m[8] = s * sz;
  m[10] = c * sz;
  m[12] = tx;
  m[13] = ty;
  m[14] = tz;
  m[15] = 1;
  return m;
}

function projectToScreen(
  p: Vec3,
  viewProj: Float32Array,
  width: number,
  height: number,
): { x: number; y: number; visible: boolean } {
  const clipX = viewProj[0] * p[0] + viewProj[4] * p[1] + viewProj[8] * p[2] + viewProj[12];
  const clipY = viewProj[1] * p[0] + viewProj[5] * p[1] + viewProj[9] * p[2] + viewProj[13];
  const clipW = viewProj[3] * p[0] + viewProj[7] * p[1] + viewProj[11] * p[2] + viewProj[15];
  if (clipW <= 0.1) return { x: -9999, y: -9999, visible: false };
  const ndcX = clipX / clipW;
  const ndcY = clipY / clipW;
  return {
    x: (ndcX * 0.5 + 0.5) * width,
    y: (0.5 - ndcY * 0.5) * height,
    visible: ndcX > -1.2 && ndcX < 1.2 && ndcY > -1.2 && ndcY < 1.2,
  };
}

function buildWaterfallMesh(): Float32Array {
  const data: number[] = [];
  const falls: Array<{ x: number; yTop: number; yBot: number; z: number; w: number }> = [
    { x: -2.42, yTop: 1.28, yBot: -0.68, z: 0.25, w: 0.26 },
    { x: 2.34, yTop: 1.32, yBot: -0.62, z: 0.2, w: 0.24 },
    { x: -2.62, yTop: -0.68, yBot: -2.45, z: 0.78, w: 0.28 },
  ];

  const segs = 16;
  for (const f of falls) {
    for (let i = 0; i < segs; i += 1) {
      const t0 = i / segs;
      const t1 = (i + 1) / segs;
      const y0 = lerp(f.yTop, f.yBot, t0);
      const y1 = lerp(f.yTop, f.yBot, t1);
      const z0 = f.z + Math.sin(t0 * Math.PI * 0.5) * 0.2;
      const z1 = f.z + Math.sin(t1 * Math.PI * 0.5) * 0.2;
      const hw = f.w * (0.48 + t0 * 0.14);
      const hw1 = f.w * (0.48 + t1 * 0.14);
      data.push(
        f.x - hw, y0, z0, 0, t0,
        f.x + hw, y0, z0, 1, t0,
        f.x + hw1, y1, z1, 1, t1,
        f.x - hw, y0, z0, 0, t0,
        f.x + hw1, y1, z1, 1, t1,
        f.x - hw1, y1, z1, 0, t1,
      );
    }
  }
  return new Float32Array(data);
}

// --- GLSL Shaders ---
const SKY_VS = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.999, 1.0);
}`;

const SKY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform float uTime;
uniform vec2 uParallax;
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv + uParallax * 0.025;
  vec3 topCol = vec3(0.915, 0.698, 0.788);
  vec3 midCol = vec3(0.973, 0.855, 0.894);
  vec3 horizonCol = vec3(1.0, 0.929, 0.910);
  vec3 col = mix(horizonCol, midCol, smoothstep(0.05, 0.58, uv.y));
  col = mix(col, topCol, smoothstep(0.55, 1.0, uv.y));

  // Warm golden-hour sun halo & shafts
  vec2 sunPos = vec2(0.45, 0.74);
  float dist = length((uv - sunPos) * vec2(1.45, 1.0));
  col += vec3(1.0, 0.86, 0.72) * exp(-dist * 2.8) * 0.42;

  float angle = atan(uv.y - sunPos.y, uv.x - sunPos.x);
  float rays = pow(max(0.0, sin(angle * 8.0 + 0.6) * 0.5 + 0.5), 3.0);
  col += vec3(1.0, 0.94, 0.86) * rays * exp(-dist * 1.65) * 0.14;

  // Painterly multi-layer sky clouds
  float c1 = fbm(vec2(uv.x * 2.9 + uTime * 0.01, uv.y * 2.3));
  float c2 = fbm(vec2(uv.x * 5.2 - uTime * 0.007, uv.y * 3.8 + 4.1));
  float cloudMask = smoothstep(0.42, 0.8, c1 * 0.65 + c2 * 0.35);
  vec3 cloudCol = mix(vec3(0.988, 0.885, 0.922), vec3(1.0, 0.978, 0.968), smoothstep(0.22, 0.85, uv.y));
  col = mix(col, cloudCol, cloudMask * 0.72);

  // Subtle fairy sparkles
  vec2 grid = floor(uv * vec2(58.0, 34.0));
  vec2 gv = fract(uv * vec2(58.0, 34.0)) - 0.5;
  float r = hash(grid);
  if (r > 0.968 && uv.y > 0.38) {
    float tw = 0.5 + 0.5 * sin(uTime * 2.4 + r * 42.0);
    col += vec3(1.0, 0.95, 0.86) * smoothstep(0.22, 0.02, length(gv)) * tw * 0.65;
  }

  outColor = vec4(col, 1.0);
}`;

const SHADOW_VS = `#version 300 es
in vec3 aPos;
uniform mat4 uLightViewProj;
uniform mat4 uModel;
void main() {
  gl_Position = uLightViewProj * uModel * vec4(aPos, 1.0);
}`;

const SHADOW_FS = `#version 300 es
precision highp float;
out vec4 outColor;
void main() {
  outColor = vec4(1.0);
}`;

const MESH_VS = `#version 300 es
in vec3 aPos;
in vec3 aNorm;
in vec2 aUv;
in vec3 aTint;
in float aEmissive;

uniform mat4 uViewProj;
uniform mat4 uLightViewProj;
uniform mat4 uModel;

out vec3 vNorm;
out vec2 vUv;
out vec3 vTint;
out float vEmissive;
out vec3 vWorldPos;
out vec4 vShadowPos;

void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  vNorm = mat3(uModel) * aNorm;
  vUv = aUv;
  vTint = aTint;
  vEmissive = aEmissive;
  vShadowPos = uLightViewProj * wp;
  gl_Position = uViewProj * wp;
}`;

const MESH_FS = `#version 300 es
precision highp float;
in vec3 vNorm;
in vec2 vUv;
in vec3 vTint;
in float vEmissive;
in vec3 vWorldPos;
in vec4 vShadowPos;

uniform sampler2D uAtlas;
uniform sampler2D uShadowMap;
uniform float uGlowBoost;
uniform vec3 uCamPos;

out vec4 outColor;

float computeShadow(vec4 sp, vec3 n, vec3 lightDir) {
  vec3 proj = sp.xyz / max(sp.w, 0.0001);
  proj = proj * 0.5 + 0.5;
  if (proj.x < 0.02 || proj.x > 0.98 || proj.y < 0.02 || proj.y > 0.98 || proj.z > 0.99) {
    return 1.0;
  }
  float bias = max(0.0045 * (1.0 - dot(n, lightDir)), 0.0018);
  float texel = 1.0 / 1024.0;
  float shadow = 0.0;
  for (int x = -1; x <= 1; x++) {
    for (int y = -1; y <= 1; y++) {
      float d = texture(uShadowMap, proj.xy + vec2(x, y) * texel).r;
      shadow += (proj.z - bias > d) ? 0.42 : 1.0;
    }
  }
  return shadow / 9.0;
}

void main() {
  vec4 texCol = texture(uAtlas, vUv);
  vec3 albedo = texCol.rgb * vTint;

  vec3 n = normalize(vNorm);
  vec3 sunDir = normalize(vec3(-0.42, 0.84, 0.48));
  float diff = max(dot(n, sunDir), 0.0);
  float shadow = computeShadow(vShadowPos, n, sunDir);
  float hemi = n.y * 0.5 + 0.5;

  vec3 skyAmbient = mix(vec3(0.70, 0.54, 0.64), vec3(1.0, 0.91, 0.94), hemi) * 0.58;
  vec3 sunLight = vec3(1.0, 0.91, 0.80) * diff * shadow * 0.64;

  vec3 viewDir = normalize(uCamPos - vWorldPos);
  float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
  vec3 rimGlow = vec3(1.0, 0.82, 0.88) * rim * 0.24;

  vec3 lit = albedo * (skyAmbient + sunLight) + rimGlow;
  lit += albedo * (vEmissive * (0.95 + uGlowBoost * 0.6));

  // Warm atmospheric rose-peach haze on distant castles/islands
  float dist = length(vWorldPos - uCamPos);
  float fog = smoothstep(8.5, 16.2, dist);
  lit = mix(lit, vec3(0.975, 0.865, 0.902), fog * 0.68);

  outColor = vec4(lit, 1.0);
}`;

const FLOWER_VS = `#version 300 es
in vec3 aPos;
in vec3 aNorm;
in vec2 aUv;
in vec3 aInstPos;
in float aInstScale;
in vec3 aInstCol;
in float aIslandIdx;

uniform mat4 uViewProj;
uniform float uTime;
uniform float uIslandOffsets[5];

out vec3 vCol;
out vec3 vNorm;

void main() {
  float yOff = (aIslandIdx < 0.5) ? uIslandOffsets[0]
             : (aIslandIdx < 1.5) ? uIslandOffsets[1]
             : (aIslandIdx < 2.5) ? uIslandOffsets[2]
             : (aIslandIdx < 3.5) ? uIslandOffsets[3]
             : uIslandOffsets[4];
  float sway = sin(uTime * 1.9 + aInstPos.x * 4.5 + aInstPos.z * 3.7) * 0.018 * (aPos.y * 14.0);
  vec3 world = aInstPos + vec3(aPos.x * aInstScale + sway, aPos.y * aInstScale + yOff, aPos.z * aInstScale);
  vCol = aInstCol;
  vNorm = aNorm;
  gl_Position = uViewProj * vec4(world, 1.0);
}`;

const FLOWER_FS = `#version 300 es
precision highp float;
in vec3 vCol;
in vec3 vNorm;
out vec4 outColor;
void main() {
  vec3 n = normalize(vNorm);
  float l = 0.68 + 0.35 * max(dot(n, normalize(vec3(-0.4, 0.9, 0.4))), 0.0);
  outColor = vec4(vCol * l, 1.0);
}`;

const WATER_VS = `#version 300 es
in vec3 aPos;
in vec2 aUv;
uniform mat4 uViewProj;
out vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}`;

const WATER_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform float uTime;
out vec4 outColor;

void main() {
  float flow = vUv.y * 7.0 - uTime * 1.55;
  float streak1 = sin(vUv.x * 26.0 + sin(flow) * 1.6) * 0.5 + 0.5;
  float streak2 = sin(flow * 3.3 + vUv.x * 14.0) * 0.5 + 0.5;
  float foam = smoothstep(0.58, 0.95, streak1 * 0.55 + streak2 * 0.45);
  float bottomMist = smoothstep(0.65, 1.0, vUv.y);
  vec3 water = mix(vec3(0.72, 0.87, 0.96), vec3(1.0, 0.97, 0.99), foam * 0.78 + bottomMist * 0.68);
  float edge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
  float alpha = (0.76 + foam * 0.22) * edge * (1.0 - bottomMist * 0.58);
  outColor = vec4(water, alpha);
}`;

const SPRITE_VS = `#version 300 es
in vec3 aCenter;
in vec2 aCorner;
in float aSize;
in vec3 aTint;
in float aAlpha;

uniform mat4 uViewProj;
uniform vec3 uCamRight;
uniform vec3 uCamUp;

out vec2 vUv;
out vec3 vTint;
out float vAlpha;

void main() {
  vUv = aCorner * 0.5 + 0.5;
  vTint = aTint;
  vAlpha = aAlpha;
  vec3 wp = aCenter + (uCamRight * aCorner.x + uCamUp * aCorner.y) * aSize;
  gl_Position = uViewProj * vec4(wp, 1.0);
}`;

const SPRITE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vTint;
in float vAlpha;
uniform sampler2D uSprite;
out vec4 outColor;
void main() {
  vec4 tex = texture(uSprite, vUv);
  if (tex.a < 0.03) discard;
  outColor = vec4(tex.rgb * vTint, tex.a * vAlpha);
}`;

const PARTICLE_VS = `#version 300 es
in vec3 aPos;
in vec3 aCol;
in float aSize;
uniform mat4 uViewProj;
uniform float uPixelRatio;
out vec3 vCol;
void main() {
  vCol = aCol;
  vec4 clip = uViewProj * vec4(aPos, 1.0);
  gl_PointSize = clamp(aSize * uPixelRatio / max(clip.w, 1.0), 2.0, 18.0);
  gl_Position = clip;
}`;

const PARTICLE_FS = `#version 300 es
precision highp float;
in vec3 vCol;
out vec4 outColor;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float alpha = smoothstep(0.5, 0.05, d) * 0.85;
  outColor = vec4(vCol, alpha);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Shader creation failed");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const msg = gl.getShaderInfoLog(shader) ?? "Shader compile error";
    gl.deleteShader(shader);
    throw new Error(msg);
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error("Program creation failed");
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const msg = gl.getProgramInfoLog(prog) ?? "Program link error";
    gl.deleteProgram(prog);
    throw new Error(msg);
  }
  return prog;
}

export function FantasyWorldCanvas({
  hoveredId,
  focusedId,
  tourActive,
  onHoverIsland,
  onSelectIsland,
  onPinsUpdate,
}: FantasyWorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  const hoveredRef = useRef<IslandId | null>(hoveredId);
  const focusedRef = useRef<IslandId | null>(focusedId);
  const tourRef = useRef<boolean>(tourActive);
  const callbacksRef = useRef({ onHoverIsland, onSelectIsland, onPinsUpdate });

  useEffect(() => {
    hoveredRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    focusedRef.current = focusedId;
  }, [focusedId]);

  useEffect(() => {
    tourRef.current = tourActive;
  }, [tourActive]);

  useEffect(() => {
    callbacksRef.current = { onHoverIsland, onSelectIsland, onPinsUpdate };
  }, [onHoverIsland, onSelectIsland, onPinsUpdate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL2 unsupported fallback
      setFallbackMode(true);
      return;
    }

    let skyProg: WebGLProgram;
    let shadowProg: WebGLProgram;
    let meshProg: WebGLProgram;
    let flowerProg: WebGLProgram;
    let waterProg: WebGLProgram;
    let spriteProg: WebGLProgram;
    let particleProg: WebGLProgram;

    try {
      skyProg = createProgram(gl, SKY_VS, SKY_FS);
      shadowProg = createProgram(gl, SHADOW_VS, SHADOW_FS);
      meshProg = createProgram(gl, MESH_VS, MESH_FS);
      flowerProg = createProgram(gl, FLOWER_VS, FLOWER_FS);
      waterProg = createProgram(gl, WATER_VS, WATER_FS);
      spriteProg = createProgram(gl, SPRITE_VS, SPRITE_FS);
      particleProg = createProgram(gl, PARTICLE_VS, PARTICLE_FS);
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- GLSL fallback
      setFallbackMode(true);
      return;
    }

    const atlasTex = createAtlasTexture(gl);
    const cloudTex = createCloudSpriteTexture(gl);
    const blossomTex = createBlossomSpriteTexture(gl);

    // Shadow Map Framebuffer (1024x1024)
    const SHADOW_RES = 1024;
    const shadowFbo = gl.createFramebuffer();
    const shadowTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, shadowTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.DEPTH_COMPONENT24,
      SHADOW_RES,
      SHADOW_RES,
      0,
      gl.DEPTH_COMPONENT,
      gl.UNSIGNED_INT,
      null,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    // Sky quad
    const skyVao = gl.createVertexArray();
    const skyBuf = gl.createBuffer();
    gl.bindVertexArray(skyVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const skyPosLoc = gl.getAttribLocation(skyProg, "aPos");
    gl.enableVertexAttribArray(skyPosLoc);
    gl.vertexAttribPointer(skyPosLoc, 2, gl.FLOAT, false, 0, 0);

    // Textured World Meshes (stride 12)
    const mPosLoc = gl.getAttribLocation(meshProg, "aPos");
    const mNormLoc = gl.getAttribLocation(meshProg, "aNorm");
    const mUvLoc = gl.getAttribLocation(meshProg, "aUv");
    const mTintLoc = gl.getAttribLocation(meshProg, "aTint");
    const mEmisLoc = gl.getAttribLocation(meshProg, "aEmissive");
    const sPosLoc = gl.getAttribLocation(shadowProg, "aPos");

    const createRichVao = (verts: Float32Array) => {
      const vao = gl.createVertexArray();
      const shadowVao = gl.createVertexArray();
      const buf = gl.createBuffer();
      const stride = 12 * 4;

      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

      gl.bindVertexArray(vao);
      gl.enableVertexAttribArray(mPosLoc);
      gl.vertexAttribPointer(mPosLoc, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(mNormLoc);
      gl.vertexAttribPointer(mNormLoc, 3, gl.FLOAT, false, stride, 3 * 4);
      gl.enableVertexAttribArray(mUvLoc);
      gl.vertexAttribPointer(mUvLoc, 2, gl.FLOAT, false, stride, 6 * 4);
      gl.enableVertexAttribArray(mTintLoc);
      gl.vertexAttribPointer(mTintLoc, 3, gl.FLOAT, false, stride, 8 * 4);
      gl.enableVertexAttribArray(mEmisLoc);
      gl.vertexAttribPointer(mEmisLoc, 1, gl.FLOAT, false, stride, 11 * 4);

      gl.bindVertexArray(shadowVao);
      gl.enableVertexAttribArray(sPosLoc);
      gl.vertexAttribPointer(sPosLoc, 3, gl.FLOAT, false, stride, 0);

      return { vao, shadowVao, buf, count: verts.length / 12 };
    };

    const allBlossoms: BlossomCluster[] = [];
    const islandMeshes = new Map<IslandId, ReturnType<typeof createRichVao>>();
    ISLAND_DESTINATIONS.forEach((dest, idx) => {
      const built = buildDetailedIsland(dest.id, idx);
      islandMeshes.set(dest.id, createRichVao(built.verts));
      for (const b of built.blossoms) {
        allBlossoms.push({
          islandIdx: idx,
          pos: [dest.position[0] + b.pos[0], dest.position[1] + b.pos[1], dest.position[2] + b.pos[2]],
          scale: b.scale,
          tint: b.tint,
        });
      }
    });

    const sceneryBuilt = buildWorldScenery();
    const sceneryMesh = createRichVao(sceneryBuilt.verts);
    allBlossoms.push(...sceneryBuilt.blossoms);
    const balloonMesh = createRichVao(buildBalloonMesh());

    // Instanced 3,100+ Flowers VAO
    const flowerTemplate = buildFlowerTemplateMesh();
    const flowerInstances = buildInstancedFlowers();
    const flowerVao = gl.createVertexArray();
    const flowerGeomBuf = gl.createBuffer();
    const flowerInstBuf = gl.createBuffer();
    gl.bindVertexArray(flowerVao);

    gl.bindBuffer(gl.ARRAY_BUFFER, flowerGeomBuf);
    gl.bufferData(gl.ARRAY_BUFFER, flowerTemplate, gl.STATIC_DRAW);
    const fPosLoc = gl.getAttribLocation(flowerProg, "aPos");
    const fNormLoc = gl.getAttribLocation(flowerProg, "aNorm");
    const fUvLoc = gl.getAttribLocation(flowerProg, "aUv");
    gl.enableVertexAttribArray(fPosLoc);
    gl.vertexAttribPointer(fPosLoc, 3, gl.FLOAT, false, 12 * 4, 0);
    gl.enableVertexAttribArray(fNormLoc);
    gl.vertexAttribPointer(fNormLoc, 3, gl.FLOAT, false, 12 * 4, 3 * 4);
    gl.enableVertexAttribArray(fUvLoc);
    gl.vertexAttribPointer(fUvLoc, 2, gl.FLOAT, false, 12 * 4, 6 * 4);

    gl.bindBuffer(gl.ARRAY_BUFFER, flowerInstBuf);
    gl.bufferData(gl.ARRAY_BUFFER, flowerInstances, gl.STATIC_DRAW);
    const fInstPosLoc = gl.getAttribLocation(flowerProg, "aInstPos");
    const fInstScaleLoc = gl.getAttribLocation(flowerProg, "aInstScale");
    const fInstColLoc = gl.getAttribLocation(flowerProg, "aInstCol");
    const fIslandIdxLoc = gl.getAttribLocation(flowerProg, "aIslandIdx");
    const fStride = 8 * 4;
    gl.enableVertexAttribArray(fInstPosLoc);
    gl.vertexAttribPointer(fInstPosLoc, 3, gl.FLOAT, false, fStride, 0);
    gl.vertexAttribDivisor(fInstPosLoc, 1);
    gl.enableVertexAttribArray(fInstScaleLoc);
    gl.vertexAttribPointer(fInstScaleLoc, 1, gl.FLOAT, false, fStride, 3 * 4);
    gl.vertexAttribDivisor(fInstScaleLoc, 1);
    gl.enableVertexAttribArray(fInstColLoc);
    gl.vertexAttribPointer(fInstColLoc, 3, gl.FLOAT, false, fStride, 4 * 4);
    gl.vertexAttribDivisor(fInstColLoc, 1);
    gl.enableVertexAttribArray(fIslandIdxLoc);
    gl.vertexAttribPointer(fIslandIdxLoc, 1, gl.FLOAT, false, fStride, 7 * 4);
    gl.vertexAttribDivisor(fIslandIdxLoc, 1);

    const flowerVertCount = flowerTemplate.length / 12;
    const flowerInstCount = flowerInstances.length / 8;

    // Waterfalls
    const waterVerts = buildWaterfallMesh();
    const waterVao = gl.createVertexArray();
    const waterBuf = gl.createBuffer();
    gl.bindVertexArray(waterVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, waterBuf);
    gl.bufferData(gl.ARRAY_BUFFER, waterVerts, gl.STATIC_DRAW);
    const wPosLoc = gl.getAttribLocation(waterProg, "aPos");
    const wUvLoc = gl.getAttribLocation(waterProg, "aUv");
    gl.enableVertexAttribArray(wPosLoc);
    gl.vertexAttribPointer(wPosLoc, 3, gl.FLOAT, false, 5 * 4, 0);
    gl.enableVertexAttribArray(wUvLoc);
    gl.vertexAttribPointer(wUvLoc, 2, gl.FLOAT, false, 5 * 4, 3 * 4);

    // Dynamic Billboard Sprite Buffers (Clouds + Tree Blossoms)
    // stride 10: center3 + corner2 + size1 + tint3 + alpha1
    const cloudDefs = [
      { x: -4.4, y: 0.45, z: -1.8, size: 1.9, alpha: 0.84, speed: 0.07 },
      { x: -1.8, y: -1.55, z: -1.1, size: 2.3, alpha: 0.88, speed: 0.05 },
      { x: 1.9, y: -1.6, z: -0.9, size: 2.35, alpha: 0.88, speed: 0.06 },
      { x: 4.5, y: 0.65, z: -1.9, size: 2.0, alpha: 0.82, speed: 0.045 },
      { x: -0.2, y: 2.35, z: -3.2, size: 2.7, alpha: 0.72, speed: 0.035 },
      { x: -3.1, y: -2.2, z: 0.4, size: 1.65, alpha: 0.76, speed: 0.08 },
      { x: 3.1, y: -2.15, z: 0.45, size: 1.65, alpha: 0.76, speed: 0.075 },
      { x: 0.0, y: -2.35, z: -0.2, size: 2.4, alpha: 0.78, speed: 0.05 },
      { x: -5.2, y: 2.2, z: -4.4, size: 3.1, alpha: 0.65, speed: 0.03 },
      { x: 5.0, y: 2.1, z: -4.6, size: 3.1, alpha: 0.65, speed: 0.035 },
    ];

    const maxSprites = cloudDefs.length + allBlossoms.length;
    const spriteFloats = new Float32Array(maxSprites * 6 * 10);
    const spriteVao = gl.createVertexArray();
    const spriteBuf = gl.createBuffer();
    gl.bindVertexArray(spriteVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, spriteBuf);
    gl.bufferData(gl.ARRAY_BUFFER, spriteFloats, gl.DYNAMIC_DRAW);
    const spCenterLoc = gl.getAttribLocation(spriteProg, "aCenter");
    const spCornerLoc = gl.getAttribLocation(spriteProg, "aCorner");
    const spSizeLoc = gl.getAttribLocation(spriteProg, "aSize");
    const spTintLoc = gl.getAttribLocation(spriteProg, "aTint");
    const spAlphaLoc = gl.getAttribLocation(spriteProg, "aAlpha");
    const spStride = 10 * 4;
    gl.enableVertexAttribArray(spCenterLoc);
    gl.vertexAttribPointer(spCenterLoc, 3, gl.FLOAT, false, spStride, 0);
    gl.enableVertexAttribArray(spCornerLoc);
    gl.vertexAttribPointer(spCornerLoc, 2, gl.FLOAT, false, spStride, 3 * 4);
    gl.enableVertexAttribArray(spSizeLoc);
    gl.vertexAttribPointer(spSizeLoc, 1, gl.FLOAT, false, spStride, 5 * 4);
    gl.enableVertexAttribArray(spTintLoc);
    gl.vertexAttribPointer(spTintLoc, 3, gl.FLOAT, false, spStride, 6 * 4);
    gl.enableVertexAttribArray(spAlphaLoc);
    gl.vertexAttribPointer(spAlphaLoc, 1, gl.FLOAT, false, spStride, 9 * 4);

    // Particles (sakura petals, golden fireflies, waterfall mist)
    const PARTICLE_COUNT = 160;
    const particleSeeds = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      x: ((i * 73) % 100) / 10 - 5,
      y: ((i * 41) % 60) / 10 - 2.6,
      z: ((i * 29) % 40) / 10 - 1.5,
      speed: 0.22 + ((i * 19) % 10) * 0.035,
      phase: i * 0.7,
      kind: i % 3,
    }));
    const particleData = new Float32Array(PARTICLE_COUNT * 7);
    const particleVao = gl.createVertexArray();
    const particleBuf = gl.createBuffer();
    gl.bindVertexArray(particleVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, particleBuf);
    gl.bufferData(gl.ARRAY_BUFFER, particleData, gl.DYNAMIC_DRAW);
    const pPosLoc = gl.getAttribLocation(particleProg, "aPos");
    const pColLoc = gl.getAttribLocation(particleProg, "aCol");
    const pSizeLoc = gl.getAttribLocation(particleProg, "aSize");
    gl.enableVertexAttribArray(pPosLoc);
    gl.vertexAttribPointer(pPosLoc, 3, gl.FLOAT, false, 7 * 4, 0);
    gl.enableVertexAttribArray(pColLoc);
    gl.vertexAttribPointer(pColLoc, 3, gl.FLOAT, false, 7 * 4, 3 * 4);
    gl.enableVertexAttribArray(pSizeLoc);
    gl.vertexAttribPointer(pSizeLoc, 1, gl.FLOAT, false, 7 * 4, 6 * 4);

    // Uniform locations
    const skyTimeLoc = gl.getUniformLocation(skyProg, "uTime");
    const skyParLoc = gl.getUniformLocation(skyProg, "uParallax");
    const shLightVpLoc = gl.getUniformLocation(shadowProg, "uLightViewProj");
    const shModelLoc = gl.getUniformLocation(shadowProg, "uModel");

    const mVpLoc = gl.getUniformLocation(meshProg, "uViewProj");
    const mLightVpLoc = gl.getUniformLocation(meshProg, "uLightViewProj");
    const mModelLoc = gl.getUniformLocation(meshProg, "uModel");
    const mGlowLoc = gl.getUniformLocation(meshProg, "uGlowBoost");
    const mCamLoc = gl.getUniformLocation(meshProg, "uCamPos");
    const mAtlasLoc = gl.getUniformLocation(meshProg, "uAtlas");
    const mShadowLoc = gl.getUniformLocation(meshProg, "uShadowMap");

    const fVpLoc = gl.getUniformLocation(flowerProg, "uViewProj");
    const fTimeLoc = gl.getUniformLocation(flowerProg, "uTime");
    const fOffsetsLoc = gl.getUniformLocation(flowerProg, "uIslandOffsets");

    const wVpLoc = gl.getUniformLocation(waterProg, "uViewProj");
    const wTimeLoc = gl.getUniformLocation(waterProg, "uTime");

    const spVpLoc = gl.getUniformLocation(spriteProg, "uViewProj");
    const spRightLoc = gl.getUniformLocation(spriteProg, "uCamRight");
    const spUpLoc = gl.getUniformLocation(spriteProg, "uCamUp");
    const spTexLoc = gl.getUniformLocation(spriteProg, "uSprite");

    const pVpLoc = gl.getUniformLocation(particleProg, "uViewProj");
    const pPrLoc = gl.getUniformLocation(particleProg, "uPixelRatio");

    // Precompute sun light ViewProj
    const lightProj = mat4Ortho(-6.5, 6.5, -5.0, 5.0, 1.0, 22.0);
    const lightView = mat4LookAt([-4.2, 8.4, 4.8], [0, 0.2, 0], [0, 1, 0]);
    const lightViewProj = mat4Multiply(lightProj, lightView);

    // Camera interaction state
    let pointerX = 0;
    let pointerY = 0;
    let dragYaw = 0;
    let dragPitch = 0;
    let smoothYaw = 0;
    let smoothPitch = 0;
    let smoothTargetX = 0;
    let smoothTargetY = 0.22;
    let isDragging = false;
    let dragMoved = false;
    let lastClientX = 0;
    let lastClientY = 0;

    const islandBoost = new Map<IslandId, number>(ISLAND_DESTINATIONS.map((d) => [d.id, 0]));
    const screenBounds = new Map<IslandId, { x: number; y: number }>();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragMoved = false;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointerX = clamp(nx, -1, 1);
      pointerY = clamp(ny, -1, 1);

      if (isDragging) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true;
        dragYaw = clamp(dragYaw - dx * 0.0045, -0.45, 0.45);
        dragPitch = clamp(dragPitch - dy * 0.003, -0.18, 0.22);
        lastClientX = e.clientX;
        lastClientY = e.clientY;
      } else {
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        let hit: IslandId | null = null;
        let bestDist = 78;
        for (const [id, pt] of screenBounds.entries()) {
          const d = Math.hypot(px - pt.x, py - pt.y);
          if (d < bestDist) {
            bestDist = d;
            hit = id;
          }
        }
        callbacksRef.current.onHoverIsland(hit);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDragging && !dragMoved) {
        const rect = canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        let hit: IslandId | null = null;
        let bestDist = 78;
        for (const [id, pt] of screenBounds.entries()) {
          const d = Math.hypot(px - pt.x, py - pt.y);
          if (d < bestDist) {
            bestDist = d;
            hit = id;
          }
        }
        if (hit) callbacksRef.current.onSelectIsland(hit);
      }
      isDragging = false;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    let width = 1;
    let height = 1;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    const startTime = performance.now();

    const writeQuadSprites = (
      items: Array<{ center: Vec3; size: number; tint: [number, number, number]; alpha: number }>,
    ) => {
      let ptr = 0;
      const corners: Array<[number, number]> = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, -1],
        [1, 1],
        [-1, 1],
      ];
      for (const item of items) {
        for (const c of corners) {
          spriteFloats[ptr++] = item.center[0];
          spriteFloats[ptr++] = item.center[1];
          spriteFloats[ptr++] = item.center[2];
          spriteFloats[ptr++] = c[0];
          spriteFloats[ptr++] = c[1];
          spriteFloats[ptr++] = item.size;
          spriteFloats[ptr++] = item.tint[0];
          spriteFloats[ptr++] = item.tint[1];
          spriteFloats[ptr++] = item.tint[2];
          spriteFloats[ptr++] = item.alpha;
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, spriteBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, spriteFloats.subarray(0, ptr));
      return items.length * 6;
    };

    const frame = (now: number) => {
      const t = reducedMotion ? 0 : (now - startTime) * 0.001;

      const activeFocus = focusedRef.current ?? hoveredRef.current;
      const focusDest = activeFocus
        ? ISLAND_DESTINATIONS.find((d) => d.id === activeFocus) ?? null
        : null;

      const targetYaw = tourRef.current
        ? Math.sin(t * 0.42) * 0.28
        : dragYaw + pointerX * 0.075 + (focusDest ? focusDest.position[0] * 0.04 : 0);
      const targetPitch = dragPitch - pointerY * 0.04 + (focusDest ? focusDest.position[1] * 0.03 : 0);
      const goalTargetX = focusDest ? focusDest.position[0] * 0.14 : 0;
      const goalTargetY = 0.24 + (focusDest ? focusDest.position[1] * 0.1 : 0);

      smoothYaw = lerp(smoothYaw, targetYaw, 0.06);
      smoothPitch = lerp(smoothPitch, targetPitch, 0.06);
      smoothTargetX = lerp(smoothTargetX, goalTargetX, 0.06);
      smoothTargetY = lerp(smoothTargetY, goalTargetY, 0.06);

      // Elevated isometric-cinematic framing
      const camDist = width < 760 ? 10.2 : width < 1180 ? 9.1 : 8.15;
      const camX = smoothTargetX + Math.sin(smoothYaw) * camDist;
      const camY = smoothTargetY + 1.48 + Math.sin(smoothPitch) * 2.2;
      const camZ = Math.cos(smoothYaw) * camDist;
      const camPos: Vec3 = [camX, camY, camZ];

      const aspect = width / Math.max(height, 1);
      const fov = width < 760 ? 0.84 : 0.64;
      const proj = mat4Perspective(fov, aspect, 0.2, 42);
      const view = mat4LookAt(camPos, [smoothTargetX, smoothTargetY, 0], [0, 1, 0]);
      const viewProj = mat4Multiply(proj, view);

      const camRight: Vec3 = [view[0], view[4], view[8]];
      const camUp: Vec3 = [view[1], view[5], view[9]];

      // Update per-island floating offsets & model matrices
      const islandModels: Float32Array[] = [];
      const islandOffsets = new Float32Array(5);
      const projectedPins = {} as Record<IslandId, ProjectedPin>;

      for (let idx = 0; idx < ISLAND_DESTINATIONS.length; idx += 1) {
        const dest = ISLAND_DESTINATIONS[idx];
        const isHot = hoveredRef.current === dest.id || focusedRef.current === dest.id;
        const curBoost = islandBoost.get(dest.id) ?? 0;
        const nextBoost = lerp(curBoost, isHot ? 1 : 0, 0.1);
        islandBoost.set(dest.id, nextBoost);

        const bob = Math.sin(t * 0.9 + idx * 1.25) * 0.048 + nextBoost * 0.13;
        islandOffsets[idx] = bob;
        const ry = Math.sin(t * 0.3 + idx) * 0.025;
        const ix = dest.position[0];
        const iy = dest.position[1] + bob;
        const iz = dest.position[2];

        islandModels.push(mat4TranslateRotateScale(ix, iy, iz, ry));

        const topProj = projectToScreen(
          [ix + dest.topPinOffset[0], iy + dest.topPinOffset[1], iz + dest.topPinOffset[2]],
          viewProj,
          width,
          height,
        );
        const labelProj = projectToScreen(
          [ix + dest.labelOffset[0], iy + dest.labelOffset[1], iz + dest.labelOffset[2]],
          viewProj,
          width,
          height,
        );
        const centerProj = projectToScreen([ix, iy + 0.35, iz], viewProj, width, height);
        screenBounds.set(dest.id, { x: centerProj.x, y: centerProj.y });

        projectedPins[dest.id] = {
          id: dest.id,
          topX: topProj.x,
          topY: topProj.y,
          labelX: labelProj.x,
          labelY: labelProj.y,
          scale: 1 + nextBoost * 0.06,
          visible: topProj.visible && labelProj.visible,
        };
      }

      // 1. SHADOW MAP PASS
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
      gl.viewport(0, 0, SHADOW_RES, SHADOW_RES);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.useProgram(shadowProg);
      gl.uniformMatrix4fv(shLightVpLoc, false, lightViewProj);

      gl.uniformMatrix4fv(shModelLoc, false, mat4Identity());
      gl.bindVertexArray(sceneryMesh.shadowVao);
      gl.drawArrays(gl.TRIANGLES, 0, sceneryMesh.count);

      for (let idx = 0; idx < ISLAND_DESTINATIONS.length; idx += 1) {
        const mesh = islandMeshes.get(ISLAND_DESTINATIONS[idx].id);
        if (!mesh) continue;
        gl.uniformMatrix4fv(shModelLoc, false, islandModels[idx]);
        gl.bindVertexArray(mesh.shadowVao);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
      }

      // 2. MAIN SCENE PASS
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);

      // 2a. Sky Dome
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(skyProg);
      gl.uniform1f(skyTimeLoc, t);
      gl.uniform2f(skyParLoc, smoothYaw * 2.0, smoothPitch * 1.8);
      gl.bindVertexArray(skyVao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // 2b. Textured, Shadow-Mapped 3D Islands, Bridges & Distant Castles
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(meshProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.uniform1i(mAtlasLoc, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, shadowTex);
      gl.uniform1i(mShadowLoc, 1);

      gl.uniformMatrix4fv(mVpLoc, false, viewProj);
      gl.uniformMatrix4fv(mLightVpLoc, false, lightViewProj);
      gl.uniform3f(mCamLoc, camPos[0], camPos[1], camPos[2]);

      gl.uniformMatrix4fv(mModelLoc, false, mat4Identity());
      gl.uniform1f(mGlowLoc, 0.15);
      gl.bindVertexArray(sceneryMesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, sceneryMesh.count);

      // Hot-air balloons
      gl.bindVertexArray(balloonMesh.vao);
      gl.uniform1f(mGlowLoc, 0.25);
      gl.uniformMatrix4fv(
        mModelLoc,
        false,
        mat4TranslateRotateScale(-4.1 + Math.sin(t * 0.22) * 0.18, 2.58 + Math.cos(t * 0.5) * 0.1, -2.6, t * 0.1, 1.05, 1.05, 1.05),
      );
      gl.drawArrays(gl.TRIANGLES, 0, balloonMesh.count);
      gl.uniformMatrix4fv(
        mModelLoc,
        false,
        mat4TranslateRotateScale(4.0 + Math.cos(t * 0.2) * 0.16, 2.48 + Math.sin(t * 0.45) * 0.1, -2.3, -t * 0.1, 1.12, 1.12, 1.12),
      );
      gl.drawArrays(gl.TRIANGLES, 0, balloonMesh.count);

      for (let idx = 0; idx < ISLAND_DESTINATIONS.length; idx += 1) {
        const id = ISLAND_DESTINATIONS[idx].id;
        const mesh = islandMeshes.get(id);
        if (!mesh) continue;
        gl.uniformMatrix4fv(mModelLoc, false, islandModels[idx]);
        gl.uniform1f(mGlowLoc, (islandBoost.get(id) ?? 0) * 0.85);
        gl.bindVertexArray(mesh.vao);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
      }

      // 2c. GPU-Instanced Swaying Flowers & Plants (3,100+ instances in 1 call!)
      gl.useProgram(flowerProg);
      gl.uniformMatrix4fv(fVpLoc, false, viewProj);
      gl.uniform1f(fTimeLoc, t);
      gl.uniform1fv(fOffsetsLoc, islandOffsets);
      gl.bindVertexArray(flowerVao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, flowerVertCount, flowerInstCount);

      // 2d. Translucent Animated Waterfalls
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.useProgram(waterProg);
      gl.uniformMatrix4fv(wVpLoc, false, viewProj);
      gl.uniform1f(wTimeLoc, t);
      gl.bindVertexArray(waterVao);
      gl.drawArrays(gl.TRIANGLES, 0, waterVerts.length / 5);

      // 2e. Soft Painterly Volumetric Clouds
      gl.useProgram(spriteProg);
      gl.uniformMatrix4fv(spVpLoc, false, viewProj);
      gl.uniform3f(spRightLoc, camRight[0], camRight[1], camRight[2]);
      gl.uniform3f(spUpLoc, camUp[0], camUp[1], camUp[2]);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, cloudTex);
      gl.uniform1i(spTexLoc, 0);
      gl.bindVertexArray(spriteVao);

      const cloudSprites = cloudDefs.map((c, idx) => ({
        center: [
          ((c.x + t * c.speed + 6.5) % 13) - 6.5,
          c.y + Math.sin(t * 0.55 + idx) * 0.06,
          c.z,
        ] as Vec3,
        size: c.size,
        tint: [1, 0.96, 0.98] as [number, number, number],
        alpha: c.alpha,
      }));
      const cloudVertCount = writeQuadSprites(cloudSprites);
      gl.drawArrays(gl.TRIANGLES, 0, cloudVertCount);

      // 2f. Soft Painterly Blossom Canopy Clusters on Trees
      gl.bindTexture(gl.TEXTURE_2D, blossomTex);
      const blossomSprites = allBlossoms
        .map((b) => ({
          center: [
            b.pos[0],
            b.pos[1] + (b.islandIdx >= 0 ? islandOffsets[b.islandIdx] : 0),
            b.pos[2],
          ] as Vec3,
          size: b.scale * 1.15,
          tint: b.tint,
          alpha: 0.96,
        }))
        .sort((a, b) => a.center[2] - b.center[2]);
      const blossomVertCount = writeQuadSprites(blossomSprites);
      gl.drawArrays(gl.TRIANGLES, 0, blossomVertCount);

      // 2g. Floating Petals, Fairy Sparkles & Waterfall Mist
      const mistSources: Vec3[] = [
        [-2.42, -0.64, 0.35],
        [2.34, -0.58, 0.3],
        [-2.62, -2.35, 0.9],
      ];
      for (let i = 0; i < PARTICLE_COUNT; i += 1) {
        const p = particleSeeds[i];
        const base = i * 7;
        if (p.kind === 0) {
          particleData[base] = ((p.x + t * p.speed + 5.5) % 11) - 5.5;
          particleData[base + 1] = ((p.y - t * p.speed * 0.55 + 5.5) % 5.6) - 2.6;
          particleData[base + 2] = p.z + Math.sin(t + p.phase) * 0.3;
          particleData[base + 3] = 0.99;
          particleData[base + 4] = 0.74;
          particleData[base + 5] = 0.84;
          particleData[base + 6] = 44;
        } else if (p.kind === 1) {
          particleData[base] = p.x + Math.sin(t * 0.7 + p.phase) * 0.55;
          particleData[base + 1] = p.y + Math.cos(t * 0.85 + p.phase) * 0.4;
          particleData[base + 2] = p.z + Math.cos(t * 0.6 + p.phase) * 0.4;
          particleData[base + 3] = 1.0;
          particleData[base + 4] = 0.92;
          particleData[base + 5] = 0.68;
          particleData[base + 6] = 36 + Math.sin(t * 3 + p.phase) * 14;
        } else {
          const src = mistSources[i % mistSources.length];
          const age = (t * 0.6 + p.phase) % 1;
          particleData[base] = src[0] + Math.sin(p.phase * 3) * 0.24 * age;
          particleData[base + 1] = src[1] + age * 0.46;
          particleData[base + 2] = src[2] + Math.cos(p.phase * 2) * 0.16;
          particleData[base + 3] = 1.0;
          particleData[base + 4] = 0.95;
          particleData[base + 5] = 0.98;
          particleData[base + 6] = 68 * (1 - age * 0.35);
        }
      }
      gl.useProgram(particleProg);
      gl.uniformMatrix4fv(pVpLoc, false, viewProj);
      gl.uniform1f(pPrLoc, dpr);
      gl.bindVertexArray(particleVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, particleBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, particleData);
      gl.drawArrays(gl.POINTS, 0, PARTICLE_COUNT);

      gl.depthMask(true);
      gl.disable(gl.BLEND);

      callbacksRef.current.onPinsUpdate(projectedPins);

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      gl.deleteFramebuffer(shadowFbo);
      gl.deleteTexture(shadowTex);
      gl.deleteTexture(atlasTex);
      gl.deleteTexture(cloudTex);
      gl.deleteTexture(blossomTex);
      gl.deleteBuffer(skyBuf);
      gl.deleteVertexArray(skyVao);
      gl.deleteBuffer(sceneryMesh.buf);
      gl.deleteVertexArray(sceneryMesh.vao);
      gl.deleteVertexArray(sceneryMesh.shadowVao);
      gl.deleteBuffer(balloonMesh.buf);
      gl.deleteVertexArray(balloonMesh.vao);
      gl.deleteVertexArray(balloonMesh.shadowVao);
      for (const m of islandMeshes.values()) {
        gl.deleteBuffer(m.buf);
        gl.deleteVertexArray(m.vao);
        gl.deleteVertexArray(m.shadowVao);
      }
      gl.deleteBuffer(flowerGeomBuf);
      gl.deleteBuffer(flowerInstBuf);
      gl.deleteVertexArray(flowerVao);
      gl.deleteBuffer(waterBuf);
      gl.deleteVertexArray(waterVao);
      gl.deleteBuffer(spriteBuf);
      gl.deleteVertexArray(spriteVao);
      gl.deleteBuffer(particleBuf);
      gl.deleteVertexArray(particleVao);
      gl.deleteProgram(skyProg);
      gl.deleteProgram(shadowProg);
      gl.deleteProgram(meshProg);
      gl.deleteProgram(flowerProg);
      gl.deleteProgram(waterProg);
      gl.deleteProgram(spriteProg);
      gl.deleteProgram(particleProg);
    };
  }, []);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 46% 32%, #fff3ec 0%, #f8dce5 42%, #eab7c7 82%, #d9a6b0 100%)",
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive 3D Amaira Fantasy World — drag to look around, click any floating island to shop"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "block",
        cursor: hoveredId ? "pointer" : "grab",
        touchAction: "pan-y",
      }}
    />
  );
}
