import { Link } from "react-router";
import RecentProjects from "../components/RecentProjects";
import { templates, Thumb } from "./DesignStudio";
import { plans } from "../lib/plans";

const title = "text-2xl font-bold tracking-tight";
export const Projects = () => <><h1 className={title}>My Projects</h1><RecentProjects /></>;
export const Templates = () => (
  <>
    <h1 className={title}>Templates</h1>
    <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">
      {templates.map((t) => <Link key={t.name} to={`/studio/design?t=${encodeURIComponent(t.name)}`} className="card p-2 font-medium"><Thumb t={t} /><span className="mt-2 block px-1">{t.name}</span></Link>)}
    </div>
  </>
);
export const Pricing = () => (
  <>
    <h1 className={title}>Simple, transparent pricing</h1>
    <p className="mt-1 text-muted">You are on the Free plan. Paid plans are not on sale yet, and prices may change.</p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {plans.map(([name, price, note], i) => (
        <div key={name} className={`card p-6 ${i ? "" : "!border-link"}`}>
          <h2 className="font-semibold">{name}</h2><p className="mt-3 text-3xl font-bold">{price}<span className="text-sm font-normal text-muted"> / month</span></p>
          <p className="mt-2 text-sm text-muted">{note}</p><p className="mt-5 text-sm font-semibold text-link">{i ? "Coming soon" : "Your current plan"}</p>
        </div>
      ))}
    </div>
  </>
);
