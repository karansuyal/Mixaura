import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { api } from "../api";
import { Button, Input, Logo } from "../components/ui";
import { useAuth } from "../lib/auth";

function Form({ fields, action, done, send }: { fields: [string, string, string][]; action: string; done: string; send: (v: Record<string, string>) => Promise<unknown> }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ text: "", bad: false });
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true); setMsg({ text: "", bad: false });
    try {
      await send(Object.fromEntries(new FormData(form)) as Record<string, string>);
      form.reset(); setMsg({ text: done, bad: false });
    } catch (err) { setMsg({ text: (err as Error).message, bad: true }); }
    finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      {fields.map(([name, label, type]) => (
        <label key={name} className="block text-sm font-medium">{label}
          <Input name={name} type={type} required {...(type === "password" && name !== "password_check" && !name.startsWith("current") ? { minLength: 10, maxLength: 128 } : {})} />
        </label>
      ))}
      {msg.text && <p role={msg.bad ? "alert" : "status"} className={`text-sm ${msg.bad ? "text-error" : "text-muted"}`}>{msg.text}</p>}
      <Button type="submit" loading={busy}>{action}</Button>
    </form>
  );
}

const Page = ({ title, children }: { title: string; children: ReactNode }) => (
  <main className="mx-auto max-w-sm space-y-5 px-5 py-16">
    <Logo /><h1 className="text-2xl font-bold">{title}</h1>{children}
    <Link to="/login" className="block text-sm font-semibold text-link">Back to log in</Link>
  </main>
);

export const Forgot = () => (
  <Page title="Reset your password">
    <Form fields={[["email", "Email", "email"]]} action="Send reset link" done="If that account exists, a reset link has been sent." send={(v) => api("/api/v1/auth/forgot-password", v)} />
  </Page>
);

export function ResetPassword() {
  const { refresh } = useAuth();
  const token = window.location.hash.slice(1);
  return (
    <Page title="Choose a new password">
      <Form fields={[["password", "New password (10 characters or more)", "password"]]} action="Set password" done="Password changed. You can log in now."
        send={async (v) => { await api("/api/v1/auth/reset-password", { token, password: v.password }); await refresh(); }} />
    </Page>
  );
}

export function Settings() {
  const { user, refresh } = useAuth();
  const card = "space-y-3 rounded-[14px] border border-border bg-surface p-5";
  return (
    <div className="max-w-md space-y-5">
      <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
      <p className="break-all text-muted">{user!.email}</p>
      <section className={card}>
        <h2 className="font-semibold">Change password</h2>
        <Form fields={[["current_password", "Current password", "password"], ["new_password", "New password (10 characters or more)", "password"]]}
          action="Change password" done="Password changed. Other devices are logged out." send={(v) => api("/api/v1/users/me/password", v)} />
      </section>
      <section className={card}>
        <h2 className="font-semibold text-error">Delete account</h2>
        <p className="text-sm text-muted">This permanently removes your account, projects and credits.</p>
        <Form fields={[["password_check", "Enter your password to confirm", "password"]]} action="Delete my account" done="Account deleted."
          send={async (v) => { await api("/api/v1/users/me/delete", { password: v.password_check }); await refresh(); }} />
      </section>
    </div>
  );
}
