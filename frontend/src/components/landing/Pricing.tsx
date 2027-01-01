import { Link } from "react-router";
import { Check } from "lucide-react";
import { plans } from "../../lib/plans";

const free = ["All four studios", "20 saved projects, 10 MB each", "PDFs up to 50 MB and 200 pages", "Current tools use no credits"];

export default function Pricing() {
  const [[name, price], ...paid] = plans;
  return (
    <section id="pricing" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-5">
      <h2 className="text-4xl font-extrabold sm:text-6xl">Free to start</h2>
      <p className="mt-3 text-muted">The free plan is available today. Paid prices are proposals and are not on sale.</p>
      <div className="mt-10 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <article className="rounded-[2rem] border-2 border-[#7962f5] bg-gradient-to-br from-[#34296f] to-[#22243a] p-6 text-white shadow-2xl shadow-action/30 sm:p-8">
          <h3 className="lp-display text-2xl font-bold">{name}</h3>
          <p className="lp-display mt-2 text-7xl font-extrabold">{price}<span className="text-lg"> / month</span></p>
          <ul className="mt-6 space-y-3 font-semibold">{free.map((f) => <li key={f} className="flex gap-3"><Check className="mt-0.5 size-5 shrink-0" />{f}</li>)}</ul>
          <Link to="/signup" className="mt-8 grid h-14 place-items-center rounded-xl bg-white font-bold text-[#2b1f6e]">Sign up free</Link>
        </article>
        <ul className="flex flex-col gap-4">
          {paid.map(([n, p]) => (
            <li key={n} className="flex flex-1 items-center justify-between gap-4 lp-card p-6">
              <div><h3 className="lp-display text-2xl font-bold">{n}</h3><p className="text-sm text-muted">Coming soon</p></div>
              <p className="lp-display text-4xl font-extrabold">{p}<span className="text-sm text-muted"> / month</span></p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
