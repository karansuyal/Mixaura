import { useRef, useState, useEffect } from "react";
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from "pdfjs-dist";
import worker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowUp, Copy, Download, FilePlus, Redo2, RotateCw, Scissors, Trash2, Undo2, Upload, ZoomIn, ZoomOut } from "lucide-react";
import { BASE } from "../api";
GlobalWorkerOptions.workerSrc = worker;

type Page = { id: string; file: number; index: number; turn: number; thumb: string };
const btn = "inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-border bg-surface px-3 text-sm font-semibold hover:bg-surface-2 disabled:opacity-40";

export default function PdfStudio() {
  const files = useRef<File[]>([]), docs = useRef<PDFDocumentProxy[]>([]), view = useRef<HTMLCanvasElement>(null), drag = useRef("");
  const [hist, setHist] = useState<Page[][]>([[]]), [at, setAt] = useState(0);
  const pages = hist[at];
  const [active, setActive] = useState(""), [picked, setPicked] = useState<string[]>([]);
  const [zoom, setZoom] = useState(1), [every, setEvery] = useState(1), [busy, setBusy] = useState(""), [error, setError] = useState(""), [done, setDone] = useState("");
  const current = pages.find((p) => p.id === active) ?? pages[0];
  const targets = picked.length ? picked : current ? [current.id] : [];
  const commit = (next: Page[]) => { setHist([...hist.slice(0, at + 1), next].slice(-50)); setAt(Math.min(at + 1, 49)); setDone(""); };

  useEffect(() => {
    const canvas = view.current;
    if (!canvas || !current) return;
    let stop = false, task: { cancel: () => void } | undefined;
    void (async () => {
      const page = current.file < 0 ? null : await docs.current[current.file].getPage(current.index + 1);
      if (stop) return;
      if (!page) { canvas.width = 595 * zoom; canvas.height = 842 * zoom; const c = canvas.getContext("2d")!; c.fillStyle = "#fff"; c.fillRect(0, 0, canvas.width, canvas.height); return; }
      const viewport = page.getViewport({ scale: zoom, rotation: (page.rotate + current.turn) % 360 });
      canvas.width = viewport.width; canvas.height = viewport.height;
      const r = page.render({ canvasContext: canvas.getContext("2d")!, viewport }); task = r;
      await r.promise.catch(() => {});
    })();
    return () => { stop = true; task?.cancel(); };
  }, [current?.id, current?.turn, zoom]);

  async function add(list: File[]) {
    if (busy || !list.length) return;
    setError(""); setDone("");
    const added: Page[] = [];
    try {
      for (let file of list) {
        setBusy(`Reading ${file.name}…`);
        if (file.type === "image/png" || file.type === "image/jpeg") {
          const d = await PDFDocument.create(), bytes = await file.arrayBuffer();
          const img = file.type === "image/png" ? await d.embedPng(bytes) : await d.embedJpg(bytes);
          d.addPage([img.width, img.height]).drawImage(img);
          file = new File([new Uint8Array(await d.save())], file.name + ".pdf", { type: "application/pdf" });
        }
        if (files.current.length >= 20 || [...files.current, file].reduce((n, f) => n + f.size, 0) > 50 * 1024 * 1024) throw new Error("Use up to 20 files and 50 MB in total.");
        const doc = await getDocument({ data: await file.arrayBuffer() }).promise.catch(() => { throw new Error(`${file.name} is damaged, locked or not a PDF.`); });
        if (pages.length + added.length + doc.numPages > 200) throw new Error("A document can have up to 200 pages.");
        const n = files.current.push(file) - 1; docs.current[n] = doc;
        for (let i = 0; i < doc.numPages; i++) {
          const page = await doc.getPage(i + 1), viewport = page.getViewport({ scale: 220 / page.getViewport({ scale: 1 }).width });
          const c = Object.assign(document.createElement("canvas"), { width: viewport.width, height: viewport.height });
          await page.render({ canvasContext: c.getContext("2d")!, viewport }).promise;
          added.push({ id: crypto.randomUUID(), file: n, index: i, turn: 0, thumb: c.toDataURL() });
        }
      }
    } catch (e) { setError((e as Error).message); }
    if (added.length) {
      const i = current && picked.length === 1 ? pages.findIndex((p) => p.id === picked[0]) + 1 : pages.length;
      commit([...pages.slice(0, i), ...added, ...pages.slice(i)]);
    }
    setBusy("");
  }

  async function exportPdf(subset: Page[], split = 0) {
    setBusy("Processing…"); setError(""); setDone("");
    const used = [...new Set(subset.map((p) => p.file).filter((f) => f >= 0))];
    const body = new FormData();
    (used.length ? used : [0]).forEach((f) => body.append("files", files.current[f]));
    body.append("plan", JSON.stringify(subset.map((p) => [p.file < 0 ? -1 : used.indexOf(p.file), p.index, p.turn])));
    body.append("split", String(split));
    try {
      const res = await fetch(`${BASE}/api/v1/pdf/organize`, { method: "POST", credentials: "include", body });
      if (!res.ok) { const d = (await res.json().catch(() => null))?.detail; throw new Error(typeof d === "string" ? d : `Processing failed (${res.status}).`); }
      const name = split ? "mixaura-split.zip" : "mixaura.pdf";
      const url = URL.createObjectURL(await res.blob());
      Object.assign(document.createElement("a"), { href: url, download: name }).click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setDone(`${name} downloaded.`);
    } catch (e) { setError(e instanceof TypeError ? "Can’t reach Mixaura. Try again." : (e as Error).message); }
    setBusy("");
  }

  const move = (id: string, to: number) => { const next = [...pages], from = next.findIndex((p) => p.id === id); if (from < 0 || to < 0 || to >= next.length) return; next.splice(to, 0, ...next.splice(from, 1)); commit(next); };
  const picker = <input type="file" multiple className="sr-only" disabled={!!busy} accept="application/pdf,image/png,image/jpeg" onChange={(e) => { void add(Array.from(e.target.files!)); e.target.value = ""; }} />;
  const index = pages.findIndex((p) => p.id === current?.id);
  const selected = pages.filter((p) => targets.includes(p.id));
  const tools = [
    ["Rotate", RotateCw, () => commit(pages.map((p) => targets.includes(p.id) ? { ...p, turn: (p.turn + 90) % 360 } : p))],
    ["Duplicate", Copy, () => commit(pages.flatMap((p) => targets.includes(p.id) ? [p, { ...p, id: crypto.randomUUID() }] : [p]))],
    ["Delete", Trash2, () => { commit(pages.filter((p) => !targets.includes(p.id))); setPicked([]); }],
    ["Blank page", FilePlus, () => commit([...pages.slice(0, index + 1), { id: crypto.randomUUID(), file: -1, index: 0, turn: 0, thumb: "" }, ...pages.slice(index + 1)])],
    ["Move up", ArrowUp, () => move(current.id, index - 1)],
    ["Move down", ArrowDown, () => move(current.id, index + 1)],
  ] as const;

  return (
    <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void add(Array.from(e.dataTransfer.files)); }}>
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <h1 className="mr-auto font-bold">PDF Studio</h1>
        <label className={`${btn} cursor-pointer focus-within:outline-2`}><Upload className="size-4" />{pages.length ? "Add or insert" : "Upload"}{picker}</label>
        <button className={btn} aria-label="Undo" disabled={!at} onClick={() => setAt(at - 1)}><Undo2 className="size-4" /></button>
        <button className={btn} aria-label="Redo" disabled={at >= hist.length - 1} onClick={() => setAt(at + 1)}><Redo2 className="size-4" /></button>
        <button className={btn} aria-label="Zoom out" disabled={zoom <= 0.5} onClick={() => setZoom(zoom - 0.25)}><ZoomOut className="size-4" /></button>
        <button className={btn} aria-label="Zoom in" disabled={zoom >= 2} onClick={() => setZoom(zoom + 0.25)}><ZoomIn className="size-4" /></button>
        <button className={`${btn} btn-grad text-white`} disabled={!pages.length || !!busy} onClick={() => void exportPdf(pages)}><Download className="size-4" />Export PDF</button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-error">{error}</p>}
      <p role="status" className="my-2 text-sm text-link">{busy || done}</p>
      {!current ? (
        <label className="grid min-h-80 cursor-pointer place-content-center justify-items-center gap-3 rounded-[12px] border border-dashed border-border p-6 text-center hover:border-link">
          <Upload className="size-9 text-link" /><span className="font-semibold">Drop PDFs or images, or choose files</span><span className="text-sm text-muted">Up to 20 files, 50 MB and 200 pages. Export sends them to the server for processing; they aren’t saved.</span>{picker}
        </label>
      ) : (
        <div className="grid gap-3 lg:grid-cols-[11rem_minmax(0,1fr)_13rem]">
          <ul aria-label="Pages" className="flex gap-2 overflow-auto lg:max-h-[70vh] lg:flex-col">
            {pages.map((p, i) => (
              <li key={p.id} draggable onDragStart={() => { drag.current = p.id; }} onDrop={(e) => { if (drag.current) { e.preventDefault(); e.stopPropagation(); move(drag.current, i); drag.current = ""; } }} onDragEnd={() => { drag.current = ""; }}
                className={`w-28 shrink-0 rounded-[8px] border-2 p-1.5 lg:w-full ${p.id === current.id ? "border-link" : "border-border"}`}>
                <button className="grid h-32 w-full place-items-center overflow-hidden" aria-label={`Show page ${i + 1}`} onClick={() => setActive(p.id)}>
                  {p.thumb ? <img src={p.thumb} alt="" className="max-h-24 max-w-24" style={{ transform: `rotate(${p.turn}deg)` }} /> : <span className="text-xs text-muted">Blank</span>}
                </button>
                <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={picked.includes(p.id)} onChange={() => setPicked(picked.includes(p.id) ? picked.filter((x) => x !== p.id) : [...picked, p.id])} />Page {i + 1}</label>
              </li>
            ))}
          </ul>
          <div className="grid max-h-[70vh] min-h-80 overflow-auto rounded-[12px] bg-surface-2 p-3"><canvas ref={view} aria-label={`Page ${index + 1} preview`} className="m-auto shadow-xl" /></div>
          <aside className="space-y-2">
            <p className="text-sm text-muted">{selected.length} page{selected.length === 1 ? "" : "s"} selected</p>
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              {tools.map(([label, Icon, run]) => <button key={label} className={btn} disabled={!!busy || (label !== "Delete" && label !== "Rotate" && pages.length >= 200 && label !== "Move up" && label !== "Move down")} onClick={run}><Icon className="size-4" />{label}</button>)}
              <button className={btn} disabled={!!busy || !selected.length} onClick={() => void exportPdf(selected)}><Scissors className="size-4" />Extract selected</button>
            </div>
            <label className="block pt-2 text-sm font-medium">Split every
              <input type="number" min={1} max={pages.length} value={every} onChange={(e) => setEvery(Math.max(1, Math.floor(+e.target.value) || 1))} className="mx-2 w-16" />pages
            </label>
            <button className={`${btn} w-full`} disabled={!!busy || pages.length < 2} onClick={() => void exportPdf(pages, every)}>Split into ZIP</button>
          </aside>
        </div>
      )}
    </div>
  );
}
