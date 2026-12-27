import { process, type Look } from "./edit";
import { drawMockup } from "./tools";

const cache = new WeakMap<ImageBitmap, { key: string; el: HTMLCanvasElement }>();
function prepare(img: ImageBitmap, o: Look) {
  const key = [o.remove, o.cl, o.ct, o.cr, o.cb, o.brightness, o.contrast, o.saturation, o.sharpness].join();
  const hit = cache.get(img);
  if (hit?.key === key) return hit.el;
  const sx = (img.width * o.cl) / 100, sy = (img.height * o.ct) / 100;
  const sw = img.width - sx - (img.width * o.cr) / 100, sh = img.height - sy - (img.height * o.cb) / 100;
  const k = Math.min(1, 1600 / Math.max(sw, sh)), el = document.createElement("canvas");
  el.width = Math.max(1, Math.round(sw * k)); el.height = Math.max(1, Math.round(sh * k));
  const c = el.getContext("2d", { willReadFrequently: true })!;
  c.drawImage(img, sx, sy, sw, sh, 0, 0, el.width, el.height);
  const data = c.getImageData(0, 0, el.width, el.height);
  process(data.data, el.width, el.height, o);
  c.putImageData(data, 0, 0);
  cache.set(img, { key, el });
  return el;
}
export function render(el: HTMLCanvasElement, img: ImageBitmap, o: Look, opaque = false) {
  const { w, h } = o;
  el.width = w; el.height = h;
  const c = el.getContext("2d")!;
  if (!o.clear || opaque) {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, o.clear ? "#ffffff" : o.bg); g.addColorStop(1, o.clear ? "#ffffff" : o.bg2);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
  if (o.light) {
    const g = c.createRadialGradient(w / 2, h * 0.3, 0, w / 2, h * 0.3, Math.max(w, h) * 0.7);
    g.addColorStop(0, `rgba(255,255,255,${o.light / 100})`); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
  const [mx, my, aw, ah] = o.mockup ? drawMockup(c, o.mockup, o.tint, w, h) : [w / 2, h / 2, w, h];
  const p = prepare(img, o), a = (o.rot * Math.PI) / 180, cos = Math.abs(Math.cos(a)), sin = Math.abs(Math.sin(a));
  const fit = Math.min(aw / (p.width * cos + p.height * sin), ah / (p.width * sin + p.height * cos)) * (o.scale / 100);
  const pw = p.width * fit, ph = p.height * fit, cx = mx + (aw * o.x) / 100, cy = my + (ah * o.y) / 100;
  const product = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(o.flipX ? -1 : 1, o.flipY ? -1 : 1);
    ctx.drawImage(p, -pw / 2, -ph / 2, pw, ph); ctx.restore();
  };
  if (o.reflect && !o.mockup) {
    const bh = pw * sin + ph * cos, base = cy + bh / 2;
    const layer = document.createElement("canvas"); layer.width = w; layer.height = h;
    const r = layer.getContext("2d")!;
    r.save(); r.translate(0, base * 2); r.scale(1, -1); product(r, cx, cy); r.restore();
    const fade = r.createLinearGradient(0, base, 0, base + bh * 0.5);
    fade.addColorStop(0, `rgba(0,0,0,${o.reflect / 100})`); fade.addColorStop(1, "rgba(0,0,0,0)");
    r.globalCompositeOperation = "destination-in"; r.fillStyle = fade; r.fillRect(0, 0, w, h);
    c.drawImage(layer, 0, 0);
  }
  c.save(); c.shadowColor = `rgba(0,0,0,${o.mockup ? 0 : o.shadow / 100})`; c.shadowBlur = w * 0.04; c.shadowOffsetY = w * 0.025;
  product(c, cx, cy); c.restore();
  const u = Math.min(w, h);
  c.textBaseline = "middle"; c.font = `600 ${u * 0.028}px "Plus Jakarta Sans", sans-serif`; c.textAlign = "left";
  o.features.split("\n").filter(Boolean).slice(0, 5).forEach((f, i) => {
    const y = h * 0.22 + i * u * 0.085, tw = Math.min(c.measureText(f).width, w * 0.3);
    c.fillStyle = "#ffffffee"; c.fillRect(u * 0.03, y - u * 0.03, tw + u * 0.06, u * 0.06);
    c.fillStyle = "#6a3df0"; c.fillRect(u * 0.03, y - u * 0.03, u * 0.01, u * 0.06);
    c.fillStyle = "#12103a"; c.fillText(f, u * 0.06, y, w * 0.3);
  });
  c.textAlign = "center"; c.strokeStyle = c.fillStyle = "#6a3df0"; c.lineWidth = u * 0.004;
  const line = (x1: number, y1: number, x2: number, y2: number) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const bw = (pw * cos + ph * sin) / 2, bh2 = (pw * sin + ph * cos) / 2;
  if (o.dimW) { const y = Math.min(h * 0.96, cy + bh2 + u * 0.03); line(cx - bw, y, cx + bw, y); c.fillText(o.dimW, cx, y + u * 0.025); }
  if (o.dimH) { const x = Math.min(w * 0.93, cx + bw + u * 0.03); line(x, cy - bh2, x, cy + bh2); c.save(); c.translate(x + u * 0.025, cy); c.rotate(-Math.PI / 2); c.fillText(o.dimH, 0, 0); c.restore(); }
  for (const [text, y, px, bg] of [[o.title, 0.09, 0.05, "#12103a"], [o.price, 0.91, 0.055, "#6a3df0"]] as const) {
    if (!text) continue;
    c.font = `700 ${w * px}px "Plus Jakarta Sans", sans-serif`;
    const tw = Math.min(c.measureText(text).width, w * 0.8);
    c.fillStyle = bg; c.fillRect((w - tw) / 2 - w * 0.02, h * y - w * px * 0.8, tw + w * 0.04, w * px * 1.6);
    c.fillStyle = "#fff"; c.fillText(text, w / 2, h * y, w * 0.8);
  }
}
