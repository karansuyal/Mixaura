import { useRef, useState, useEffect } from "react";
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from "pdfjs-dist";
import worker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowUp, Copy, Download, FilePlus, Redo2, RotateCw, Scissors, Trash2, Undo2, Upload, ZoomIn, ZoomOut } from "lucide-react";
import { BASE } from "../api";
import { useUnsavedWarning } from "../lib/unsaved";
import MarkLayer, { type Mark } from "../components/MarkLayer";
import SignaturePad from "../components/SignaturePad";
GlobalWorkerOptions.workerSrc = worker;

type Page = { id: string; file: number; index: number; turn: number; thumb: string; marks?: Mark[] };
const btn = "inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-border bg-surface px-3 text-sm font-semibold hover:bg-surface-2 disabled:opacity-40";

const organize: Record<string, string[]> = { merge: ["Move up", "Move down"], reorder: ["Move up", "Move down"], rotate: ["Rotate"], delete: ["Delete"], duplicate: ["Duplicate"], insert: ["Blank page"] };
const converts = ["docx", "xlsx", "pptx", "jpg", "png"];

export default function PdfStudio({ focus }: { focus: string }) {
  const files = useRef<File[]>([]), docs = useRef<PDFDocumentProxy[]>([]), view = useRef<HTMLCanvasElement>(null), drag = useRef("");
  const [hist, setHist] = useState<Page[][]>([[]]), [at, setAt] = useState(0);
  const pages = hist[at];
  const [active, setActive] = useState(""), [picked, setPicked] = useState<string[]>([]);
  const [zoom, setZoom] = useState(1), [every, setEvery] = useState(1), [busy, setBusy] = useState(""), [error, setError] = useState(""), [done, setDone] = useState("");
  const [tab] = useState(converts.includes(focus) ? "Convert" : ["annotate", "watermark", "sign", "form"].includes(focus) ? "Edit" : "Organize"), [preview, setPreview] = useState("");
  const [edit, setEdit] = useState({ watermark: "", header: "", footer: "", numbers: false, pos: "br", image: "", page: "" });
  const [tool, setTool] = useState(focus === "form" ? "rect" : ""), [size, setSize] = useState({ w: 595, h: 842 });
  const [draft, setDraft] = useState({ color: "#e02424", size: 16, text: "", image: "" });
  const current = pages.find((p) => p.id === active) ?? pages[0];
  const targets = picked.length ? picked : current ? [current.id] : [];
  useUnsavedWarning(pages.length > 0 && !done);
  const commit = (next: Page[]) => { setHist([...hist.slice(0, at + 1), next].slice(-50)); setAt(Math.min(at + 1, 49)); setDone(""); };

  useEffect(() => {
    const canvas = view.current;
    if (!canvas || !current) return;
    let stop = false, task: { cancel: () => void } | undefined;
    void (async () => {
      const page = current.file < 0 ? null : await docs.current[current.file].getPage(current.index + 1);
      if (stop) return;
      if (!page) { setSize({ w: 595, h: 842 }); canvas.width = 595 * zoom; canvas.height = 842 * zoom; const c = canvas.getContext("2d")!; c.fillStyle = "#fff"; c.fillRect(0, 0, canvas.width, canvas.height); return; }
      const viewport = page.getViewport({ scale: zoom, rotation: (page.rotate + current.turn) % 360 });
      canvas.width = viewport.width; canvas.height = viewport.height; setSize({ w: viewport.width / zoom, h: viewport.height / zoom });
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

  useEffect(() => setPreview(""), [current?.id, current?.turn, edit, at, zoom]);

  async function exportPdf(subset: Page[], split = 0, look = false, target = "") {
    setBusy("Processing…"); setError(""); setDone("");
    const used = [...new Set(subset.map((p) => p.file).filter((f) => f >= 0))];
    const body = new FormData();
    (used.length ? used : [0]).forEach((f) => body.append("files", files.current[f]));
    body.append("plan", JSON.stringify(subset.map((p) => [p.file < 0 ? -1 : used.indexOf(p.file), p.index, p.turn])));
    body.append("split", String(split));
    const signed = subset.findIndex((p) => p.id === edit.page);
    // A preview sends one page, so page numbers are only shown on the downloaded file.
    const marks = Object.fromEntries(subset.flatMap((p, i) => p.marks?.length ? [[i, p.marks.filter((m) => target !== "form" || m.type !== "rect")]] : []));
    body.append("edits", JSON.stringify({ marks, watermark: edit.watermark, header: edit.header, footer: edit.footer, numbers: edit.numbers && !look, sign: edit.image && signed >= 0 ? { page: signed, pos: edit.pos, image: edit.image } : null }));
    if (String(body.get("edits")).length > 900_000) { setError("The added images and drawings are too large. Remove one and try again."); setBusy(""); return; }
    try {
      let res = await fetch(`${BASE}/api/v1/pdf/organize`, { method: "POST", credentials: "include", body });
      if (res.ok && target === "form") {
        const doc = await PDFDocument.load(await res.arrayBuffer()), form = doc.getForm();
        let n = 0;
        subset.forEach((p, i) => p.marks?.filter((m) => m.type === "rect").forEach((m) => {
          const page = doc.getPage(i);
          if (page.getRotation().angle) throw new Error("Fillable fields don’t work on rotated pages yet.");
          const box = page.getCropBox(), [[ax, ay], [bx, by]] = m.points;
          form.createTextField(`field${++n}`).addToPage(page, { x: box.x + Math.min(ax, bx) * box.width, y: box.y + (1 - Math.max(ay, by)) * box.height, width: Math.abs(ax - bx) * box.width, height: Math.abs(ay - by) * box.height });
        }));
        if (!n) throw new Error("Draw a rectangle in the Edit tab where each field should go.");
        res = new Response(new Uint8Array(await doc.save()));
      } else if (res.ok && target) {
        const next = new FormData(); next.append("file", await res.blob(), "document.pdf");
        res = await fetch(`${BASE}/api/v1/pdf/convert?target=${target}`, { method: "POST", credentials: "include", body: next });
      }
      if (!res.ok) { const d = (await res.json().catch(() => null))?.detail; throw new Error(typeof d === "string" ? d : `Processing failed (${res.status}).`); }
      if (look) {
        const page = await (await getDocument({ data: await res.arrayBuffer() }).promise).getPage(1), viewport = page.getViewport({ scale: 1.2 });
        const c = Object.assign(document.createElement("canvas"), { width: viewport.width, height: viewport.height });
        await page.render({ canvasContext: c.getContext("2d")!, viewport }).promise;
        setPreview(c.toDataURL()); setBusy(""); return;
      }
      const name = target === "form" ? "mixaura-form.pdf" : target ? `mixaura.${target}${target === "png" || target === "jpg" ? ".zip" : ""}` : split ? "mixaura-split.zip" : "mixaura.pdf";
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
    ["Rotate", RotateCw, () => commit(pages.map((p) => targets.includes(p.id) ? { ...p, turn: (p.turn + 90) % 360, marks: p.marks?.map((m) => ({ ...m, points: m.points.map(([x, y]) => [1 - y, x]) })) } : p))],
    ["Duplicate", Copy, () => commit(pages.flatMap((p) => targets.includes(p.id) ? [p, { ...p, id: crypto.randomUUID() }] : [p]))],
    ["Delete", Trash2, () => { commit(pages.filter((p) => !targets.includes(p.id))); setPicked([]); }],
    ["Blank page", FilePlus, () => commit([...pages.slice(0, index + 1), { id: crypto.randomUUID(), file: -1, index: 0, turn: 0, thumb: "" }, ...pages.slice(index + 1)])],
    ["Move up", ArrowUp, () => move(current.id, index - 1)],
    ["Move down", ArrowDown, () => move(current.id, index + 1)],
  ] as const;

  return (
    <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void add(Array.from(e.dataTransfer.files)); }}>
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <span className="mr-auto text-sm text-muted">{pages.length ? `${pages.length} page${pages.length === 1 ? "" : "s"}` : "No file yet"}</span>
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
          <div className="grid max-h-[70vh] min-h-80 overflow-auto rounded-[12px] bg-surface-2 p-3"><div className={`relative m-auto h-fit w-fit ${preview ? "hidden" : ""}`}><canvas ref={view} aria-label={`Page ${index + 1} preview`} className="block max-w-none shadow-xl" /><MarkLayer w={size.w} h={size.h} zoom={zoom} tool={tab === "Edit" ? tool : ""} marks={current.marks ?? []} draft={draft} onChange={(marks) => commit(pages.map((p) => p.id === current.id ? { ...p, marks } : p))} /></div>{preview && <img src={preview} alt={`Page ${index + 1} with your edits`} className="m-auto shadow-xl" style={{ width: `${zoom * 100}%`, maxWidth: "none" }} />}</div>
          <aside className="space-y-2">
            {tab === "Convert" ? <div className="space-y-2">
              {[["docx", "To Word", "Text only; layout isn’t kept"], ["xlsx", "To Excel", "Tables with visible borders"], ["pptx", "To PowerPoint", "Each page as a picture"], ["jpg", "To JPG", "ZIP, one image per page"], ["png", "To PNG", "ZIP, one image per page"], ["form", "Fillable form", "Rectangles become text fields"]].filter(([t]) => t === focus).map(([t, label, note]) =>
                <button key={t} className={`${btn} !h-auto w-full flex-col !gap-0 py-2`} disabled={!!busy} onClick={() => void exportPdf(pages, 0, false, t)}>{label}<span className="text-xs font-normal text-muted">{note}</span></button>)}
            </div> : tab === "Edit" ? <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">{(focus === "annotate" ? ["text", "image", "highlight", "draw", "rect", "ellipse", "line", "erase"] : focus === "form" ? ["rect", "erase"] : []).map((t) => <button key={t} aria-pressed={tool === t} className={`${btn} capitalize ${tool === t ? "btn-grad text-white" : ""}`} onClick={() => setTool(tool === t ? "" : t)}>{t === "rect" ? "Rectangle" : t}</button>)}</div>
              {tool === "text" && <label className="block text-sm">Type text, then tap the page<input maxLength={200} value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} className="mt-1 w-full" /><span className="mt-2 block">Size {draft.size}</span><input type="range" min={8} max={72} value={draft.size} onChange={(e) => setDraft({ ...draft, size: +e.target.value })} className="w-full" /></label>}
              {tool === "image" && <label className="block text-sm">Choose an image, then drag a box<input type="file" accept="image/png,image/jpeg,image/webp" className="mt-1 w-full" onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const bmp = await createImageBitmap(file), k = Math.min(1, 600 / Math.max(bmp.width, bmp.height));
                  const c = Object.assign(document.createElement("canvas"), { width: bmp.width * k, height: bmp.height * k });
                  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
                  setDraft((d) => ({ ...d, image: c.toDataURL("image/webp", 0.85) }));
                } catch { setError("That image couldn’t be read."); }
              }} /></label>}
              {tool && tool !== "erase" && tool !== "image" && <label className="flex items-center gap-2 text-sm">Colour<input type="color" value={draft.color} onChange={(e) => setDraft({ ...draft, color: e.target.value })} /></label>}
              {tool === "erase" && <p className="text-sm text-muted">Tap an added item to remove it.</p>}
              {focus === "watermark" && <>{(["watermark", "header", "footer"] as const).map((k) => <label key={k} className="block text-sm font-medium capitalize">{k}<input maxLength={100} value={edit[k]} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} className="mt-1 w-full" /></label>)}
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.numbers} onChange={(e) => setEdit({ ...edit, numbers: e.target.checked })} />Page numbers</label></>}
              {focus === "sign" && <SignaturePad value={edit.image} onChange={(image) => setEdit({ ...edit, image, page: current.id })} />}
              {focus === "form" && <><p className="text-sm text-muted">Drag a rectangle where each field should go.</p><button className={`${btn} btn-grad w-full text-white`} disabled={!!busy} onClick={() => void exportPdf(pages, 0, false, "form")}>Download fillable form</button></>}
              {edit.image && <label className="block text-sm">Signature position on page {pages.findIndex((p) => p.id === edit.page) + 1 || "(deleted)"}<select value={edit.pos} onChange={(e) => setEdit({ ...edit, pos: e.target.value })} className="mt-1 w-full"><option value="bl">Bottom left</option><option value="bc">Bottom centre</option><option value="br">Bottom right</option></select></label>}
              <button className={`${btn} w-full`} disabled={!!busy} onClick={() => void exportPdf([current], 0, true)}>Preview this page</button>
              <p className="text-xs text-muted">Edits are added when you export, extract or split. English text only for now.</p>
            </div> : <>
            <p className="text-sm text-muted">{selected.length} page{selected.length === 1 ? "" : "s"} selected</p>
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              {tools.filter(([label]) => organize[focus]?.includes(label)).map(([label, Icon, run]) => <button key={label} className={btn} disabled={!!busy || (label !== "Delete" && label !== "Rotate" && pages.length >= 200 && label !== "Move up" && label !== "Move down")} onClick={run}><Icon className="size-4" />{label}</button>)}
              {focus === "extract" && <button className={btn} disabled={!!busy || !selected.length} onClick={() => void exportPdf(selected)}><Scissors className="size-4" />Extract selected</button>}
            </div>
            {focus === "split" && <>
            <label className="block pt-2 text-sm font-medium">Split every
              <input type="number" min={1} max={pages.length} value={every} onChange={(e) => setEvery(Math.max(1, Math.floor(+e.target.value) || 1))} className="mx-2 w-16" />pages
            </label>
            <button className={`${btn} w-full`} disabled={!!busy || pages.length < 2} onClick={() => void exportPdf(pages, every)}>Split into ZIP</button>
            </>}
            </>}
          </aside>
        </div>
      )}
    </div>
  );
}
