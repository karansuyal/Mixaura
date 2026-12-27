// shadcn/ui-style primitives, written by hand.
import type { ButtonHTMLAttributes, InputHTMLAttributes } from "react";
import { LoaderCircle, Moon, Sun } from "lucide-react";
import { useState } from "react";

export function Button({ loading, className = "", children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button {...p} disabled={loading || p.disabled}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-[10px] btn-grad bg-action px-4 shadow-lg shadow-action/30 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60 ${className}`}>
      {loading && <LoaderCircle className="size-4 animate-spin" />}{children}
    </button>
  );
}

export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => (
  <input {...p} className="h-11 w-full rounded-[10px] border border-border bg-surface px-3 text-base aria-[invalid=true]:border-error" />
);

export function ThemeToggle() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button aria-label={`Switch to ${next} theme`} className="grid size-10 place-items-center rounded-[10px] border border-border bg-surface hover:bg-surface-2"
      onClick={() => {
        document.documentElement.dataset.theme = next; setTheme(next);
        try { localStorage.setItem("theme", next); } catch { /* storage blocked */ }
      }}>
      {next === "dark" ? <Moon className="size-4" /> : <Sun className="size-4" />}
    </button>
  );
}

export const Logo = () => (
  <span className="flex items-center gap-2 text-lg font-bold tracking-tight">
    <span className="grid size-8 place-items-center rounded-[10px] btn-grad text-white">M</span>Mixaura
  </span>
);
