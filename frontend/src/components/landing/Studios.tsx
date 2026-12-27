import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { studios } from "../../lib/studios";

const details: Record<string, string> = {
  image: "Crop, resize, rotate, add text and apply filters in your browser.",
  product: "Clean plain backgrounds, place mockups and size photos for marketplaces.",
  pdf: "Merge, split, reorder, convert, sign, redact and read scans with OCR.",
  design: "Layers, templates and multiple pages. Export as PNG or PDF.",
};

export default function Studios() {
  const [active, setActive] = useState(studios[0].id);
  const rows = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    // The studio crossing the middle of the screen becomes the one on show.
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.id!);
    }, { rootMargin: "-50% 0px -50% 0px" });
    rows.current.forEach((r) => r && seen.observe(r));
    return () => seen.disconnect();
  }, []);
  const current = studios.find((s) => s.id === active)!;
  return (
    <section id="studios" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-5">
      <h2 className="lp-display max-w-xl text-4xl font-extrabold sm:text-5xl">Four studios, one account</h2>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1.3fr]">
        <div>
          {studios.map(({ id, name, shot, color, icon: Icon }, i) => (
            <article key={id} id={`studio-${id}`} data-id={id} ref={(el) => { rows.current[i] = el; }}
              className={`flex scroll-mt-24 flex-col justify-center border-l-4 py-8 pl-5 transition-opacity lg:min-h-[55vh] ${active === id ? "" : "lg:opacity-40"}`} style={{ borderColor: color }}>
              <Icon className="size-8" style={{ color }} />
              <h3 className="lp-display mt-4 text-3xl font-bold">{name}</h3>
              <p className="mt-3 max-w-sm text-muted">{details[id]}</p>
              <img src={shot} alt={`${name} preview`} loading="lazy" className="mt-5 aspect-[16/10] w-full rounded-xl object-cover object-top lg:hidden" />
              <Link to="/signup" className="mt-5 self-start text-sm font-semibold text-link underline underline-offset-4">Open {name}</Link>
            </article>
          ))}
        </div>
        <div className="hidden lg:block">
          <div className="sticky top-28 rounded-3xl p-4 transition-colors duration-500" style={{ background: current.color }}>
            <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-surface">
              {studios.map((s) => <img key={s.id} src={s.shot} alt="" loading="lazy"
                className={`absolute inset-0 size-full transition-all duration-500 ${s.id === "product" ? "object-contain p-8" : "object-cover object-top"} ${s.id === active ? "opacity-100 scale-100" : "opacity-0 scale-105"}`} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
