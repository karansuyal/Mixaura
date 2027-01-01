import { useState } from "react";
import { RotateCw, Undo2 } from "lucide-react";

const colours = ["#ffb327", "#e8316f", "#0b7a75", "#6a52e8"];
const pages = ["#ffb327", "#e8316f", "#3ee0ac"];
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
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <article className="rounded-[2rem] border border-border bg-surface p-6 sm:p-8">
            <h3 className="lp-display text-2xl font-bold">Undo any change</h3>
            <p className="mt-2 text-muted">Pick a few colours, then step back.</p>
            <div aria-hidden className="mt-6 grid h-40 place-items-center rounded-2xl transition-colors duration-300" style={{ background: colour }}><span className="lp-display text-4xl font-extrabold text-white drop-shadow-md">Your design</span></div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {colours.map((c, i) => <button key={c} type="button" aria-label={["Marigold", "Pink", "Peacock", "Violet"][i]} onClick={() => c !== colour && setHistory([...history, c])} className="size-11 rounded-full border-2 border-white/40" style={{ background: c }} />)}
              <button type="button" disabled={history.length === 1} onClick={() => setHistory(history.slice(0, -1))} className="ml-auto flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-bold disabled:opacity-40"><Undo2 className="size-4" />Undo</button>
            </div>
          </article>
          <article className="rounded-[2rem] border border-border bg-surface p-6 sm:p-8">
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
        <dl className="mt-12 grid gap-8 sm:grid-cols-3">
          {facts.map(([n, t]) => <div key={n} className="flex flex-col"><dt className="order-2 text-muted">{t}</dt><dd className="lp-display text-6xl font-extrabold text-[#ffb327]">{n}</dd></div>)}
        </dl>
      </section>
      <section id="how" className="scroll-mt-20 bg-[#ffb327] text-[#2a0f4a]">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-5">
          <h2 className="text-4xl font-extrabold sm:text-6xl">Three steps to done</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {steps.map(([t, d], i) => (
              <li key={t} className="border-t-4 border-current pt-4">
                <span aria-hidden className="lp-display text-7xl font-extrabold">{i + 1}</span>
                <h3 className="lp-display mt-2 text-2xl font-bold">{t}</h3>
                <p className="mt-2 font-medium">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
