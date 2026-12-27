import { Link } from "react-router";
import { Logo } from "../ui";
import { studios } from "../../lib/studios";

const columns: [string, [string, string][]][] = [
  ["Product", [["Features", "#features"], ["Showcase", "#showcase"], ["Pricing", "#pricing"]]],
  ["Studios", studios.map((s) => [s.name, `#studio-${s.id}`])],
  ["Help", [["How it works", "#how"], ["FAQ", "#faq"]]],
];

export default function Footer() {
  return (
    <>
      <section aria-label="Get started" className="lp-scroll lp-hero mx-4 mb-16 max-w-6xl rounded-3xl border border-border px-5 py-16 text-center sm:mx-5 xl:mx-auto">
        <h2 className="text-3xl font-bold sm:text-5xl">Your Next Great Creation Starts Here.</h2>
        <p className="mt-4 text-muted">Bring your ideas to life with one creative workspace.</p>
        <Link to="/signup" className="mt-8 inline-flex h-12 items-center rounded-[10px] bg-action px-8 text-sm font-semibold text-white shadow-lg shadow-action/40 hover:brightness-110">Start Creating Free</Link>
      </section>
      <footer className="border-t border-border bg-surface-2">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 py-12 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1"><Logo /><p className="mt-3 text-sm text-muted">One Platform. Endless Possibilities.</p></div>
          {columns.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className="text-sm font-semibold">{title}</h2>
              <ul className="mt-2 text-sm text-muted">{links.map(([name, href]) => <li key={href}><a href={href} className="block py-2 hover:text-text">{name}</a></li>)}</ul>
            </nav>
          ))}
        </div>
        <p className="border-t border-border px-5 py-5 text-center text-xs text-muted">© 2026 Mixaura</p>
      </footer>
    </>
  );
}
