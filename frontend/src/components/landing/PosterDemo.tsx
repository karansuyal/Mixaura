import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Download } from "lucide-react";

const themes = [
  { name: "Marigold", bg: "#ffb327", ink: "#2a0f4a", pop: "#e8316f" },
  { name: "Rani pink", bg: "#e8316f", ink: "#ffffff", pop: "#ffd84d" },
  { name: "Peacock", bg: "#0b7a75", ink: "#ffffff", pop: "#ffb327" },
  { name: "Indigo", bg: "#2b1d8f", ink: "#ffffff", pop: "#3ee0ac" },
];
const kinds = {
  Shop: { en: ["Sharma General Store", "50% OFF", "Festival sale", "This week only"], hi: ["शर्मा जनरल स्टोर", "50% छूट", "त्योहार सेल", "सिर्फ़ इस हफ़्ते"] },
  Coaching: { en: ["Bright Future Classes", "OPEN", "Admissions 2027", "Book a free demo class"], hi: ["ब्राइट फ्यूचर क्लासेस", "प्रवेश शुरू", "सत्र 2027", "मुफ़्त डेमो क्लास"] },
  Food: { en: ["Anand Sweets", "₹99", "Special thali", "Order today"], hi: ["आनंद स्वीट्स", "₹99", "स्पेशल थाली", "आज ही ऑर्डर करें"] },
};
type Kind = keyof typeof kinds;
const sizes = { Post: 1350, Status: 1920 };
const font = '"Bricolage Grotesque", "Baloo 2", sans-serif';

function fit(c: CanvasRenderingContext2D, text: string, y: number, size: number, width = 920) {
  c.font = `800 ${size}px ${font}`;
  const w = c.measureText(text).width;
  if (w > width) c.font = `800 ${Math.floor((size * width) / w)}px ${font}`;
  c.fillText(text, 540, y);
}

export default function PosterDemo() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [kind, setKind] = useState<Kind>("Shop");
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [size, setSize] = useState<keyof typeof sizes>("Post");
  const [shop, setShop] = useState(kinds.Shop.en[0]);
  const [offer, setOffer] = useState(kinds.Shop.en[1]);
  const [, , tag, foot] = kinds[kind][lang];
  const height = sizes[size];
  const load = (k: Kind, l: "en" | "hi") => { setKind(k); setLang(l); setShop(kinds[k][l][0]); setOffer(kinds[k][l][1]); };
  const [theme, setTheme] = useState(themes[0]);

  useEffect(() => {
    let live = true;
    const draw = () => {
      const c = ref.current?.getContext("2d");
      if (!c || !live) return;
      c.fillStyle = theme.bg; c.fillRect(0, 0, 1080, height);
      const mid = height / 2 + 115;
      // sunburst behind the offer
      c.save(); c.translate(540, mid - 90); c.fillStyle = "rgba(255,255,255,.13)";
      for (let i = 0; i < 18; i++) {
        c.rotate(Math.PI / 9); c.beginPath(); c.moveTo(0, 0); c.lineTo(-130, -1600); c.lineTo(130, -1600); c.fill();
      }
      c.restore();
      // scalloped awning, like a shop front
      for (let i = 0; i < 9; i++) {
        c.fillStyle = i % 2 ? "#ffffff" : theme.pop;
        c.fillRect(i * 120, 0, 120, 140); c.beginPath(); c.arc(i * 120 + 60, 140, 60, 0, Math.PI); c.fill();
      }
      c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = theme.ink;
      fit(c, shop || "Your shop name", mid - 450, 100);
      fit(c, tag, mid - 320, 54);
      c.fillStyle = theme.pop; c.beginPath(); c.arc(540, mid, 270, 0, Math.PI * 2); c.fill();
      c.fillStyle = theme.pop === "#e8316f" ? "#ffffff" : "#1c0f3d";
      fit(c, offer || "Your offer", mid, 150, 470);
      c.fillStyle = theme.ink;
      fit(c, foot, mid + 390, 60);
    };
    draw(); // draw at once, then again when the web font arrives
    document.fonts.load(`800 80px ${font}`, shop + offer + tag + foot).then(draw, () => {});
    return () => { live = false; };
  }, [shop, offer, theme, tag, foot, height]);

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
      <div className={`lp-tilt mx-auto w-full ${size === "Post" ? "max-w-sm" : "max-w-[17rem]"}`} onPointerMove={tilt} onPointerLeave={flat}>
        <canvas ref={ref} width={1080} height={height} role="img" aria-label={`Poster preview for ${shop}: ${offer}`} className="h-auto w-full rounded-2xl" />
      </div>
      <div className="space-y-4 text-left">
        {([["Poster type", Object.keys(kinds), kind, (v: string) => load(v as Kind, lang)],
          ["Language", ["English", "हिंदी"], lang === "en" ? "English" : "हिंदी", (v: string) => load(kind, v === "English" ? "en" : "hi")],
          ["Size", Object.keys(sizes), size, (v: string) => setSize(v as keyof typeof sizes)]] as const).map(([label, options, value, pick]) => (
          <div key={label} role="group" aria-label={label} className="flex gap-1 rounded-xl bg-surface-2 p-1">
            {options.map((o) => <button key={o} type="button" aria-pressed={o === value} onClick={() => pick(o)} className="flex-1 rounded-lg px-1 py-2 text-xs font-bold aria-pressed:bg-action">{o}</button>)}
          </div>
        ))}
        <label className="block text-sm font-semibold">Name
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
