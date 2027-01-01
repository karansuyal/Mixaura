import { useState } from "react";
import { Link, NavLink, Outlet, useParams, useLocation } from "react-router";
import { ArrowRight, Coins, Crown, FolderOpen, Gem, LayoutGrid, LayoutTemplate, LogOut, Menu, Settings } from "lucide-react";
import { ThemeToggle, Logo } from "../components/ui";
import Palette from "../components/Palette";
import RecentProjects from "../components/RecentProjects";
import { mockups } from "../components/landing/Mockups";
import "../components/landing/landing.css";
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
  const name = user?.email.split("@")[0] ?? "";
  const { pathname, search } = useLocation();
  const remember = () => sessionStorage.setItem("next", pathname + search);
  return (
    <div className="min-h-dvh md:pl-20 lg:pl-64">
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 flex border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-20 md:flex-col md:gap-1 md:overflow-y-auto md:border-r md:border-t-0 md:p-3 lg:w-64">
        <div className="mb-5 hidden px-2 pt-2 lg:block"><Logo /></div>
        {[...(user ? nav : nav.filter((n) => n.phone)), ...(user?.is_admin ? [{ to: "/admin", name: "Admin", icon: Crown, phone: false }] : [])].map(({ to, name, icon: Icon, phone }) => (
          <NavLink key={to} to={to} end title={name} onClick={() => setMore(false)} className={({ isActive }) =>
            `${phone ? "flex" : "hidden md:flex"} flex-1 flex-col items-center gap-1 rounded-[10px] py-2 text-[11px] font-medium transition md:flex-none md:py-3 lg:flex-row lg:gap-3 lg:px-3 lg:text-sm ${isActive ? "btn-grad text-white" : "text-muted hover:bg-surface-2 hover:text-text"}`}>
            <Icon className="size-5 shrink-0" /><span className="md:sr-only lg:not-sr-only">{name.replace(" Studio", "")}<span className="hidden lg:inline">{name.includes("Studio") && " Studio"}</span></span>
          </NavLink>
        ))}
        {user && <button className="flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-medium text-muted md:hidden" aria-expanded={more} onClick={() => setMore(!more)}><Menu className="size-5" />More</button>}
        {more && <div className="card absolute bottom-full right-2 mb-2 grid w-52 p-2 md:hidden">
          {[...nav.filter((n) => !n.phone), ...(user?.is_admin ? [{ to: "/admin", name: "Admin" }] : [])].map((n) => <Link key={n.to} to={n.to} onClick={() => setMore(false)} className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-surface-2">{n.name}</Link>)}
        </div>}
        {user && <div className="card mt-auto hidden bg-surface-2 p-4 lg:block">
          <p className="font-semibold">Upgrade to Pro</p><p className="mt-1 text-xs text-muted">Paid plans are coming soon.</p>
          <Link to="/pricing" className="btn-grad mt-3 flex h-10 items-center justify-center rounded-[10px] text-sm font-semibold text-white">View plans</Link>
        </div>}
      </nav>
      <header className="sticky top-0 z-10 flex h-16 items-center justify-end gap-2 border-b border-border bg-bg px-4 md:px-8">
        <span className="mr-auto md:hidden"><Logo /></span>
        {!user ? <><ThemeToggle /><Link to="/login" onClick={remember} className="text-sm font-semibold">Log in</Link><Link to="/signup" onClick={remember} className="btn-grad rounded-[10px] px-3 py-2 text-sm font-semibold text-white">Sign up</Link></> : <>
        <Palette />
        <span className="flex h-10 items-center gap-2 rounded-[10px] border border-border bg-surface px-3 text-sm font-semibold"><Coins className="size-4 text-link" />{user.credits}<span className="sr-only">credits</span></span>
        <ThemeToggle />
        <Link to="/settings" aria-label="Your profile" title={user.email} className="flex items-center gap-2 text-sm font-semibold">
          <span className="btn-grad grid size-10 place-items-center rounded-full uppercase text-white">{name[0]}</span><span className="hidden max-w-32 truncate xl:block">{name}</span></Link>
        <button aria-label="Log out" title="Log out" className="grid size-10 place-items-center rounded-[10px] hover:bg-surface-2"
          onClick={() => logout().catch(() => setError("Log out failed. Try again."))}><LogOut className="size-4" /></button>
        </>}
      </header>
      <main className="mx-auto max-w-6xl px-4 py-7 pb-28 md:px-8">
        {error && <p role="alert" className="mb-4 text-error">{error}</p>}
        <Outlet />
      </main>
    </div>
  );
}

const heading = (text: string, to?: string) => (
  <div className="mb-4 flex items-center justify-between"><h2 className="text-2xl font-extrabold">{text}</h2>{to && <Link to={to} className="flex items-center gap-1 text-sm font-semibold text-link">View all<ArrowRight className="size-4" /></Link>}</div>
);

const actions = [["Edit a photo", "/studio/image"], ["Work on a PDF", "/studio/pdf"], ["Make a poster", "/studio/design"]];
const looks: Record<string, string> = { image: "#6a52e8", product: "#ffb327", pdf: "#e8316f", design: "#0b7a75" };
const templates = [["New Year", "#2b1d8f"], ["Diwali", "#8d1f5c"], ["Holi", "#e8316f"], ["Republic Day", "#c2570c"], ["Offer", "#6a52e8"], ["Restaurant", "#0b6b4f"]];

export function Overview() {
  const { user } = useAuth();
  const [count, setCount] = useState<number | null>(null);
  const pct = ((count ?? 0) / 20) * 100;
  const name = user!.email.split("@")[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return (
    <div className="space-y-12">
      <section className="overflow-hidden rounded-[2rem] bg-[#6a52e8] text-white">
        <div aria-hidden className="lp-awning !h-8" />
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_17rem] lg:items-end">
          <div>
            <h1 className="break-words text-3xl font-extrabold sm:text-5xl">{greeting}, <span className="capitalize">{name}</span></h1>
            <p className="mt-2 text-lg">What are you making today?</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {actions.map(([label, to], i) => <Link key={to} to={to} className={`flex h-12 items-center rounded-xl px-5 text-sm font-bold transition hover:-translate-y-0.5 ${i ? "border-2 border-white" : "bg-white text-[#2a0f4a]"}`}>{label}</Link>)}
            </div>
          </div>
          <div className="rounded-2xl bg-[#140d33] p-5">
            <Link to="/credits" className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-sm"><Gem className="size-4 text-[#ffb327]" />Available credits</span><span className="text-3xl font-extrabold">{user!.credits}</span></Link>
            <div className="mt-4 flex justify-between text-sm"><span>Projects saved</span><span>{count ?? "–"} of 20</span></div>
            <div role="progressbar" aria-label="Project storage" aria-valuenow={count ?? 0} aria-valuemin={0} aria-valuemax={20} className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[#3ee0ac] transition-all duration-700" style={{ width: `${pct}%` }} /></div>
            <Link to="/pricing" className="mt-4 flex items-center gap-2 text-sm font-semibold"><Crown className="size-4 text-[#ffb327]" />Free plan. See plans</Link>
          </div>
        </div>
      </section>
      <section>
        {heading("Your studios")}
        <div className="grid gap-4 sm:grid-cols-2">
          {studios.map(({ id, name, about }) => {
            const Mock = mockups[id];
            return (
              <Link key={id} to={`/studio/${id}`} className={`group rounded-3xl p-4 transition duration-300 hover:-translate-y-1 hover:shadow-2xl ${id === "product" ? "text-[#2a0f4a]" : "text-white"}`} style={{ background: looks[id] }}>
                <div aria-hidden className="@container aspect-[16/10] overflow-hidden rounded-2xl"><Mock /></div>
                <div className="mt-4 flex items-end justify-between gap-3 px-1">
                  <div><h3 className="text-xl font-extrabold">{name}</h3><p className="text-sm font-medium">{about}</p></div>
                  <ArrowRight className="size-6 shrink-0 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      <section>
        {heading("Start from a template", "/templates")}
        <div className="flex gap-3 overflow-x-auto pb-2">
          {templates.map(([t, bg]) => <Link key={t} to={`/studio/design?t=${encodeURIComponent(t)}`} className="flex aspect-[4/5] w-32 shrink-0 items-end rounded-2xl p-3 text-lg font-extrabold leading-tight text-white transition hover:-translate-y-1 lg:w-auto lg:flex-1" style={{ background: bg }}>{t}</Link>)}
        </div>
      </section>
      <section>{heading("Recent projects", "/projects")}<RecentProjects onCount={setCount} /></section>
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
