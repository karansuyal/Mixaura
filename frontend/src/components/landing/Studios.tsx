import { Link } from "react-router";
import { mockups } from "./Mockups";
import { studios } from "../../lib/studios";

const info: Record<string, { bg: string; ink: string; line: string; tools: string[] }> = {
  image: { bg: "#6a52e8", ink: "#ffffff", line: "Fix a photo in your browser.", tools: ["Crop", "Resize", "Rotate", "Text", "Filters"] },
  product: { bg: "#ffb327", ink: "#2a0f4a", line: "Turn a phone photo into a listing.", tools: ["Plain background removal", "Mockups", "Marketplace sizes"] },
  pdf: { bg: "#e8316f", ink: "#ffffff", line: "Do the paperwork without extra apps.", tools: ["Merge", "Split", "Sign", "Redact", "OCR"] },
  design: { bg: "#0b7a75", ink: "#ffffff", line: "Build posters and posts in layers.", tools: ["Templates", "Layers", "Pages", "PNG and PDF export"] },
};

// Each card sticks under the navbar and the next one slides over it.
export default function Studios() {
  return (
    <section id="studios" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-5">
      <h2 className="text-4xl font-extrabold sm:text-6xl">Four studios, one account</h2>
      <div className="mt-10 space-y-8">
        {studios.map(({ id, name, icon: Icon }, i) => {
          const s = info[id];
          const Mock = mockups[id];
          return (
            <article key={id} id={`studio-${id}`} className="lp-stack grid scroll-mt-24 origin-top gap-6 overflow-hidden rounded-[2rem] p-6 sm:p-10 lg:grid-cols-[1fr_1.25fr] lg:items-center"
              style={{ background: s.bg, color: s.ink, top: `${5 + i * 1.25}rem` }}>
              <div>
                <Icon className="size-10" />
                <h3 className="lp-display mt-5 text-3xl font-extrabold sm:text-5xl">{name}</h3>
                <p className="mt-3 text-lg">{s.line}</p>
                <ul className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">{s.tools.map((t) => <li key={t} className="rounded-full border-2 border-current px-3 py-1">{t}</li>)}</ul>
                <Link to={`/studio/${id}`} className="mt-7 inline-flex h-12 items-center rounded-xl px-6 text-sm font-bold" style={{ background: s.ink, color: s.bg }}>Open {name}</Link>
              </div>
              <div role="img" aria-label={`Illustration of ${name}`} className="@container aspect-[16/11] w-full overflow-hidden rounded-2xl shadow-2xl shadow-black/40"><div aria-hidden className="size-full"><Mock /></div></div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
