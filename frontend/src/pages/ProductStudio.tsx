import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, Image, LayoutTemplate, Megaphone, Package, Redo2, ScanSearch, Shirt, Store, Undo2, Upload } from "lucide-react";
import { saveProject } from "../lib/projects";
import { push, redo, start, undo, type History, type Look } from "../product/edit";
import { render } from "../product/render";
import { analyse, creatives, markets, mockups, zip } from "../product/tools";

const tabs = [["Background", Image], ["Mockups", Shirt], ["Marketplace", Store], ["Marketing", Megaphone], ["Batch", Package], ["Check", ScanSearch]] as const;
type Item = { key: string; name: string; img: ImageBitmap; h: History; id: number | null };
const sizes = [["Square 2000", 2000, 2000], ["Portrait 4:5", 1600, 2000], ["Story 9:16", 1080, 1920], ["Landscape 16:9", 1920, 1080]] as const;
const scenes = [["White", "#ffffff", "#ffffff"], ["Violet", "#c9bcff", "#6f55d9"], ["Sand", "#fbead2", "#d9a86c"], ["Luxe", "#3b3b52", "#0b0b16"], ["Mint", "#e8fff3", "#8fd9b6"]] as const;
const card = "rounded-xl border border-border bg-surface-2 p-3 text-left font-medium hover:border-link aria-pressed:border-link aria-pressed:text-link";
const btn = "rounded-lg border border-border bg-surface px-3 py-1.5 disabled:opacity-40 aria-pressed:border-link aria-pressed:text-link";
const checker = "repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0/20px 20px";

export default function ProductStudio() {
  const [items, setItems] = useState<Item[]>([]);
  const [current, setCurrent] = useState("");
  const [compare, setCompare] = useState(false);
  const [tab, setTab] = useState<string>("Background");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const view = useRef<HTMLCanvasElement>(null), before = useRef<HTMLCanvasElement>(null);
  const item = items.find((i) => i.key === current) ?? items[0];
  const o = item?.h.now;
  const update = (key: string, fn: (i: Item) => Item) => setItems((all) => all.map((i) => (i.key === key ? fn(i) : i)));
  const set = (change: Partial<Look>) => update(item.key, (i) => ({ ...i, h: push(i.h, change) }));

  useEffect(() => {
    if (!item) return;
    const frame = requestAnimationFrame(() => view.current && render(view.current, item.img, item.h.now));
    return () => cancelAnimationFrame(frame);
  }, [item]);
  useEffect(() => {
    const c = before.current;
    if (compare && c && item) { c.width = item.img.width; c.height = item.img.height; c.getContext("2d")!.drawImage(item.img, 0, 0); }
  }, [compare, item]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (!item || !(e.ctrlKey || e.metaKey) || (k !== "z" && k !== "y") || (e.target as HTMLElement).matches("input[type=text],input:not([type])")) return;
      e.preventDefault();
      update(item.key, (i) => ({ ...i, h: k === "y" || e.shiftKey ? redo(i.h) : undo(i.h) }));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  async function add(files: File[]) {
    setMessage("");
    let room = 10 - items.length;
    for (const [n, file] of files.entries()) {
      if (room <= 0) { setMessage("You can edit up to 10 images at a time."); break; }
      setBusy(`Loading ${n + 1} of ${files.length}…`);
      try {
        if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 15 * 1024 * 1024) throw new Error();
        const img = await createImageBitmap(file);
        if (img.width * img.height > 40e6) throw new Error();
        const key = crypto.randomUUID();
        setItems((all) => [...all, { key, img, name: file.name.replace(/\.[^.]+$/, ""), h: start(), id: null }]);
        setCurrent(key); room--;
      } catch { setMessage(`${file.name} couldn’t be added. Use JPG, PNG or WebP under 15 MB and 40 megapixels.`); }
    }
    setBusy("");
  }
  const blob = (i: Item, type: string) => new Promise<Blob>((ok, no) => {
    const c = document.createElement("canvas");
    render(c, i.img, i.h.now, type === "image/jpeg");
    c.toBlob((b) => (b ? ok(b) : no(new Error("Export failed."))), type, 0.93);
  });
  async function download(list: Item[], type: string) {
    try {
      for (const [n, i] of list.entries()) {
        setBusy(`Exporting ${n + 1} of ${list.length}…`);
        const a = document.createElement("a");
        const url = (a.href = URL.createObjectURL(await blob(i, type)));
        a.download = `${i.name}-product.${type.split("/")[1]}`; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        await new Promise((r) => setTimeout(r, 300));
      }
    } catch (e) { setMessage((e as Error).message); }
    setBusy("");
  }
  async function save() {
    setBusy("Saving…");
    try {
      const p = await saveProject(item.id, `${item.name} product`, await blob(item, "image/webp"));
      update(item.key, (i) => ({ ...i, id: p.id })); setMessage("Saved to My Projects.");
    } catch (e) { setMessage((e as Error).message); }
    setBusy("");
  }

  async function downloadZip(type: string) {
    try {
      const files = [];
      for (const [n, i] of items.entries()) {
        setBusy(`Preparing ${n + 1} of ${items.length}…`);
        files.push({ name: `${n + 1}-${i.name}.${type.split("/")[1]}`, data: new Uint8Array(await (await blob(i, type)).arrayBuffer()) });
      }
      const a = document.createElement("a"), url = (a.href = URL.createObjectURL(zip(files)));
      a.download = "mixaura-products.zip"; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setMessage("ZIP export failed. Try fewer or smaller images."); }
    setBusy("");
  }
  function report() {
    const c = document.createElement("canvas"), k = Math.min(1, 800 / Math.max(item.img.width, item.img.height));
    c.width = item.img.width * k; c.height = item.img.height * k;
    const x = c.getContext("2d")!; x.drawImage(item.img, 0, 0, c.width, c.height);
    return analyse(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, item.img.width, item.img.height);
  }

  const picker = <input type="file" multiple className="sr-only" accept="image/png,image/jpeg,image/webp" onChange={(e) => { void add(Array.from(e.target.files!)); e.target.value = ""; }} />;
  const slider = (label: string, key: keyof Look, min: number, max: number) => (
    <label key={key} className="block"><span className="flex justify-between">{label}<span className="text-muted">{String(o[key])}</span></span><input type="range" className="w-full" min={min} max={max} value={Number(o[key])} onChange={(e) => set({ [key]: +e.target.value })} /></label>
  );
  const heading = "border-t border-border pt-3 font-bold";

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-bg text-sm text-text" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void add(Array.from(e.dataTransfer.files)); }}>
      <header className="btn-grad flex items-center gap-2 overflow-x-auto px-3 py-2 text-white [&>*]:shrink-0 [&_button]:text-text [&_select]:text-text">
        <Link to="/" aria-label="Back to dashboard" className="p-2"><ArrowLeft className="size-5" /></Link>
        <h1 className="mr-auto text-base font-bold">Product Studio</h1>
        {item && <>
          <button aria-label="Undo" className={btn} disabled={!item.h.past.length} onClick={() => update(item.key, (i) => ({ ...i, h: undo(i.h) }))}><Undo2 className="size-4" /></button>
          <button aria-label="Redo" className={btn} disabled={!item.h.future.length} onClick={() => update(item.key, (i) => ({ ...i, h: redo(i.h) }))}><Redo2 className="size-4" /></button>
          <button className={btn} aria-pressed={compare} onClick={() => setCompare(!compare)}>Compare</button>
          <select aria-label="Export" value="" disabled={!!busy} onChange={(e) => { const [type, all] = e.target.value.split(" "); void download(all ? items : [item], type); }}>
            <option value="" disabled>Export</option><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option>
            {items.length > 1 && <option value="image/png all">All {items.length} as PNG files</option>}
          </select>
          <button className="rounded-lg bg-white px-4 py-2 font-semibold !text-[#3f2bb0] disabled:opacity-50" disabled={!!busy} onClick={() => void save()}>Save</button>
        </>}
      </header>
      <p role="status" className="px-3 text-link">{busy || message}</p>
      {!item ? (
        <label className="card m-auto grid w-[min(36rem,90%)] cursor-pointer justify-items-center gap-3 border-dashed p-12 text-center">
          <Upload className="size-10 text-link" /><span className="text-lg font-bold">Drop product photos or choose files</span><span className="text-muted">JPG, PNG or WebP, up to 10 images. Your originals are never changed.</span>{picker}
        </label>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
          <nav aria-label="Tools" className="order-2 flex shrink-0 overflow-x-auto border-border bg-surface lg:order-1 lg:w-24 lg:flex-col lg:border-r">
            {tabs.map(([name, Icon]) => <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)} className="flex min-w-20 flex-col items-center gap-1 py-3 text-xs font-medium text-muted aria-pressed:bg-surface-2 aria-pressed:text-link"><Icon className="size-5" />{name}</button>)}
          </nav>
          <aside className="order-2 shrink-0 space-y-3 border-border bg-surface p-4 lg:order-1 lg:w-72 lg:overflow-y-auto lg:border-r">
            {tab === "Mockups" && <>
              <h2 className="font-bold">Mockups</h2>
              <div className="grid grid-cols-2 gap-2">{["", ...mockups].map((m) => <button key={m} className={card} aria-pressed={o.mockup === m} onClick={() => set({ mockup: m, scale: m ? 90 : 75, x: 0, y: 0 })}>{m || "None"}</button>)}</div>
              <label className="flex items-center justify-between">Item colour<input type="color" value={o.tint} onChange={(e) => set({ tint: e.target.value })} /></label>
              <p className="text-muted">Flat mockups for previewing a design or logo. Remove its background first.</p>
            </>}
            {tab === "Marketplace" && <>
              <h2 className="font-bold">Listing presets</h2>
              <div className="grid grid-cols-2 gap-2">{markets.map(([name, preset]) => <button key={name} className={card} onClick={() => set({ ...preset, clear: false, bg: "#ffffff", bg2: "#ffffff", mockup: "", title: "", price: "", features: "", dimW: "", dimH: "", light: 0, reflect: 0, x: 0, y: 0 })}>{name}<span className="block text-xs text-muted">{preset.w} px</span></button>)}</div>
              <p className="text-muted">Starting sizes. Check each seller guideline before uploading.</p>
              <h2 className={heading}>Feature infographic</h2>
              <textarea aria-label="Features, one per line" placeholder="One feature per line (max 5)" rows={4} maxLength={200} className="w-full" value={o.features} onChange={(e) => set({ features: e.target.value })} />
              <h2 className={heading}>Dimensions</h2>
              <input aria-label="Width label" placeholder="Width, e.g. 12 cm" maxLength={20} className="w-full" value={o.dimW} onChange={(e) => set({ dimW: e.target.value })} />
              <input aria-label="Height label" placeholder="Height, e.g. 20 cm" maxLength={20} className="w-full" value={o.dimH} onChange={(e) => set({ dimH: e.target.value })} />
            </>}
            {tab === "Marketing" && <><h2 className="font-bold">Creatives</h2>{creatives.map(([name, preset]) => <button key={name} className={`${card} block w-full`} onClick={() => set({ ...preset, mockup: "" })}><span className="mb-2 block h-10 rounded-lg" style={{ background: `linear-gradient(135deg, ${preset.bg}, ${preset.bg2})` }} />{name}</button>)}</>}
            {tab === "Batch" && <>
              <h2 className="font-bold">All {items.length} images</h2>
              <button className={`${card} w-full`} onClick={() => setItems((all) => all.map((i) => (i.key === item.key ? i : { ...i, h: push(i.h, item.h.now) })))}>Apply these settings to all</button>
              <p className="text-muted">Copies removal, size, background and effects. Then download one ZIP.</p>
              {["image/png", "image/jpeg", "image/webp"].map((type) => <button key={type} className={`${card} w-full`} disabled={!!busy} onClick={() => void downloadZip(type)}>ZIP as {type.split("/")[1].toUpperCase()}</button>)}
            </>}
            {tab === "Check" && <><h2 className="font-bold">Photo check</h2><ul className="space-y-2">{report().map((r) => <li key={r} className={card}>{r}</li>)}</ul></>}
            {tab === "Background" && <>
            <h2 className="font-bold">Canvas</h2>
            <select aria-label="Canvas size" className="w-full" value={`${o.w}x${o.h}`} onChange={(e) => { const [w, h] = e.target.value.split("x").map(Number); set({ w, h }); }}>{sizes.map(([name, w, h]) => <option key={name} value={`${w}x${h}`}>{name}</option>)}</select>
            <h2 className={heading}>Background</h2>
            <div className="flex flex-wrap gap-2">
              <button className={btn} aria-pressed={o.clear} onClick={() => set({ clear: true })}>Transparent</button>
              {scenes.map(([name, bg, bg2]) => <button key={name} className={btn} aria-pressed={!o.clear && o.bg === bg && o.bg2 === bg2} onClick={() => set({ clear: false, bg, bg2 })}>{name}</button>)}
              <input type="color" aria-label="Custom background colour" value={o.bg} onChange={(e) => set({ clear: false, bg: e.target.value, bg2: e.target.value })} />
            </div>
            {slider("Remove plain background", "remove", 0, 120)}
            <p className="text-muted">Works on evenly lit, single-colour backgrounds. 0 is off.</p>
            <h2 className={heading}>Text</h2>
            <input aria-label="Headline" placeholder="Headline" maxLength={40} className="w-full" value={o.title} onChange={(e) => set({ title: e.target.value })} />
            <input aria-label="Price label" placeholder="Price label" maxLength={20} className="w-full" value={o.price} onChange={(e) => set({ price: e.target.value })} />
            </>}
          </aside>
          <main className="order-1 flex h-[55vh] shrink-0 flex-col bg-surface-2 lg:order-2 lg:h-auto lg:min-w-0 lg:flex-1">
            <div className="flex min-h-0 flex-1 items-center justify-center gap-3 p-4">
              {compare && <canvas ref={before} aria-label="Original image" className="max-h-full min-w-0 max-w-[50%] shadow-xl" />}
              <canvas ref={view} aria-label="Edited image" className="max-h-full min-w-0 max-w-full shadow-xl" style={{ background: checker, maxWidth: compare ? "50%" : undefined }} />
            </div>
            <div aria-label="Images and variations" className="flex gap-2 overflow-x-auto border-t border-border bg-surface p-2 [&>*]:shrink-0">
              {items.map((i) => <button key={i.key} className={`${btn} max-w-40 truncate`} aria-pressed={i === item} onClick={() => setCurrent(i.key)}>{i.name}</button>)}
              {items.length < 10 && <>
                <label className={`${btn} cursor-pointer`}>+ Upload{picker}</label>
                <button className={btn} onClick={() => { const key = crypto.randomUUID(); setItems([...items, { ...item, key, id: null, name: `${item.name} copy` }]); setCurrent(key); }}>Duplicate variation</button>
              </>}
              <button className={btn} onClick={() => setItems(items.filter((i) => i !== item))}>Remove</button>
            </div>
          </main>
          <aside className="order-3 shrink-0 space-y-3 border-border bg-surface p-4 lg:w-72 lg:overflow-y-auto lg:border-l">
            <h2 className="font-bold">Position</h2>
            {slider("Size", "scale", 10, 120)}{slider("Horizontal", "x", -50, 50)}{slider("Vertical", "y", -50, 50)}{slider("Rotate", "rot", -180, 180)}
            <div className="flex gap-2">
              <button className={btn} aria-pressed={o.flipX} onClick={() => set({ flipX: !o.flipX })}>Flip ↔</button>
              <button className={btn} aria-pressed={o.flipY} onClick={() => set({ flipY: !o.flipY })}>Flip ↕</button>
              <button className={btn} onClick={() => update(item.key, (i) => ({ ...i, h: push(i.h, start().now) }))}>Reset all</button>
            </div>
            <h2 className={heading}>Crop (%)</h2>
            {slider("Left", "cl", 0, 45)}{slider("Right", "cr", 0, 45)}{slider("Top", "ct", 0, 45)}{slider("Bottom", "cb", 0, 45)}
            <h2 className={heading}>Adjust</h2>
            {slider("Brightness", "brightness", -50, 50)}{slider("Contrast", "contrast", -50, 50)}{slider("Saturation", "saturation", -100, 100)}{slider("Sharpness", "sharpness", 0, 100)}
            <h2 className={heading}>Effects</h2>
            {slider("Studio light", "light", 0, 80)}{slider("Shadow", "shadow", 0, 80)}{slider("Reflection", "reflect", 0, 70)}
          </aside>
        </div>
      )}
    </div>
  );
}
