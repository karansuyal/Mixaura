import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { Download, ImagePlus, Save, X } from "lucide-react";
import { Button, Input } from "../components/ui";
import { saveProject } from "../lib/projects";

type Deco = "fireworks" | "diya" | "splash" | "tricolour" | "rays" | "rings";
type Template = { name: string; bg: [string, string]; ink: string; accent: string; deco: Deco; text: [string, string, string] };
export const templates: Template[] = [
  { name: "New Year", bg: ["#0b0d24", "#2b1c5c"], ink: "#ffffff", accent: "#ffd166", deco: "fireworks", text: ["Happy New Year 2027", "Wishing you a bright year ahead", "From all of us at Your Brand"] },
  { name: "Diwali", bg: ["#3a0b2e", "#7a1f1f"], ink: "#fff4d6", accent: "#ffb627", deco: "diya", text: ["Shubh Deepawali", "May your home be full of light", "Your Brand"] },
  { name: "Holi", bg: ["#fffaf3", "#fff0fa"], ink: "#2a1450", accent: "#e8348b", deco: "splash", text: ["Happy Holi", "Colour your day with joy", "Your Brand"] },
  { name: "Republic Day", bg: ["#ffffff", "#f4f6fb"], ink: "#0b2a6f", accent: "#e8761b", deco: "tricolour", text: ["Happy Republic Day", "26 January", "Your Brand"] },
  { name: "Offer", bg: ["#6a52e8", "#3f2bb0"], ink: "#ffffff", accent: "#c9ff5e", deco: "rays", text: ["Flat 40% off", "This weekend only", "Shop now at yourstore.in"] },
  { name: "Restaurant", bg: ["#10231c", "#1d3b2d"], ink: "#f6efe0", accent: "#e9a23b", deco: "rings", text: ["Taste of home", "Fresh thali, served daily", "Call to book a table"] },
];
const sizes = [{ name: "Instagram post", w: 1080, h: 1080 }, { name: "Story", w: 1080, h: 1920 }, { name: "YouTube thumbnail", w: 1280, h: 720 }];
type Box = { x: number; y: number; w: number; h: number };

function decorate(c: CanvasRenderingContext2D, t: Template, w: number, h: number) {
  const u = Math.min(w, h) / 1080;
  const dot = (x: number, y: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  c.save(); c.lineCap = "round";
  if (t.deco === "fireworks") {
    [[0.18, 0.18, 170], [0.82, 0.14, 130], [0.75, 0.8, 90]].forEach(([x, y, r], i) => {
      c.strokeStyle = [t.accent, "#ff7ab6", "#7ee8fa"][i]; c.lineWidth = 5 * u;
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * Math.PI * 2, far = r * u * (k % 2 ? 0.75 : 1);
        c.beginPath(); c.moveTo(x * w + Math.cos(a) * far * 0.45, y * h + Math.sin(a) * far * 0.45);
        c.lineTo(x * w + Math.cos(a) * far, y * h + Math.sin(a) * far); c.stroke();
      }
    });
    for (let i = 0; i < 70; i++) dot(((i * 397) % 1000) / 1000 * w, ((i * 631) % 1000) / 1000 * h, (1 + (i % 3)) * u, "#ffffff99");
  } else if (t.deco === "diya") {
    for (let i = 0; i < 5; i++) {
      const x = w * (0.14 + i * 0.18), y = h - 70 * u;
      const glow = c.createRadialGradient(x, y - 45 * u, 0, x, y - 45 * u, 90 * u);
      glow.addColorStop(0, "#ffb62788"); glow.addColorStop(1, "#ffb62700");
      dot(x, y - 45 * u, 90 * u, glow as unknown as string);
      c.fillStyle = t.ink; c.beginPath(); c.ellipse(x, y - 40 * u, 11 * u, 27 * u, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#d9792b"; c.beginPath(); c.arc(x, y - 8 * u, 50 * u, 0, Math.PI); c.fill();
    }
    for (let i = 0; i < 25; i++) dot((i / 24) * w, (45 + 25 * Math.sin(i)) * u, 9 * u, t.accent);
  } else if (t.deco === "splash") {
    ["#ff3d8b", "#ffc400", "#00b8a9", "#7962f5"].forEach((color, i) => {
      const x = i % 2 ? w : 0, y = i < 2 ? 0 : h;
      for (let k = 0; k < 40; k++) dot(x + Math.cos(k * 2.4) * k * 8 * u, y + Math.sin(k * 2.4) * k * 8 * u, (60 - k) * u * 0.9, color + "99");
    });
  } else if (t.deco === "tricolour") {
    c.fillStyle = "#ff9933"; c.fillRect(0, 0, w, h * 0.12);
    c.fillStyle = "#138808"; c.fillRect(0, h * 0.88, w, h * 0.12);
    c.strokeStyle = "#0b2a6f"; c.lineWidth = 4 * u;
    const x = w / 2, y = h * 0.23, r = 70 * u;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    for (let k = 0; k < 24; k++) { c.moveTo(x, y); c.lineTo(x + Math.cos((k * Math.PI) / 12) * r, y + Math.sin((k * Math.PI) / 12) * r); }
    c.stroke();
  } else if (t.deco === "rays") {
    c.fillStyle = "#ffffff12";
    for (let k = 0; k < 16; k += 2) { c.beginPath(); c.moveTo(w / 2, h / 2); c.arc(w / 2, h / 2, w + h, (k * Math.PI) / 8, ((k + 1) * Math.PI) / 8); c.fill(); }
  } else {
    c.strokeStyle = t.accent; c.lineWidth = 3 * u;
    for (const r of [430, 455, 500]) { c.beginPath(); c.arc(w / 2, h / 2, r * u, 0, Math.PI * 2); c.stroke(); }
  }
  c.restore();
}

function draw(el: HTMLCanvasElement, t: Template, w: number, h: number, text: string[], dy: number[], photo: ImageBitmap | null): Box[] {
  el.width = w; el.height = h;
  const c = el.getContext("2d")!, u = Math.min(w, h) / 1080;
  const bg = c.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, t.bg[0]); bg.addColorStop(1, t.bg[1]);
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  if (photo) {
    const s = Math.max(w / photo.width, h / photo.height);
    c.drawImage(photo, (w - photo.width * s) / 2, (h - photo.height * s) / 2, photo.width * s, photo.height * s);
    c.globalAlpha = 0.72; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
  }
  decorate(c, t, w, h);
  c.textAlign = "center"; c.textBaseline = "middle";
  return text.map((value, i) => {
    let px = [118, 46, 34][i] * u;
    const font = () => { c.font = `${i === 0 ? 700 : 500} ${px}px "Plus Jakarta Sans", sans-serif`; };
    const wrap = () => value.split(/\s+/).reduce<string[]>((lines, word) => {
      const next = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
      if (lines.length && c.measureText(next).width <= w * 0.82) lines[lines.length - 1] = next; else lines.push(word);
      return lines;
    }, []);
    font(); let lines = wrap();
    while (px > 12 && (lines.length > (i ? 2 : 3) || lines.some((l) => c.measureText(l).width > w * 0.86))) { px -= 2; font(); lines = wrap(); }
    const y = h * [0.47, 0.67, 0.8][i] + dy[i], lh = px * 1.18, tall = lines.length * lh;
    c.fillStyle = i === 1 ? t.accent : t.ink;
    lines.forEach((l, n) => c.fillText(l, w / 2, y - tall / 2 + lh * (n + 0.5)));
    return { x: w * 0.07, y: y - tall / 2, w: w * 0.86, h: tall };
  });
}

export function Thumb({ t }: { t: Template }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { void document.fonts.ready.then(() => ref.current && draw(ref.current, t, 1080, 1080, t.text, [0, 0, 0], null)); }, [t]);
  return <canvas ref={ref} className="w-full rounded-[10px]" />;
}

export default function DesignStudio() {
  const [params] = useSearchParams();
  const wanted = templates.find((x) => x.name === params.get("t"));
  const [t, setT] = useState(wanted ?? templates[0]);
  const [text, setText] = useState<string[]>((wanted ?? templates[0]).text);
  const [size, setSize] = useState(sizes[0]);
  const [dy, setDy] = useState([0, 0, 0]);
  const [photo, setPhoto] = useState<ImageBitmap | null>(null);
  const [status, setStatus] = useState<"" | "saving" | "saved">("");
  const [error, setError] = useState("");
  const view = useRef<HTMLCanvasElement>(null);
  const boxes = useRef<Box[]>([]);
  const held = useRef<{ i: number; from: number } | null>(null);

  useEffect(() => { if (wanted) choose(wanted); }, [wanted]);
  useEffect(() => {
    setStatus("");
    const paint = () => { if (view.current) boxes.current = draw(view.current, t, size.w, size.h, text, dy, photo); };
    paint(); void document.fonts.ready.then(paint);
  }, [t, text, size, dy, photo]);

  const pos = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * size.w, y: ((e.clientY - r.top) / r.height) * size.h };
  };
  function choose(next: Template) { setT(next); setText(next.text); setDy([0, 0, 0]); }
  async function upload(file?: File) {
    if (!file) return;
    setError("");
    try {
      if (file.size > 15 * 1024 * 1024) throw new Error();
      setPhoto(await createImageBitmap(file));
    } catch { setError("Choose a JPG, PNG or WebP photo under 15 MB."); }
  }
  function download() {
    view.current!.toBlob((b) => {
      if (!b) return setError("Export failed.");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b); a.download = `mixaura-${t.name.toLowerCase().replace(/ /g, "-")}.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  }
  function save() {
    setStatus("saving"); setError("");
    view.current!.toBlob(async (b) => {
      try { await saveProject(null, `${t.name} design`, b!); setStatus("saved"); }
      catch (e) { setStatus(""); setError(e instanceof Error ? e.message : "Save failed"); }
    }, "image/webp", 0.95);
  }

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Design Studio</h1>
      <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
        {templates.map((x) => (
          <button key={x.name} onClick={() => choose(x)} aria-pressed={x === t} className={`w-28 shrink-0 rounded-[14px] border-2 p-1 text-xs font-medium ${x === t ? "border-link" : "border-transparent"}`}>
            <Thumb t={x} /><span className="mt-1 block">{x.name}</span>
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-error">{error}</p>}
      <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_18rem]">
        <div className="grid min-w-0 place-items-center rounded-[14px] border border-border bg-surface-2 p-4">
          <canvas ref={view} aria-label="Design preview" className="max-h-[60vh] max-w-full cursor-move touch-none rounded-[6px] shadow-2xl"
            onPointerDown={(e) => {
              const p = pos(e), i = boxes.current.findIndex((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
              if (i >= 0) { held.current = { i, from: p.y - dy[i] }; e.currentTarget.setPointerCapture(e.pointerId); }
            }}
            onPointerMove={(e) => { const g = held.current; if (g) { const y = pos(e).y; setDy((d) => d.map((v, i) => (i === g.i ? y - g.from : v))); } }}
            onPointerUp={() => { held.current = null; }} onPointerCancel={() => { held.current = null; }} />
        </div>
        <aside className="h-fit space-y-3 rounded-[14px] border border-border bg-surface p-4 text-sm">
          {["Heading", "Subheading", "Footer"].map((label, i) => (
            <label key={label} className="block">{label}<Input maxLength={80} value={text[i]} onChange={(e) => setText(text.map((v, n) => (n === i ? e.target.value : v)))} /></label>
          ))}
          <p className="text-muted">Drag text on the design to move it up or down.</p>
          <label className="block">Size
            <select className="mt-1 h-11 w-full rounded-[10px] border border-border bg-surface px-3" value={size.name}
              onChange={(e) => { setSize(sizes.find((s) => s.name === e.target.value)!); setDy([0, 0, 0]); }}>
              {sizes.map((s) => <option key={s.name}>{s.name}</option>)}
            </select>
          </label>
          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 font-semibold text-link focus-within:underline"><ImagePlus className="size-4" />Background photo
              <input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            {photo && <button aria-label="Remove photo" onClick={() => setPhoto(null)}><X className="size-4" /></button>}
          </div>
          <Button className="w-full" onClick={download}><Download className="size-4" />Download PNG</Button>
          <Button className="w-full" onClick={save} loading={status === "saving"} disabled={status === "saved"}><Save className="size-4" />{status === "saved" ? "Saved to projects" : "Save to projects"}</Button>
          {status === "saved" && <Link to="/" className="block text-center font-semibold text-link">View projects</Link>}
        </aside>
      </div>
    </>
  );
}
