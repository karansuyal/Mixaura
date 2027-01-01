import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Circle, Eye, EyeOff, FolderOpen, Frame, Grid3x3, Hexagon, LayoutTemplate, Lock, Minus, Plus, Redo2, Shapes, SlidersHorizontal, Square, Star, Triangle, Type, Undo2, Unlock, Upload } from "lucide-react";
import { useAuth } from "../lib/auth";
import { Button } from "../components/ui";
import { imageUrl, listProjects, saveProject, type Project } from "../lib/projects";
import { commit, hit, local, pack, parseDoc, redo, reorder, snap, uid, undo, unpack, type Doc, type El, type History, type Kind } from "../design/model";
import { fromTemplate, preload, render, templates, type Template } from "../design/render";
import { fromPreset, presets } from "../design/presets";

export { templates };
export function Thumb({ t }: { t: Template }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { void document.fonts.ready.then(() => ref.current && render(ref.current, fromTemplate(t), 0.3)); }, [t]);
  return <canvas ref={ref} className="w-full rounded-[10px]" />;
}

const sizes = [["Instagram post", 1080, 1080], ["Story", 1080, 1920], ["YouTube thumbnail", 1280, 720], ["Facebook post", 1200, 630], ["LinkedIn post", 1200, 627], ["Presentation", 1920, 1080], ["A4 poster 150dpi", 1240, 1754], ["Business card", 1050, 600], ["Website banner", 1920, 600]] as const;
const btn = "rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm disabled:opacity-40";
function DocThumb({ d }: { d: Doc }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { void document.fonts.ready.then(() => ref.current && render(ref.current, d, 240 / Math.max(d.w, d.h))); }, [d]);
  return <canvas ref={ref} className="max-h-28 max-w-full rounded-md shadow" />;
}
const layouts = [...templates.map((t) => ({ name: t.name, category: "Festive", doc: fromTemplate(t) })), ...presets.map((p) => ({ name: p[0], category: p[1], doc: fromPreset(p) }))];
const tabs = [["Templates", LayoutTemplate], ["Elements", Shapes], ["Text", Type], ["Uploads", Upload], ["Projects", FolderOpen], ["Canvas", Frame]] as const;
const shapes = [["rect", Square], ["ellipse", Circle], ["triangle", Triangle], ["line", Minus], ["star", Star], ["hexagon", Hexagon], ["arrow", ArrowRight]] as const;
const tile = "rounded-xl border border-border bg-surface-2 p-3 hover:border-link";
type Drag = { mode: "move" | "size" | "turn"; el: El; x: number; y: number; before: Doc; moved: boolean };

export default function DesignStudio() {
  const { user } = useAuth();
  const DRAFT = `mixaura-design-draft-${user?.email ?? "guest"}`;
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
  const [pageIndex, setPage] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState(() => (window.innerWidth >= 1024 ? "Templates" : ""));
  const [inspect, setInspect] = useState(false);
  const pages = doc.pages ?? 1, page = Math.min(pageIndex, pages - 1);
  const pageEls = doc.els.filter((e) => (e.p ?? 0) === page);
  const el = pageEls.find((e) => e.id === sel);
  const family = (e: El) => [e, ...pageEls.filter((x) => x.id !== e.id && e.group && x.group === e.group)];
  const selected = pageEls.filter((e) => picked.includes(e.id) || (el && family(el).includes(e)));
  const ids = selected.map((e) => e.id);
  const group = (name?: string) => change({ els: doc.els.map((e) => (ids.includes(e.id) ? { ...e, group: name } : e)) });
  const addPage = (copy: boolean) => { change({ pages: pages + 1, els: copy ? [...doc.els, ...pageEls.map((e) => ({ ...e, id: uid(), p: pages, group: e.group && `${e.group}-${pages}` }))] : doc.els }); setPage(pages); };
  const deletePage = () => { change({ pages: pages - 1, els: doc.els.filter((e) => (e.p ?? 0) !== page).map((e) => ((e.p ?? 0) > page ? { ...e, p: e.p! - 1 } : e)) }); setPage(Math.max(0, page - 1)); };

  const change = (next: Partial<Doc>) => setH((s) => commit(s, { ...s.now, ...next }));
  const patch = (p: Partial<El>) => change({ els: doc.els.map((e) => (e.id === sel ? { ...e, ...p } : e)) });
  const open = (next: Doc) => { setH((s) => commit(s, next)); setSel(""); target.current = { id: null }; setProjectId(null); };
  useEffect(() => { if (wanted && wanted.name !== doc.template) open(fromTemplate(wanted)); }, [wanted]);

  useEffect(() => { let live = true; void preload(doc).then(() => live && canvas.current && render(canvas.current, doc, 1, page)); return () => { live = false; }; }, [doc, page]);
  useEffect(() => { listProjects().then(setProjects).catch(() => {}); }, []);
  const wantedProject = Number(params.get("project")) || null;
  useEffect(() => { if (wantedProject) void load(wantedProject); }, [wantedProject]);

  async function exportBlob(d: Doc, type: string, scale = 1, at = 0, clear = false) {
    await preload(d);
    const c = document.createElement("canvas");
    render(c, d, scale, at, clear);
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
  async function download(type: string, scale: number, clear: boolean) {
    try {
      const a = document.createElement("a");
      let blob: Blob;
      if (type === "application/pdf") {
        const { PDFDocument } = await import("pdf-lib");
        const pdf = await PDFDocument.create();
        for (let i = 0; i < pages; i++) {
          const img = await pdf.embedPng(await (await exportBlob(doc, "image/png", scale, i)).arrayBuffer());
          pdf.addPage([doc.w * 0.75, doc.h * 0.75]).drawImage(img, { x: 0, y: 0, width: doc.w * 0.75, height: doc.h * 0.75 });
        }
        blob = new Blob([new Uint8Array(await pdf.save())], { type });
      } else blob = await exportBlob(doc, type, scale, page, clear);
      a.href = URL.createObjectURL(blob);
      a.download = `${doc.name}.${type.split("/")[1]}`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch { setStatus("Export failed. Try a smaller scale."); }
  }
  function add(kind: Kind, extra: Partial<El> = {}) {
    const e: El = { id: uid(), kind, x: doc.w / 2, y: doc.h / 2, w: kind === "text" ? doc.w * 0.6 : 300, h: kind === "line" ? 10 : kind === "text" ? 120 : 300, rot: 0, opacity: 1, fill: "#7962f5", ...(kind === "text" && { text: "Your text", size: 72, align: "center" as const }), ...extra, p: page };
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
  const remove = () => { change({ els: doc.els.filter((e) => !ids.includes(e.id) || e.locked) }); setSel(""); setPicked([]); };
  const duplicate = () => {
    const tag = uid(), copies = selected.map((e) => ({ ...e, id: uid(), x: e.x + 30, y: e.y + 30, locked: false, group: e.group && `${e.group}-${tag}` }));
    if (!copies.length) return;
    change({ els: [...doc.els, ...copies] }); setSel(copies[0].id); setPicked(copies.map((e) => e.id));
  };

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
      else if (el && arrow) { const n = e.shiftKey ? 10 : 1; change({ els: doc.els.map((x) => (ids.includes(x.id) && !x.locked ? { ...x, x: x.x + arrow[0] * n, y: x.y + arrow[1] * n } : x)) }); }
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
    const target = mode === "move" ? hit({ ...doc, els: pageEls }, p.x, p.y) : el;
    if (mode === "move" && e.shiftKey) {
      if (target) { setPicked([...new Set([...ids, ...family(target).map((x) => x.id)])]); setSel(target.id); }
      return;
    }
    setSel(target?.id ?? "");
    if (mode === "move" && !(target && ids.includes(target.id))) setPicked([]);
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
    const moving = g.mode === "move" ? (ids.includes(o.id) ? ids : family(o).map((x) => x.id)) : [o.id];
    const dx = (next.x ?? o.x) - o.x, dy = (next.y ?? o.y) - o.y;
    setH((s) => ({ ...s, now: { ...s.now, els: s.now.els.map((x) => {
      if (x.id === o.id) return { ...x, ...next };
      const was = g.before.els.find((b) => b.id === x.id)!;
      return moving.includes(x.id) && !x.locked ? { ...x, x: was.x + dx, y: was.y + dy } : x;
    }) } }));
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
    <div className="fixed inset-0 z-40 flex flex-col bg-bg text-text">
      <header className="btn-grad flex items-center gap-2 overflow-x-auto px-3 py-2 text-sm text-white [&_button]:shrink-0">
        <Link to="/" aria-label="Back to dashboard" className="rounded-lg p-2 hover:bg-white/15"><ArrowLeft className="size-5" /></Link>
        <input aria-label="Design name" maxLength={100} value={doc.name} onChange={(e) => change({ name: e.target.value })} className="w-44 shrink-0 text-text" />
        <button aria-label="Undo" title="Undo (Ctrl+Z)" className="rounded-lg p-2 hover:bg-white/15 disabled:opacity-40" disabled={!h.past.length} onClick={() => setH(undo)}><Undo2 className="size-5" /></button>
        <button aria-label="Redo" title="Redo (Ctrl+Y)" className="rounded-lg p-2 hover:bg-white/15 disabled:opacity-40" disabled={!h.future.length} onClick={() => setH(redo)}><Redo2 className="size-5" /></button>
        <span role="status" className="mr-auto truncate text-white/80">{status}</span>
        <button aria-label="Grid" aria-pressed={grid} className="rounded-lg p-2 hover:bg-white/15 aria-pressed:bg-white/25" onClick={() => setGrid(!grid)}><Grid3x3 className="size-5" /></button>
        <select aria-label="Zoom" className="text-text" value={zoom} onChange={(e) => setZoom(+e.target.value)}>{[0.5, 1, 1.5, 2].map((z) => <option key={z} value={z}>{z === 1 ? "Fit" : `${z * 100}%`}</option>)}</select>
        <select aria-label="Export" className="text-text" value="" onChange={(e) => { const [t, s, c] = e.target.value.split(" "); void download(t, +s, !!c); }}>
          <option value="" disabled>Export</option><option value="image/png 1">PNG</option><option value="image/png 2">PNG 2×</option><option value="image/jpeg 1">JPG</option><option value="image/webp 1">WebP</option><option value="image/png 1 clear">Transparent PNG</option><option value="application/pdf 2">PDF (all pages)</option>
        </select>
        <button className="rounded-lg bg-white px-4 py-2 font-semibold text-[#3f2bb0]" onClick={() => void save()}>Save</button>
        <button aria-label="Properties" className="rounded-lg p-2 hover:bg-white/15 lg:hidden" onClick={() => setInspect(!inspect)}><SlidersHorizontal className="size-5" /></button>
      </header>
      <div className="relative flex min-h-0 flex-1 flex-col-reverse lg:flex-row">
        <nav aria-label="Tools" className="flex shrink-0 justify-between overflow-x-auto border-border bg-surface lg:w-20 lg:flex-col lg:justify-start lg:border-r">
          {tabs.map(([name, Icon]) => <button key={name} aria-pressed={tab === name} onClick={() => setTab(tab === name ? "" : name)} className="flex min-w-16 flex-col items-center gap-1 py-3 text-xs font-medium text-muted aria-pressed:bg-surface-2 aria-pressed:text-link"><Icon className="size-5" />{name}</button>)}
        </nav>
        {tab && (
          <aside className="absolute inset-x-0 bottom-16 z-20 max-h-[50%] space-y-3 overflow-y-auto border-border bg-surface p-4 text-sm shadow-xl lg:static lg:max-h-none lg:w-72 lg:border-r lg:shadow-none">
            <h2 className="text-base font-bold">{tab}</h2>
            {tab === "Templates" && <>
              <input aria-label="Search templates" placeholder="Search templates" className="w-full" value={query} onChange={(e) => setQuery(e.target.value)} />
              <div className="grid grid-cols-2 gap-2">{layouts.filter((l) => `${l.name} ${l.category}`.toLowerCase().includes(query.toLowerCase())).map((l) => <button key={l.name} className="group text-left" onClick={() => open(l.doc)}><span className={`grid h-32 place-items-center ${tile}`}><DocThumb d={l.doc} /></span><span className="mt-1 block truncate text-xs font-medium">{l.name}</span></button>)}</div>
            </>}
            {tab === "Elements" && <div className="grid grid-cols-3 gap-2">{shapes.map(([k, Icon]) => <button key={k} className={`grid aspect-square place-items-center capitalize ${tile}`} onClick={() => add(k)}><Icon className="size-7 text-link" /><span className="text-xs">{k === "rect" ? "square" : k}</span></button>)}</div>}
            {tab === "Text" && <>{([["Add a heading", 96, true], ["Add a subheading", 60, true], ["Add body text", 36, false]] as const).map(([text, size, bold]) => <button key={text} className={`block w-full text-left ${tile} ${bold ? "font-bold" : ""}`} style={{ fontSize: size / 4.5 + 4 }} onClick={() => add("text", { text: text.replace("Add ", "").replace("a ", ""), size, bold })}>{text}</button>)}</>}
            {tab === "Uploads" && <label className={`grid cursor-pointer place-items-center gap-2 border-dashed py-8 ${tile}`}><Upload className="size-7 text-link" />Upload image<span className="text-xs text-muted">JPG, PNG, WebP up to 15 MB</span><input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} /></label>}
            {tab === "Projects" && (projects.length ? projects.map((p) => <button key={p.id} className={`block w-full truncate text-left ${tile}`} onClick={() => void load(p.id)}>{p.name}</button>) : <p className="text-muted">No saved projects yet. Press Save to add one.</p>)}
            {tab === "Canvas" && <>
              <button className={`w-full ${tile}`} onClick={() => open({ v: 1, name: "Untitled design", w: doc.w, h: doc.h, bg: "#ffffff", els: [] })}>Blank design</button>
          <label>Canvas size<select className="w-full" value={`${doc.w}x${doc.h}`} onChange={(e) => { const [w, ht] = e.target.value.split("x").map(Number); change({ w, h: ht, els: doc.els.map((x) => { const k = Math.min(w / doc.w, ht / doc.h); return { ...x, x: (x.x * w) / doc.w, y: (x.y * ht) / doc.h, w: x.w * k, h: x.h * k, size: x.size && x.size * k }; }) }); }}><option value={`${doc.w}x${doc.h}`}>Current: {doc.w} × {doc.h}</option>{sizes.map(([n, w, ht]) => <option key={n} value={`${w}x${ht}`}>{n}</option>)}</select></label>
          <div className="flex gap-2">{(["w", "h"] as const).map((k) => <input key={`${k}${doc[k]}`} aria-label={k === "w" ? "Custom width" : "Custom height"} type="number" className="w-full" defaultValue={doc[k]} onBlur={(e) => { const v = Math.round(+e.target.value); if (v >= 50 && v <= 4096) change({ [k]: v }); }} />)}</div>
          <label>Background<input type="color" value={doc.bg} onChange={(e) => change({ bg: e.target.value, template: undefined })} /></label>
            </>}
          </aside>
        )}
        <main className="grid-bg flex min-h-0 min-w-0 flex-1 flex-col bg-surface-2">
          <div className="min-h-0 flex-1 p-5 lg:p-10"><div className="flex size-full overflow-auto [container-type:size]">
          <div className="relative m-auto shrink-0 touch-none" style={{ width: `calc(min(100cqw, ${(100 * doc.w) / doc.h}cqh) * ${zoom})` }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <canvas ref={canvas} aria-label="Design canvas" className="block w-full shadow-2xl" />
            {grid && <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />}
            {el && !el.hidden && (
              <div className="absolute border-2 border-link" style={{ left: `${((el.x - el.w / 2) / doc.w) * 100}%`, top: `${((el.y - el.h / 2) / doc.h) * 100}%`, width: `${(el.w / doc.w) * 100}%`, height: `${(el.h / doc.h) * 100}%`, rotate: `${el.rot}deg` }}>
                {!el.locked && <><span data-handle="size" className="absolute -bottom-2 -right-2 size-4 cursor-nwse-resize rounded-full bg-action" /><span data-handle="turn" className="absolute -top-7 left-1/2 size-4 -translate-x-1/2 cursor-grab rounded-full bg-action" /></>}
              </div>
            )}
          </div>
          </div></div>
          <nav aria-label="Pages" className="flex items-center gap-2 overflow-x-auto border-t border-border bg-surface px-3 py-2">
            {Array.from({ length: pages }, (_, i) => <button key={i} className={`${btn} shrink-0 ${i === page ? "border-link font-semibold text-link" : ""}`} onClick={() => { setPage(i); setSel(""); setPicked([]); }}>Page {i + 1}</button>)}
            <button aria-label="Add page" className={btn} disabled={pages >= 20} onClick={() => addPage(false)}><Plus className="size-4" /></button>
            <button className={`${btn} ml-auto shrink-0`} disabled={pages >= 20} onClick={() => addPage(true)}>Duplicate page</button>
            <button className={`${btn} shrink-0`} disabled={pages < 2} onClick={deletePage}>Delete page</button>
          </nav>
        </main>
        <aside className={`${inspect ? "absolute inset-y-0 right-0 z-30 block shadow-xl" : "hidden"} w-72 shrink-0 space-y-4 overflow-y-auto border-l border-border bg-surface p-4 text-sm lg:static lg:block lg:shadow-none`}>
          <h2 className="text-base font-bold">{el ? "Properties" : "Design"}</h2>
          {!el && <><p className="text-muted">Select an element on the canvas to edit it. Shift+click selects several.</p><label className="flex items-center justify-between">Background<input type="color" value={doc.bg} onChange={(e) => change({ bg: e.target.value, template: undefined })} /></label></>}
          {el && (
            <fieldset disabled={el.locked} className="space-y-2">
              {el.kind === "text" && <>
                <textarea aria-label="Text" className="w-full" maxLength={500} value={el.text} onChange={(e) => patch({ text: e.target.value })} />
                <div className="flex gap-2">
                  <button className={btn} aria-pressed={el.bold} onClick={() => patch({ bold: !el.bold })}>Bold</button>
                  <select aria-label="Text align" value={el.align} onChange={(e) => patch({ align: e.target.value as El["align"] })}><option>left</option><option>center</option><option>right</option></select>
                </div>
              </>}
              {el.kind === "text" && <>
                <label className="block">Font<select className="w-full" value={el.font ?? "Plus Jakarta Sans"} onChange={(e) => patch({ font: e.target.value })}>{["Plus Jakarta Sans", "Georgia", "Arial", "Times New Roman", "Courier New", "Impact", "Verdana", "Trebuchet MS"].map((f) => <option key={f}>{f}</option>)}</select></label>
                <label className="block">Letter spacing<input type="range" min={-5} max={40} value={el.spacing ?? 0} onChange={(e) => patch({ spacing: +e.target.value })} /></label>
                <label className="block">Line height<input type="range" min={0.8} max={2} step={0.05} value={el.leading ?? 1.18} onChange={(e) => patch({ leading: +e.target.value })} /></label>
                <label className="block">Outline<input type="color" value={el.stroke ?? "#000000"} onChange={(e) => patch({ stroke: e.target.value })} /> <button className={btn} onClick={() => patch({ stroke: undefined })}>None</button></label>
              </>}
              {el.kind !== "image" && <label className="block">Gradient<input type="color" value={el.fill2 ?? el.fill} onChange={(e) => patch({ fill2: e.target.value })} /> <button className={btn} onClick={() => patch({ fill2: undefined })}>None</button></label>}
              <button className={btn} aria-pressed={!!el.shadow} onClick={() => patch({ shadow: !el.shadow })}>Shadow</button>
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
          {ids.length > 1 && <div className="flex gap-2"><button className={btn} onClick={() => group(uid())}>Group {ids.length}</button><button className={btn} onClick={() => group()}>Ungroup</button></div>}
          <h2 className="border-t border-border pt-3 text-base font-bold">Layers</h2>
          <ul className="space-y-1">{[...pageEls].reverse().map((e) => (
            <li key={e.id} className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 ${ids.includes(e.id) ? "border-link bg-surface-2" : "border-border"}`}>
              <button className="min-w-0 flex-1 truncate text-left capitalize" onClick={() => { setSel(e.id); setPicked([]); }}>{e.text || e.kind}</button>
              <button aria-label="Bring forward" onClick={() => change({ els: [...doc.els.filter((x) => (x.p ?? 0) !== page), ...reorder(pageEls, e.id, 1)] })}><ChevronUp className="size-4" /></button>
              <button aria-label="Send backward" onClick={() => change({ els: [...doc.els.filter((x) => (x.p ?? 0) !== page), ...reorder(pageEls, e.id, -1)] })}><ChevronDown className="size-4" /></button>
              <button aria-label={e.hidden ? "Show" : "Hide"} onClick={() => change({ els: doc.els.map((x) => (x.id === e.id ? { ...x, hidden: !x.hidden } : x)) })}>{e.hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
              <button aria-label={e.locked ? "Unlock" : "Lock"} onClick={() => change({ els: doc.els.map((x) => (x.id === e.id ? { ...x, locked: !x.locked } : x)) })}>{e.locked ? <Lock className="size-4" /> : <Unlock className="size-4" />}</button>
            </li>
          ))}</ul>
        </aside>
      </div>
    </div>
  );
}
