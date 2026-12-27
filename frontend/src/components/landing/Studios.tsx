import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { studios } from "../../lib/studios";

const details: Record<string, { about: string; features: string[] }> = {
  image: { about: "Edit photos in your browser.", features: ["Crop, resize and rotate", "Text and filters", "AI generation: coming soon"] },
  product: { about: "E-commerce creatives from your product photos.", features: ["Plain background removal", "Mockups and size presets", "AI scenes: coming soon"] },
  pdf: { about: "Everyday document workflows.", features: ["Merge, split and reorder", "Convert, sign and redact", "OCR for scans"] },
  design: { about: "Layered canvas editor for posts and posters.", features: ["Templates and pages", "Text, shapes and layers", "PNG and PDF export"] },
};

export default function Studios() {
  return (
    <section id="studios" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-5">
      <h2 className="text-2xl font-bold sm:text-4xl">Four studios, one account</h2>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {studios.map(({ id, name, shot, color, icon: Icon }) => (
          <Link key={id} id={`studio-${id}`} to="/signup" className="lp-card group scroll-mt-20 overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="aspect-[16/9] overflow-hidden bg-surface-2">
              <img src={shot} alt={id === "product" ? "Sample product artwork" : `${name} preview`} loading="lazy" className={`size-full ${id === "product" ? "object-contain p-4" : "object-cover object-top"} transition-transform duration-500 group-hover:scale-105`} />
            </div>
            <div className="p-5">
              <h3 className="flex items-center gap-3 text-lg font-semibold"><span className="grid size-9 place-items-center rounded-lg text-white" style={{ background: color }}><Icon className="size-4" /></span>{name}</h3>
              <p className="mt-3 text-sm text-muted">{details[id].about}</p>
              <ul className="mt-3 flex flex-wrap gap-2 text-xs">{details[id].features.map((f) => <li key={f} className="rounded-full border border-border px-3 py-1">{f}</li>)}</ul>
              <span className="mt-5 flex items-center gap-2 text-sm font-semibold text-link">Open Studio<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
