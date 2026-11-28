"use client";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { api, errMsg } from "@/lib/api";

export default function AdminAccount() {
  const [email, setEmail] = useState("");
  const [cur, setCur] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    api<{ email: string }>("/api/admin/me").then((d) => { setEmail(d.email); setNewEmail(d.email); }).catch(() => undefined);
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const emailChanged = newEmail.trim().toLowerCase() !== email;
    if (!cur) { setMsg({ ok: false, text: "Enter your current password." }); return; }
    if (!emailChanged && !pw) { setMsg({ ok: false, text: "Change the email or enter a new password." }); return; }
    if (pw && pw.length < 12) { setMsg({ ok: false, text: "The new password must be at least 12 characters." }); return; }
    if (pw && pw !== pw2) { setMsg({ ok: false, text: "The two new passwords do not match." }); return; }
    setBusy(true);
    try {
      await api("/api/admin/account", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current_password: cur, new_email: emailChanged ? newEmail : null, new_password: pw || null }),
      });
      if (emailChanged) setEmail(newEmail.trim().toLowerCase());
      setCur(""); setPw(""); setPw2("");
      setMsg({ ok: true, text: "Saved. Use the new details the next time you sign in." });
    } catch (err) { setMsg({ ok: false, text: errMsg(err) }); }
    setBusy(false);
  }

  return (
    <section className="mt-12 max-w-xl">
      <h2 className="flex items-center gap-2 font-display text-2xl font-semibold"><Icon name="lock" className="h-6 w-6 text-ocean" />Account settings</h2>
      <p className="mt-1 text-mute">Change the admin email or password. Other signed-in sessions are signed out after a change.</p>
      <form onSubmit={save} className="mt-4 grid gap-4 rounded-xl border border-line bg-white p-6 shadow-sm">
        <label><span className="mb-1 block text-sm font-medium">Admin email</span><input className="input" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} autoComplete="username" /></label>
        <label><span className="mb-1 block text-sm font-medium">New password <span className="text-mute">(leave empty to keep the current one)</span></span><input className="input" type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></label>
        <label><span className="mb-1 block text-sm font-medium">Repeat new password</span><input className="input" type={show ? "text" : "password"} value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#1D5FA8]" checked={show} onChange={(e) => setShow(e.target.checked)} />Show passwords</label>
        <label><span className="mb-1 block text-sm font-medium">Current password (required to save)</span><input className="input" type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" /></label>
        {msg && <p role="alert" className={`animate-rise text-sm ${msg.ok ? "text-green-700" : "text-stamp"}`}>{msg.text}</p>}
        <button className="btn" disabled={busy}>{busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : "Save changes"}</button>
      </form>
    </section>
  );
}