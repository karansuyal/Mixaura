import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff } from "lucide-react";
import { api } from "../api";
import { Button, Input, Logo, ThemeToggle } from "../components/ui";
import { useAuth } from "../lib/auth";
import { studios } from "../lib/studios";

export default function AuthPage({ signup = false }) {
  const [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [show, setShow] = useState(false), [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false), [error, setError] = useState("");
  const { refresh } = useAuth();
  const go = useNavigate();
  const badEmail = !/^\S+@\S+\.\S+$/.test(email);
  const badPassword = password.length < 10 || password.length > 128;

  async function submit(e: FormEvent) {
    e.preventDefault(); setTried(true); setError("");
    if (badEmail || badPassword) return;
    setBusy(true);
    try {
      await api(`/api/v1/auth/${signup ? "register" : "login"}`, { email, password });
      await refresh(); go("/", { replace: true });
    } catch (err) {
      setError(err instanceof TypeError ? "Can’t reach Mixaura. Try again." : (err as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0d0b33] p-12 text-white lg:flex">
        <Logo />
        <div>
          <h2 className="text-4xl font-bold leading-tight">One Platform.<br /><span className="text-grad">Endless Possibilities.</span></h2>
          <p className="mt-4 text-[#aaa8d0]">{signup ? "Start your free creative journey." : "Welcome back. Continue creating."}</p>
        </div>
        <img src={`/art/${signup ? "cubes" : "login"}.webp`} alt="" className="w-72 self-center [mask-image:radial-gradient(closest-side,black_70%,transparent)]" />
      </aside>
      <main className="hero-grad flex flex-col gap-6 p-4 sm:p-6">
        <div className="flex items-center justify-between"><span className="lg:invisible"><Logo /></span><ThemeToggle /></div>
        <form noValidate onSubmit={submit} data-theme="light" className="m-auto my-auto w-full max-w-md space-y-4 rounded-3xl bg-surface p-6 text-text shadow-2xl sm:p-10">
          <h1 className="text-2xl font-bold tracking-tight">{signup ? "Create your account" : "Log in to Mixaura"}</h1>
          <label className="block space-y-1.5 text-sm font-medium">Email
            <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={tried && badEmail} />
            {tried && badEmail && <span className="block text-error">Enter a valid email address.</span>}
          </label>
          <div className="space-y-1.5 text-sm font-medium">
            <label htmlFor="password">Password</label>
            <div className="relative">
              <Input id="password" type={show ? "text" : "password"} autoComplete={signup ? "new-password" : "current-password"}
                value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={tried && badPassword} />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute right-0 top-0 grid size-11 place-items-center text-muted">
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            <p className={tried && badPassword ? "text-error" : "font-normal text-muted"}>Use 10 to 128 characters.</p>
          </div>
          {!signup && <Link className="block text-sm font-semibold text-link" to="/forgot-password">Forgot password?</Link>}
          {error && <p role="alert" className="rounded-[10px] border border-error p-3 text-sm text-error">{error}</p>}
          <Button type="submit" loading={busy} className="w-full">{signup ? "Create account" : "Log in"}</Button>
          <p className="text-center text-sm text-muted">{signup ? "Already have an account? " : "New to Mixaura? "}
            <Link className="font-semibold text-link" to={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Sign up"}</Link></p>
        </form>
      </main>
    </div>
  );
}
