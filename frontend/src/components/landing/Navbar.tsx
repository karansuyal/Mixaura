import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "../ui";
import { studios } from "../../lib/studios";

const links = [["Tools", "#tools"], ["Features", "#features"], ["Pricing", "#pricing"], ["FAQ", "#faq"]];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const scroll = () => {
      setScrolled(window.scrollY > 8);
      // From the "Four studios" section downwards the navbar stays away.
      const past = (document.getElementById("studios")?.getBoundingClientRect().top ?? Infinity) <= 81;
      setHidden(past);
      if (past) setOpen(false);
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  useEffect(() => {
    const dismiss = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key !== "Escape" : (e.target as Element).closest("header")) return;
      setOpen(false);
      document.querySelector("header details")?.removeAttribute("open");
    };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => { document.removeEventListener("keydown", dismiss); document.removeEventListener("pointerdown", dismiss); };
  }, []);
  const close = () => setOpen(false);
  return (
    <header className={`sticky top-0 z-30 transition-all duration-300 ${hidden ? "invisible -translate-y-full opacity-0" : ""} ${scrolled ? "px-2 pt-2" : ""}`}>
      <div aria-hidden className="lp-progress" />
      <div className={`mx-auto transition-all duration-300 ${scrolled || open ? "max-w-6xl rounded-2xl border border-border bg-bg/80 shadow-xl shadow-black/30 backdrop-blur-lg" : "max-w-6xl border border-transparent"}`}>
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-5">
        <span className="mr-auto"><Logo /></span>
        <details className="relative hidden md:block">
          <summary className="flex cursor-pointer list-none items-center gap-1 text-sm text-muted hover:text-text">Studios<ChevronDown className="size-4" /></summary>
          <div className="absolute left-0 mt-3 w-52 rounded-xl border border-border bg-surface p-2 shadow-2xl">
            {studios.map((s) => <a key={s.id} href={`#studio-${s.id}`} onClick={(e) => e.currentTarget.closest("details")!.removeAttribute("open")} className="block rounded-lg px-3 py-2 text-sm hover:bg-surface-2">{s.name}</a>)}
          </div>
        </details>
        {links.map(([name, href]) => <a key={href} href={href} className="hidden text-sm text-muted hover:text-text md:block">{name}</a>)}
        <Link to="/login" className="py-3 text-sm font-semibold">Login</Link>
        <Link to="/signup" className="rounded-[10px] bg-action px-3 py-2.5 text-sm font-semibold whitespace-nowrap text-white hover:brightness-110 sm:px-4">Get Started</Link>
        <button type="button" className="grid size-11 place-items-center md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </nav>
      {open && (
        <div className="border-t border-border px-5 py-2 md:hidden">
          {[["Studios", "#studios"], ...links].map(([name, href]) => <a key={href} href={href} onClick={close} className="block py-3">{name}</a>)}
        </div>
      )}
      </div>
    </header>
  );
}
