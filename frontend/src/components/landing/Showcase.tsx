import { useState } from "react";
import { Mountain, Poster, Sneaker } from "../Art";

const demos = [
  { name: "Photo adjustments", Art: Mountain },
  { name: "Product lighting", Art: Sneaker },
  { name: "Poster colours", Art: Poster },
];

export default function Showcase() {
  const [demo, setDemo] = useState(demos[0]);
  const [split, setSplit] = useState(50);
  const { Art } = demo;
  return (
    <section id="showcase" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-24 sm:px-5">
      <h2 className="text-center text-4xl font-extrabold sm:text-6xl">See the difference</h2>
      <p className="mt-2 text-center text-sm text-muted">Demonstration artwork with a simulated filter, not user results.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {demos.map((d) => <button key={d.name} type="button" aria-pressed={d === demo} onClick={() => setDemo(d)} className={`h-11 rounded-[10px] px-4 text-sm font-semibold ${d === demo ? "bg-action text-white" : "border border-border bg-surface"}`}>{d.name}</button>)}
      </div>
      <div className="relative mt-6 aspect-[16/11] overflow-hidden rounded-[2rem] border-8 border-[#e8316f] has-focus-visible:outline-2 has-focus-visible:outline-link">
        <Art className="absolute inset-0 size-full" />
        <div aria-hidden className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          <Art className="size-full brightness-75 contrast-75 grayscale-[70%]" />
        </div>
        <span className="absolute top-3 left-3 rounded-md bg-black/70 px-2 py-1 text-xs font-semibold">Before</span>
        <span className="absolute top-3 right-3 rounded-md bg-black/70 px-2 py-1 text-xs font-semibold">After</span>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white" style={{ left: `${split}%` }}><span className="absolute top-1/2 left-1/2 grid size-10 -translate-1/2 place-items-center rounded-full bg-white font-bold text-black">↔</span></div>
        <input type="range" min={0} max={100} value={split} onChange={(e) => setSplit(+e.target.value)} aria-label="Before and after comparison" className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0" />
      </div>
    </section>
  );
}
