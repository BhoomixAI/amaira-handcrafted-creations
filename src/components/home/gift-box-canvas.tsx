"use client";

import { useEffect, useRef } from "react";

type Vec3 = [number, number, number];
type ItemKind = "flower" | "pendant" | "bunny" | "letter";
type ItemDef = { id: string; label: string; color: string; accent: string; kind: ItemKind; categoryHint: string[] };

const ITEMS: ItemDef[] = [
  { id: "flower", label: "Crochet flower", color: "#F4A6C2", accent: "#7BAF7A", kind: "flower", categoryHint: ["flower", "bouquet", "crochet"] },
  { id: "pendant", label: "Pressed-flower pendant", color: "#F7D9A8", accent: "#C98BC0", kind: "pendant", categoryHint: ["jewel", "resin", "pendant", "accessor"] },
  { id: "bunny", label: "Crochet bunny", color: "#F6E7D8", accent: "#E8B4C4", kind: "bunny", categoryHint: ["amigurumi", "plush", "toy", "gift"] },
  { id: "letter", label: "Wax-sealed love letter", color: "#FFF7EE", accent: "#A65E72", kind: "letter", categoryHint: ["gift", "custom", "keepsake", "stationery"] },
];

export const GIFT_ITEMS = ITEMS;

export type GiftBoxCanvasProps = {
  activeItemIds: string[];
  onSelectItem: (itemId: string) => void;
  onReady?: () => void;
};

function clamp(v: number, min: number, max: number) { return Math.max(min, Math.min(max, v)); }
function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function easeOut(t: number) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
function easeInOut(t: number) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function hex(hex: string): [number, number, number] { const n = parseInt(hex.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }

function m4Pers(fov: number, a: number, n: number, f: number) {
  const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f), m = new Float32Array(16);
  m[0]=t/a; m[5]=t; m[10]=(f+n)*nf; m[11]=-1; m[14]=2*f*n*nf; return m;
}
function m4Look(eye: Vec3, center: Vec3, up: Vec3) {
  let zx=eye[0]-center[0], zy=eye[1]-center[1], zz=eye[2]-center[2]; let l=Math.hypot(zx,zy,zz)||1; zx/=l; zy/=l; zz/=l;
  let xx=up[1]*zz-up[2]*zy, xy=up[2]*zx-up[0]*zz, xz=up[0]*zy-up[1]*zx; l=Math.hypot(xx,xy,xz)||1; xx/=l; xy/=l; xz/=l;
  const yx=zy*xz-zz*xy, yy=zz*xx-zx*xz, yz=zx*xy-zy*xx, m=new Float32Array(16);
  m[0]=xx;m[1]=yx;m[2]=zx;m[4]=xy;m[5]=yy;m[6]=zy;m[8]=xz;m[9]=yz;m[10]=zz;
  m[12]=-(xx*eye[0]+xy*eye[1]+xz*eye[2]); m[13]=-(yx*eye[0]+yy*eye[1]+yz*eye[2]); m[14]=-(zx*eye[0]+zy*eye[1]+zz*eye[2]); m[15]=1; return m;
}
function m4Mul(a: Float32Array, b: Float32Array) {
  const o=new Float32Array(16);
  for(let c=0;c<4;c++){const b0=b[c*4],b1=b[c*4+1],b2=b[c*4+2],b3=b[c*4+3];
    o[c*4]=a[0]*b0+a[4]*b1+a[8]*b2+a[12]*b3; o[c*4+1]=a[1]*b0+a[5]*b1+a[9]*b2+a[13]*b3;
    o[c*4+2]=a[2]*b0+a[6]*b1+a[10]*b2+a[14]*b3; o[c*4+3]=a[3]*b0+a[7]*b1+a[11]*b2+a[15]*b3;} return o;
}
function m4TRS(tx:number,ty:number,tz:number,rx:number,ry:number,rz:number,sx:number,sy:number,sz:number){
  const cx=Math.cos(rx),sxr=Math.sin(rx),cy=Math.cos(ry),syr=Math.sin(ry),cz=Math.cos(rz),szr=Math.sin(rz), m=new Float32Array(16);
  m[0]=(cy*cz)*sx; m[1]=(cy*szr)*sx; m[2]=-syr*sx;
  m[4]=(sxr*syr*cz-cx*szr)*sy; m[5]=(sxr*syr*szr+cx*cz)*sy; m[6]=sxr*cy*sy;
  m[8]=(cx*syr*cz+sxr*szr)*sz; m[9]=(cx*syr*szr-sxr*cz)*sz; m[10]=cx*cy*sz;
  m[12]=tx;m[13]=ty;m[14]=tz;m[15]=1; return m;
}
type Mesh = { vao: WebGLVertexArrayObject; count: number; color: [number,number,number]; alpha?: number };
type Scene = { gl: WebGL2RenderingContext; prog: WebGLProgram; uMvp: WebGLUniformLocation; uModel: WebGLUniformLocation; uColor: WebGLUniformLocation; uAlpha: WebGLUniformLocation; uLight: WebGLUniformLocation; meshes: Record<string, Mesh>; };

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
  return s;
}
function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!; gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link"); return p;
}
function makeMesh(gl: WebGL2RenderingContext, data: Float32Array, color: [number,number,number], alpha=1): Mesh {
  const vao = gl.createVertexArray()!; gl.bindVertexArray(vao);
  const buf = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const stride = 24; gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,3,gl.FLOAT,false,stride,0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,3,gl.FLOAT,false,stride,12);
  gl.bindVertexArray(null); return { vao, count: data.length / 6, color, alpha };
}
function pushTri(out:number[], a:Vec3,b:Vec3,c:Vec3){
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
  let nx=u[1]*v[2]-u[2]*v[1], ny=u[2]*v[0]-u[0]*v[2], nz=u[0]*v[1]-u[1]*v[0]; const l=Math.hypot(nx,ny,nz)||1; nx/=l; ny/=l; nz/=l;
  out.push(a[0],a[1],a[2],nx,ny,nz,b[0],b[1],b[2],nx,ny,nz,c[0],c[1],c[2],nx,ny,nz);
}
function pushQuad(out:number[],a:Vec3,b:Vec3,c:Vec3,d:Vec3){ pushTri(out,a,b,c); pushTri(out,a,c,d); }
function box(cx:number,cy:number,cz:number,sx:number,sy:number,sz:number){
  const x=sx/2,y=sy/2,z=sz/2; const p:Vec3[]=[[cx-x,cy-y,cz-z],[cx+x,cy-y,cz-z],[cx+x,cy+y,cz-z],[cx-x,cy+y,cz-z],[cx-x,cy-y,cz+z],[cx+x,cy-y,cz+z],[cx+x,cy+y,cz+z],[cx-x,cy+y,cz+z]];
  const o:number[]=[]; pushQuad(o,p[3],p[2],p[1],p[0]); pushQuad(o,p[4],p[5],p[6],p[7]); pushQuad(o,p[0],p[1],p[5],p[4]); pushQuad(o,p[2],p[3],p[7],p[6]); pushQuad(o,p[1],p[2],p[6],p[5]); pushQuad(o,p[4],p[7],p[3],p[0]); return o;
}
function sphere(cx:number,cy:number,cz:number,r:number,seg=10,ring=8){
  const o:number[]=[]; for(let y=0;y<ring;y++){const v0=y/ring,v1=(y+1)/ring, p0=Math.PI*v0-Math.PI/2,p1=Math.PI*v1-Math.PI/2;
    for(let i=0;i<seg;i++){const u0=i/seg,u1=(i+1)/seg,t0=u0*Math.PI*2,t1=u1*Math.PI*2;
      const a:Vec3=[cx+Math.cos(p0)*Math.cos(t0)*r,cy+Math.sin(p0)*r,cz+Math.cos(p0)*Math.sin(t0)*r];
      const b:Vec3=[cx+Math.cos(p0)*Math.cos(t1)*r,cy+Math.sin(p0)*r,cz+Math.cos(p0)*Math.sin(t1)*r];
      const c:Vec3=[cx+Math.cos(p1)*Math.cos(t1)*r,cy+Math.sin(p1)*r,cz+Math.cos(p1)*Math.sin(t1)*r];
      const d:Vec3=[cx+Math.cos(p1)*Math.cos(t0)*r,cy+Math.sin(p1)*r,cz+Math.cos(p1)*Math.sin(t0)*r];
      pushQuad(o,a,b,c,d); }} return o;
}
function cylinder(cx:number,cy:number,cz:number,r:number,h:number,seg=12){
  const o:number[]=[]; const y0=cy-h/2,y1=cy+h/2;
  for(let i=0;i<seg;i++){const t0=i/seg*Math.PI*2,t1=(i+1)/seg*Math.PI*2;
    const a:Vec3=[cx+Math.cos(t0)*r,y0,cz+Math.sin(t0)*r], b:Vec3=[cx+Math.cos(t1)*r,y0,cz+Math.sin(t1)*r];
    const c:Vec3=[cx+Math.cos(t1)*r,y1,cz+Math.sin(t1)*r], d:Vec3=[cx+Math.cos(t0)*r,y1,cz+Math.sin(t0)*r];
    pushQuad(o,a,b,c,d); pushTri(o,[cx,y1,cz],d,c); pushTri(o,[cx,y0,cz],b,a);
  } return o;
}
function buildMeshes(gl: WebGL2RenderingContext) {
  const pink = hex("#F8C7D8"), berry = hex("#A65E72"), cream = hex("#FFF7EE"), gold = hex("#E8B86D"), green = hex("#7BAF7A"), lavender = hex("#C9B8F2");
  const meshes: Record<string, Mesh> = {};
  meshes.boxBase = makeMesh(gl, new Float32Array(box(0,-0.25,0,2.1,0.9,1.6)), pink);
  meshes.boxLid = makeMesh(gl, new Float32Array(box(0,0.45,0,2.2,0.35,1.7)), pink);
  meshes.ribbonH = makeMesh(gl, new Float32Array(box(0,-0.25,0,2.15,0.95,0.28)), berry);
  meshes.ribbonV = makeMesh(gl, new Float32Array(box(0,-0.25,0,0.28,0.95,1.65)), berry);
  meshes.bowLeft = makeMesh(gl, new Float32Array(sphere(-0.45,0.7,0,0.35,12,10)), berry);
  meshes.bowRight = makeMesh(gl, new Float32Array(sphere(0.45,0.7,0,0.35,12,10)), berry);
  meshes.bowCenter = makeMesh(gl, new Float32Array(sphere(0,0.62,0,0.18,10,8)), berry);
  meshes.flowerStem = makeMesh(gl, new Float32Array(cylinder(-2.6,0.2,0,0.06,0.8,10)), green);
  meshes.flowerHead = makeMesh(gl, new Float32Array(sphere(-2.6,0.85,0,0.28,12,10)), hex(ITEMS[0].color));
  meshes.flowerCenter = makeMesh(gl, new Float32Array(sphere(-2.6,0.85,0.18,0.12,10,8)), gold);
  meshes.pendantCord = makeMesh(gl, new Float32Array(cylinder(-0.9,0.15,2.4,0.03,1.0,8)), berry);
  meshes.pendantDisc = makeMesh(gl, new Float32Array(cylinder(-0.9,-0.45,2.4,0.42,0.08,16)), hex(ITEMS[1].color));
  meshes.pendantFlower = makeMesh(gl, new Float32Array(sphere(-0.9,-0.45,2.5,0.16,10,8)), lavender);
  meshes.bunnyBody = makeMesh(gl, new Float32Array(sphere(2.5,0.2,0,0.45,12,10)), hex(ITEMS[2].color));
  meshes.bunnyHead = makeMesh(gl, new Float32Array(sphere(2.5,0.9,0,0.34,12,10)), hex(ITEMS[2].color));
  meshes.bunnyEarL = makeMesh(gl, new Float32Array(sphere(2.25,1.5,0,0.16,10,8)), hex(ITEMS[2].color));
  meshes.bunnyEarR = makeMesh(gl, new Float32Array(sphere(2.75,1.5,0,0.16,10,8)), hex(ITEMS[2].color));
  meshes.bunnyNose = makeMesh(gl, new Float32Array(sphere(2.5,0.88,0.3,0.08,8,6)), hex("#E89AAE"));
  meshes.letterPaper = makeMesh(gl, new Float32Array(box(0.9,0.1,-2.5,1.4,0.9,0.06)), cream);
  meshes.letterSeal = makeMesh(gl, new Float32Array(sphere(0.9,0.1,-2.42,0.16,10,8)), berry);
  return meshes;
}
const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor;
uniform mat4 uMvp; uniform mat4 uModel;
out vec3 vNor; out vec3 vPos;
void main(){ vec4 wp=uModel*vec4(aPos,1.0); vPos=wp.xyz; vNor=mat3(uModel)*aNor; gl_Position=uMvp*vec4(aPos,1.0); }`;
const FS = `#version 300 es
precision highp float; in vec3 vNor; in vec3 vPos;
uniform vec3 uColor; uniform float uAlpha; uniform vec3 uLight;
out vec4 o;
void main(){ vec3 n=normalize(vNor); vec3 l=normalize(uLight-vPos); float d=max(dot(n,l),0.0); float a=0.45; vec3 c=uColor*(a+d*0.75)+vec3(1.0)*pow(max(dot(reflect(-l,n),normalize(vec3(0.0,2.0,5.0)-vPos)),0.0),24.0)*0.15; o=vec4(c,uAlpha); }`;

function initScene(canvas: HTMLCanvasElement): Scene | null {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: false });
  if (!gl) return null;
  const prog = program(gl, VS, FS);
  return {
    gl, prog,
    uMvp: gl.getUniformLocation(prog,"uMvp")!, uModel: gl.getUniformLocation(prog,"uModel")!, uColor: gl.getUniformLocation(prog,"uColor")!, uAlpha: gl.getUniformLocation(prog,"uAlpha")!, uLight: gl.getUniformLocation(prog,"uLight")!,
    meshes: buildMeshes(gl),
  };
}

function itemBase(i: number) { const a = (i / ITEMS.length) * Math.PI * 2 - Math.PI / 2; const r = 2.55; return [Math.cos(a)*r, 0.2, Math.sin(a)*r] as Vec3; }
function itemPose(kind: ItemKind, p: Vec3, t: number, open: number) {
  const bob = Math.sin(t*0.9 + p[0])*0.08*open;
  const y = lerp(-0.2, 0.35, open) + bob;
  const s = 0.85;
  const rotY = t*0.25;
  if (kind==="flower") return { pos:[p[0],y,p[2]] as Vec3, rot:[0,rotY,0] as Vec3, scale:[s,s,s] as Vec3 };
  if (kind==="pendant") return { pos:[p[0],y+0.1,p[2]] as Vec3, rot:[0.2,rotY,0] as Vec3, scale:[0.8,0.8,0.8] as Vec3 };
  if (kind==="bunny") return { pos:[p[0],y-0.05,p[2]] as Vec3, rot:[0,rotY+Math.PI,0] as Vec3, scale:[0.75,0.75,0.75] as Vec3 };
  return { pos:[p[0],y+0.05,p[2]] as Vec3, rot:[-0.2,rotY,0.1] as Vec3, scale:[0.8,0.8,0.8] as Vec3 };
}
function drawMesh(s: Scene, mesh: Mesh, model: Float32Array, vp: Float32Array) {
  const { gl } = s; gl.useProgram(s.prog);
  gl.uniformMatrix4fv(s.uMvp,false,m4Mul(vp,model)); gl.uniformMatrix4fv(s.uModel,false,model);
  gl.uniform3f(s.uColor, mesh.color[0],mesh.color[1],mesh.color[2]); gl.uniform1f(s.uAlpha, mesh.alpha ?? 1); gl.uniform3f(s.uLight, 3,5,6);
  gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES,0,mesh.count);
}

function render(s: Scene, time: number, open: number, hoverId: string | null, active: Set<string>) {
  const { gl, meshes } = s; const w = gl.canvas.width, h = gl.canvas.height;
  gl.viewport(0,0,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const aspect = w/h;
  const dist = aspect < 0.8 ? 11.5 : aspect < 1.2 ? 9.5 : 8.5;
  const proj = m4Pers(45*Math.PI/180, aspect, 0.1, 100);
  const view = m4Look([0, 3.2, dist], [0,0.4,0], [0,1,0]);
  const vp = m4Mul(proj, view);

  const settle = easeOut(clamp(time/0.8,0,1));
  const baseY = lerp(-1.2, 0, settle);
  const bowOut = easeInOut(clamp((time-0.4)/0.7,0,1));
  const lidUp = easeOut(clamp((time-1.0)/1.2,0,1));
  const floatOut = easeOut(clamp((time-1.4)/1.4,0,1));
  const idle = time > 3 ? 1 : 0;
  const lidY = 0.45 + lidUp*1.9 + (idle ? Math.sin(time*0.7)*0.03 : 0);
  const lidRot = -lidUp*0.55;
  const boxRot = Math.sin(time*0.15)*0.06;

  drawMesh(s, meshes.boxBase, m4TRS(0,baseY-0.25,0,0,boxRot,0,1,1,1), vp);
  drawMesh(s, meshes.ribbonH, m4TRS(0,baseY-0.25,0,0,boxRot,0,1,1,1), vp);
  drawMesh(s, meshes.ribbonV, m4TRS(0,baseY-0.25,0,0,boxRot,0,1,1,1), vp);
  drawMesh(s, meshes.boxLid, m4TRS(0,baseY+lidY, -lidUp*0.15, lidRot, boxRot,0,1,1,1), vp);
  const bowSpread = bowOut*0.8;
  const bowY = baseY + 0.62 + lidUp*1.9 + (idle?Math.sin(time*0.7)*0.03:0);
  const bowAlpha = 1 - easeOut(clamp((time-0.8)/0.8,0,1))*0.15;
  meshes.bowLeft.alpha=bowAlpha; meshes.bowRight.alpha=bowAlpha; meshes.bowCenter.alpha=bowAlpha;
  drawMesh(s, meshes.bowLeft, m4TRS(-0.45-bowSpread,bowY,-lidUp*0.15,lidRot,boxRot,0,1,1,1), vp);
  drawMesh(s, meshes.bowRight, m4TRS(0.45+bowSpread,bowY,-lidUp*0.15,lidRot,boxRot,0,1,1,1), vp);
  drawMesh(s, meshes.bowCenter, m4TRS(0,bowY,-lidUp*0.15,lidRot,boxRot,0,1-bowOut*0.5,1,1), vp);

  const orbitT = time*0.35;
  ITEMS.forEach((item, i) => {
    if (!active.has(item.id)) return;
    const base = itemBase(i);
    const a = orbitT + (i/ITEMS.length)*Math.PI*2;
    const r = 2.55;
    const p: Vec3 = [Math.cos(a)*r, base[1], Math.sin(a)*r];
    const pose = itemPose(item.kind, p, time, floatOut);
    const hov = hoverId===item.id ? 1.12 : 1;
    const sc: Vec3 = [pose.scale[0]*hov, pose.scale[1]*hov, pose.scale[2]*hov];
    const M = m4TRS(pose.pos[0], pose.pos[1], pose.pos[2], pose.rot[0], pose.rot[1], pose.rot[2], sc[0],sc[1],sc[2]);
    const parts: string[] = item.kind==="flower" ? ["flowerStem","flowerHead","flowerCenter"]
      : item.kind==="pendant" ? ["pendantCord","pendantDisc","pendantFlower"]
      : item.kind==="bunny" ? ["bunnyBody","bunnyHead","bunnyEarL","bunnyEarR","bunnyNose"]
      : ["letterPaper","letterSeal"];
    for (const k of parts) { meshes[k].alpha = 0.15 + floatOut*0.85; drawMesh(s, meshes[k], M, vp); meshes[k].alpha=1; }
  });
}
export function GiftBoxCanvas({ activeItemIds, onSelectItem, onReady }: GiftBoxCanvasProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const onSelectRef = useRef(onSelectItem); onSelectRef.current = onSelectItem;
  const onReadyRef = useRef(onReady); onReadyRef.current = onReady;
  const activeRef = useRef(new Set(activeItemIds)); activeRef.current = new Set(activeItemIds);

  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: Scene | null = null;
    try { scene = initScene(canvas); } catch { scene = null; }
    if (!scene) { onReadyRef.current?.(); return; }
    onReadyRef.current?.();

    let raf = 0, last = 0, t = reduce ? 3.2 : 0, hoverId: string | null = null;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
      const w = Math.floor(canvas.clientWidth * dpr), h = Math.floor(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    };
    const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

    const pick = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((clientY - rect.top) / rect.height) * 2 - 1);
      const aspect = rect.width / rect.height;
      const dist = aspect < 0.8 ? 11.5 : aspect < 1.2 ? 9.5 : 8.5;
      const proj = m4Pers(45*Math.PI/180, aspect, 0.1, 100);
      const view = m4Look([0,3.2,dist],[0,0.4,0],[0,1,0]);
      const vp = m4Mul(proj, view);
      const open = easeOut(clamp((t-1.4)/1.4,0,1));
      let best: {id:string;d:number}|null = null;
      ITEMS.forEach((item, i) => {
        if (!activeRef.current.has(item.id)) return;
        const a = t*0.35 + (i/ITEMS.length)*Math.PI*2; const r=2.55;
        const p = itemPose(item.kind, [Math.cos(a)*r,0.2,Math.sin(a)*r], t, open).pos;
        const m = m4Mul(vp, m4TRS(p[0],p[1],p[2],0,0,0,1,1,1));
        const cx=m[12]/m[15], cy=m[13]/m[15]; const d=Math.hypot(cx-x, cy-y);
        if (d < 0.18 && (!best || d < (best as {id:string;d:number}).d)) best = {id:item.id,d};
      });
      return (best as {id:string;d:number}|null)?.id ?? null;
    };

    const onMove = (e: PointerEvent) => { hoverId = pick(e.clientX, e.clientY); canvas.style.cursor = hoverId ? "pointer" : "default"; };
    const onClick = (e: PointerEvent) => {
      const id = pick(e.clientX, e.clientY);
      if (id) { onSelectRef.current(id); return; }
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX-rect.left)/rect.width)*2-1, ny=-(((e.clientY-rect.top)/rect.height)*2-1);
      if (Math.abs(nx)<0.35 && ny>-0.4 && ny<0.35) { t = 0; }
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("click", onClick);

    const frame = (now: number) => {
      if (!last) last = now; const dt = Math.min((now-last)/1000, 0.05); last = now;
      if (!reduce && !document.hidden) t += dt;
      if (reduce) t = 3.2;
      if (t > 10) t = 3 + ((t-3) % 7); // idle loop window
      resize();
      render(scene!, t, easeOut(clamp((t-1.4)/1.4,0,1)), hoverId, activeRef.current);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const onVis = () => { if (!document.hidden) { last = 0; } };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener("pointermove", onMove); canvas.removeEventListener("click", onClick); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  return <canvas ref={ref} style={{ width: "100%", height: "100%", display: "block", touchAction: "manipulation" }} aria-label="3D gift box opening animation" />;
}
