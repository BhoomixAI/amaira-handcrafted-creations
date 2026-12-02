export type TileIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Maps tile index (0..7) + local UV (0..1) into the 4x2 atlas with a 3px inset to avoid mipmap bleeding. */
export function tileUv(tile: TileIndex, u: number, v: number): [number, number] {
  const col = tile % 4;
  const row = Math.floor(tile / 4);
  const padU = 3 / 1024;
  const padV = 3 / 512;
  const tileW = 0.25 - padU * 2;
  const tileH = 0.5 - padV * 2;
  return [col * 0.25 + padU + u * tileW, row * 0.5 + padV + v * tileH];
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createAtlasTexture(gl: WebGL2RenderingContext): WebGLTexture | null {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const S = 256;
  const rand = seededRandom(202612);

  // Tile 0: Lush meadow grass with clover & tiny petal flecks
  {
    const ox = 0;
    const oy = 0;
    const grad = ctx.createLinearGradient(ox, oy, ox + S, oy + S);
    grad.addColorStop(0, "#8fa677");
    grad.addColorStop(0.5, "#9cb182");
    grad.addColorStop(1, "#7e9669");
    ctx.fillStyle = grad;
    ctx.fillRect(ox, oy, S, S);

    for (let i = 0; i < 650; i += 1) {
      const x = ox + rand() * S;
      const y = oy + rand() * S;
      const h = 4 + rand() * 8;
      ctx.strokeStyle = rand() > 0.45 ? "rgba(184, 203, 152, 0.55)" : "rgba(92, 118, 72, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 3, y - h);
      ctx.stroke();
    }
    for (let i = 0; i < 48; i += 1) {
      ctx.fillStyle = rand() > 0.5 ? "rgba(255, 232, 238, 0.85)" : "rgba(255, 240, 178, 0.8)";
      ctx.beginPath();
      ctx.arc(ox + rand() * S, oy + rand() * S, 1.5 + rand() * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Tile 1: Cobblestone pathway
  {
    const ox = S;
    const oy = 0;
    ctx.fillStyle = "#8a9176";
    ctx.fillRect(ox, oy, S, S);
    const rows = 8;
    const cols = 7;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const cx = ox + ((c + (r % 2) * 0.5) / cols) * S;
        const cy = oy + ((r + 0.5) / rows) * S;
        const rw = 14 + rand() * 5;
        const rh = 11 + rand() * 4;
        const shade = Math.floor(228 + rand() * 20);
        ctx.fillStyle = `rgb(${shade}, ${shade - 16}, ${shade - 20})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rw, rh, (rand() - 0.5) * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(120, 96, 88, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
  }

  // Tile 2: Stratified mossy cliff rock
  {
    const ox = S * 2;
    const oy = 0;
    const grad = ctx.createLinearGradient(ox, oy, ox, oy + S);
    grad.addColorStop(0, "#758562");
    grad.addColorStop(0.18, "#8e7372");
    grad.addColorStop(0.65, "#785d5e");
    grad.addColorStop(1, "#5c4548");
    ctx.fillStyle = grad;
    ctx.fillRect(ox, oy, S, S);

    for (let y = 24; y < S; y += 16) {
      ctx.strokeStyle = rand() > 0.5 ? "rgba(62, 42, 46, 0.42)" : "rgba(218, 186, 182, 0.2)";
      ctx.lineWidth = 2 + rand() * 2;
      ctx.beginPath();
      ctx.moveTo(ox, oy + y);
      for (let x = 0; x <= S; x += 24) {
        ctx.lineTo(ox + x, oy + y + (rand() - 0.5) * 8);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 40; i += 1) {
      ctx.fillStyle = "rgba(130, 152, 102, 0.48)";
      ctx.beginPath();
      ctx.ellipse(ox + rand() * S, oy + rand() * 90, 6 + rand() * 14, 10 + rand() * 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Tile 3: Cream plaster stucco with warm timber framing
  {
    const ox = S * 3;
    const oy = 0;
    ctx.fillStyle = "#faf3ec";
    ctx.fillRect(ox, oy, S, S);
    for (let i = 0; i < 450; i += 1) {
      ctx.fillStyle = rand() > 0.5 ? "rgba(224, 198, 184, 0.25)" : "rgba(255, 255, 255, 0.35)";
      ctx.fillRect(ox + rand() * S, oy + rand() * S, 4, 3);
    }
    ctx.fillStyle = "#8a5c49";
    ctx.fillRect(ox, oy, S, 16);
    ctx.fillRect(ox, oy + S - 18, S, 18);
    ctx.fillRect(ox, oy, 14, S);
    ctx.fillRect(ox + S - 14, oy, 14, S);
    ctx.fillRect(ox + S / 2 - 5, oy, 10, S);
  }

  // Tile 4: Scalloped pastel roof shingles
  {
    const ox = 0;
    const oy = S;
    ctx.fillStyle = "#d47995";
    ctx.fillRect(ox, oy, S, S);
    const rows = 9;
    const cols = 8;
    const shW = S / cols;
    const shH = S / rows;
    for (let r = 0; r < rows; r += 1) {
      for (let c = -1; c <= cols; c += 1) {
        const sx = ox + c * shW + (r % 2) * (shW * 0.5);
        const sy = oy + r * shH;
        const tone = rand();
        ctx.fillStyle = tone > 0.65 ? "#e697af" : tone > 0.3 ? "#d8809b" : "#c76c89";
        ctx.beginPath();
        ctx.roundRect(sx + 1, sy + 1, shW - 2, shH + 3, [4, 4, 12, 12]);
        ctx.fill();
        ctx.strokeStyle = "rgba(116, 48, 70, 0.28)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
  }

  // Tile 5: Glowing warm shopfront window with miniature handmade display inside
  {
    const ox = S;
    const oy = S;
    const grad = ctx.createRadialGradient(ox + S / 2, oy + S / 2, 14, ox + S / 2, oy + S / 2, S * 0.72);
    grad.addColorStop(0, "#fff8d2");
    grad.addColorStop(0.55, "#ffda84");
    grad.addColorStop(1, "#e59a58");
    ctx.fillStyle = grad;
    ctx.fillRect(ox, oy, S, S);

    // Interior shelf & cute craft silhouettes
    ctx.fillStyle = "rgba(128, 70, 48, 0.55)";
    ctx.fillRect(ox + 20, oy + S * 0.62, S - 40, 8);
    ctx.fillStyle = "rgba(220, 102, 138, 0.75)";
    ctx.beginPath();
    ctx.arc(ox + 72, oy + S * 0.54, 16, 0, Math.PI * 2);
    ctx.arc(ox + 184, oy + S * 0.55, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(148, 86, 62, 0.72)";
    ctx.fillRect(ox + 114, oy + S * 0.45, 28, 42);

    // Leaded timber window frame & mullions
    ctx.strokeStyle = "#5c3b2f";
    ctx.lineWidth = 14;
    ctx.strokeRect(ox + 7, oy + 7, S - 14, S - 14);
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(ox + S / 2, oy);
    ctx.lineTo(ox + S / 2, oy + S);
    ctx.moveTo(ox, oy + S / 2);
    ctx.lineTo(ox + S, oy + S / 2);
    ctx.stroke();
  }

  // Tile 6: Weathered warm oak wood planks
  {
    const ox = S * 2;
    const oy = S;
    ctx.fillStyle = "#966651";
    ctx.fillRect(ox, oy, S, S);
    const plankCount = 6;
    const pw = S / plankCount;
    for (let p = 0; p < plankCount; p += 1) {
      const px = ox + p * pw;
      ctx.fillStyle = p % 2 === 0 ? "#a4745c" : "#8c5d48";
      ctx.fillRect(px + 1, oy, pw - 2, S);
      for (let g = 0; g < 14; g += 1) {
        ctx.strokeStyle = "rgba(72, 44, 34, 0.25)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        const gx = px + 4 + rand() * (pw - 8);
        ctx.moveTo(gx, oy);
        ctx.lineTo(gx + (rand() - 0.5) * 4, oy + S);
        ctx.stroke();
      }
      ctx.fillStyle = "#4d3228";
      ctx.beginPath();
      ctx.arc(px + 8, oy + 14, 2.2, 0, Math.PI * 2);
      ctx.arc(px + pw - 8, oy + 14, 2.2, 0, Math.PI * 2);
      ctx.arc(px + 8, oy + S - 14, 2.2, 0, Math.PI * 2);
      ctx.arc(px + pw - 8, oy + S - 14, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Tile 7: Pastel striped market awning & conservatory glass grid
  {
    const ox = S * 3;
    const oy = S;
    const stripes = 8;
    const sw = S / stripes;
    for (let i = 0; i < stripes; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? "#fff3f6" : "#eab3c4";
      ctx.fillRect(ox + i * sw, oy, sw + 1, S);
    }
    ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
    ctx.fillRect(ox, oy, S, 24);
  }

  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

export function createCloudSpriteTexture(gl: WebGL2RenderingContext): WebGLTexture | null {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, 256, 256);
  const lobes = [
    { x: 128, y: 128, r: 74, top: "#ffffff", bot: "#f6cbd9" },
    { x: 78, y: 142, r: 54, top: "#fff8fa", bot: "#f1bacb" },
    { x: 178, y: 140, r: 56, top: "#fff8fa", bot: "#f1bacb" },
    { x: 108, y: 98, r: 52, top: "#ffffff", bot: "#fce5ed" },
    { x: 152, y: 102, r: 48, top: "#ffffff", bot: "#fce5ed" },
  ];

  for (const lobe of lobes) {
    const grad = ctx.createRadialGradient(lobe.x, lobe.y - lobe.r * 0.25, 4, lobe.x, lobe.y, lobe.r);
    grad.addColorStop(0, lobe.top);
    grad.addColorStop(0.55, lobe.bot);
    grad.addColorStop(1, "rgba(246, 203, 217, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(lobe.x, lobe.y, lobe.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

export function createBlossomSpriteTexture(gl: WebGL2RenderingContext): WebGLTexture | null {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, 128, 128);
  const rand = seededRandom(8842);

  // Soft painterly cluster of blossom petals & leaves
  for (let i = 0; i < 28; i += 1) {
    const angle = rand() * Math.PI * 2;
    const dist = rand() * 34;
    const x = 64 + Math.cos(angle) * dist;
    const y = 64 + Math.sin(angle) * dist;
    const r = 10 + rand() * 12;
    const grad = ctx.createRadialGradient(x - 2, y - 3, 1, x, y, r);
    if (i < 6) {
      grad.addColorStop(0, "rgba(155, 178, 126, 0.92)");
      grad.addColorStop(1, "rgba(116, 142, 92, 0)");
    } else {
      const bright = rand() > 0.4;
      grad.addColorStop(0, bright ? "rgba(255, 240, 245, 0.96)" : "rgba(244, 175, 200, 0.94)");
      grad.addColorStop(0.6, "rgba(235, 152, 182, 0.72)");
      grad.addColorStop(1, "rgba(235, 152, 182, 0)");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}
