import type { Look } from "./edit";

/** Store-only ZIP writer; images are already compressed. */
export function zip(files: { name: string; data: Uint8Array }[]) {
  const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const le = (...f: [number, number][]) => { const out: number[] = []; for (const [v, size] of f) for (let i = 0; i < size; i++) out.push((v >>> (8 * i)) & 255); return new Uint8Array(out); };
  const parts: Uint8Array[] = [], dir: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const name = new TextEncoder().encode(f.name), n = f.data.length;
    const crc = (f.data.reduce((c, b) => table[(c ^ b) & 255] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;
    const meta: [number, number][] = [[20, 2], [0x800, 2], [0, 2], [0, 4], [crc, 4], [n, 4], [n, 4], [name.length, 2], [0, 2]];
    const head = le([0x04034b50, 4], ...meta);
    parts.push(head, name, f.data);
    dir.push(le([0x02014b50, 4], [20, 2], ...meta, [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]), name);
    offset += head.length + name.length + n;
  }
  const size = dir.reduce((s, d) => s + d.length, 0);
  return new Blob([...parts, ...dir, le([0x06054b50, 4], [0, 4], [files.length, 2], [files.length, 2], [size, 4], [offset, 4], [0, 2])] as BlobPart[], { type: "application/zip" });
}

/** Measured checks on RGBA pixels: size, exposure and edge sharpness. */
export function analyse(d: Uint8ClampedArray, w: number, h: number, fullW: number, fullH: number) {
  const g = new Float32Array(w * h);
  let sum = 0, edges = 0;
  for (let i = 0; i < g.length; i++) sum += g[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; edges += (4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]) ** 2; }
  const light = sum / g.length, sharp = edges / g.length;
  return [
    Math.max(fullW, fullH) >= 1000 ? `Resolution is good (${fullW}×${fullH}).` : `Low resolution (${fullW}×${fullH}). Use at least 1000 px on the long side.`,
    light < 70 ? "Looks dark. Raise brightness." : light > 235 ? "Mostly very bright. Check that detail is not washed out." : "Exposure looks balanced.",
    sharp < 60 ? "Few sharp edges. Check focus or add sharpness." : "Edges look reasonably sharp.",
  ];
}

export const markets: [string, Partial<Look>][] = [
  ["Amazon", { w: 2000, h: 2000, scale: 85 }], ["Flipkart", { w: 2000, h: 2000, scale: 80 }],
  ["Shopify", { w: 2048, h: 2048, scale: 80 }], ["Meesho", { w: 1500, h: 1500, scale: 80 }],
];
export const creatives: [string, Partial<Look>][] = [
  ["Sale post", { w: 1080, h: 1080, clear: false, bg: "#6a3df0", bg2: "#1b1464", title: "MEGA SALE", price: "Up to 50% off", scale: 62, light: 35 }],
  ["Launch poster", { w: 1600, h: 2000, clear: false, bg: "#3b3b52", bg2: "#0b0b16", title: "JUST LAUNCHED", price: "Shop now", scale: 65, light: 45, reflect: 30 }],
  ["Story ad", { w: 1080, h: 1920, clear: false, bg: "#fbead2", bg2: "#d9a86c", title: "New arrival", price: "Order today", scale: 70 }],
  ["Web banner", { w: 1920, h: 1080, clear: false, bg: "#e8fff3", bg2: "#8fd9b6", title: "Fresh collection", price: "Explore", scale: 60 }],
  ["Festive offer", { w: 1080, h: 1350, clear: false, bg: "#7a1f1f", bg2: "#3a0b2e", title: "Festive offer", price: "Limited time", scale: 62, light: 40 }],
];
export const mockups = ["T-shirt", "Hoodie", "Mug", "Bottle", "Box", "Shopping bag", "Cosmetic tube", "Sticker"];

/** Draws a flat mockup body and returns its print area as [centre x, centre y, width, height]. */
export function drawMockup(c: CanvasRenderingContext2D, name: string, colour: string, w: number, h: number): [number, number, number, number] {
  const u = Math.min(w, h), ox = (w - u) / 2, oy = (h - u) / 2;
  const path = (p: string) => { const m = new DOMMatrix([u / 100, 0, 0, u / 100, ox, oy]), s = new Path2D(); s.addPath(new Path2D(p), m); c.fill(s); c.stroke(s); };
  c.save(); c.fillStyle = colour; c.strokeStyle = "#00000033"; c.lineWidth = u / 250; c.lineJoin = "round";
  const shapes: Record<string, [string[], number, number, number, number]> = {
    "T-shirt": [["M32 14 Q50 26 68 14 L92 28 L82 44 L72 39 L72 90 L28 90 L28 39 L18 44 L8 28 Z"], 50, 52, 30, 34],
    Hoodie: [["M35 18 Q50 0 65 18 L82 26 L94 72 L80 76 L72 48 L72 92 L28 92 L28 48 L20 76 L6 72 L18 26 Z", "M36 18 Q50 40 64 18 Q50 8 36 18 Z"], 50, 53, 28, 26],
    Mug: [["M70 34 C96 34 96 70 70 72 L70 63 C84 62 84 43 70 43 Z", "M18 22 H70 V78 Q70 86 62 86 H26 Q18 86 18 78 Z"], 44, 54, 40, 44],
    Bottle: [["M42 6 H58 V16 H42 Z", "M43 16 H57 V24 Q70 30 70 42 V88 Q70 94 64 94 H36 Q30 94 30 88 V42 Q30 30 43 24 Z"], 50, 62, 32, 36],
    Box: [["M18 30 L34 16 H92 L76 30 Z", "M76 30 L92 16 V72 L76 88 Z", "M18 30 H76 V88 H18 Z"], 47, 59, 46, 46],
    "Shopping bag": [["M36 30 V20 C36 4 64 4 64 20 V30 H60 V20 C60 10 40 10 40 20 V30 Z", "M22 28 H78 L84 94 H16 Z"], 50, 62, 44, 44],
    "Cosmetic tube": [["M32 8 H68 L62 82 H38 Z", "M39 82 H61 V94 H39 Z"], 50, 44, 22, 46],
    Sticker: [["M50 8 A42 42 0 1 1 49.9 8 Z"], 50, 50, 58, 58],
  };
  const [paths, x, y, pw, ph] = shapes[name];
  paths.forEach(path); c.restore();
  return [ox + (x / 100) * u, oy + (y / 100) * u, (pw / 100) * u, (ph / 100) * u];
}
