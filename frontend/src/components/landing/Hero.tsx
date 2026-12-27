import { Link } from "react-router";
import { Sparkles } from "lucide-react";

const frame = "rounded-xl border border-border bg-surface shadow-2xl shadow-black/40";

export default function Hero() {
  return (
    <section className="lp-hero">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-16 sm:px-5 lg:grid-cols-[1fr_1.1fr] lg:py-24">
        <div className="lp-reveal text-center lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-4 py-1.5 text-xs font-semibold text-link"><Sparkles className="size-3.5 shrink-0" />Your All-in-One Creative Workspace</p>
          <h1 className="mt-6 text-[2.25rem] leading-[1.08] font-bold min-[400px]:text-5xl xl:text-6xl">One Platform. <span className="lp-gradient block">Endless Possibilities.</span></h1>
          <p className="mx-auto mt-5 max-w-lg text-muted sm:text-lg lg:mx-0">Create, design and edit your ideas in one creative workspace. AI tools are coming soon.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <Link to="/signup" className="grid h-12 place-items-center rounded-[10px] bg-action px-6 text-sm font-semibold text-white shadow-lg shadow-action/40 hover:brightness-110">Start Creating Free</Link>
            <a href="#studios" className="grid h-12 place-items-center rounded-[10px] border border-border bg-surface px-6 text-sm font-semibold hover:border-link">Explore Studios</a>
          </div>
        </div>
        <div className="relative pb-10 sm:pr-8">
          <img src="/shots/design.webp" width={1280} height={800} alt="Design Studio canvas editor" className={`h-auto w-full ${frame}`} />
          <img src="/shots/pdf.webp" width={1280} height={800} alt="PDF Studio page organiser" className={`lp-float absolute bottom-0 left-0 h-auto w-[45%] ${frame}`} />
          <img src="/shots/image.webp" width={1280} height={800} alt="Image Studio editor" className={`lp-float absolute right-0 bottom-2 h-auto w-[40%] ${frame}`} />
        </div>
      </div>
    </section>
  );
}
