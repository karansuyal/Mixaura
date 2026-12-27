import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Download } from "lucide-react";

const themes = [
  { name: "Marigold", bg: "#ffb327", ink: "#2a0f4a", pop: "#e8316f" },
  { name: "Rani pink", bg: "#e8316f", ink: "#ffffff", pop: "#ffd84d" },
  { name: "Peacock", bg: "#0b7a75", ink: "#ffffff", pop: "#ffb327" },
  { name: "Indigo", bg: "#2b1d8f", ink: "#ffffff", pop: "#3ee0ac" },
];
const font = '"Bricolage Grotesque", "Baloo 2", sans-serif';

function fit(c: CanvasRenderingContext2D, text: string, y: number, size: number, width = 920) {
  c.font = `800 ${size}px ${font}`;
  const w = c.measureText(text).width;
  if (w > width) c.font = `800 ${Math.floor((size * width) / w)}px ${font}`;
  c.fillText(text, 540, y);
}

export default function PosterDemo() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [shop, setShop] = useState("Sharma General Store");
  const [offer, setOffer] = useState("50% OFF");
  const [theme, setTheme] = useState(themes[0]);

  useEffect(() => {
    let live = true;
    const draw = () => {
      const c = ref.current?.getContext("2d");
      if (!c || !live) return;
      c.fillStyle = theme.bg; c.fillRect(0, 0, 1080, 1350);
      // sunburst behind the offer
      c.save(); c.translate(540, 700); c.fillStyle = "rgba(255,255,255,.13)";
      for (let i = 0; i < 18; i++) {
        c.rotate(Math.PI / 9); c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, -1100); c.lineTo(90, -1100); c.fill();
      }
      c.restore();
      // scalloped awning, like a shop front
      for (let i = 0; i < 9; i++) {
        c.fillStyle = i % 2 ? "#ffffff" : theme.pop;
        c.fillRect(i * 120, 0, 120, 140); c.beginPath(); c.arc(i * 120 + 60, 140, 60, 0, Math.PI); c.fill();
      }
      c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = theme.ink;
      fit(c, shop || "Your shop name", 340, 100);
      fit(c, "Festival sale", 470, 54);
      c.fillStyle = theme.pop; c.beginPath(); c.arc(540, 790, 270, 0, Math.PI * 2); c.fill();
      c.fillStyle = theme.pop === "#e8316f" ? "#ffffff" : "#1c0f3d";
      fit(c, offer || "Your offer", 790, 150, 470);
      c.fillStyle = theme.ink;
      fit(c, "This week only", 1180, 60);
    };
    draw(); // draw at once, then again when the web font arrives
    document.fonts.load(`800 80px ${font}`, shop + offer).then(draw, () => {});
    return () => { live = false; };
  }, [shop, offer, theme]);

  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
    e.currentTarget.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 14}deg`);
  };
  const flat = (e: PointerEvent<HTMLDivElement>) => { e.currentTarget.style.setProperty("--rx", "0deg"); e.currentTarget.style.setProperty("--ry", "0deg"); };
  const download = () => {
    const a = document.createElement("a");
    a.href = ref.current!.toDataURL("image/png"); a.download = "mixaura-poster.png"; a.click();
  };

  return (
    <div className="mx-auto grid w-full max-w-xl items-center gap-6 sm:grid-cols-[1fr_13rem]">
      <div className="lp-tilt mx-auto w-full max-w-sm" onPointerMove={tilt} onPointerLeave={flat}>
        <canvas ref={ref} width={1080} height={1350} role="img" aria-label={`Poster preview for ${shop}: ${offer}`} className="h-auto w-full rounded-2xl" />
      </div>
      <div className="space-y-4 text-left">
        <label className="block text-sm font-semibold">Shop name
          <input value={shop} maxLength={30} onChange={(e) => setShop(e.target.value)} className="mt-1 w-full" />
        </label>
        <label className="block text-sm font-semibold">Offer
          <input value={offer} maxLength={14} onChange={(e) => setOffer(e.target.value)} className="mt-1 w-full" />
        </label>
        <div className="flex gap-2" role="group" aria-label="Poster colour">
          {themes.map((t) => <button key={t.name} type="button" aria-label={t.name} aria-pressed={t === theme} onClick={() => setTheme(t)}
            className="size-11 rounded-full border-2 border-transparent aria-pressed:border-white aria-pressed:scale-110 transition-transform" style={{ background: t.bg }} />)}
        </div>
        <button type="button" onClick={download} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-bold text-[#140d33]"><Download className="size-4" />Download PNG</button>
      </div>
    </div>
  );
}
