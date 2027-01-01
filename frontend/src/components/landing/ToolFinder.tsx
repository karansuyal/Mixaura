import { useState } from "react";
import { Link } from "react-router";
import { Search } from "lucide-react";
import { studios } from "../../lib/studios";

const tools: Record<string, string[]> = {
  image: ["Crop photo", "Resize photo", "Rotate and flip", "Photo filters", "Add text to photo"],
  product: ["Plain background removal", "Product mockups", "Marketplace sizes", "Batch ZIP export"],
  pdf: ["Merge PDF", "Split PDF", "Sign PDF", "Compress PDF", "PDF password", "Redact PDF", "PDF to Word", "PDF to Excel", "PDF to JPG", "OCR for scans", "Watermark"],
  design: ["Poster templates", "Layers", "Multiple pages", "Transparent PNG", "Export as PDF"],
};
const all = studios.flatMap((s) => tools[s.id].map((tool) => ({ tool, studio: s })));
const popular = ["merge", "resize", "word", "poster"];

export default function ToolFinder() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const found = q ? all.filter((t) => `${t.tool} ${t.studio.name}`.toLowerCase().includes(q)) : all;
  return (
    <section id="tools" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-24 sm:px-5">
      <h2 className="text-center text-4xl font-extrabold sm:text-6xl">What do you need to do?</h2>
      <label className="relative mx-auto mt-8 block max-w-2xl">
        <span className="sr-only">Search tools</span>
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-muted" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try “merge” or “resize”" className="h-16 w-full !rounded-2xl !pl-14 text-lg" />
      </label>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {popular.map((p) => <button key={p} type="button" aria-pressed={q === p} onClick={() => setQuery(q === p ? "" : p)} className="rounded-full border border-border px-4 py-2 text-sm font-semibold aria-pressed:bg-action">{p}</button>)}
      </div>
      <p role="status" className="sr-only">{found.length} tools found</p>
      <ul className="mt-8 flex min-h-48 flex-wrap content-start justify-center gap-3">
        {found.map(({ tool, studio: { id, icon: Icon, color, name } }) => (
          <li key={tool}>
            <Link to={`/studio/${id}`} title={name} className="lp-chip flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold">
              <Icon aria-hidden className="size-4" style={{ color }} />{tool}
            </Link>
          </li>
        ))}
        {!found.length && <li className="text-muted">No tool matches “{query}”. Try a shorter word.</li>}
      </ul>
    </section>
  );
}
