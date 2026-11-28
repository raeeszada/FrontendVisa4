"use client";
import { Fragment, useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import AdminAccount from "@/components/AdminAccount";
import { AdminApp, ApiError, Detail, Msg, STATUSES, Status, api, errMsg } from "@/lib/api";

const tone: Record<Status, string> = { Received: "bg-sky text-ocean", "Documents verified": "bg-indigo-50 text-indigo-700", Processing: "bg-amber-50 text-amber-700", Approved: "bg-green-50 text-green-700", Rejected: "bg-red-50 text-stamp" };
const IDLE = 15 * 60_000;

export default function Admin() {
  const [apps, setApps] = useState<AdminApp[] | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [f, setF] = useState<"All" | Status>("All");
  const [open, setOpen] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [err, setErr] = useState("");

  const signOut = useCallback(async () => {
    try { await fetch("/api/admin/logout", { method: "POST" }); } catch { /* ignore */ }
    window.location.href = "/admin/login";
  }, []);
  const fail = useCallback((e: unknown) => { if (e instanceof ApiError && e.status === 401) window.location.href = "/admin/login"; else setErr(errMsg(e)); }, []);

  useEffect(() => {
    api<AdminApp[]>("/api/admin/applications").then(setApps).catch(fail);
    api<Msg[]>("/api/admin/messages").then(setMsgs).catch(fail);
  }, [fail]);
  useEffect(() => {
    let t = setTimeout(signOut, IDLE);
    const reset = () => { clearTimeout(t); t = setTimeout(signOut, IDLE); };
    const ev = ["mousemove", "keydown", "click", "scroll"];
    ev.forEach((e) => window.addEventListener(e, reset));
    return () => { clearTimeout(t); ev.forEach((e) => window.removeEventListener(e, reset)); };
  }, [signOut]);

  async function change(ref: string, status: Status) {
    setErr("");
    try {
      await api(`/api/admin/applications/${ref}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      setApps((a) => a && a.map((x) => (x.ref === ref ? { ...x, status } : x)));
    } catch (e) { fail(e); }
  }
  async function toggle(ref: string) {
    if (open === ref) { setOpen(null); return; }
    setOpen(ref); setDetail(null);
    try { setDetail(await api<Detail>(`/api/admin/applications/${ref}`)); } catch (e) { fail(e); }
  }

  const all = apps ?? [];
  const list = all.filter((a) => (f === "All" || a.status === f) && `${a.name} ${a.ref} ${a.email} ${a.country}`.toLowerCase().includes(q.toLowerCase()));
  const count = (s: Status[]) => all.filter((a) => s.includes(a.status)).length;
  const stats: [string, number, string][] = [["Total applications", all.length, "file"], ["In progress", count(["Received", "Documents verified", "Processing"]), "clock"], ["Approved", count(["Approved"]), "check"], ["Rejected", count(["Rejected"]), "x"]];

  return (
    <div className="mx-auto max-w-[120rem] px-4 py-10 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-3 font-display text-3xl font-semibold"><Icon name="shield" className="h-8 w-8 text-ocean" />Admin dashboard</h1>
        <button className="btn-ghost" onClick={signOut}>Sign out</button>
      </div>
      <p className="mt-2 text-mute">Signed out automatically after 15 minutes of inactivity.</p>
      {err && <p className="mt-4 rounded-lg bg-red-50 p-3 text-stamp" role="alert">{err}</p>}

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([l, n, ic], i) => (
          <div key={l} className="animate-rise rounded-xl border border-line bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg" style={{ animationDelay: `${i * 0.08}s` }}>
            <span className="text-ocean"><Icon name={ic} className="h-7 w-7" /></span>
            <p className="mt-2 text-mute">{l}</p><p className="font-display text-3xl font-semibold">{n}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <input className="input !w-72" placeholder="Search name, reference, email" aria-label="Search applications" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input !w-56" aria-label="Filter by status" value={f} onChange={(e) => setF(e.target.value as "All" | Status)}>
          <option>All</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {apps && apps.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-line bg-white p-10 text-center">
          <p className="text-lg">No applications yet.</p>
          <p className="mt-1 text-mute">New applications will appear here as soon as someone applies.</p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-sky"><tr>{["Reference", "Applicant", "Destination", "Fee", "Submitted", "Status"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {list.map((a) => (
                <Fragment key={a.ref}>
                  <tr className="cursor-pointer border-t border-line transition hover:bg-sky/40" onClick={() => toggle(a.ref)}>
                    <td className="p-3 font-medium">{a.ref}</td>
                    <td className="p-3">{a.name}<br /><span className="text-sm text-mute">{a.email}</span></td>
                    <td className="p-3">{a.country}<br /><span className="text-sm text-mute">{a.visa}</span></td>
                    <td className="p-3">${a.fee}</td>
                    <td className="p-3 text-sm text-mute">{new Date(a.createdAt).toLocaleDateString("en-GB")}</td>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <select aria-label={`Status for ${a.ref}`} value={a.status} onChange={(e) => change(a.ref, e.target.value as Status)} className={`rounded-full border-0 px-3 py-1.5 text-sm font-medium transition ${tone[a.status]}`}>
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                  {open === a.ref && (
                    <tr className="bg-sky/30"><td colSpan={6} className="p-5">
                      {!detail ? <p className="text-mute">Loading...</p> : (
                        <div className="grid animate-rise gap-4 sm:grid-cols-2 lg:grid-cols-5">
                          {[["Date of birth", detail.dob], ["Passport number", detail.passportNo], ["Passport expiry", detail.passportExpiry], ["Nationality", detail.nationality], ["Arrival date", detail.arrival]].map(([l, v]) => <div key={l}><p className="text-sm text-mute">{l}</p><p className="font-medium">{v}</p></div>)}
                        </div>
                      )}
                    </td></tr>
                  )}
                </Fragment>
              ))}
              {apps && list.length === 0 && apps.length > 0 && <tr><td colSpan={6} className="p-6 text-center text-mute">No applications match.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="mt-12 font-display text-2xl font-semibold">Contact messages</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {msgs.map((m) => (
          <div key={m.id} className="rounded-xl border border-line bg-white p-5 shadow-sm">
            <p className="font-medium">{m.name} <span className="text-sm text-mute">({m.email}) - {new Date(m.createdAt).toLocaleDateString("en-GB")}</span></p>
            <p className="mt-2 whitespace-pre-wrap text-mute">{m.message}</p>
          </div>
        ))}
        {msgs.length === 0 && <p className="text-mute">No messages yet.</p>}
      </div>
           <AdminAccount />
    </div>
  );
}
