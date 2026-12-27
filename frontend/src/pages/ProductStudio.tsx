import { useEffect, useRef, useState } from "react";
import { Download, Save, Upload, X } from "lucide-react";
import { Button, Input } from "../components/ui";
import { saveProject } from "../lib/projects";

type Item = { key: string; name: string; img: ImageBitmap };
const scenes: { name: string; colors: string[] }[] = [
  { name: "White", colors: ["#ffffff", "#ffffff"] }, { name: "Transparent", colors: [] },
  { name: "Violet studio", colors: ["#c9bcff", "#6f55d9"] }, { name: "Warm sand", colors: ["#fbead2", "#d9a86c"] },
  { name: "Dark luxe", colors: ["#3b3b52", "#0b0b16"] }, { name: "Fresh mint", colors: ["#e8fff3", "#8fd9b6"] },
];
const sizes = [{ name: "Marketplace 1:1", w: 2000, h: 2000 }, { name: "Instagram 4:5", w: 1080, h: 1350 }, { name: "Story 9:16", w: 1080, h: 1920 }];

/** Clears a plain background: flood fill from the edges over colours close to the corner colour. */
function cutOut(img: ImageBitmap, tolerance: number) {
  const s = Math.min(1, 1600 / Math.max(img.width, img.height));
  const el = document.createElement("canvas");
  const w = (el.width = Math.max(1, Math.round(img.width * s))), h = (el.height = Math.max(1, Math.round(img.height * s)));
  const c = el.getContext("2d")!;
  c.drawImage(img, 0, 0, w, h);
  if (!tolerance) return el;
  const data = c.getImageData(0, 0, w, h), d = data.data, ref = [d[0], d[1], d[2]];
  const seen = new Uint8Array(w * h), stack: number[] = [];
  const visit = (p: number) => {
    if (seen[p]) return;
    seen[p] = 1;
    const i = p * 4;
    if (Math.hypot(d[i] - ref[0], d[i + 1] - ref[1], d[i + 2] - ref[2]) <= tolerance) { d[i + 3] = 0; stack.push(p); }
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
  c.putImageData(data, 0, 0);
  return el;
}

type Look = { scene: (typeof scenes)[number]; size: (typeof sizes)[number]; tolerance: number; scale: number; shadow: number; title: string; price: string };

function render(el: HTMLCanvasElement, img: ImageBitmap, o: Look) {
  const { w, h } = o.size;
  el.width = w; el.height = h;
  const c = el.getContext("2d")!;
  if (o.scene.colors.length) {
    const g = c.createLinearGradient(0, 0, 0, h);
    o.scene.colors.forEach((color, i) => g.addColorStop(i, color));
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
  const product = cutOut(img, o.tolerance);
  const fit = Math.min(w / product.width, h / product.height) * (o.scale / 100);
  const pw = product.width * fit, ph = product.height * fit;
  c.save();
  c.shadowColor = `rgba(0,0,0,${o.shadow / 100})`; c.shadowBlur = w * 0.04; c.shadowOffsetY = w * 0.025;
  c.drawImage(product, (w - pw) / 2, (h - ph) / 2, pw, ph);
  c.restore();
  c.textAlign = "center"; c.textBaseline = "middle";
  const label = (text: string, y: number, px: number, bg: string) => {
    if (!text) return;
    c.font = `700 ${px}px "Plus Jakarta Sans", sans-serif`;
    const tw = Math.min(c.measureText(text).width, w * 0.8);
    c.fillStyle = bg; c.beginPath(); c.roundRect((w - tw) / 2 - px * 0.6, y - px * 0.8, tw + px * 1.2, px * 1.6, px * 0.4); c.fill();
    c.fillStyle = "#fff"; c.fillText(text, w / 2, y, w * 0.8);
  };
  label(o.title, h * 0.09, w * 0.05, "#12103acc");
  label(o.price, h * 0.91, w * 0.055, "#6a3df0");
}

const toBlob = (el: HTMLCanvasElement, type = "image/png") => new Promise<Blob>((ok, no) => el.toBlob((b) => (b ? ok(b) : no(new Error("Export failed."))), type, 0.95));

export default function ProductStudio() {
  const [items, setItems] = useState<Item[]>([]);
  const [current, setCurrent] = useState(0);
  const [look, setLook] = useState<Look>({ scene: scenes[0], size: sizes[0], tolerance: 40, scale: 72, shadow: 30, title: "", price: "" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const view = useRef<HTMLCanvasElement>(null);
  const item = items[current];
  const set = (change: Partial<Look>) => setLook((old) => ({ ...old, ...change }));

  useEffect(() => { if (item && view.current) render(view.current, item.img, look); setMessage(""); }, [item, look]);

  async function add(files: File[]) {
    setMessage("");
    const next: Item[] = [];
    for (const file of files.slice(0, 10 - items.length)) {
      try {
        if (file.size > 15 * 1024 * 1024) throw new Error();
        next.push({ key: crypto.randomUUID(), name: file.name.replace(/\.[^.]+$/, ""), img: await createImageBitmap(file) });
      } catch { setMessage(`${file.name} couldn’t be added. Use an image under 15 MB.`); }
    }
    setItems((old) => [...old, ...next].slice(0, 10));
  }
  async function download(list: Item[]) {
    setBusy(true);
    try {
      for (const it of list) {
        const el = document.createElement("canvas");
        render(el, it.img, look);
        const a = document.createElement("a");
        a.href = URL.createObjectURL(await toBlob(el)); a.download = `${it.name}-product.png`; a.click();
        const url = a.href; setTimeout(() => URL.revokeObjectURL(url), 1000);
        await new Promise((r) => setTimeout(r, 300));
      }
    } catch (e) { setMessage((e as Error).message); }
    finally { setBusy(false); }
  }
  async function save() {
    setBusy(true);
    try { await saveProject(null, `${item.name} product`, await toBlob(view.current!, "image/webp")); setMessage("Saved to My Projects."); }
    catch (e) { setMessage((e as Error).message); }
    finally { setBusy(false); }
  }

  const picker = <input type="file" multiple className="sr-only" accept="image/png,image/jpeg,image/webp" onChange={(e) => { void add(Array.from(e.target.files!)); e.target.value = ""; }} />;
  const slider = (label: string, key: "tolerance" | "scale" | "shadow", min: number, max: number) => (
    <label className="block">{label}<input type="range" min={min} max={max} value={look[key]} onChange={(e) => set({ [key]: +e.target.value })} className="w-full accent-[var(--action)]" /></label>
  );

  return (
    <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void add(Array.from(e.dataTransfer.files)); }}>
      <h1 className="text-2xl font-bold tracking-tight">Product Studio</h1>
      <p className="mt-1 text-muted">Works best with a product on a plain, evenly lit background.</p>
      <p role="status" className="my-2 text-sm text-link">{message}</p>
      {!item ? (
        <label className="card grid min-h-80 cursor-pointer place-content-center justify-items-center gap-3 border-dashed p-6 text-center focus-within:border-link">
          <Upload className="size-9 text-link" /><span className="font-semibold">Drop product photos or choose files</span><span className="text-sm text-muted">Up to 10 images</span>{picker}
        </label>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
          <div className="min-w-0 space-y-3">
            <div className="card grid place-items-center p-4" style={{ background: "repeating-conic-gradient(var(--surface-2) 0 25%, var(--surface) 0 50%) 0 0/24px 24px" }}>
              <canvas ref={view} aria-label="Product preview" className="max-h-[60vh] max-w-full rounded-lg shadow-2xl" />
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {items.map((it, i) => <button key={it.key} aria-pressed={i === current} onClick={() => setCurrent(i)} className={`card h-12 max-w-40 shrink-0 truncate px-3 text-sm ${i === current ? "!border-link" : ""}`}>{it.name}</button>)}
              {items.length < 10 && <label className="card grid h-12 shrink-0 cursor-pointer place-items-center px-4 text-sm font-semibold text-link focus-within:border-link">+ Add{picker}</label>}
              <button aria-label="Remove this photo" className="card grid h-12 w-12 shrink-0 place-items-center" onClick={() => { setItems(items.filter((_, i) => i !== current)); setCurrent(0); }}><X className="size-4" /></button>
            </div>
          </div>
          <aside className="card h-fit space-y-4 p-4 text-sm">
            <h2 className="font-semibold">Background</h2>
            <div className="grid grid-cols-2 gap-2">
              {scenes.map((s) => <button key={s.name} aria-pressed={s === look.scene} onClick={() => set({ scene: s })} className={`rounded-[10px] border p-1.5 text-xs ${s === look.scene ? "border-link" : "border-border"}`}>
                <span className="mb-1 block h-8 rounded-md border border-border" style={{ background: s.colors.length ? `linear-gradient(${s.colors.join(",")})` : "repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0/8px 8px" }} />{s.name}</button>)}
            </div>
            {slider("Background removal strength (0 is off)", "tolerance", 0, 120)}
            {slider("Product size", "scale", 30, 100)}
            {slider("Shadow", "shadow", 0, 80)}
            <label className="block">Headline<Input maxLength={40} value={look.title} onChange={(e) => set({ title: e.target.value })} /></label>
            <label className="block">Price label<Input maxLength={20} placeholder="₹499" value={look.price} onChange={(e) => set({ price: e.target.value })} /></label>
            <label className="block">Size<select value={look.size.name} onChange={(e) => set({ size: sizes.find((s) => s.name === e.target.value)! })} className="mt-1 h-11 w-full rounded-[10px] border border-border bg-surface px-3">{sizes.map((s) => <option key={s.name}>{s.name}</option>)}</select></label>
            <Button className="w-full" disabled={busy} onClick={() => void download([item])}><Download className="size-4" />Download PNG</Button>
            {items.length > 1 && <Button className="w-full" disabled={busy} onClick={() => void download(items)}>Download all ({items.length})</Button>}
            <Button className="w-full" loading={busy} onClick={() => void save()}><Save className="size-4" />Save to projects</Button>
          </aside>
        </div>
      )}
    </div>
  );
}
