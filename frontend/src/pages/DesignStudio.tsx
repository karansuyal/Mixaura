import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useSearchParams } from "react-router";
import { useAuth } from "../lib/auth";
import { Button } from "../components/ui";
import { imageUrl, listProjects, saveProject, type Project } from "../lib/projects";
import { commit, hit, local, pack, parseDoc, redo, reorder, snap, uid, undo, unpack, type Doc, type El, type History, type Kind } from "../design/model";
import { fromTemplate, preload, render, templates, type Template } from "../design/render";

export { templates };
export function Thumb({ t }: { t: Template }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { void document.fonts.ready.then(() => ref.current && render(ref.current, fromTemplate(t), 0.3)); }, [t]);
  return <canvas ref={ref} className="w-full rounded-[10px]" />;
}

const sizes = [["Instagram post", 1080, 1080], ["Story", 1080, 1920], ["YouTube thumbnail", 1280, 720], ["Facebook post", 1200, 630]] as const;
const btn = "rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm disabled:opacity-40";
type Drag = { mode: "move" | "size" | "turn"; el: El; x: number; y: number; before: Doc; moved: boolean };

export default function DesignStudio() {
  const { user } = useAuth();
  const DRAFT = `mixaura-design-draft-${user?.email}`;
  const [params] = useSearchParams();
  const wanted = templates.find((t) => t.name === params.get("t"));
  const [h, setH] = useState<History>(() => {
    let now = fromTemplate(wanted ?? templates[0]);
    try { const s = localStorage.getItem(DRAFT); if (s && !wanted) now = parseDoc(s); } catch { /* no usable draft */ }
    return { past: [], now, future: [] };
  });
  const doc = h.now;
  const [sel, setSel] = useState("");
  const [zoom, setZoom] = useState(1);
  const [grid, setGrid] = useState(false);
  const [status, setStatus] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState<number | null>(() => (wanted ? null : Number(localStorage.getItem(`${DRAFT}-id`)) || null));
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<Drag | null>(null);
  const queue = useRef(Promise.resolve());
  const target = useRef({ id: projectId });
  const el = doc.els.find((e) => e.id === sel);

  const change = (next: Partial<Doc>) => setH((s) => commit(s, { ...s.now, ...next }));
  const patch = (p: Partial<El>) => change({ els: doc.els.map((e) => (e.id === sel ? { ...e, ...p } : e)) });
  const open = (next: Doc) => { setH((s) => commit(s, next)); setSel(""); target.current = { id: null }; setProjectId(null); };
  useEffect(() => { if (wanted && wanted.name !== doc.template) open(fromTemplate(wanted)); }, [wanted]);

  useEffect(() => { let live = true; void preload(doc).then(() => live && canvas.current && render(canvas.current, doc)); return () => { live = false; }; }, [doc]);
  useEffect(() => { listProjects().then(setProjects).catch(() => {}); }, []);

  async function exportBlob(d: Doc, type: string, scale = 1) {
    await preload(d);
    const c = document.createElement("canvas");
    render(c, d, scale);
    return new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("Export failed."))), type, 0.95));
  }
  // Saves run one at a time, so a slow first save cannot create a second project.
  function save() {
    const to = target.current, snapshot = doc;
    queue.current = queue.current.then(async () => {
      setStatus("Saving…");
      try {
        const p = await saveProject(to.id, snapshot.name, pack(await exportBlob(snapshot, "image/webp"), snapshot));
        to.id = p.id;
        if (to === target.current) setProjectId(p.id);
        setStatus("Saved to projects");
        setProjects((all) => [p, ...all.filter((x) => x.id !== p.id)]);
      } catch (e) { setStatus(e instanceof Error ? e.message : "Save failed"); }
    });
  }
  // Autosave: a local draft quickly, then the cloud project once one exists.
  useEffect(() => {
    const local = setTimeout(() => {
      try { localStorage.setItem(DRAFT, JSON.stringify(doc)); localStorage.setItem(`${DRAFT}-id`, String(projectId ?? "")); setStatus("Draft saved on this device"); }
      catch { setStatus("Too large for a local draft. Use Save."); }
    }, 600);
    const cloud = projectId ? setTimeout(() => void save(), 3000) : undefined;
    return () => { clearTimeout(local); clearTimeout(cloud); };
  }, [doc, projectId]);

  async function load(id: number) {
    try {
      const res = await fetch(imageUrl({ id }), { credentials: "include" });
      if (!res.ok) throw new Error("Could not open the project.");
      const next = await unpack(await res.blob());
      target.current = { id }; setProjectId(id); setSel(""); setH({ past: [], now: next, future: [] });
    } catch (e) { setStatus(e instanceof Error ? e.message : "Could not open the project."); }
  }
  async function download(type: string, scale: number) {
    try {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(await exportBlob(doc, type, scale));
      a.download = `${doc.name}.${type.split("/")[1]}`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch { setStatus("Export failed. Try a smaller scale."); }
  }
  function add(kind: Kind, extra: Partial<El> = {}) {
    const e: El = { id: uid(), kind, x: doc.w / 2, y: doc.h / 2, w: kind === "text" ? doc.w * 0.6 : 300, h: kind === "line" ? 10 : kind === "text" ? 120 : 300, rot: 0, opacity: 1, fill: "#7962f5", ...(kind === "text" && { text: "Your text", size: 72, align: "center" as const }), ...extra };
    change({ els: [...doc.els, e] }); setSel(e.id);
  }
  async function upload(file?: File) {
    if (!file) return;
    try {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 15 * 1024 * 1024) throw new Error();
      const bmp = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = bmp.width * k; c.height = bmp.height * k;
      c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
      const fit = Math.min((doc.w * 0.8) / c.width, (doc.h * 0.8) / c.height);
      add("image", { src: c.toDataURL("image/webp", 0.9), w: c.width * fit, h: c.height * fit });
    } catch { setStatus("Choose a JPG, PNG or WebP under 15 MB."); }
  }
  const remove = () => { change({ els: doc.els.filter((e) => e.id !== sel) }); setSel(""); };
  const duplicate = () => el && add(el.kind, { ...el, id: uid(), x: el.x + 30, y: el.y + 30, locked: false });

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,select")) return;
      const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
      const arrow = ({ arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] } as Record<string, number[]>)[k];
      if (mod && k === "z") setH(e.shiftKey ? redo : undo);
      else if (mod && k === "y") setH(redo);
      else if (mod && k === "s") void save();
      else if (mod && k === "d") duplicate();
      else if (el && !el.locked && (k === "delete" || k === "backspace")) remove();
      else if (el && !el.locked && arrow) patch({ x: el.x + arrow[0] * (e.shiftKey ? 10 : 1), y: el.y + arrow[1] * (e.shiftKey ? 10 : 1) });
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const point = (e: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * doc.w, y: ((e.clientY - r.top) / r.height) * doc.h };
  };
  function down(e: PointerEvent<HTMLDivElement>) {
    const p = point(e), mode = ((e.target as HTMLElement).dataset.handle ?? "move") as Drag["mode"];
    const target = mode === "move" ? hit(doc, p.x, p.y) : el;
    setSel(target?.id ?? "");
    if (!target) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { mode, el: target, ...p, before: doc, moved: false };
  }
  function move(e: PointerEvent) {
    const g = drag.current;
    if (!g) return;
    const p = point(e), o = g.el;
    let next: Partial<El>;
    if (g.mode === "turn") {
      const deg = (Math.atan2(p.y - o.y, p.x - o.x) * 180) / Math.PI + 90;
      next = { rot: Math.round(e.shiftKey ? Math.round(deg / 15) * 15 : deg) };
    } else if (g.mode === "size") {
      const l = local(o, p.x, p.y), w = Math.max(10, Math.abs(l.x) * 2);
      next = { w, h: o.kind === "image" ? (w * o.h) / o.w : Math.max(4, Math.abs(l.y) * 2) };
    } else next = { x: snap(o.x + p.x - g.x, [doc.w / 2, o.w / 2, doc.w - o.w / 2], doc.w / 100), y: snap(o.y + p.y - g.y, [doc.h / 2, o.h / 2, doc.h - o.h / 2], doc.h / 100) };
    g.moved = true;
    setH((s) => ({ ...s, now: { ...s.now, els: s.now.els.map((x) => (x.id === o.id ? { ...x, ...next } : x)) } }));
  }
  function up() {
    const g = drag.current;
    drag.current = null;
    if (g?.moved) setH((s) => ({ past: [...s.past, g.before].slice(-60), now: s.now, future: [] }));
  }
  const num = (label: string, key: "x" | "y" | "w" | "h" | "rot" | "size") => (
    <label key={key}>{label}<input type="number" className="w-full" value={Math.round(el![key] ?? 0)} onChange={(e) => { const v = e.target.valueAsNumber; if (Number.isFinite(v)) patch({ [key]: key === "x" || key === "y" || key === "rot" ? v : Math.max(1, v) }); }} /></label>
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-bold">Design Studio</h1>
        <input aria-label="Design name" maxLength={100} value={doc.name} onChange={(e) => change({ name: e.target.value })} />
        <button className={btn} disabled={!h.past.length} onClick={() => setH(undo)}>Undo</button>
        <button className={btn} disabled={!h.future.length} onClick={() => setH(redo)}>Redo</button>
        <select aria-label="Zoom" value={zoom} onChange={(e) => setZoom(+e.target.value)}>{[0.5, 1, 1.5, 2].map((z) => <option key={z} value={z}>{z === 1 ? "Fit" : `${z * 100}%`}</option>)}</select>
        <button className={btn} aria-pressed={grid} onClick={() => setGrid(!grid)}>Grid</button>
        <select aria-label="Export" value="" onChange={(e) => { const [t, s] = e.target.value.split(" "); void download(t, +s); }}>
          <option value="" disabled>Export…</option><option value="image/png 1">PNG</option><option value="image/png 2">PNG 2×</option><option value="image/jpeg 1">JPG</option><option value="image/webp 1">WebP</option>
        </select>
        <Button onClick={() => void save()}>Save</Button>
        <span role="status" className="text-sm text-muted">{status}</span>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-[12rem_minmax(0,1fr)_16rem]">
        <aside className="order-2 flex flex-col gap-2 text-sm lg:order-1">
          <select aria-label="Template" value="" onChange={(e) => open(fromTemplate(templates.find((t) => t.name === e.target.value)!, doc.w, doc.h))}><option value="" disabled>Templates…</option>{templates.map((t) => <option key={t.name}>{t.name}</option>)}</select>
          <button className={btn} onClick={() => open({ v: 1, name: "Untitled design", w: doc.w, h: doc.h, bg: "#ffffff", els: [] })}>Blank design</button>
          <select aria-label="Open project" value="" onChange={(e) => void load(+e.target.value)}><option value="" disabled>Open project…</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          {(["text", "rect", "ellipse", "triangle", "line"] as const).map((k) => <button key={k} className={`${btn} capitalize`} onClick={() => add(k)}>Add {k === "rect" ? "rectangle" : k}</button>)}
          <label>Add image<input type="file" className="w-full" accept="image/png,image/jpeg,image/webp" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} /></label>
          <label>Canvas size<select className="w-full" value={`${doc.w}x${doc.h}`} onChange={(e) => { const [w, ht] = e.target.value.split("x").map(Number); change({ w, h: ht, els: doc.els.map((x) => ({ ...x, x: (x.x * w) / doc.w, y: (x.y * ht) / doc.h })) }); }}>{sizes.map(([n, w, ht]) => <option key={n} value={`${w}x${ht}`}>{n}</option>)}</select></label>
          <label>Background<input type="color" value={doc.bg} onChange={(e) => change({ bg: e.target.value, template: undefined })} /></label>
        </aside>
        <div className="order-1 max-h-[75vh] overflow-auto rounded-xl border border-border bg-surface-2 p-6 lg:order-2">
          <div className="relative mx-auto touch-none" style={{ width: `calc(min(100%, ${(65 * doc.w) / doc.h}vh) * ${zoom})` }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <canvas ref={canvas} aria-label="Design canvas" className="block w-full shadow-2xl" />
            {grid && <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />}
            {el && !el.hidden && (
              <div className="absolute border-2 border-link" style={{ left: `${((el.x - el.w / 2) / doc.w) * 100}%`, top: `${((el.y - el.h / 2) / doc.h) * 100}%`, width: `${(el.w / doc.w) * 100}%`, height: `${(el.h / doc.h) * 100}%`, rotate: `${el.rot}deg` }}>
                {!el.locked && <><span data-handle="size" className="absolute -bottom-2 -right-2 size-4 cursor-nwse-resize rounded-full bg-action" /><span data-handle="turn" className="absolute -top-7 left-1/2 size-4 -translate-x-1/2 cursor-grab rounded-full bg-action" /></>}
              </div>
            )}
          </div>
        </div>
        <aside className="order-3 space-y-3 text-sm">
          {el && (
            <fieldset disabled={el.locked} className="space-y-2">
              {el.kind === "text" && <>
                <textarea aria-label="Text" className="w-full" maxLength={500} value={el.text} onChange={(e) => patch({ text: e.target.value })} />
                <div className="flex gap-2">
                  <button className={btn} aria-pressed={el.bold} onClick={() => patch({ bold: !el.bold })}>Bold</button>
                  <select aria-label="Text align" value={el.align} onChange={(e) => patch({ align: e.target.value as El["align"] })}><option>left</option><option>center</option><option>right</option></select>
                </div>
              </>}
              <div className="grid grid-cols-2 gap-2">{num("X", "x")}{num("Y", "y")}{num("Width", "w")}{num("Height", "h")}{num("Rotate", "rot")}{el.kind === "text" && num("Font size", "size")}</div>
              {el.kind !== "image" && <label className="block">Colour<input type="color" value={el.fill} onChange={(e) => patch({ fill: e.target.value })} /></label>}
              <label className="block">Opacity<input type="range" min={0.05} max={1} step={0.05} value={el.opacity} onChange={(e) => patch({ opacity: +e.target.value })} /></label>
              <div className="flex flex-wrap gap-2">
                <button className={btn} onClick={() => patch({ x: doc.w / 2 })}>Centre ↔</button>
                <button className={btn} onClick={() => patch({ y: doc.h / 2 })}>Centre ↕</button>
                <button className={btn} onClick={duplicate}>Duplicate</button>
                <button className={btn} onClick={remove}>Delete</button>
              </div>
            </fieldset>
          )}
          <h2 className="font-semibold">Layers</h2>
          <ul className="space-y-1">{[...doc.els].reverse().map((e) => (
            <li key={e.id} className={`flex items-center gap-1 rounded-md border p-1 ${e.id === sel ? "border-link" : "border-border"}`}>
              <button className="min-w-0 flex-1 truncate text-left" onClick={() => setSel(e.id)}>{e.text || e.kind}</button>
              <button aria-label="Bring forward" onClick={() => change({ els: reorder(doc.els, e.id, 1) })}>↑</button>
              <button aria-label="Send backward" onClick={() => change({ els: reorder(doc.els, e.id, -1) })}>↓</button>
              <button onClick={() => change({ els: doc.els.map((x) => (x.id === e.id ? { ...x, hidden: !x.hidden } : x)) })}>{e.hidden ? "Show" : "Hide"}</button>
              <button onClick={() => change({ els: doc.els.map((x) => (x.id === e.id ? { ...x, locked: !x.locked } : x)) })}>{e.locked ? "Unlock" : "Lock"}</button>
            </li>
          ))}</ul>
        </aside>
      </div>
    </>
  );
}
