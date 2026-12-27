import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ImageUp, Pause, Play, RotateCcw } from "lucide-react";
import { Bottle, Festival, Lake } from "./Scenes";

const demos = [
  { name: "Landscape", Art: Lake },
  { name: "Product shot", Art: Bottle },
  { name: "Festival poster", Art: Festival },
];
const start = { brightness: 105, contrast: 112, saturate: 120 };

export default function Showcase() {
  const [demo, setDemo] = useState(0);
  const [photo, setPhoto] = useState("");
  const [error, setError] = useState("");
  const [split, setSplit] = useState(50);
  const [edit, setEdit] = useState(start);
  const [playing, setPlaying] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [visible, setVisible] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const { Art } = demos[demo];
  const stop = () => setPlaying(false);

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    seen.observe(stage.current!);
    return () => seen.disconnect();
  }, []);

  // Auto-play: the handle sweeps across to reveal "After", rests, then the next sample slides in.
  useEffect(() => {
    if (!playing || !visible || photo) return;
    let frame = 0, begun = 0;
    const tick = (now: number) => {
      begun ||= now;
      const t = (now - begun) / 3200;
      const k = Math.min(1, Math.max(0, t));
      setSplit(100 * (1 - k * k * (3 - 2 * k)));
      if (t < 1.4) frame = requestAnimationFrame(tick);
      else { setSplit(100); setDemo((d) => (d + 1) % demos.length); }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, visible, photo, demo]);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  const upload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Choose an image file, such as a JPG or PNG.");
    setError(""); stop(); setSplit(50); setPhoto(URL.createObjectURL(file));
  };
  const picture = (side: string) => photo
    ? <img src={photo} alt="" onError={() => { setPhoto(""); setError("That photo couldn’t be opened. Try a JPG or PNG."); }} className="size-full object-contain" />
    : <Art p={side} />;
  const after = `brightness(${edit.brightness}%) contrast(${edit.contrast}%) saturate(${edit.saturate}%)`;
  // With your own photo the left side is the untouched original; the samples start dulled.
  const before = photo ? "none" : "brightness(72%) contrast(70%) saturate(30%) blur(1px)";
  const tab = "h-11 rounded-xl px-4 text-sm font-bold border border-border bg-surface aria-pressed:bg-action";

  return (
    <section id="showcase" className="mx-auto max-w-5xl scroll-mt-24 px-4 py-24 sm:px-5">
      <h2 className="text-center text-4xl font-extrabold sm:text-6xl">See the difference</h2>
      <p className="mt-3 text-center text-muted">Drag the handle, or try your own photo. It stays on your device.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {demos.map((d, i) => <button key={d.name} type="button" aria-pressed={!photo && i === demo} onClick={() => { stop(); setSplit(50); setDemo(i); setPhoto(""); setError(""); }} className={tab}>{d.name}</button>)}
        <label className="flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#140d33] has-focus-visible:outline-2 has-focus-visible:outline-link">
          <ImageUp className="size-4" />Use your photo<input type="file" accept="image/*" onChange={upload} className="sr-only" />
        </label>
        {!photo && <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause slideshow" : "Play slideshow"} className="grid size-11 place-items-center rounded-xl border border-border bg-surface">{playing ? <Pause className="size-4" /> : <Play className="size-4" />}</button>}
      </div>
      {error && <p role="alert" className="mt-3 text-center text-sm text-[#ffb327]">{error}</p>}
      <div ref={stage} className="relative mt-6 aspect-[4/3] overflow-hidden rounded-[2rem] bg-black shadow-2xl shadow-black/50 has-focus-visible:outline-2 has-focus-visible:outline-link sm:aspect-[25/16]">
        <div key={photo || demo} className="lp-slide absolute inset-0" style={{ filter: after }}>{picture("a")}</div>
        <div aria-hidden className="absolute inset-0 overflow-hidden bg-black" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}><div key={photo || demo} className="lp-slide size-full" style={{ filter: before }}>{picture("b")}</div></div>
        <span className="absolute top-4 left-4 rounded-lg bg-black/70 px-3 py-1 text-xs font-bold">Before</span>
        <span className="absolute top-4 right-4 rounded-lg bg-black/70 px-3 py-1 text-xs font-bold">After</span>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white" style={{ left: `${split}%` }}><span className="absolute top-1/2 left-1/2 grid size-12 -translate-1/2 place-items-center rounded-full bg-white text-lg font-bold text-black shadow-xl">↔</span></div>
        <input type="range" min={0} max={100} value={split} onPointerDown={stop} onChange={(e) => { stop(); setSplit(+e.target.value); }} aria-label="Before and after comparison" className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0" />
      </div>
      <div className="mt-6 grid gap-4 rounded-2xl border border-border bg-surface p-5 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
        {(["brightness", "contrast", "saturate"] as const).map((key) => (
          <label key={key} className="text-sm font-semibold">
            <span className="flex justify-between"><span>{key === "saturate" ? "Colour" : key === "contrast" ? "Contrast" : "Brightness"}</span><span className="text-muted">{edit[key]}%</span></span>
            <input type="range" min={50} max={180} value={edit[key]} onChange={(e) => setEdit({ ...edit, [key]: +e.target.value })} className="mt-2 w-full" />
          </label>
        ))}
        <button type="button" onClick={() => setEdit(start)} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-bold"><RotateCcw className="size-4" />Reset</button>
      </div>
      <p className="mt-3 text-center text-xs text-muted">Sample artwork with a simulated “before”, not user results.</p>
    </section>
  );
}
