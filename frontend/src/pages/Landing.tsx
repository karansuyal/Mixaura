import { useState } from "react";
import { Link } from "react-router";
import { Check, Menu, X } from "lucide-react";
import { Logo, ThemeToggle } from "../components/ui";
import { studios } from "../lib/studios";

const links = [["Features", "#features"], ["How it works", "#how"], ["Pricing", "#pricing"], ["FAQ", "#faq"]];
const demos = [
  { tab: "Design", shot: "design", title: "Festival and business posters", points: ["Six editable templates", "Post, story and thumbnail sizes", "Your own background photo"] },
  { tab: "Image", shot: "image", title: "Quick photo edits in your browser", points: ["Crop, resize, rotate and flip", "Undo and redo", "PNG, JPG and WebP export"] },
  { tab: "PDF", shot: "pdf", title: "Everyday PDF jobs", points: ["Merge PDFs and images", "Extract or rotate pages", "Files stay on your device"] },
  { tab: "Dashboard", shot: "dashboard", title: "One account for your work", points: ["Saved image and design projects", "Light and dark themes", "Works on phone and laptop"] },
];
const steps = [["Create a free account", "Sign up with your email and a password."], ["Pick a studio", "Upload a file or start from a template."], ["Download or save", "Export your file, or keep images in your projects."]];
const uses = [["Shop owners", "Offer posters and festival greetings."], ["Creators", "Thumbnails, stories and posts."], ["Students", "Turn photos of notes into one PDF."], ["Freelancers", "Quick resizes and exports for clients."]];
export const plans = [["Free", "₹0", "The tools available today"], ["Starter", "₹99", "Proposed monthly price"], ["Pro", "₹299", "Proposed monthly price"], ["Business", "₹699", "Proposed monthly price"]];
const faqs = [
  ["Is it free?", "The tools available today are free. Paid plans are not on sale yet."],
  ["Are my files uploaded?", "Editing happens in your browser. A file is uploaded only when you save it to your projects."],
  ["Does it have AI tools?", "Not yet. Product Studio removes plain backgrounds without AI. AI removal, text replacement and generated scenes are planned."],
  ["Can I use it on my phone?", "Yes, it runs in a phone browser."],
];
const primary = "inline-flex h-12 items-center rounded-[10px] bg-action px-6 text-sm font-semibold text-white hover:brightness-110";
const section = "mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:py-24";
const h2 = "text-2xl font-bold tracking-tight sm:text-4xl";
const shotClass = "w-full rounded-[14px] border border-border shadow-2xl";

export default function Landing() {
  const [menu, setMenu] = useState(false);
  const [demo, setDemo] = useState(demos[0]);
  return (
    <div>
      <p className="bg-action px-4 py-2 text-center text-xs font-medium text-white">New: PDF Studio is here. Merge and extract pages free.</p>
      <header className="sticky top-0 z-20 border-b border-border bg-bg">
        <nav className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
          <span className="mr-auto"><Logo /></span>
          {links.map(([n, h]) => <a key={h} href={h} className="hidden text-sm text-muted hover:text-text md:block">{n}</a>)}
          <ThemeToggle />
          <Link to="/login" className="text-sm font-semibold">Log in</Link>
          <button className="md:hidden" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        </nav>
        {menu && <div className="border-t border-border px-5 py-2 md:hidden">{links.map(([n, h]) => <a key={h} href={h} className="block py-3" onClick={() => setMenu(false)}>{n}</a>)}</div>}
      </header>

      <section className="hero-grad">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="inline-block rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-semibold">Your all-in-one creative studio</p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">Everything Creative. <span className="text-grad block">One AI Workspace.</span></h1>
            <p className="mt-5 max-w-md text-muted sm:text-lg">Edit images, make product photos, work with PDFs and design social posts in one place. AI tools are coming next.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className={`btn-grad ${primary}`}>Start Creating</Link>
              <a href="#features" className="inline-flex h-12 items-center rounded-[10px] border border-border bg-surface px-6 text-sm font-semibold">Explore Features</a>
            </div>
          </div>
          <div aria-hidden className="[perspective:1200px]">
            <div className="card flex gap-3 p-3 shadow-2xl shadow-action/50 lg:[transform:rotateY(-14deg)_rotateX(4deg)]">
              <div className="space-y-3">{studios.map(({ id, icon: Icon }) => <span key={id} className="grid size-9 place-items-center rounded-lg bg-surface-2"><Icon className="size-4 text-link" /></span>)}</div>
              <img src="/art/mountain.webp" alt="" className="h-64 min-w-0 flex-1 rounded-lg object-cover" />
              <div className="w-20 space-y-3">{[80, 55, 70, 40].map((n) => <span key={n} className="block h-2 rounded bg-surface-2" style={{ width: `${n}%` }} />)}<span className="btn-grad block h-7 rounded-md" /></div>
            </div>
          </div>
        </div>
      </section>

      <section id="studios" className="mx-auto grid max-w-6xl gap-4 px-5 sm:grid-cols-2 lg:grid-cols-4">
        {studios.map(({ id, name, about, icon: Icon }) => (
          <Link key={id} to="/signup" className="card p-5">
            <span className="btn-grad grid size-11 place-items-center rounded-xl text-white"><Icon className="size-5" /></span>
            <h3 className="mt-4 font-semibold">{name}</h3><p className="mt-1 text-sm text-muted">{about}</p>
          </Link>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-14">
        <div className="grid items-end gap-4 sm:grid-cols-[1.5fr_1fr_0.77fr]">
          {[["photo", "Image editing"], ["sneaker", "Product photos"], ["poster", "Posters"]].map(([art, label]) => (
            <figure key={art} className="card p-2"><img src={`/art/${art}.webp`} alt={`Sample artwork: ${label.toLowerCase()}`} loading="lazy" className="w-full rounded-[10px]" /><figcaption className="px-1 pt-2 text-sm font-semibold">{label}<span className="font-normal text-muted"> · sample artwork</span></figcaption></figure>
          ))}
        </div>
      </section>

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
