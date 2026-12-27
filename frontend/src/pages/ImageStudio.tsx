import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Crop, Download, Eye, FlipHorizontal2, FlipVertical2, Redo2, RotateCcw, RotateCw, Save, Scaling, SlidersHorizontal, Trash2, Type, ScanText, Undo2, Upload } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { useUnsavedWarning } from "../lib/unsaved";
import { imageUrl, saveProject } from "../lib/projects";
import { detectText, eraseLine, type Line } from "../lib/ocr";
import { Button, Input } from "../components/ui";

type Box = { x: number; y: number; w: number; h: number };
const MAX_SIDE = 8000, MAX_PIXELS = 40e6;

function make(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = w; el.height = h;
  const ctx = el.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  paint(ctx);
  return el;
}

type Layer = { id: string; text: string; x: number; y: number; size: number; color: string; font: string; align: CanvasTextAlign; opacity: number };
type Frame = { img: HTMLCanvasElement; texts: Layer[]; adjust: Adjust };
type Hit = { id: string; x: number; y: number; w: number; h: number };
type Adjust = { brightness: number; contrast: number; saturate: number; grayscale: number };
const plain: Adjust = { brightness: 100, contrast: 100, saturate: 100, grayscale: 0 };
const looks: [string, Adjust][] = [["Original", plain], ["Vivid", { ...plain, contrast: 115, saturate: 140 }], ["Soft", { ...plain, brightness: 108, contrast: 90 }], ["B&W", { ...plain, grayscale: 100, contrast: 110 }]];
const fonts = ["Plus Jakarta Sans", "Georgia", "Impact", "Courier New", "Brush Script MT"];

/** Draws the picture, adjustments and text layers. Positions and sizes are fractions, so they survive resizing. */
function compose(out: HTMLCanvasElement, img: HTMLCanvasElement, texts: Layer[], a: Adjust): Hit[] {
  out.width = img.width; out.height = img.height;
  const c = out.getContext("2d")!;
  c.filter = `brightness(${a.brightness}%) contrast(${a.contrast}%) saturate(${a.saturate}%) grayscale(${a.grayscale}%)`;
  c.drawImage(img, 0, 0);
  c.filter = "none"; c.textBaseline = "middle";
  return texts.map((l) => {
    const px = l.size * img.width, x = l.x * img.width, y = l.y * img.height;
    c.font = `700 ${px}px "${l.font}", sans-serif`; c.textAlign = l.align; c.fillStyle = l.color; c.globalAlpha = l.opacity / 100;
    c.fillText(l.text, x, y); c.globalAlpha = 1;
    const w = c.measureText(l.text).width;
    return { id: l.id, x: x - (l.align === "center" ? w / 2 : l.align === "right" ? w : 0), y: y - px / 2, w, h: px };
  });
}

const tool = "inline-flex h-10 items-center gap-2 rounded-[10px] border border-border bg-surface px-3 text-sm font-medium hover:bg-surface-2 disabled:opacity-40";

const panels: Record<string, string> = { crop: "crop", resize: "resize", adjust: "adjust", filters: "adjust", text: "text", replace: "ocr" };

export default function ImageStudio({ focus }: { focus: string }) {
  const first = focus ? panels[focus] ?? "none" : "resize";
  const [history, setHistory] = useState<Frame[]>([]);
  const [at, setAt] = useState(0);
  const [name, setName] = useState("image");
  const [error, setError] = useState("");
  const [original, setOriginal] = useState(false);
  const [cropping, setCropping] = useState(focus === "crop");
  const [box, setBox] = useState<Box | null>(null);
  const [size, setSize] = useState({ w: "", h: "" });
  const [format, setFormat] = useState(focus === "compress" || focus === "convert" ? "image/jpeg" : "image/png");
  const [quality, setQuality] = useState(85);
  const start = useRef<{ x: number; y: number } | null>(null);
  const view = useRef<HTMLCanvasElement>(null);
  const image = history[at]?.img;
  const texts = history[at]?.texts ?? [];
  const [panel, setPanel] = useState(focus ? panels[focus] ?? "none" : "resize");
  const [zoom, setZoom] = useState(100);
  const adjust = history[at]?.adjust ?? plain;
  const last = useRef({ key: "", time: 0 });
  const [picked, setPicked] = useState<string | null>(null);
  const boxes = useRef<Hit[]>([]);
  const held = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const layer = texts.find((l) => l.id === picked);
  const [lines, setLines] = useState<Line[] | null>(null);
  const [chosen, setChosen] = useState<Line | null>(null);
  const [replacement, setReplacement] = useState("");
  const [scanning, setScanning] = useState(false);
  const latest = useRef(image);
  latest.current = image;
  useEffect(() => { setLines(null); setChosen(null); }, [image]);
  const [params, setParams] = useSearchParams();
  const projectId = Number(params.get("project")) || null;
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<Frame | null>(null);
  const loaded = useRef<number | null>(null);
  const navigate = useNavigate();
  useUnsavedWarning(!!image && saved !== history[at]);

  useEffect(() => {
    if (!projectId || loaded.current === projectId) return;
    let stale = false;
    void (async () => {
      try {
        const res = await fetch(imageUrl({ id: projectId }), { credentials: "include" });
        if (!res.ok) throw new Error();
        const blob = await res.blob();
        if ((await blob.text()).includes("\nMIXAURA1:")) return navigate(`/studio/design?project=${projectId}`, { replace: true });
        const bmp = await createImageBitmap(blob);
        if (stale) return;
        const canvas = make(bmp.width, bmp.height, (c) => c.drawImage(bmp, 0, 0));
        loaded.current = projectId;
        const frame = { img: canvas, texts: [], adjust: plain };
        setHistory([frame]); setAt(0); setSaved(frame);
      } catch { if (!stale) setError("This project couldn’t be opened."); }
    })();
    return () => { stale = true; };
  }, [projectId]);

  function flat() {
    const el = document.createElement("canvas");
    compose(el, image, texts, adjust);
    return el;
  }
  // Keeps the original, at most 30 steps and at most 10 edited pictures to limit memory.
  function commit(list: Frame[]) {
    while (list.length > 31 || new Set(list.map((f) => f.img)).size > 11) list.splice(1, 1);
    setHistory(list); setAt(list.length - 1); setSaved(null);
  }
  /** Rapid changes of the same kind (typing, dragging, sliders) become one undo step. */
  function record(change: Partial<Frame>, key: string) {
    const now = Date.now();
    const merge = last.current.key === key && now - last.current.time < 800 && at > 0 && at === history.length - 1;
    last.current = { key, time: now };
    commit([...history.slice(0, merge ? at : at + 1), { ...history[at], ...change }]);
  }
  const setTexts = (next: Layer[], key = `texts:${picked}:${next.length}`) => record({ texts: next }, key);
  const edit = (change: Partial<Layer>) => setTexts(texts.map((l) => (l.id === picked ? { ...l, ...change } : l)), `edit:${picked}:${Object.keys(change)}`);
  const tune = (next: Adjust) => record({ adjust: next }, "adjust");
  function addText() {
    const id = crypto.randomUUID();
    setTexts([...texts, { id, text: "Dream Big", x: 0.5, y: 0.5, size: 0.1, color: "#ffffff", font: fonts[0], align: "center", opacity: 100 }]);
    setPicked(id); setPanel("text"); setCropping(false); setOriginal(false);
  }

  async function scan() {
    const source = image;
    setScanning(true); setError("");
    try { const found = await detectText(source); if (latest.current === source) setLines(found); }
    catch { setError("Text detection failed. Reload the page and try again."); }
    finally { setScanning(false); }
  }
  function replace() {
    const { img, colour } = eraseLine(image, chosen!);
    const id = crypto.randomUUID(), words = replacement.trim();
    const added: Layer = { id, text: words, x: (chosen!.x + chosen!.w / 2) / img.width, y: (chosen!.y + chosen!.h / 2) / img.height,
      size: (chosen!.h * 1.1) / img.width, color: colour, font: fonts[0], align: "center", opacity: 100 };
    last.current.key = "";
    commit([...history.slice(0, at + 1), { img, texts: words ? [...texts, added] : texts, adjust }]);
    if (words) { setPicked(id); if (!focus) setPanel("text"); }
  }

  function save() {
    const frame = history[at];
    setSaving(true); setError("");
    flat().toBlob(async (blob) => {
      try {
        if (!blob) throw new Error("Save failed");
        const project = await saveProject(projectId, name, blob);
        loaded.current = project.id; setSaved(frame);
        setParams((p) => { p.set("project", String(project.id)); return p; }, { replace: true });
      } catch (e) {
        setError(e instanceof TypeError ? "Can’t reach Mixaura. Try again." : (e as Error).message);
      } finally { setSaving(false); }
    }, "image/webp", 0.95);
  }

  useEffect(() => {
    const el = view.current;
    if (!el || !image) return;
    const paint = () => { boxes.current = original ? compose(el, history[0].img, [], plain) : compose(el, image, texts, adjust); };
    paint(); void document.fonts.ready.then(paint);
  }, [history, at, adjust, original]);
  useEffect(() => {
    if (image) setSize({ w: String(image.width), h: String(image.height) });
    setBox(null);
  }, [image]);

  async function open(file?: File) {
    if (!file) return;
    setError("");
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return setError("Choose a JPG, PNG or WebP image.");
    if (file.size > 15 * 1024 * 1024) return setError("Choose an image under 15 MB.");
    try {
      const bmp = await createImageBitmap(file);
      if (bmp.width * bmp.height > MAX_PIXELS) return setError("Choose an image under 40 megapixels.");
      setHistory([{ img: make(bmp.width, bmp.height, (c) => c.drawImage(bmp, 0, 0)), texts: [], adjust: plain }]); setPanel(first);
      setAt(0); setSaved(null); loaded.current = null; setParams((p) => { p.delete("project"); return p; }, { replace: true }); setName(file.name.replace(/\.[^.]+$/, "")); setCropping(first === "crop");
    } catch { setError("This image couldn’t be read."); }
  }

  function push(img: HTMLCanvasElement, move: (l: Layer) => Layer = (l) => l) {
    last.current.key = "";
    commit([...history.slice(0, at + 1), { img, texts: texts.map(move), adjust }]);
    setError("");
  }

  const rotate = (dir: 1 | -1) => push(make(image.height, image.width, (c) => {
    c.translate(image.height / 2, image.width / 2); c.rotate((dir * Math.PI) / 2);
    c.drawImage(image, -image.width / 2, -image.height / 2);
  }), (l) => ({ ...l, x: dir === 1 ? 1 - l.y : l.y, y: dir === 1 ? l.x : 1 - l.x, size: (l.size * image.width) / image.height }));
  const flip = (x: number, y: number) => push(make(image.width, image.height, (c) => {
    c.translate(x < 0 ? image.width : 0, y < 0 ? image.height : 0); c.scale(x, y); c.drawImage(image, 0, 0);
  }), (l) => ({ ...l, x: x < 0 ? 1 - l.x : l.x, y: y < 0 ? 1 - l.y : l.y }));

  function resize() {
    const w = Math.round(+size.w), h = Math.round(+size.h);
    if (!(w >= 1 && h >= 1 && w <= MAX_SIDE && h <= MAX_SIDE && w * h <= MAX_PIXELS))
      return setError("Use sizes from 1 to 8000 px, up to 40 megapixels.");
    push(make(w, h, (c) => c.drawImage(image, 0, 0, w, h)));
  }
  // Editing one side keeps the current aspect ratio.
  const setSide = (side: "w" | "h", v: string) => {
    const ratio = side === "w" ? image.height / image.width : image.width / image.height;
    const other = v ? String(Math.max(1, Math.round(+v * ratio))) : "";
    setSize(side === "w" ? { w: v, h: other } : { w: other, h: v });
  };

  function point(e: PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    return { x: clamp((e.clientX - r.left) / r.width) * image.width, y: clamp((e.clientY - r.top) / r.height) * image.height };
  }
  function drag(e: PointerEvent<HTMLCanvasElement>) {
    const a = start.current;
    if (!a) return;
    const b = point(e);
    setBox({ x: Math.round(Math.min(a.x, b.x)), y: Math.round(Math.min(a.y, b.y)), w: Math.round(Math.abs(a.x - b.x)), h: Math.round(Math.abs(a.y - b.y)) });
  }
  function applyCrop() {
    if (!box || box.w < 1 || box.h < 1) return;
    push(make(box.w, box.h, (c) => c.drawImage(image, -box.x, -box.y)),
      (l) => ({ ...l, x: (l.x * image.width - box.x) / box.w, y: (l.y * image.height - box.y) / box.h, size: (l.size * image.width) / box.w }));
    setCropping(first === "crop"); setBox(null); setPanel(first);
  }

  function download() {
    const full = flat();
    const out = make(image.width, image.height, (c) => {
      if (format === "image/jpeg") { c.fillStyle = "#fff"; c.fillRect(0, 0, image.width, image.height); }
      c.drawImage(full, 0, 0);
    });
    out.toBlob((blob) => {
      if (!blob || blob.type !== format) return setError("This browser can’t export that format. Try PNG.");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${name}-mixaura.${format.split("/")[1].replace("jpeg", "jpg")}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, format, quality / 100);
  }

  const picker = <input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp"
    onChange={(e) => { void open(e.target.files?.[0]); e.target.value = ""; }} />;

  return (
    <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void open(e.dataTransfer.files[0]); }}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-auto truncate text-sm text-muted">{image ? `${name}, ${image.width} × ${image.height} px` : "No image yet"}</span>
        {image && <label className={`${tool} cursor-pointer focus-within:outline-2`}><Upload className="size-4" />New image{picker}</label>}
        {image && <Button onClick={save} loading={saving} disabled={saved === history[at]}><Save className="size-4" />{saved === history[at] ? "Saved" : "Save"}</Button>}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-error">{error}</p>}

      {!image ? (
        <label className="mt-6 grid min-h-80 cursor-pointer place-content-center justify-items-center gap-3 rounded-[14px] border border-dashed border-border bg-surface p-6 text-center hover:border-link focus-within:border-link">
          <Upload className="size-8 text-link" />
          <span className="font-semibold">Drop an image here or choose a file</span>
          <span className="text-sm text-muted">JPG, PNG or WebP, up to 15 MB. It stays on your device.</span>
          {picker}
        </label>
      ) : (
        <div className={`mt-4 grid gap-3 ${focus ? "lg:grid-cols-[1fr_17rem]" : "lg:grid-cols-[5rem_1fr_17rem]"}`}>
          <div aria-label="Tools" hidden={!!focus} className={`card ${focus ? "hidden" : "flex"} h-fit gap-1 overflow-x-auto p-1.5 lg:flex-col`}>
            {([["ocr", "Replace", ScanText], ["text", "Text", Type], ["crop", "Crop", Crop], ["resize", "Resize", Scaling], ["adjust", "Adjust", SlidersHorizontal]] as const).map(([id, label, Icon]) => (
              <button key={id} aria-pressed={panel === id} className={`flex min-w-16 flex-1 flex-col items-center gap-1 rounded-[10px] py-2.5 text-xs font-medium ${panel === id ? "btn-grad text-white" : "text-muted hover:bg-surface-2"}`}
                onClick={() => { setPanel(id); setCropping(id === "crop"); setBox(null); setOriginal(false); }}><Icon className="size-5" />{label}</button>
            ))}
          </div>
          <section className="min-w-0">
            <div className="flex flex-wrap gap-2">
              <button className={tool} aria-label="Undo" disabled={at === 0} onClick={() => setAt(at - 1)}><Undo2 className="size-4" /></button>
              <button className={tool} aria-label="Redo" disabled={at === history.length - 1} onClick={() => setAt(at + 1)}><Redo2 className="size-4" /></button>
              {(!focus || focus === "rotate") && <button className={tool} aria-label="Rotate left" onClick={() => rotate(-1)}><RotateCcw className="size-4" /></button>}
              {(!focus || focus === "rotate") && <button className={tool} aria-label="Rotate right" onClick={() => rotate(1)}><RotateCw className="size-4" /></button>}
              {(!focus || focus === "flip") && <button className={tool} aria-label="Flip horizontally" onClick={() => flip(-1, 1)}><FlipHorizontal2 className="size-4" /></button>}
              {(!focus || focus === "flip") && <button className={tool} aria-label="Flip vertically" onClick={() => flip(1, -1)}><FlipVertical2 className="size-4" /></button>}
              <button className={tool} aria-pressed={original} disabled={cropping} onClick={() => setOriginal(!original)}><Eye className="size-4" />{original ? "Show edited" : "Show original"}</button>
              <label className="ml-auto flex items-center gap-2 text-xs text-muted">Zoom {zoom}%<input type="range" min={50} max={300} step={10} value={zoom} onChange={(e) => setZoom(+e.target.value)} className="w-24 accent-[var(--action)]" /></label>
            </div>
            {cropping && (
              <div className="mt-2 flex items-center gap-3 text-sm">
                <span className="mr-auto text-muted">{box ? `${box.w} × ${box.h} px` : "Drag on the image to select an area."}</span>
                <Button onClick={applyCrop} disabled={!box?.w || !box.h}>Apply crop</Button>
              </div>
            )}
            <div className="mt-3 flex min-h-80 max-h-[70vh] overflow-auto rounded-[14px] border border-border bg-surface-2 p-3">
              <div className="relative m-auto max-w-full shrink-0 overflow-hidden" style={zoom === 100 ? undefined : { width: `${zoom}%`, maxWidth: "none" }}>
                <canvas ref={view} aria-label="Image preview" className={`block ${zoom === 100 ? "max-h-[60vh] max-w-full" : "w-full"} ${cropping ? "cursor-crosshair touch-none" : panel === "text" ? "cursor-move touch-none" : ""}`}
                  onPointerDown={(e) => {
                    const p = point(e);
                    if (cropping) { e.currentTarget.setPointerCapture(e.pointerId); start.current = p; setBox(null); return; }
                    const hit = [...boxes.current].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
                    const l = texts.find((x) => x.id === hit?.id);
                    if (!l || original) return;
                    e.currentTarget.setPointerCapture(e.pointerId); setPicked(l.id); if (!focus) setPanel("text");
                    held.current = { id: l.id, dx: p.x - l.x * image.width, dy: p.y - l.y * image.height };
                  }}
                  onPointerMove={(e) => {
                    const g = held.current;
                    if (!g) return drag(e);
                    const p = point(e);
                    setTexts(texts.map((l) => (l.id === g.id ? { ...l, x: (p.x - g.dx) / image.width, y: (p.y - g.dy) / image.height } : l)));
                  }} onPointerUp={() => { start.current = null; held.current = null; }} onPointerCancel={() => { start.current = null; held.current = null; }} />
                {panel === "ocr" && chosen && <div className="pointer-events-none absolute border-2 border-action"
                  style={{ left: `${(chosen.x / image.width) * 100}%`, top: `${(chosen.y / image.height) * 100}%`, width: `${(chosen.w / image.width) * 100}%`, height: `${(chosen.h / image.height) * 100}%` }} />}
                {cropping && box && <div className="pointer-events-none absolute border-2 border-action shadow-[0_0_0_9999px_rgba(0,0,0,.5)]"
                  style={{ left: `${(box.x / image.width) * 100}%`, top: `${(box.y / image.height) * 100}%`, width: `${(box.w / image.width) * 100}%`, height: `${(box.h / image.height) * 100}%` }} />}
              </div>
            </div>
          </section>
          <aside className="h-fit space-y-5 rounded-[14px] border border-border bg-surface p-4 text-sm">
            {panel === "ocr" && (
              <div className="space-y-3">
                <h2 className="font-semibold">Replace text in image</h2>
                <Button className="w-full" loading={scanning} onClick={() => void scan()}><ScanText className="size-4" />{scanning ? "Reading…" : "Detect text"}</Button>
                <p className="text-muted">English only. Works best on clear text over a simple background.</p>
                {lines && !lines.length && <p role="status">No text found.</p>}
                {lines?.map((l, i) => <button key={i} aria-pressed={l === chosen} className={`${tool} w-full truncate ${l === chosen ? "!border-link" : ""}`} onClick={() => { setChosen(l); setReplacement(l.text); setOriginal(false); }}>{l.text}</button>)}
                {chosen && <>
                  <label className="block">New text (leave empty to erase)<Input value={replacement} onChange={(e) => setReplacement(e.target.value)} /></label>
                  <Button className="w-full" onClick={replace}>{replacement.trim() ? "Replace text" : "Erase text"}</Button>
                </>}
              </div>
            )}
            {panel === "text" && (
              <div className="space-y-3">
                <h2 className="font-semibold">Text Properties</h2>
                <Button className="w-full" onClick={addText}><Type className="size-4" />Add text</Button>
                {texts.length > 1 && <div className="flex flex-wrap gap-1">{texts.map((l, i) => <button key={l.id} aria-pressed={l.id === picked} className={`${tool} ${l.id === picked ? "!border-link" : ""}`} onClick={() => setPicked(l.id)}>{i + 1}</button>)}</div>}
                {layer ? <>
                  <label className="block">Text<Input value={layer.text} onChange={(e) => edit({ text: e.target.value })} /></label>
                  <label className="block">Font<select value={layer.font} onChange={(e) => edit({ font: e.target.value })} className="mt-1 h-11 w-full rounded-[10px] border border-border bg-surface px-3">{fonts.map((f) => <option key={f}>{f}</option>)}</select></label>
                  <label className="block">Text size<input type="range" min={2} max={30} value={Math.round(layer.size * 100)} onChange={(e) => edit({ size: +e.target.value / 100 })} className="w-full accent-[var(--action)]" /></label>
                  <label className="flex items-center justify-between">Colour<input type="color" value={layer.color} onChange={(e) => edit({ color: e.target.value })} className="h-9 w-16 bg-transparent" /></label>
                  <div className="flex gap-1">{(["left", "center", "right"] as const).map((a) => <button key={a} aria-pressed={layer.align === a} className={`${tool} capitalize ${layer.align === a ? "!border-link" : ""}`} onClick={() => edit({ align: a })}>{a}</button>)}</div>
                  <label className="block">Opacity<input type="range" min={10} max={100} value={layer.opacity} onChange={(e) => edit({ opacity: +e.target.value })} className="w-full accent-[var(--action)]" /></label>
                  <button className={`${tool} text-error`} onClick={() => setTexts(texts.filter((l) => l.id !== picked))}><Trash2 className="size-4" />Delete text</button>
                </> : <p className="text-muted">Add text, then drag it on the image.</p>}
              </div>
            )}
            {panel === "adjust" && (
              <div className="space-y-3">
                <h2 className="font-semibold">Adjust</h2>
                {focus !== "adjust" && <div className="grid grid-cols-2 gap-2">{looks.map(([n, a]) => <button key={n} className={tool} onClick={() => tune(a)}>{n}</button>)}</div>}
                {focus !== "filters" && (["brightness", "contrast", "saturate"] as const).map((k) => <label key={k} className="block capitalize">{k === "saturate" ? "saturation" : k} {adjust[k]}%<input type="range" min={50} max={150} value={adjust[k]} onChange={(e) => tune({ ...adjust, [k]: +e.target.value })} className="w-full accent-[var(--action)]" /></label>)}
              </div>
            )}
            {panel === "crop" && <p className="text-muted">Drag on the image, then choose Apply crop.</p>}
            {panel === "resize" && (
            <div className="space-y-2">
              <h2 className="font-semibold">Resize</h2>
              <div className="grid grid-cols-2 gap-2">
                <label>Width<Input type="number" min={1} value={size.w} onChange={(e) => setSide("w", e.target.value)} /></label>
                <label>Height<Input type="number" min={1} value={size.h} onChange={(e) => setSide("h", e.target.value)} /></label>
              </div>
              <button className={tool} onClick={resize}>Apply size</button>
            </div>
            )}
            <div className={`space-y-3 ${panel === "none" ? "" : "border-t border-border pt-4"}`}>
              <h2 className="font-semibold">Export</h2>
              <label className="block">Format
                <select value={format} onChange={(e) => setFormat(e.target.value)} className="mt-1 h-11 w-full rounded-[10px] border border-border bg-surface px-3">
                  <option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option>
                </select>
              </label>
              {format !== "image/png" && <label className="block">Quality {quality}%
                <input type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(+e.target.value)} className="w-full accent-[var(--action)]" />
                <span className="text-muted">Lower quality gives a smaller file.</span>
              </label>}
              <Button className="w-full" onClick={download}><Download className="size-4" />Download</Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
