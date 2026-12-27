export const initial = { bg: "#ffffff", bg2: "#ffffff", clear: false, remove: 0, cl: 0, ct: 0, cr: 0, cb: 0, rot: 0, flipX: false, flipY: false, brightness: 0, contrast: 0, saturation: 0, sharpness: 0, scale: 75, x: 0, y: 0, shadow: 25, reflect: 0, w: 2000, h: 2000, title: "", price: "", light: 0, mockup: "", tint: "#ffffff", features: "", dimW: "", dimH: "" };
export type Look = typeof initial;
export type History = { past: Look[]; now: Look; future: Look[]; tag: string; at: number };
export const start = (now: Look = initial): History => ({ past: [], now, future: [], tag: "", at: 0 });
/** Rapid changes to the same control (a slider drag) count as one undo step. */
export function push(h: History, change: Partial<Look>, at = Date.now()): History {
  const tag = Object.keys(change).join(), same = tag === h.tag && at - h.at < 700 && h.past.length > 0;
  return { past: same ? h.past : [...h.past, h.now].slice(-60), now: { ...h.now, ...change }, future: [], tag, at };
}
export const undo = (h: History): History => h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], future: [h.now, ...h.future], tag: "", at: 0 } : h;
export const redo = (h: History): History => h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1), tag: "", at: 0 } : h;

/** Edits RGBA pixels in place: flood-fills a plain background from the edges, then adjusts and sharpens. */
export function process(d: Uint8ClampedArray, w: number, h: number, o: Look) {
  if (o.remove) {
    const ref = [d[0], d[1], d[2]], seen = new Uint8Array(w * h), stack: number[] = [];
    const visit = (p: number) => {
      if (seen[p]) return;
      seen[p] = 1;
      const i = p * 4;
      if (Math.hypot(d[i] - ref[0], d[i + 1] - ref[1], d[i + 2] - ref[2]) <= o.remove) { d[i + 3] = 0; stack.push(p); }
    };
    for (let x = 0; x < w; x++) { visit(x); visit((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { visit(y * w); visit(y * w + w - 1); }
    while (stack.length) {
      const p = stack.pop()!, x = p % w;
      if (x > 0) visit(p - 1);
      if (x < w - 1) visit(p + 1);
      if (p >= w) visit(p - w);
      if (p < w * (h - 1)) visit(p + w);
    }
  }
  const b = o.brightness * 1.27, c = 1 + o.contrast / 100, s = 1 + o.saturation / 100;
  if (b || c !== 1 || s !== 1) for (let i = 0; i < d.length; i += 4) {
    const grey = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    for (let k = 0; k < 3; k++) d[i + k] = (grey + (d[i + k] - grey) * s - 128) * c + 128 + b;
  }
  if (o.sharpness) {
    const src = d.slice(), a = o.sharpness / 100, row = w * 4;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) for (let i = y * row + x * 4, k = 0; k < 3; k++, i++) d[i] = src[i] + a * (4 * src[i] - src[i - 4] - src[i + 4] - src[i - row] - src[i + row]);
  }
}
