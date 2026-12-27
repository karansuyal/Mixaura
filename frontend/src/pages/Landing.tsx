import { useState } from "react";
import { Link } from "react-router";
import { Check } from "lucide-react";
import { Logo } from "../components/ui";
import { plans } from "../lib/plans";
import Navbar from "../components/landing/Navbar";
import Hero from "../components/landing/Hero";
import Studios from "../components/landing/Studios";
import "../components/landing/landing.css";

const links = [["Features", "#features"], ["How it works", "#how"], ["Pricing", "#pricing"], ["FAQ", "#faq"]];
const demos = [
  { tab: "Design", shot: "design", title: "Festival and business posters", points: ["Six editable templates", "Post, story and thumbnail sizes", "Your own background photo"] },
  { tab: "Image", shot: "image", title: "Quick photo edits in your browser", points: ["Crop, resize, rotate and flip", "Undo and redo", "PNG, JPG and WebP export"] },
  { tab: "PDF", shot: "pdf", title: "Everyday PDF jobs", points: ["Merge PDFs and images", "Extract or rotate pages", "Files are processed on our server, not stored"] },
  { tab: "Dashboard", shot: "dashboard", title: "One account for your work", points: ["Saved image and design projects", "Light and dark themes", "Works on phone and laptop"] },
];
const steps = [["Create a free account", "Sign up with your email and a password."], ["Pick a studio", "Upload a file or start from a template."], ["Download or save", "Export your file, or keep images in your projects."]];
const uses = [["Shop owners", "Offer posters and festival greetings."], ["Creators", "Thumbnails, stories and posts."], ["Students", "Turn photos of notes into one PDF."], ["Freelancers", "Quick resizes and exports for clients."]];
const faqs = [
  ["Is it free?", "The tools available today are free. Paid plans are not on sale yet."],
  ["Are my files uploaded?", "Image, product and design editing happens in your browser. PDF tools (except OCR) send files to our server for processing without storing them. Saved projects are stored in your account."],
  ["Does it have AI tools?", "Not yet. Product Studio removes plain backgrounds without AI. AI removal, text replacement and generated scenes are planned."],
  ["Can I use it on my phone?", "Yes, it runs in a phone browser."],
];
const primary = "inline-flex h-12 items-center rounded-[10px] bg-action px-6 text-sm font-semibold text-white hover:brightness-110";
const section = "mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:py-24";
const h2 = "text-2xl font-bold tracking-tight sm:text-4xl";
const shotClass = "w-full rounded-[14px] border border-border shadow-2xl";

export default function Landing() {
  const [demo, setDemo] = useState(demos[0]);
  return (
    <div className="lp">
      <Navbar />
      <Hero />
      <Studios />

      <section id="features" className={section}>
        <h2 className={h2}>See what you can do today</h2>
        <div className="mt-6 flex gap-2 overflow-x-auto">
          {demos.map((d) => <button key={d.tab} aria-pressed={d === demo} onClick={() => setDemo(d)} className={`h-10 rounded-[10px] px-4 text-sm font-semibold ${d === demo ? "bg-action text-white" : "border border-border bg-surface"}`}>{d.tab}</button>)}
        </div>
        <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1fr_2.2fr]">
          <div>
            <h3 className="text-xl font-semibold">{demo.title}</h3>
            <ul className="mt-4 space-y-3 text-sm">{demo.points.map((p) => <li key={p} className="flex gap-3"><Check className="size-4 shrink-0 text-link" />{p}</li>)}</ul>
          </div>
          <img src={`/shots/${demo.shot}.webp`} width={1280} height={800} alt={`${demo.tab} screen in Mixaura`} loading="lazy" className={`h-auto ${shotClass}`} />
        </div>
      </section>

      <section id="how" className={section}>
        <h2 className={h2}>How Mixaura works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {steps.map(([t, d], i) => <li key={t} className="border-t-2 border-action pt-4"><span className="text-sm font-bold text-link">{i + 1}</span><h3 className="mt-2 font-semibold">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></li>)}
        </ol>
      </section>

      <section className={section}>
        <h2 className={h2}>Who it’s for</h2>
        <dl className="mt-8 divide-y divide-border border-y border-border">
          {uses.map(([t, d]) => <div key={t} className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr]"><dt className="font-semibold">{t}</dt><dd className="text-muted">{d}</dd></div>)}
        </dl>
      </section>

      <section id="pricing" className={section}>
        <h2 className={h2}>Pricing</h2>
        <p className="mt-2 text-muted">Paid prices are proposals and may change.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map(([name, price, note], i) => (
            <div key={name} className={`card p-6 ${name === "Pro" ? "!border-link shadow-xl shadow-action/30" : ""}`}>
              <h3 className="font-semibold">{name}</h3><p className="mt-3 text-3xl font-bold">{price}</p><p className="mt-1 text-sm text-muted">{note}</p>
              {i === 0 ? <Link to="/signup" className={`mt-6 w-full justify-center ${primary}`}>Sign up free</Link> : <p className="mt-6 flex h-12 items-center text-sm text-muted">Not on sale yet</p>}
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className={`${section} max-w-3xl!`}>
        <h2 className={h2}>Frequently asked questions</h2>
        <div className="mt-6 divide-y divide-border">{faqs.map(([q, a]) => <details key={q} className="py-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-muted">{a}</p></details>)}</div>
      </section>

      <section className="bg-[#111322] px-5 py-20 text-center text-[#f7f7fc]">
        <h2 className={h2}>Make your next post today</h2>
        <Link to="/signup" className={`mt-6 ${primary}`}>Start Creating</Link>
      </section>
      <footer className="mx-auto flex max-w-6xl flex-wrap items-center gap-5 px-5 py-8 text-sm text-muted">
        <span className="mr-auto text-text"><Logo /></span>
        {links.map(([n, h]) => <a key={h} href={h}>{n}</a>)}
        <Link to="/signup">Sign up</Link><span>© 2026 Mixaura</span>
      </footer>
    </div>
  );
}
