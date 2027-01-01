import { Link } from "react-router";
import { Logo } from "../ui";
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
      <section aria-label="Get started" className="px-4 py-20 sm:px-5">
        <div className="mx-auto max-w-6xl rounded-[2rem] border border-[#7962f5]/60 bg-gradient-to-br from-[#332a6b] to-[#191b2b] px-5 py-16 text-center">
          <h2 className="mx-auto max-w-3xl text-4xl font-extrabold sm:text-6xl">Your Next Great Creation Starts Here.</h2>
          <p className="mt-4 text-muted">Bring your ideas to life with one powerful creative workspace.</p>
          <Link to="/signup" className="mt-8 inline-flex h-12 items-center rounded-xl bg-action px-8 font-semibold text-white hover:brightness-110">Start Creating Free</Link>
        </div>
      </section>
      <footer className="overflow-hidden bg-surface-2">
        <div className="mx-auto max-w-6xl px-5 pt-12">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted">One creative workspace for images, product photos, PDFs and designs.</p>
        </div>
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 py-14 sm:grid-cols-3">
          {columns.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className="text-lg font-bold">{title}</h2>
              <ul className="mt-2 text-sm text-muted">{links.map(([n, href]) => <li key={href}><a href={href} className="block py-2 hover:text-text">{n}</a></li>)}</ul>
            </nav>
          ))}
        </div>
        <nav aria-label="Tools" className="mx-auto flex max-w-6xl flex-wrap gap-x-5 gap-y-2 px-5 pb-10 text-sm text-muted">{tools.map((t) => <Link key={t.slug} to={`/${t.slug}`}>{t.title}</Link>)}</nav>
        <p className="border-t border-border px-5 py-5 text-center text-xs text-muted">© 2026 Mixaura</p>
      </footer>
    </>
  );
}
