import pages from "../lib/tools.json";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft, Combine, Copy, Droplets, Eraser, FileCheck2, FileImage, FileKey, FileMinus, FileOutput, FilePlus, FileSearch, FileSpreadsheet, FileText, FormInput, GitCompare, Image, Layers, ListOrdered, Lock, LockOpen, PenLine, Presentation, RotateCw, ScanText, Scissors, Shapes, Shrink, Wrench } from "lucide-react";
import PdfStudio from "./PdfStudio";
import PdfTools from "../components/PdfTools";

// [id, name, description, icon]
const groups = [
  { title: "Organize PDF", color: "#7962f5", items: [["merge", "Merge PDF", "Join files into one", Combine], ["split", "Split PDF", "Cut into smaller files", Scissors], ["extract", "Extract pages", "Save only chosen pages", FileOutput], ["delete", "Delete pages", "Remove pages you don’t need", FileMinus], ["reorder", "Reorder pages", "Change the page order", ListOrdered], ["rotate", "Rotate pages", "Turn pages the right way", RotateCw], ["duplicate", "Duplicate pages", "Copy pages in place", Copy], ["insert", "Insert pages", "Add files or blank pages", FilePlus]] },
  { title: "Edit PDF", color: "#14968a", items: [["annotate", "Annotate", "Text, images, highlight and shapes", Shapes], ["watermark", "Watermark and numbers", "Header, footer and page numbers", Droplets], ["sign", "Sign PDF", "Draw your signature", PenLine], ["form", "Fillable form", "Add text fields", FormInput]] },
  { title: "Convert PDF", color: "#d98a1f", items: [["docx", "PDF to Word", "Get the text in a Word file", FileText], ["xlsx", "PDF to Excel", "Bordered tables to sheets", FileSpreadsheet], ["pptx", "PDF to PowerPoint", "Each page as a slide picture", Presentation], ["jpg", "PDF to JPG", "One image per page", FileImage], ["png", "PDF to PNG", "Sharp page images", Image], ["images", "Image to PDF", "JPG and PNG into a PDF", FileCheck2]] },
  { title: "Security and text", color: "#e05252", items: [["protect", "Protect PDF", "Add a password", Lock], ["unlock", "Unlock PDF", "Remove a password you know", LockOpen], ["redact", "Redact", "Permanently black out text", Eraser], ["clean", "Remove metadata", "Strip author and file details", FileKey], ["ocr", "OCR", "Make scans searchable", ScanText], ["text", "Extract text", "Save the text as a file", FileSearch]] },
  { title: "Optimize PDF", color: "#3b7de0", items: [["compress", "Compress PDF", "Make the file smaller", Shrink], ["flatten", "Flatten PDF", "Lock forms and annotations", Layers], ["repair", "Repair PDF", "Fix minor file damage", Wrench], ["compare", "Compare PDFs", "See text differences", GitCompare]] },
] as const;
const standalone = ["protect", "unlock", "redact", "clean", "ocr", "text", "compress", "flatten", "repair", "compare"];

export default function PdfHub({ tool }: { tool?: string }) {
  const [params] = useSearchParams();
  const group = groups.find((g) => g.items.some((i) => i[0] === (tool ?? params.get("tool"))));
  const item = group?.items.find((i) => i[0] === (tool ?? params.get("tool")));

  if (group && item) {
    const [id, name, about, Icon] = item;
    return (
      <>
        <Link to="/studio/pdf" className="inline-flex items-center gap-2 text-sm font-semibold text-link"><ArrowLeft className="size-4" />All PDF tools</Link>
        <div className="my-4 flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl text-white" style={{ background: `linear-gradient(135deg, ${group.color}, color-mix(in srgb, ${group.color} 55%, #160f5c))` }}><Icon className="size-7" /></span>
          <div><h1 className="text-2xl font-bold">{name}</h1><p className="text-muted">{about}</p></div>
        </div>
        <div className="studio">{standalone.includes(id) ? <PdfTools key={id} tool={id} /> : <PdfStudio key={id} focus={id} />}</div>
      </>
    );
  }

  return (
    <div className="space-y-9">
      <header><h1 className="text-3xl font-bold">PDF Studio</h1><p className="mt-1 text-muted">Pick what you want to do.</p></header>
      {groups.map((g) => (
        <section key={g.title}>
          <h2 className="mb-3 text-lg font-bold">{g.title}</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {g.items.map(([id, name, about, Icon]) => (
              <Link key={id} to={pages.find((p) => p.studio === "pdf" && p.tool === id)?.slug.replace(/^/, "/") ?? `/studio/pdf?tool=${id}`} className="card p-5 text-center">
                <span className="mx-auto grid size-15 place-items-center rounded-2xl text-white" style={{ background: `linear-gradient(135deg, ${g.color}, color-mix(in srgb, ${g.color} 55%, #160f5c))` }}><Icon className="size-7" /></span>
                <h3 className="mt-4 font-bold">{name}</h3><p className="mt-1 text-sm text-muted">{about}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
