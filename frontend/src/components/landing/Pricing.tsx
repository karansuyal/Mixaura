import { Link } from "react-router";
import { Check } from "lucide-react";
import { plans } from "../../lib/plans";

const free = ["All four studios", "20 saved projects, 10 MB each", "PDFs up to 50 MB and 200 pages", "Current tools use no credits"];

export default function Pricing() {
  return (
    <section id="pricing" className="lp-scroll mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-5">
      <h2 className="text-2xl font-bold sm:text-4xl">Pricing</h2>
      <p className="mt-2 text-muted">The free plan is available today. Paid prices are proposals and are not on sale.</p>
      <div className="mt-8 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map(([name, price], i) => (
          <article key={name} className={`rounded-2xl border bg-surface p-6 ${i ? "border-border" : "border-link shadow-xl shadow-action/30"}`}>
            <h3 className="font-semibold">{name}</h3>
            <p className="mt-3 text-3xl font-bold">{price}<span className="text-sm font-normal text-muted"> / month</span></p>
            {i ? <p className="mt-4 text-sm text-muted">Proposed price. Features and limits are not decided yet.</p> : (
              <ul className="mt-4 space-y-2 text-sm">{free.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-link" />{f}</li>)}</ul>
            )}
            {i ? <p className="mt-6 grid h-12 place-items-center rounded-[10px] border border-border text-sm text-muted">Coming soon</p>
              : <Link to="/signup" className="mt-6 grid h-12 place-items-center rounded-[10px] bg-action text-sm font-semibold text-white hover:brightness-110">Sign up free</Link>}
          </article>
        ))}
      </div>
    </section>
  );
}
