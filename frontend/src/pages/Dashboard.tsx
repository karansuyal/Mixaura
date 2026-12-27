import { useState } from "react";
import { Link, NavLink, Outlet, useParams } from "react-router";
import { ArrowRight, Coins, Crown, FolderOpen, Gem, LayoutGrid, LayoutTemplate, LogOut, Menu, Settings } from "lucide-react";
import { ThemeToggle, Logo } from "../components/ui";
import Palette from "../components/Palette";
import RecentProjects from "../components/RecentProjects";
import LaptopArt from "../components/LaptopArt";
import { useAuth } from "../lib/auth";
import { studios } from "../lib/studios";

const nav = [
  { to: "/", name: "Overview", icon: LayoutGrid, phone: true },
  ...studios.map((s) => ({ to: `/studio/${s.id}`, name: s.name, icon: s.icon, phone: true })),
  { to: "/projects", name: "My Projects", icon: FolderOpen, phone: false },
  { to: "/templates", name: "Templates", icon: LayoutTemplate, phone: false },
  { to: "/credits", name: "Credits & Billing", icon: Coins, phone: false },
  { to: "/settings", name: "Settings", icon: Settings, phone: false },
];

export function Shell() {
  const { user, logout } = useAuth();
  const [error, setError] = useState("");
  const [more, setMore] = useState(false);
  const name = user!.email.split("@")[0];
  return (
    <div className="min-h-dvh md:pl-20 lg:pl-64">
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 flex border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-20 md:flex-col md:gap-1 md:overflow-y-auto md:border-r md:border-t-0 md:p-3 lg:w-64">
        <div className="mb-5 hidden px-2 pt-2 lg:block"><Logo /></div>
        {[...nav, ...(user!.is_admin ? [{ to: "/admin", name: "Admin", icon: Crown, phone: false }] : [])].map(({ to, name, icon: Icon, phone }) => (
          <NavLink key={to} to={to} end title={name} onClick={() => setMore(false)} className={({ isActive }) =>
            `${phone ? "flex" : "hidden md:flex"} flex-1 flex-col items-center gap-1 rounded-[10px] py-2 text-[11px] font-medium transition md:flex-none md:py-3 lg:flex-row lg:gap-3 lg:px-3 lg:text-sm ${isActive ? "btn-grad text-white" : "text-muted hover:bg-surface-2 hover:text-text"}`}>
            <Icon className="size-5 shrink-0" /><span className="md:sr-only lg:not-sr-only">{name.replace(" Studio", "")}<span className="hidden lg:inline">{name.includes("Studio") && " Studio"}</span></span>
          </NavLink>
        ))}
        <button className="flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-medium text-muted md:hidden" aria-expanded={more} onClick={() => setMore(!more)}><Menu className="size-5" />More</button>
        {more && <div className="card absolute bottom-full right-2 mb-2 grid w-52 p-2 md:hidden">
          {[...nav.filter((n) => !n.phone), ...(user!.is_admin ? [{ to: "/admin", name: "Admin" }] : [])].map((n) => <Link key={n.to} to={n.to} onClick={() => setMore(false)} className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-surface-2">{n.name}</Link>)}
        </div>}
        <div className="card mt-auto hidden bg-surface-2 p-4 lg:block">
          <p className="font-semibold">Upgrade to Pro</p><p className="mt-1 text-xs text-muted">Paid plans are coming soon.</p>
          <Link to="/pricing" className="btn-grad mt-3 flex h-10 items-center justify-center rounded-[10px] text-sm font-semibold text-white">View plans</Link>
        </div>
      </nav>
      <header className="sticky top-0 z-10 flex h-16 items-center justify-end gap-2 border-b border-border bg-bg px-4 md:px-8">
        <span className="mr-auto md:hidden"><Logo /></span>
        <Palette />
        <span className="flex h-10 items-center gap-2 rounded-[10px] border border-border bg-surface px-3 text-sm font-semibold"><Coins className="size-4 text-link" />{user!.credits}<span className="sr-only">credits</span></span>
        <ThemeToggle />
        <Link to="/settings" aria-label="Your profile" title={user!.email} className="flex items-center gap-2 text-sm font-semibold">
          <span className="btn-grad grid size-10 place-items-center rounded-full uppercase text-white">{name[0]}</span><span className="hidden max-w-32 truncate xl:block">{name}</span></Link>
        <button aria-label="Log out" title="Log out" className="grid size-10 place-items-center rounded-[10px] hover:bg-surface-2"
          onClick={() => logout().catch(() => setError("Log out failed. Try again."))}><LogOut className="size-4" /></button>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-7 pb-28 md:px-8">
        {error && <p role="alert" className="mb-4 text-error">{error}</p>}
        <Outlet />
      </main>
    </div>
  );
}

const heading = (text: string, to?: string) => (
  <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">{text}</h2>{to && <Link to={to} className="flex items-center gap-1 text-sm font-semibold text-link">View all<ArrowRight className="size-4" /></Link>}</div>
);

export function Overview() {
  const { user } = useAuth();
  const [count, setCount] = useState<number | null>(null);
  const pct = ((count ?? 0) / 20) * 100;
  const name = user!.email.split("@")[0];
  return (
    <div className="space-y-7">
      <section className="relative min-h-44 border-b border-border pb-6">
        <LaptopArt className="pointer-events-none absolute right-0 top-0 hidden h-44 lg:block" />
        <h1 className="break-words text-2xl font-bold sm:text-3xl">Welcome back, <span className="capitalize">{name}</span>! <span aria-hidden="true">👋</span></h1>
        <p className="mt-2 text-muted">Create something amazing today with Mixaura.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/credits" className="card flex min-w-48 flex-1 items-center gap-4 p-4 sm:flex-none"><span className="btn-grad grid size-12 place-items-center rounded-full text-white"><Gem className="size-6" /></span><span><span className="block text-xs text-muted">Available Credits</span><span className="text-2xl font-bold">{user!.credits}</span></span></Link>
          <Link to="/pricing" className="card flex min-w-48 flex-1 items-center gap-4 p-4 sm:flex-none"><span className="grid size-12 place-items-center rounded-full bg-surface-2 text-amber-400"><Crown className="size-6" /></span><span><span className="block text-xs text-muted">Current Plan</span><span className="block font-bold">Free Plan</span><span className="text-xs font-semibold text-link">Upgrade</span></span></Link>
        </div>
      </section>
      <div className="grid gap-5 xl:grid-cols-[1fr_14rem]">
        <section>
          {heading("Quick Access")}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {studios.map(({ id, name, about, icon: Icon, color }) => (
              <Link key={id} to={`/studio/${id}`} className="card p-4 text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-xl text-white" style={{ background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 55%, #160f5c))` }}><Icon className="size-6" /></span>
                <h3 className="mt-3 text-sm font-bold">{name}</h3><p className="mt-1 text-xs text-muted">{about}</p>
              </Link>
            ))}
          </div>
        </section>
        <section className="card p-4 text-center">
          <h2 className="text-left text-sm font-bold">Your Usage</h2>
          <div role="img" aria-label={`${count ?? 0} of 20 projects used`} className="mx-auto mt-3 grid size-24 place-items-center rounded-full" style={{ background: `conic-gradient(var(--success) ${pct}%, var(--surface-2) 0)` }}><span className="grid size-[4.5rem] place-items-center rounded-full bg-surface text-lg font-bold">{Math.round(pct)}%</span></div>
          <p className="mt-3 text-xs text-muted">Project storage<br />{count ?? "–"} of 20 used</p>
        </section>
      </div>
      <section>{heading("Recent Projects", "/projects")}<RecentProjects onCount={setCount} /></section>
    </div>
  );
}

export function Studio() {
  const studio = studios.find((s) => s.id === useParams().id);
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">{studio?.name ?? "Page not found"}</h1>
      <p className="mt-2 text-muted">{studio ? "This studio isn’t built yet. No credits are used here." : "Check the address."}</p>
      <Link to="/" className="mt-4 inline-block font-semibold text-link">Back to overview</Link>
    </>
  );
}
