import { Link } from "react-router";
import PosterDemo from "./PosterDemo";

const tools = ["Merge PDF", "हिंदी OCR", "Crop and resize", "Product mockups", "Sign PDF", "Poster layouts", "PDF to Word", "Background cleanup"];

export default function Hero() {
  return (
    <>
      <section className="lp-hero">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-20 sm:px-5 lg:grid-cols-[1fr_1.1fr] lg:py-24">
          <div className="text-center lg:text-left">
            <p className="text-xs font-semibold tracking-widest text-link">YOUR ALL-IN-ONE AI CREATIVE WORKSPACE</p>
            <h1 className="lp-display mt-4 text-[2.5rem] leading-[1.05] font-extrabold sm:text-6xl">One Platform. <span className="lp-grad block">Endless Possibilities.</span></h1>
            <p className="mx-auto mt-6 max-w-md text-muted sm:text-lg lg:mx-0">Everything you need to create, design, edit and bring your ideas to life — powered by AI, all in one creative workspace.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link to="/signup" className="grid h-12 place-items-center rounded-xl bg-action px-6 text-sm font-semibold text-white shadow-lg shadow-action/40 hover:brightness-110">Start Creating Free</Link>
              <a href="#studios" className="grid h-12 place-items-center rounded-xl border border-border px-6 text-sm font-semibold hover:border-link">Explore Studios</a>
            </div>
          </div>
          <div className="relative pb-[18%]">
            <img src="/shots/design.webp" alt="Mixaura Design Studio canvas" width={1280} height={800} fetchPriority="high" className="lp-shot ml-auto !w-[86%]" />
            <img src="/shots/image.webp" alt="Mixaura Image Studio editor" width={1280} height={800} className="lp-shot lp-float absolute bottom-0 left-0 !w-[58%]" />
            <img src="/shots/pdf.webp" alt="Mixaura PDF Studio editor" width={1280} height={800} className="lp-shot lp-float absolute right-0 bottom-[4%] !w-[40%] [animation-delay:-3s]" />
          </div>
        </div>
      </section>
      <section aria-labelledby="try" className="mx-auto max-w-3xl px-4 pt-20 pb-16 text-center sm:px-5">
        <h2 id="try" className="text-3xl font-extrabold sm:text-5xl">Try the poster maker</h2>
        <p className="mt-3 mb-8 text-muted">No account needed.</p>
        <PosterDemo />
      </section>
      <div className="lp-ticker border-y border-border bg-surface-2 py-4" aria-hidden="true">
        <section aria-labelledby="try" className="mx-auto max-w-3xl px-4 pt-20 pb-16 text-center sm:px-5">
        <h2 id="try" className="text-3xl font-extrabold sm:text-5xl">Try the poster maker</h2>
        <p className="mt-3 mb-8 text-muted">No account needed.</p>
        <PosterDemo />
      </section>
      <div className="lp-ticker-track">
          {[...tools, ...tools].map((t, i) => <span key={i} className="lp-display px-6 text-xl font-bold whitespace-nowrap">{t}</span>)}
        </div>
      </div>
    </>
  );
}
