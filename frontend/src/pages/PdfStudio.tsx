import { useState } from "react";
import { degrees, PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowUp, FileText, Image, Upload, X } from "lucide-react";
import { Button, Input } from "../components/ui";

type Item = { key: string; file: File; pages: number };
const MAX_FILES = 20, MAX_TOTAL = 50 * 1024 * 1024;
const isPdf = (f: File) => f.type === "application/pdf";
const load = async (f: File) => PDFDocument.load(await f.arrayBuffer());

async function addImage(doc: PDFDocument, file: File) {
  // Drawing through a canvas applies phone photo rotation and handles WebP.
  const bmp = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bmp.width; canvas.height = bmp.height;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#fff"; c.fillRect(0, 0, bmp.width, bmp.height); c.drawImage(bmp, 0, 0);
  const jpg = await doc.embedJpg(canvas.toDataURL("image/jpeg", 0.92));
  const [w, h] = bmp.width > bmp.height ? [842, 595] : [595, 842]; // A4 in points
  const s = Math.min((w - 40) / bmp.width, (h - 40) / bmp.height);
  doc.addPage([w, h]).drawImage(jpg, { x: (w - bmp.width * s) / 2, y: (h - bmp.height * s) / 2, width: bmp.width * s, height: bmp.height * s });
}

/** "1-3, 5" becomes [0, 1, 2, 4]. */
function parsePages(text: string, total: number) {
  const out: number[] = [];
  for (const part of text.split(",")) {
    const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    const a = Number(m?.[1]), b = Number(m?.[2] ?? m?.[1]);
    if (!m || a < 1 || b < a || b > total) throw new Error(`Enter pages from 1 to ${total}, such as 1-3, 5.`);
    for (let i = a; i <= b; i++) out.push(i - 1);
  }
  return out;
}

async function save(doc: PDFDocument, name: string) {
  const bytes = await doc.save();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export default function PdfStudio() {
  const [items, setItems] = useState<Item[]>([]);
  const [range, setRange] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const single = items.length === 1 && isPdf(items[0].file) ? items[0] : null;

  async function run(job: () => Promise<void>) {
    setBusy(true); setError(""); setDone("");
    try { await job(); }
    catch (e) { setError(e instanceof Error ? e.message : "That didn’t work."); }
    finally { setBusy(false); }
  }

  const add = (files: File[]) => run(async () => {
    const all = [...items.map((i) => i.file), ...files];
    if (all.length > MAX_FILES || all.reduce((n, f) => n + f.size, 0) > MAX_TOTAL) throw new Error("Use up to 20 files and 50 MB in total.");
    const next: Item[] = [];
    for (const file of files) {
      if (!isPdf(file) && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error(`${file.name}: choose a PDF, JPG, PNG or WebP.`);
      let pages = 1;
      try { if (isPdf(file)) pages = (await load(file)).getPageCount(); else (await createImageBitmap(file)).close(); }
      catch { throw new Error(`${file.name} is damaged or password protected.`); }
      next.push({ key: crypto.randomUUID(), file, pages });
    }
    setItems((old) => [...old, ...next]);
  });

  const combine = () => run(async () => {
    const out = await PDFDocument.create();
    for (const { file } of items) {
      if (!isPdf(file)) { await addImage(out, file); continue; }
      const src = await load(file);
      (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
    }
    await save(out, "mixaura-combined.pdf"); setDone("PDF downloaded.");
  });

  const extract = () => run(async () => {
    const src = await load(single!.file), out = await PDFDocument.create();
    (await out.copyPages(src, parsePages(range, single!.pages))).forEach((p) => out.addPage(p));
    await save(out, "mixaura-pages.pdf"); setDone("Pages downloaded.");
  });

  const rotate = () => run(async () => {
    const doc = await load(single!.file);
    doc.getPages().forEach((p) => p.setRotation(degrees((p.getRotation().angle + 90) % 360)));
    await save(doc, "mixaura-rotated.pdf"); setDone("Rotated PDF downloaded.");
  });

  const move = (i: number, by: number) => setItems((old) => {
    const next = [...old];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    return next;
  });
  const icon = "grid size-10 place-items-center rounded-[10px] hover:bg-surface-2 disabled:opacity-30";

  return (
    <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (!busy) void add(Array.from(e.dataTransfer.files)); }}>
      <h1 className="text-2xl font-bold tracking-tight">PDF Studio</h1>
      <p className="mt-1 text-muted">Your files stay on this device.</p>
      <label className="mt-5 grid cursor-pointer justify-items-center gap-2 rounded-[14px] border border-dashed border-border bg-surface p-8 text-center hover:border-link focus-within:border-link">
        <Upload className="size-7 text-link" />
        <span className="font-semibold">Drop PDFs or images, or choose files</span>
        <span className="text-sm text-muted">Up to 20 files, 50 MB in total</span>
        <input type="file" multiple disabled={busy} className="sr-only" accept="application/pdf,image/png,image/jpeg,image/webp"
          onChange={(e) => { void add(Array.from(e.target.files!)); e.target.value = ""; }} />
      </label>
      {error && <p role="alert" className="mt-3 text-sm text-error">{error}</p>}
      <p role="status" className="mt-3 text-sm text-muted">{busy ? "Working…" : done}</p>
      {items.length > 0 && (
        <>
          <ol className="divide-y divide-border rounded-[14px] border border-border bg-surface">
            {items.map(({ key, file, pages }, i) => (
              <li key={key} className="flex items-center gap-2 py-2 pl-4 pr-2">
                {isPdf(file) ? <FileText className="size-5 shrink-0 text-link" /> : <Image className="size-5 shrink-0 text-link" />}
                <div className="mr-auto min-w-0"><p className="truncate text-sm font-medium">{file.name}</p><p className="text-xs text-muted">{pages} {pages === 1 ? "page" : "pages"}</p></div>
                <button className={icon} aria-label={`Move ${file.name} up`} disabled={busy || i === 0} onClick={() => move(i, -1)}><ArrowUp className="size-4" /></button>
                <button className={icon} aria-label={`Move ${file.name} down`} disabled={busy || i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown className="size-4" /></button>
                <button className={icon} aria-label={`Remove ${file.name}`} disabled={busy} onClick={() => setItems(items.filter((x) => x.key !== key))}><X className="size-4" /></button>
              </li>
            ))}
          </ol>
          <Button className="mt-4 w-full sm:w-auto" loading={busy} onClick={combine}>{items.length > 1 ? "Merge into one PDF" : "Download as PDF"}</Button>
          {single ? (
            <div className="mt-6 flex flex-wrap items-end gap-3 border-t border-border pt-5">
              <label className="text-sm">Pages to extract<Input value={range} placeholder="1-3, 5" onChange={(e) => setRange(e.target.value)} /></label>
              <Button onClick={extract} disabled={busy || !range.trim()}>Extract pages</Button>
              <Button onClick={rotate} disabled={busy}>Rotate all 90°</Button>
            </div>
          ) : <p className="mt-3 text-sm text-muted">To extract or rotate pages, keep only one PDF in the list.</p>}
        </>
      )}
    </div>
  );
}
