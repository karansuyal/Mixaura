import { Link } from "react-router";
import { mockups } from "./Mockups";
import { studios } from "../../lib/studios";

const info: Record<string, { accent: string; line: string; tools: string[]; shot?: string }> = {
  image: { accent: "#a99aff", shot: "/shots/image.webp", line: "Fix a photo in your browser.", tools: ["Crop", "Resize", "Rotate", "Text", "Filters"] },
  product: { accent: "#e5b56b", line: "Turn a phone photo into a listing.", tools: ["Plain background removal", "Mockups", "Marketplace sizes"] },
  pdf: { accent: "#ee8f9f", shot: "/shots/pdf.webp", line: "Do the paperwork without extra apps.", tools: ["Merge", "Split", "Sign", "Redact", "OCR"] },
  design: { accent: "#6fd0c4", shot: "/shots/design.webp", line: "Build posters and posts in layers.", tools: ["Templates", "Layers", "Pages", "PNG and PDF export"] },
};

export default function Studios() {
  return (
    <section id="studios" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-5">
      <h2 className="text-4xl font-extrabold sm:text-5xl">Four studios, one account</h2>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {studios.map(({ id, name, icon: Icon }) => {
          const s = info[id];
          const Mock = mockups[id];
          return (
            <article key={id} id={`studio-${id}`} className="lp-card lp-reveal flex scroll-mt-24 flex-col p-5 sm:p-7">
              {s.shot ? (
                <img src={s.shot} alt={`${name} screen`} width={1280} height={800} loading="lazy" className="lp-shot" />
              ) : (
                <div role="img" aria-label={`Illustration of ${name}`} className="lp-shot @container aspect-[16/10] overflow-hidden"><div aria-hidden className="size-full"><Mock /></div></div>
              )}
              <h3 className="lp-display mt-6 flex items-center gap-3 text-2xl font-extrabold"><Icon aria-hidden className="size-6" style={{ color: s.accent }} />{name}</h3>
              <p className="mt-2 text-muted">{s.line}</p>
              <ul className="mt-4 mb-6 flex flex-wrap gap-2 text-xs">{s.tools.map((t) => <li key={t} className="rounded-full border border-border px-3 py-1">{t}</li>)}</ul>
              <Link to={`/studio/${id}`} className="mt-auto inline-flex h-11 items-center self-start rounded-xl bg-action px-5 text-sm font-semibold text-white hover:brightness-110">Open {name}</Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
