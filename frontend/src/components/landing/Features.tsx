import { Download, FolderOpen, Layers, LayoutGrid, Sparkles, Undo2, Upload, Wand2 } from "lucide-react";

const features = [
  { icon: LayoutGrid, title: "Four creative studios", text: "Image, product, PDF and design tools sit side by side under one login.", wide: true },
  { icon: Download, title: "Export and download", text: "Save images as PNG, JPG or WebP, and documents as PDF." },
  { icon: FolderOpen, title: "Saved projects", text: "Keep up to 20 image and design projects in your account." },
  { icon: Undo2, title: "Undo and redo", text: "Step back from a change while you edit." },
  { icon: Layers, title: "Templates and layers", text: "Start from a layout, then move, style and reorder each element." },
  { icon: Sparkles, title: "AI workflows", text: "AI image generation and product scenes are planned.", soon: true, wide: true },
];
const steps = [
  { icon: Upload, title: "Choose your studio", text: "Pick the one that fits the job." },
  { icon: Wand2, title: "Create with the tools", text: "Upload a file or start from a template." },
  { icon: Download, title: "Export your work", text: "Download the result and share it anywhere." },
];
const card = "lp-card lp-scroll rounded-2xl border border-border bg-surface p-6";

export default function Features() {
  return (
    <>
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-5">
        <h2 className="text-2xl font-bold sm:text-4xl">What you get</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text, wide, soon }) => (
            <article key={title} className={`${card} ${wide ? "sm:col-span-2" : ""}`}>
              <Icon className="size-6 text-link" />
              <h3 className="mt-4 font-semibold">{title}{soon && <span className="ml-2 rounded-full border border-link px-2 py-0.5 text-xs text-link">Coming soon</span>}</h3>
              <p className="mt-2 text-sm text-muted">{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-5">
        <h2 className="text-2xl font-bold sm:text-4xl">How it works</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className={card}>
              <span className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-xl bg-action text-white"><Icon className="size-5" /></span><span aria-hidden className="text-3xl font-bold text-border">{i + 1}</span></span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
