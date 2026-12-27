import { Link } from "react-router";
import PosterDemo from "./PosterDemo";

const tools = ["Merge PDF", "हिंदी OCR", "Crop and resize", "Product mockups", "Sign PDF", "Poster layouts", "PDF to Word", "Background cleanup"];

export default function Hero() {
  return (
    <>
      <section className="lp-hero">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-16 sm:px-5 lg:grid-cols-[1fr_1.15fr] lg:py-20">
          <div className="text-center lg:text-left">
            <h1 className="lp-display text-5xl leading-[1.02] font-extrabold xl:text-7xl">Make it here. Post it today.</h1>
            <p className="mx-auto mt-6 max-w-md text-muted sm:text-lg lg:mx-0">Posters, product photos, PDFs and designs in one workspace. Try the poster maker right here, no account needed.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link to="/signup" className="grid h-12 place-items-center rounded-xl bg-action px-6 text-sm font-semibold text-white shadow-lg shadow-action/40 hover:brightness-110">Start creating free</Link>
              <a href="#studios" className="grid h-12 place-items-center rounded-xl border border-border px-6 text-sm font-semibold hover:border-link">See the studios</a>
            </div>
          </div>
          <PosterDemo />
        </div>
      </section>
      <div className="lp-ticker border-y border-border bg-surface-2 py-4" aria-hidden="true">
        <div className="lp-ticker-track">
          {[...tools, ...tools].map((t, i) => <span key={i} className="lp-display px-6 text-xl font-bold whitespace-nowrap">{t}</span>)}
        </div>
      </div>
    </>
  );
}
