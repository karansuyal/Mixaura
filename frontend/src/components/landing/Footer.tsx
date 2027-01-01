import { Link } from "react-router";
import { studios } from "../../lib/studios";

import tools from "../../lib/tools.json";

const columns: [string, [string, string][]][] = [
  ["Product", [["Features", "#features"], ["Showcase", "#showcase"], ["Pricing", "#pricing"]]],
  ["Studios", studios.map((s) => [s.name, `#studio-${s.id}`])],
  ["Help", [["How it works", "#how"], ["FAQ", "#faq"]]],
];

export default function Footer() {
  return (
    <>
      <section aria-label="Get started" className="bg-[#6a52e8] text-white">
        <div aria-hidden className="lp-awning" />
        <div className="px-4 pt-20 pb-24 text-center">
          <h2 className="mx-auto max-w-3xl text-5xl font-extrabold sm:text-7xl">Your shop. Your poster. Today.</h2>
          <Link to="/signup" className="mt-10 inline-flex h-14 items-center rounded-xl bg-white px-10 font-bold text-[#2a0f4a]">Start creating free</Link>
        </div>
      </section>
      <footer className="overflow-hidden bg-surface-2">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 py-14 sm:grid-cols-3">
          {columns.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className="text-lg font-bold">{title}</h2>
              <ul className="mt-2 text-sm text-muted">{links.map(([n, href]) => <li key={href}><a href={href} className="block py-2 hover:text-text">{n}</a></li>)}</ul>
            </nav>
          ))}
        </div>
        <nav aria-label="Tools" className="mx-auto flex max-w-6xl flex-wrap gap-x-5 gap-y-2 px-5 pb-10 text-sm text-muted">{tools.map((t) => <Link key={t.slug} to={`/${t.slug}`}>{t.title}</Link>)}</nav>
        <p aria-hidden className="lp-display text-center text-[19vw] leading-[0.9] font-extrabold text-surface">Mixaura</p>
        <p className="border-t border-border px-5 py-5 text-center text-xs text-muted">© 2026 Mixaura</p>
      </footer>
    </>
  );
}
