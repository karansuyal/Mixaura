import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../lib/auth";

const title = "text-2xl font-bold tracking-tight";
const day = (d: string) => new Date(d).toLocaleDateString("en-IN", { dateStyle: "medium" });

function useData<T>(path: string) {
  const [data, setData] = useState<T>(), [error, setError] = useState("");
  useEffect(() => { api<T>(path).then(setData, (e: Error) => setError(e.message)); }, [path]);
  return { data, state: error ? <p role="alert" className="mt-4 text-error">{error}</p> : !data && <p role="status" className="mt-4 text-muted">Loading…</p> };
}

const List = ({ rows }: { rows: [string, string, string][] }) => (
  <ul className="card mt-5 divide-y divide-border">
    {rows.map(([key, left, right]) => <li key={key} className="flex flex-wrap justify-between gap-2 p-4 text-sm"><span className="break-all">{left}</span><span className="text-muted">{right}</span></li>)}
  </ul>
);

export function Credits() {
  const { user } = useAuth();
  const { data, state } = useData<{ id: number; amount: number; reason: string; created_at: string }[]>("/api/v1/credits/history");
  return <>
    <h1 className={title}>Credits</h1>
    <p className="mt-1 text-muted">Balance: <b>{user!.credits}</b></p>
    {state}
    {data && <List rows={data.map((t) => [String(t.id), `${t.amount > 0 ? "+" : ""}${t.amount} · ${t.reason}`, day(t.created_at)])} />}
  </>;
}

type Stats = { users: number; new_users_7d: number; projects: number; credits_outstanding: number; recent: { email: string; created_at: string }[] };
export function Admin() {
  const { data, state } = useData<Stats>("/api/v1/admin/stats");
  return <>
    <h1 className={title}>Admin</h1>
    {state}
    {data && <>
      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {([["Users", data.users], ["New in 7 days", data.new_users_7d], ["Saved projects", data.projects], ["Unused credits", data.credits_outstanding]] as const).map(([label, n]) =>
          <div key={label} className="card p-5"><p className="text-sm text-muted">{label}</p><p className="mt-2 text-3xl font-bold">{n}</p></div>)}
      </div>
      <h2 className="mt-8 font-semibold">Newest users</h2>
      <List rows={data.recent.map((u) => [u.email, u.email, day(u.created_at)])} />
    </>}
  </>;
}
