import { useState } from "react";
import { BASE } from "../api";

const tools = [["protect", "Add password", "Security"], ["unlock", "Remove password", "Security"], ["redact", "Redact text", "Security"], ["clean", "Remove metadata", "Security"], ["text", "Extract text", "Text"], ["ocr", "OCR to searchable PDF", "Text"], ["compress", "Compress", "Optimize"], ["flatten", "Flatten forms", "Optimize"], ["repair", "Repair", "Optimize"], ["compare", "Compare two PDFs", "Optimize"]];
const help: Record<string, string> = { unlock: "Only unlock files you’re allowed to. You need the current password.", redact: "Removes the text for good. The output is image-only, so it can’t be searched.", ocr: "Runs on your device. English, one file, up to 20 pages.", compare: "Compares text only.", repair: "Fixes minor structure damage. Badly damaged files may still fail." };

function download(data: Blob, name: string) {
  const url = URL.createObjectURL(data);
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

async function ocr(file: File, progress: (s: string) => void) {
  const [{ createWorker }, { getDocument }, { PDFDocument }] = await Promise.all([import("tesseract.js"), import("pdfjs-dist"), import("pdf-lib")]);
  const doc = await getDocument({ data: await file.arrayBuffer() }).promise;
  if (doc.numPages > 20) throw new Error("OCR works up to 20 pages.");
  const base = `${window.location.origin}/tesseract`;
  const worker = await createWorker("eng", 1, { workerPath: `${base}/worker.min.js`, corePath: base, langPath: base });
  try {
    const out = await PDFDocument.create();
    for (let n = 1; n <= doc.numPages; n++) {
      progress(`Reading page ${n} of ${doc.numPages}…`);
      const page = await doc.getPage(n), viewport = page.getViewport({ scale: 2 });
      const canvas = Object.assign(document.createElement("canvas"), { width: viewport.width, height: viewport.height });
      await page.render({ canvasContext: canvas.getContext("2d")!, viewport }).promise;
      const { data } = await worker.recognize(canvas, {}, { pdf: true });
      const one = await PDFDocument.load(new Uint8Array(data.pdf!));
      out.addPage((await out.copyPages(one, [0]))[0]);
    }
    return new Blob([new Uint8Array(await out.save())], { type: "application/pdf" });
  } finally { await worker.terminate(); }
}

export default function PdfTools() {
  const [tool, setTool] = useState("compress"), [files, setFiles] = useState<File[]>([]), [secret, setSecret] = useState("");
  const [busy, setBusy] = useState(""), [message, setMessage] = useState(""), [error, setError] = useState("");
  const needs = ["protect", "unlock", "redact"].includes(tool);

  async function go() {
    setBusy("Processing…"); setError(""); setMessage("");
    try {
      if (tool === "ocr") download(await ocr(files[0], setBusy), "searchable.pdf");
      else {
        const body = new FormData();
        files.forEach((f) => body.append("files", f));
        body.append("secret", secret);
        const res = await fetch(`${BASE}/api/v1/pdf/tool/${tool}`, { method: "POST", credentials: "include", body });
        if (!res.ok) { const d = (await res.json().catch(() => null))?.detail; throw new Error(typeof d === "string" ? d : `Processing failed (${res.status}).`); }
        const ext = res.headers.get("content-type")?.includes("zip") ? "zip" : res.headers.get("content-type")?.includes("text") ? "txt" : "pdf";
        download(await res.blob(), `mixaura-${tool}.${ext}`);
      }
      setMessage("Done. Your file was downloaded.");
    } catch (e) { setError((e as Error).message); }
    setBusy("");
  }

  return (
    <section className="mt-6 border-t border-border pt-5">
      <h2 className="font-bold">Security, OCR and optimize</h2>
      <p className="text-sm text-muted">Choose one file, or several to process them in a batch.</p>
      {["Security", "Text", "Optimize"].map((group) => (
        <div key={group} className="mt-3 flex flex-wrap items-center gap-2"><span className="w-20 text-sm text-muted">{group}</span>
          {tools.filter((t) => t[2] === group).map(([id, label]) => <button key={id} aria-pressed={tool === id} onClick={() => { setTool(id); setSecret(""); setError(""); setMessage(""); }} className={`h-10 rounded-[8px] border border-border px-3 text-sm font-semibold ${tool === id ? "btn-grad text-white" : "bg-surface"}`}>{label}</button>)}
        </div>
      ))}
      <div className="card mt-4 max-w-md space-y-3 p-4">
        {help[tool] && <p className="text-sm text-muted">{help[tool]}</p>}
        <input type="file" multiple accept="application/pdf" aria-label="PDF files" className="w-full text-sm" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
        {needs && <input type={tool === "redact" ? "text" : "password"} maxLength={100} value={secret} onChange={(e) => setSecret(e.target.value)} aria-label={tool === "redact" ? "Text to redact" : "Password"} placeholder={tool === "redact" ? "Text to redact" : "Password"} className="w-full" />}
        <button className="btn-grad h-11 w-full rounded-[8px] text-sm font-semibold text-white disabled:opacity-50" disabled={!!busy || !files.length || (needs && !secret)} onClick={() => void go()}>{busy || "Run and download"}</button>
        {error && <p role="alert" className="text-sm text-error">{error}</p>}
        <p role="status" className="text-sm text-link">{message}</p>
      </div>
    </section>
  );
}
