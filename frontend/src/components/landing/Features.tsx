import { useState } from "react";
import { Download, LayoutGrid, RotateCw, Undo2, Wrench } from "lucide-react";

const colours = ["#6a52e8", "#7962f5", "#a99aff", "#33365a"];
const pages = ["#6a52e8", "#7962f5", "#a99aff"];
const icons = [LayoutGrid, Wrench, Download];
const facts = [["20", "saved projects in your account"], ["50 MB", "PDF uploads, up to 200 pages"], ["3", "image formats: PNG, JPG, WebP"]];
const steps = [["Choose your studio", "Pick the one that fits the job."], ["Create with the tools", "Upload a file or start from a template."], ["Export your work", "Download it and share it anywhere."]];

export default function Features() {
  const [history, setHistory] = useState([colours[0]]);
  const [turns, setTurns] = useState([0, 0, 0]);
  const colour = history[history.length - 1];
  return (
    <>
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-5">
        <h2 className="text-4xl font-extrabold sm:text-6xl">Don't just read. Try it.</h2>
        <div className="mt-10 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <article className="lp-card p-6 sm:p-8">
            <h3 className="lp-display text-2xl font-bold">Undo any change</h3>
            <p className="mt-2 text-muted">Pick a few colours, then step back.</p>
            <div aria-hidden className="mt-6 grid h-40 place-items-center rounded-2xl transition-colors duration-300" style={{ background: colour }}><span className="lp-display text-4xl font-extrabold text-white drop-shadow-md">Your design</span></div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {colours.map((c, i) => <button key={c} type="button" aria-label={["Deep violet", "Violet", "Lavender", "Navy"][i]} onClick={() => c !== colour && setHistory([...history, c])} className="size-11 rounded-full border-2 border-white/40" style={{ background: c }} />)}
              <button type="button" disabled={history.length === 1} onClick={() => setHistory(history.slice(0, -1))} className="ml-auto flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-bold disabled:opacity-40"><Undo2 className="size-4" />Undo</button>
            </div>
          </article>
          <article className="lp-card p-6 sm:p-8">
            <h3 className="lp-display text-2xl font-bold">Turn PDF pages</h3>
            <p className="mt-2 text-muted">Click a page to rotate it.</p>
            <div className="mt-6 flex h-40 items-center justify-center gap-4 rounded-2xl bg-surface-2">
              {pages.map((c, i) => (
                <button key={c} type="button" aria-label={`Rotate page ${i + 1}`} onClick={() => setTurns(turns.map((t, n) => (n === i ? t + 90 : t)))}
                  className="h-28 w-20 rounded-lg bg-white p-2 text-left shadow-lg transition-transform duration-300" style={{ transform: `rotate(${turns[i]}deg)` }}>
                  <span className="block h-3 rounded" style={{ background: c }} />
                  {[1, 2, 3, 4].map((n) => <span key={n} className="mt-2 block h-1.5 rounded bg-black/15" />)}
                </button>
              ))}
            </div>
            <p className="mt-5 flex h-11 items-center gap-2 text-sm text-muted"><RotateCw className="size-4" />The PDF Studio can also merge, split and reorder.</p>
          </article>
        </div>
        <dl className="mt-5 grid gap-5 sm:grid-cols-3">
          {facts.map(([n, t]) => <div key={n} className="lp-card flex flex-col p-6"><dt className="order-2 text-muted">{t}</dt><dd className="lp-display text-5xl font-extrabold text-link">{n}</dd></div>)}
        </dl>
      </section>
      <section id="how" className="scroll-mt-20 bg-surface-2">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-5">
          <h2 className="text-4xl font-extrabold sm:text-6xl">How it works</h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map(([t, d], i) => {
              const Icon = icons[i];
              return (
                <li key={t} className="lp-card lp-reveal p-6">
                  <Icon aria-hidden className="size-8 text-link" />
                  <h3 className="lp-display mt-4 text-xl font-bold">{i + 1}. {t}</h3>
                  <p className="mt-2 text-muted">{d}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}
