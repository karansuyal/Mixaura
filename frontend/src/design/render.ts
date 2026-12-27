import type { Doc, El } from "./model";

type Deco = "fireworks" | "diya" | "splash" | "tricolour" | "rays" | "rings";
export type Template = { name: string; bg: [string, string]; ink: string; accent: string; deco: Deco; text: [string, string, string] };
export const templates: Template[] = [
  { name: "New Year", bg: ["#0b0d24", "#2b1c5c"], ink: "#ffffff", accent: "#ffd166", deco: "fireworks", text: ["Happy New Year 2027", "Wishing you a bright year ahead", "From all of us at Your Brand"] },
  { name: "Diwali", bg: ["#3a0b2e", "#7a1f1f"], ink: "#fff4d6", accent: "#ffb627", deco: "diya", text: ["Shubh Deepawali", "May your home be full of light", "Your Brand"] },
  { name: "Holi", bg: ["#fffaf3", "#fff0fa"], ink: "#2a1450", accent: "#e8348b", deco: "splash", text: ["Happy Holi", "Colour your day with joy", "Your Brand"] },
  { name: "Republic Day", bg: ["#ffffff", "#f4f6fb"], ink: "#0b2a6f", accent: "#e8761b", deco: "tricolour", text: ["Happy Republic Day", "26 January", "Your Brand"] },
  { name: "Offer", bg: ["#6a52e8", "#3f2bb0"], ink: "#ffffff", accent: "#c9ff5e", deco: "rays", text: ["Flat 40% off", "This weekend only", "Shop now at yourstore.in"] },
  { name: "Restaurant", bg: ["#10231c", "#1d3b2d"], ink: "#f6efe0", accent: "#e9a23b", deco: "rings", text: ["Taste of home", "Fresh thali, served daily", "Call to book a table"] },
];
function decorate(c: CanvasRenderingContext2D, t: Template, w: number, h: number) {
  const u = Math.min(w, h) / 1080;
  const dot = (x: number, y: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  c.save(); c.lineCap = "round";
  if (t.deco === "fireworks") {
    [[0.18, 0.18, 170], [0.82, 0.14, 130], [0.9, 0.92, 80]].forEach(([x, y, r], i) => {
      c.strokeStyle = [t.accent, "#ff7ab6", "#7ee8fa"][i]; c.lineWidth = 5 * u;
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * Math.PI * 2, far = r * u * (k % 2 ? 0.75 : 1);
        c.beginPath(); c.moveTo(x * w + Math.cos(a) * far * 0.45, y * h + Math.sin(a) * far * 0.45);
        c.lineTo(x * w + Math.cos(a) * far, y * h + Math.sin(a) * far); c.stroke();
      }
    });
    for (let i = 0; i < 70; i++) dot(((i * 397) % 1000) / 1000 * w, ((i * 631) % 1000) / 1000 * h, (1 + (i % 3)) * u, "#ffffff99");
  } else if (t.deco === "diya") {
    for (let i = 0; i < 5; i++) {
      const x = w * (0.14 + i * 0.18), y = h - 70 * u;
      const glow = c.createRadialGradient(x, y - 45 * u, 0, x, y - 45 * u, 90 * u);
      glow.addColorStop(0, "#ffb62788"); glow.addColorStop(1, "#ffb62700");
      dot(x, y - 45 * u, 90 * u, glow as unknown as string);
      c.fillStyle = t.ink; c.beginPath(); c.ellipse(x, y - 40 * u, 11 * u, 27 * u, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#d9792b"; c.beginPath(); c.arc(x, y - 8 * u, 50 * u, 0, Math.PI); c.fill();
    }
    for (let i = 0; i < 25; i++) dot((i / 24) * w, (45 + 25 * Math.sin(i)) * u, 9 * u, t.accent);
  } else if (t.deco === "splash") {
    ["#ff3d8b", "#ffc400", "#00b8a9", "#7962f5"].forEach((color, i) => {
      const x = i % 2 ? w : 0, y = i < 2 ? 0 : h;
      for (let k = 0; k < 40; k++) dot(x + Math.cos(k * 2.4) * k * 8 * u, y + Math.sin(k * 2.4) * k * 8 * u, (60 - k) * u * 0.9, color + "99");
    });
  } else if (t.deco === "tricolour") {
    c.fillStyle = "#ff9933"; c.fillRect(0, 0, w, h * 0.12);
    c.fillStyle = "#138808"; c.fillRect(0, h * 0.88, w, h * 0.12);
    c.strokeStyle = "#0b2a6f"; c.lineWidth = 4 * u;
    const x = w / 2, y = h * 0.23, r = 70 * u;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    for (let k = 0; k < 24; k++) { c.moveTo(x, y); c.lineTo(x + Math.cos((k * Math.PI) / 12) * r, y + Math.sin((k * Math.PI) / 12) * r); }
    c.stroke();
  } else if (t.deco === "rays") {
    c.fillStyle = "#ffffff12";
    for (let k = 0; k < 16; k += 2) { c.beginPath(); c.moveTo(w / 2, h / 2); c.arc(w / 2, h / 2, w + h, (k * Math.PI) / 8, ((k + 1) * Math.PI) / 8); c.fill(); }
  } else {
    c.strokeStyle = t.accent; c.lineWidth = 3 * u;
    for (const r of [430, 455, 500]) { c.beginPath(); c.arc(w / 2, h / 2, r * u, 0, Math.PI * 2); c.stroke(); }
  }
  c.restore();
}

const images = new Map<string, HTMLImageElement>();
export async function preload(d: Doc) {
  await document.fonts.ready;
  await Promise.all(d.els.filter((e) => e.src).map((e) => {
    let i = images.get(e.src!);
    if (!i) { i = new Image(); i.src = e.src!; images.set(e.src!, i); }
    return i.decode().catch(() => {});
  }));
}
function drawEl(c: CanvasRenderingContext2D, e: El) {
  const { w, h } = e;
  c.save(); c.translate(e.x, e.y); c.rotate((e.rot * Math.PI) / 180);
  c.globalAlpha = e.opacity; c.fillStyle = e.fill;
  if (e.fill2) { const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, e.fill); g.addColorStop(1, e.fill2); c.fillStyle = g; }
  if (e.shadow) { c.shadowColor = "#0008"; c.shadowBlur = 18; c.shadowOffsetY = 8; }
  const poly = (pts: number[][]) => { c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x * w, y * h)); c.fill(); };
  if (e.kind === "rect" || e.kind === "line") c.fillRect(-w / 2, -h / 2, w, h);
  else if (e.kind === "ellipse") { c.beginPath(); c.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); c.fill(); }
  else if (e.kind === "triangle") { c.beginPath(); c.moveTo(0, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2, h / 2); c.fill(); }
  else if (e.kind === "star") poly(Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5, r = i % 2 ? 0.22 : 0.5; return [Math.sin(a) * r, -Math.cos(a) * r]; }));
  else if (e.kind === "hexagon") poly([[-0.25, -0.5], [0.25, -0.5], [0.5, 0], [0.25, 0.5], [-0.25, 0.5], [-0.5, 0]]);
  else if (e.kind === "arrow") poly([[-0.5, -0.2], [0.1, -0.2], [0.1, -0.5], [0.5, 0], [0.1, 0.5], [0.1, 0.2], [-0.5, 0.2]]);
  else if (e.kind === "image") { const i = images.get(e.src!); if (i?.complete && i.naturalWidth) c.drawImage(i, -w / 2, -h / 2, w, h); }
  else {
    const size = e.size ?? 48, lines: string[] = [];
    c.font = `${e.bold ? 700 : 500} ${size}px "${e.font ?? "Plus Jakarta Sans"}", sans-serif`;
    c.letterSpacing = `${e.spacing ?? 0}px`;
    for (const para of (e.text ?? "").split("\n")) {
      let line = "";
      for (const word of para.split(" ")) {
        const next = line ? `${line} ${word}` : word;
        if (line && c.measureText(next).width > w) { lines.push(line); line = word; } else line = next;
      }
      lines.push(line);
    }
    c.textAlign = e.align ?? "center"; c.textBaseline = "middle";
    const x = e.align === "left" ? -w / 2 : e.align === "right" ? w / 2 : 0;
    lines.forEach((l, n) => {
      const y = (n - (lines.length - 1) / 2) * size * (e.leading ?? 1.18);
      if (e.stroke) { c.strokeStyle = e.stroke; c.lineWidth = size / 10; c.lineJoin = "round"; c.strokeText(l, x, y); }
      c.fillText(l, x, y);
    });
  }
  c.restore();
}
export function render(el: HTMLCanvasElement, d: Doc, scale = 1, page = 0, clear = false) {
  el.width = d.w * scale; el.height = d.h * scale;
  const c = el.getContext("2d")!;
  c.scale(scale, scale);
  const t = clear ? undefined : templates.find((x) => x.name === d.template);
  if (t) { const g = c.createLinearGradient(0, 0, d.w, d.h); g.addColorStop(0, t.bg[0]); g.addColorStop(1, t.bg[1]); c.fillStyle = g; } else c.fillStyle = d.bg;
  if (!clear) c.fillRect(0, 0, d.w, d.h);
  if (t) decorate(c, t, d.w, d.h);
  d.els.filter((e) => !e.hidden && (e.p ?? 0) === page).forEach((e) => drawEl(c, e));
}
export function fromTemplate(t: Template, w = 1080, h = 1080): Doc {
  const u = Math.min(w, h) / 1080;
  return { v: 1, name: `${t.name} design`, w, h, bg: t.bg[0], template: t.name, els: t.text.map((text, i) => ({ id: `t${i}`, kind: "text", text, x: w / 2, y: h * [0.47, 0.67, 0.8][i], w: w * 0.86, h: [300, 130, 100][i] * u, rot: 0, opacity: 1, size: [108, 46, 34][i] * u, bold: i === 0, align: "center", fill: i === 1 ? t.accent : t.ink })) };
}
