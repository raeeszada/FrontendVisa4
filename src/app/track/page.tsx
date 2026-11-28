"use client";
import { useState } from "react";
import Icon from "@/components/Icon";
import { STATUSES, Status, api, errMsg } from "@/lib/api";

type Result = { ref: string; name: string; country: string; visa: string; status: Status };
const flow: Status[] = STATUSES.filter((s) => s !== "Rejected");

export default function Track() {
  const [ref, setRef] = useState("");
  const [email, setEmail] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setRes(null); setMsg("");
    const r = ref.trim().toUpperCase();
    if (!/^VP-\d{6}$/.test(r)) { setMsg("Enter a reference like VP-123456."); return; }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setMsg("Enter the email you used when applying."); return; }
    setBusy(true);
    try { setRes(await api<Result>(`/api/track?ref=${encodeURIComponent(r)}&email=${encodeURIComponent(email.trim())}`)); }
    catch (e2) { setMsg(errMsg(e2)); }
    setBusy(false);
  }
  const idx = res ? flow.indexOf(res.status) : -1;

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-display text-3xl font-semibold">Track your application</h1>
      <form onSubmit={check} className="mt-6 grid gap-3">
        <input className="input" placeholder="Reference number (VP-123456)" aria-label="Reference number" value={ref} onChange={(e) => setRef(e.target.value)} />
        <input className="input" type="email" placeholder="Email used in the application" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn" disabled={busy}>{busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : "Check status"}</button>
      </form>
      {msg && <p className="mt-3 animate-rise text-stamp" role="alert">{msg}</p>}
      {res && (
        <div className="mt-8 animate-rise rounded-xl border border-line bg-white p-6 shadow-sm">
          <p className="text-mute">{res.visa} - {res.country}</p>
          <p className="font-display text-xl font-semibold">{res.name}</p>
          {res.status === "Rejected" ? (
            <p className="mt-5 rounded-lg bg-red-50 p-4 text-stamp">This application was not approved. Contact us for the reason and next steps.</p>
          ) : (
            <ol className="mt-6 space-y-4">
              {flow.map((s, i) => (
                <li key={s} className={`flex items-center gap-3 ${i <= idx ? "font-medium" : "text-mute"}`}>
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-white transition ${i <= idx ? "bg-ocean" : "bg-line"}`}>{i <= idx && <Icon name="check" className="h-4 w-4" />}</span>{s}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
