"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { CONTACT } from "@/lib/contact";
import { countries } from "@/lib/data";
import { errMsg, post } from "@/lib/api";

type Opt = { v: string; label: string; say: string[] };
type Q = { id: string; icon: string; tag: string; title: string; ask: string; kind: "text" | "tel" | "country" | "choice"; ph?: string; opts?: Opt[] };
type Result = { score: number; band: string; tips: string[] };
type RecEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type Rec = { lang: string; interimResults: boolean; maxAlternatives: number; start: () => void; abort: () => void; onresult: ((e: RecEvent) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };
type RecCtor = new () => Rec;

const PHONE_RX = /^\+?[0-9 ()-]{7,20}$/;
const BLOCKED = ["study", "work"];
const BLOCK_MSG = "This platform provides only visit, holiday and business visas.";

const QS: Q[] = [
  { id: "name", icon: "user", tag: "FULL NAME", title: "Let's begin your eligibility check.", ask: "What is your full name?", kind: "text", ph: "Enter your full name" },
  { id: "phone", icon: "phone", tag: "MOBILE NUMBER", title: "We'll need a way to reach you.", ask: "What is your mobile number? WhatsApp is preferred.", kind: "tel", ph: "+971 50 123 4567" },
  { id: "destination", icon: "plane", tag: "DESTINATION", title: "Where are you planning to travel?", ask: "Which country do you want to visit?", kind: "country", ph: "Search country" },
  { id: "purpose", icon: "briefcase", tag: "PURPOSE", title: "What is the purpose of your trip?", ask: "What is the main purpose of your trip?", kind: "choice", opts: [
    { v: "tourism", label: "Tourism or holiday", say: ["tourism", "tourist", "holiday", "vacation", "travel", "tour", "visit"] },
    { v: "family", label: "Family holiday or visit", say: ["family", "family holiday", "family holidays", "family visit", "relative", "relatives"] },
    { v: "business", label: "Business visa", say: ["business", "business visa", "business trip", "meeting", "conference"] },
    { v: "study", label: "Study visa", say: ["study", "studies", "study visa", "student visa", "education"] },
    { v: "work", label: "Work permit", say: ["work", "job", "work permit", "work visa", "employment"] },
  ] },
  { id: "passport", icon: "id", tag: "PASSPORT", title: "Let's check your passport.", ask: "How long is your passport valid for?", kind: "choice", opts: [
    { v: "gt12", label: "More than 12 months", say: ["more than twelve", "more than 12", "over a year", "over twelve", "above a year", "a year or more", "one year or more", "long"] },
    { v: "6to12", label: "6 to 12 months", say: ["six to twelve", "6 to 12", "between six", "six months", "few months", "about a year"] },
    { v: "lt6", label: "Less than 6 months", say: ["less than six", "less than 6", "under six", "expired", "expire soon", "about to expire", "no passport"] },
  ] },
  { id: "history", icon: "pin", tag: "TRAVEL HISTORY", title: "Tell us about your travels.", ask: "Have you travelled abroad or held visas before?", kind: "choice", opts: [
    { v: "none", label: "No previous visas", say: ["none", "no previous", "never", "first time", "no travel", "not yet", "nothing", "no"] },
    { v: "some", label: "A few trips", say: ["few", "some", "one or two", "couple", "a bit", "moderate"] },
    { v: "strong", label: "UK, US, Schengen, Canada or Australia", say: ["uk", "us", "schengen", "canada", "australia", "america", "europe", "strong", "many", "lots", "multiple countries"] },
  ] },
  { id: "refusals", icon: "x", tag: "VISA REFUSALS", title: "Any visa refusals?", ask: "Have you ever been refused a visa?", kind: "choice", opts: [
    { v: "none", label: "No refusals", say: ["none", "never", "no refusals", "nothing", "clean", "no"] },
    { v: "once", label: "Once", say: ["once", "one", "1", "one time", "single", "yes once"] },
    { v: "multiple", label: "More than once", say: ["more than once", "multiple", "twice", "two", "three", "many", "several", "more than one"] },
  ] },
  { id: "work", icon: "briefcase", tag: "EMPLOYMENT", title: "What do you do?", ask: "What is your current work situation?", kind: "choice", opts: [
    { v: "employed", label: "Employed", say: ["employed", "employee", "salaried", "working", "job", "i work"] },
    { v: "business", label: "Business owner or self-employed", say: ["business", "self employed", "own business", "owner", "freelance", "freelancer"] },
    { v: "student", label: "Student", say: ["student", "studying", "university"] },
    { v: "other", label: "Unemployed or other", say: ["unemployed", "jobless", "housewife", "retired", "other", "not working"] },
  ] },
  { id: "income", icon: "card", tag: "MONTHLY INCOME", title: "A little about your finances.", ask: "What is your approximate monthly income in US dollars?", kind: "choice", opts: [
    { v: "low", label: "Under $1,000", say: ["under 1000", "less than 1000", "under one thousand", "less than one thousand", "low"] },
    { v: "mid", label: "$1,000 to $3,000", say: ["1000 to 3000", "one thousand to three thousand", "medium", "middle", "average", "moderate"] },
    { v: "high", label: "$3,000 to $6,000", say: ["3000 to 6000", "three thousand to six thousand", "good", "high"] },
    { v: "vhigh", label: "Above $6,000", say: ["above 6000", "over 6000", "more than 6000", "above six thousand", "over six thousand", "more than six thousand", "very high"] },
  ] },
  { id: "funds", icon: "file", tag: "BANK STATEMENTS", title: "Proof of funds.", ask: "Can you show the last six months of bank statements?", kind: "choice", opts: [
    { v: "yes", label: "Yes, I can", say: ["yes", "yeah", "yep", "sure", "i can", "i have", "available", "ready"] },
    { v: "no", label: "Not yet", say: ["no", "nope", "not yet", "not really", "cannot", "cant", "dont have", "do not have"] },
  ] },
  { id: "timing", icon: "calendar", tag: "TRAVEL DATE", title: "When do you plan to travel?", ask: "When do you plan to travel?", kind: "choice", opts: [
    { v: "soon", label: "Within 1 month", say: ["within one month", "this month", "next week", "soon", "urgent", "immediately", "asap", "few weeks"] },
    { v: "mid", label: "In 1 to 3 months", say: ["one to three months", "1 to 3 months", "next month", "two months", "few months"] },
    { v: "later", label: "More than 3 months away", say: ["more than three months", "more than 3", "later", "next year", "long time", "six months"] },
    { v: "unsure", label: "Not decided yet", say: ["not decided", "not sure", "undecided", "dont know", "unsure", "no idea", "maybe", "flexible"] },
  ] },
];

// ---------- voice helpers (browser speech: no server, no API key) ----------
const NUM: Record<string, string> = { zero: "0", oh: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", plus: "+" };
const ALIAS: Record<string, string> = { uk: "United Kingdom", britain: "United Kingdom", england: "United Kingdom", america: "United States", usa: "United States", us: "United States", uae: "United Arab Emirates", dubai: "United Arab Emirates", emirates: "United Arab Emirates", korea: "South Korea", "czech republic": "Czechia", holland: "Netherlands" };
const norm = (t: string) => t.toLowerCase().replace(/[$,']/g, "").replace(/[^a-z0-9+ ]/g, " ").replace(/\s+/g, " ").trim();
const has = (text: string, kw: string) => new RegExp(`(^| )${norm(kw).replace(/\+/g, "\\+")}( |$)`).test(text);
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const getRec = (): RecCtor | undefined => { const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor }; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };

function speak(text: string) {
  return new Promise<void>((res) => {
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US"; u.rate = 0.98;
      u.onend = () => res(); u.onerror = () => res();
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch { res(); }
  });
}
function listen(ref: { current: Rec | null }) {
  return new Promise<string>((resolve, reject) => {
    const C = getRec();
    if (!C) { reject(new Error("unsupported")); return; }
    const r = new C();
    ref.current = r;
    r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 1;
    let done = false;
    r.onresult = (e) => { done = true; resolve(e.results[0][0].transcript); };
    r.onerror = (e) => { if (!done) { done = true; reject(new Error(e.error)); } };
    r.onend = () => { if (!done) { done = true; resolve(""); } };
    try { r.start(); } catch (e) { reject(e as Error); }
  });
}
function parseAnswer(q: Q, said: string): string | null {
  const t = norm(said);
  if (q.kind === "text") {
    const s = said.replace(/^(my name is|my name's|i am|i'm|this is|it is|it's)\s+/i, "").replace(/[.,!?]+$/g, "").trim();
    return s.length < 2 ? null : s.replace(/\b\w/g, (m) => m.toUpperCase());
  }
  if (q.kind === "tel") {
    const s = t.split(" ").map((w) => NUM[w] ?? w).join("");
    const digits = s.replace(/[^0-9+]/g, "");
    const d = digits.replace(/\+/g, "");
    return d.length < 7 || d.length > 15 ? null : (digits.startsWith("+") ? "+" : "") + d;
  }
  if (q.kind === "country") {
    let best = "";
    for (const c of countries) if (has(t, c.name) && c.name.length > best.length) best = c.name;
    if (!best) for (const [k, v] of Object.entries(ALIAS)) if (has(t, k)) best = v;
    return best || null;
  }
  let best: { v: string; len: number } | null = null;
  for (const o of q.opts ?? []) for (const k of o.say) { const L = norm(k).length; if (has(t, k) && (!best || L > best.len)) best = { v: o.v, len: L }; }
  return best ? best.v : null;
}
const resultText = (r: Result, dest: string, who: string) =>
  `Thank you ${who}. Your estimated eligibility for ${dest} is ${r.score} percent. ${r.band === "Needs work" ? "That means your profile needs some work." : `That is a ${r.band.toLowerCase()} profile.`} ${r.tips[0] ?? ""}`;
const spoken = (q: Q) => (q.kind === "choice" ? `${q.ask} ${q.opts!.map((o) => o.label).join(", or ")}.` : q.ask);

export default function Eligibility() {
  const [stage, setStage] = useState<"choose" | "details" | "quiz" | "sending" | "result">("choose");
  const [mode, setMode] = useState<"chat" | "voice">("chat");
  const [ranMode, setRanMode] = useState<"chat" | "voice">("chat");
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<Record<string, string>>({});
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [voiceOk, setVoiceOk] = useState(false);
  const [vs, setVs] = useState<"idle" | "speaking" | "listening" | "thinking">("idle");
  const [heard, setHeard] = useState("");
  const [note, setNote] = useState("");
  const [retry, setRetry] = useState(0);
  const [dName, setDName] = useState("");
  const [dPhone, setDPhone] = useState("");
  const [shown, setShown] = useState(false);
  const runId = useRef(0);
  const recRef = useRef<Rec | null>(null);

  const q = QS[step];
  const matches = q.kind === "country" && text.trim() ? countries.filter((c) => c.name.toLowerCase().includes(text.trim().toLowerCase())).slice(0, 8) : [];

  useEffect(() => { setVoiceOk(!!getRec() && "speechSynthesis" in window); }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setText(ans[QS[step].id] ?? ""); setErr(""); }, [step]);
  useEffect(() => { if (stage === "result") { const t = setTimeout(() => setShown(true), 150); return () => clearTimeout(t); } setShown(false); }, [stage]);

  // in voice mode the assistant reads the final percentage aloud
  useEffect(() => {
    if (stage !== "result" || ranMode !== "voice" || !result) return;
    const t = setTimeout(() => { void speak(resultText(result, ans.destination, ans.name?.split(" ")[0] ?? "")); }, 700);
    return () => { clearTimeout(t); try { window.speechSynthesis?.cancel(); } catch { /* ignore */ } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, ranMode, result]);

  function stopAll() {
    runId.current++;
    try { window.speechSynthesis?.cancel(); recRef.current?.abort(); } catch { /* ignore */ }
    setVs("idle");
  }
  function restart() { stopAll(); setStage("choose"); setMode("chat"); setStep(0); setAns({}); setText(""); setErr(""); setResult(null); setHeard(""); setNote(""); }

  async function finish(all: Record<string, string>) {
    setStage("sending");
    const { name, phone, ...rest } = all;
    try {
      // family visit is sent to the API as tourism, business stays business
      const r = await post<Result>("/api/eligibility", { name, phone, mode, answers: { ...rest, purpose: rest.purpose === "business" ? "business" : "tourism", nationality: "Pakistani" } });
      setResult(r); setRanMode(mode); setStage("result");
    } catch (e) { setErr(errMsg(e)); setMode("chat"); setStage("quiz"); }
  }
  function commit(v: string) {
    const all = { ...ans, [QS[step].id]: v };
    setAns(all); setErr("");
    if (QS[step].id === "purpose" && BLOCKED.includes(v)) { setErr(BLOCK_MSG); return; }
    if (step < QS.length - 1) setStep(step + 1); else void finish(all);
  }
  const commitRef = useRef(commit);
  commitRef.current = commit;

  function submitText() {
    const v = text.trim();
    if (q.kind === "tel" && !PHONE_RX.test(v)) { setErr("Enter a valid phone number, for example +971 50 123 4567."); return; }
    if (q.kind === "country") {
      const c = countries.find((x) => x.name.toLowerCase() === v.toLowerCase()) ?? matches[0];
      if (!c) { setErr("Choose a country from the list."); return; }
      commit(c.name); return;
    }
    if (v.length < 2) { setErr("Please enter at least 2 characters."); return; }
    commit(v);
  }
  function startVoice() {
    const n = dName.trim(), p = dPhone.trim();
    if (n.length < 2) { setErr("Enter your full name."); return; }
    if (!PHONE_RX.test(p)) { setErr("Enter a valid phone number."); return; }
    setErr(""); setNote(""); setHeard(""); setAns({ name: n, phone: p }); setMode("voice"); setStep(2); setStage("quiz");
  }

  // voice conversation: ask, listen, understand, move on
  useEffect(() => {
    if (mode !== "voice" || stage !== "quiz") return;
    const id = ++runId.current;
    const alive = () => runId.current === id;
    (async () => {
      const qq = QS[step];
      let tries = 0;
      setNote("");
      while (alive() && tries < 3) {
        setVs("speaking"); setHeard("");
        await speak(tries === 0 ? spoken(qq) : "Please say it again.");
        if (!alive()) return;
        setVs("listening");
        let said = "";
        try { said = await listen(recRef); }
        catch (e) {
          const m = (e as Error).message;
          if (m === "not-allowed" || m === "service-not-allowed") { setVs("idle"); setNote("Microphone access is blocked. Allow it in the browser address bar, or type your answers."); return; }
        }
        if (!alive()) return;
        setVs("thinking"); setHeard(said);
        const v = said ? parseAnswer(qq, said) : null;
        if (v === null) { tries++; if (tries < 3) await speak(said ? "Sorry, I did not catch that." : "I did not hear anything."); continue; }
        if (qq.id === "purpose" && BLOCKED.includes(v)) {
          commitRef.current(v);
          setVs("speaking");
          await speak(BLOCK_MSG);
          tries++;
          continue;
        }
        if (qq.kind === "text" || qq.kind === "tel") {
          setText(v);
          await speak(`I heard ${qq.kind === "tel" ? v.split("").join(" ") : v}. Is that correct?`);
          if (!alive()) return;
          setVs("listening");
          let yn = "";
          try { yn = norm(await listen(recRef)); } catch { yn = ""; }
          if (!alive()) return;
          if (!["yes", "yeah", "yep", "correct", "right", "sure"].some((w) => has(yn, w))) { tries++; continue; }
        } else { setText(qq.kind === "country" ? v : ""); await sleep(500); }
        if (!alive()) return;
        commitRef.current(v);
        return;
      }
      if (alive()) { setVs("idle"); setNote("I could not understand. Type your answer below, or tap the mic to try again."); }
    })();
    return () => { runId.current++; try { window.speechSynthesis?.cancel(); recRef.current?.abort(); } catch { /* ignore */ } };
  }, [mode, stage, step, retry]);

  const Brand = (
    <Link href="/" className="inline-flex items-center gap-2 font-display text-xl font-medium"><span className="text-ocean"><Icon name="plane" className="h-6 w-6" /></span>Visa<span className="text-ocean">4</span></Link>
  );

  // ---------- screens ----------
  if (stage === "choose" || stage === "details") return (
    <div className="mx-auto max-w-3xl px-4 py-14 text-center">
      <div className="mx-auto flex h-20 w-20 animate-float items-center justify-center rounded-2xl bg-sky text-ocean"><Icon name="plane" className="h-10 w-10" /></div>
      <h1 className="mt-6 animate-rise font-display text-4xl font-medium sm:text-5xl">Visa eligibility check</h1>
      <p className="mt-3 animate-rise text-lg text-mute" style={{ animationDelay: ".1s" }}>Answer a few quick questions and get an estimate of how ready your profile is. Choose how you want to answer.</p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        <button disabled={!voiceOk} onClick={() => { setErr(""); setStage("details"); }} className="group animate-rise rounded-2xl border border-line bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-ocean hover:shadow-xl disabled:opacity-50 disabled:hover:translate-y-0" style={{ animationDelay: ".2s" }}>
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky text-ocean group-hover:animate-float-fast"><Icon name="mic" className="h-8 w-8" /></span>
          <span className="mt-4 block font-display text-xl font-medium">Voice assistant</span>
          <span className="mt-1 block text-mute">Speak your answers</span>
        </button>
        <button onClick={() => { setMode("chat"); setStep(0); setAns({}); setStage("quiz"); }} className="group animate-rise rounded-2xl border border-line bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-ocean hover:shadow-xl" style={{ animationDelay: ".3s" }}>
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky text-ocean group-hover:animate-float-fast"><Icon name="message" className="h-8 w-8" /></span>
          <span className="mt-4 block font-display text-xl font-medium">Chat</span>
          <span className="mt-1 block text-mute">Type your answers</span>
        </button>
      </div>
      {!voiceOk && <p className="mt-5 text-sm text-mute">Voice needs a browser with speech recognition, such as Chrome, Edge or Safari. Chat works everywhere.</p>}
      <p className="mt-10 text-sm text-mute">This is an estimate to help you prepare. It is not a visa decision.</p>

      {stage === "details" && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md animate-rise rounded-2xl bg-white p-7 text-left shadow-2xl">
            <h2 className="font-display text-2xl font-medium">Let&apos;s get started</h2>
            <p className="mt-1 text-mute">Enter your details to begin the voice check.</p>
            <label className="mt-5 block"><span className="mb-1 block text-sm font-medium">Full name</span><input className="input" value={dName} onChange={(e) => setDName(e.target.value)} autoComplete="name" /></label>
            <label className="mt-4 block"><span className="mb-1 block text-sm font-medium">Phone number</span><input className="input" value={dPhone} onChange={(e) => setDPhone(e.target.value)} placeholder="+971 50 123 4567" autoComplete="tel" /></label>
            {err && <p className="mt-3 text-sm text-red-700" role="alert">{err}</p>}
            <p className="mt-4 text-xs text-mute">By continuing you agree that we may contact you about your assessment. Voice uses your browser&apos;s speech recognition, which may send audio to the browser maker (for example Google in Chrome). Allow the microphone when asked.</p>
            <div className="mt-5 flex gap-3">
              <button className="btn-ghost flex-1" onClick={() => { setStage("choose"); setErr(""); }}>Cancel</button>
              <button className="btn flex-1" onClick={startVoice}>Continue</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (stage === "sending") return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <span className="mx-auto block h-12 w-12 animate-spin rounded-full border-4 border-line border-t-ocean" />
      <p className="mt-6 font-display text-2xl font-medium">Analysing your profile...</p>
    </div>
  );

  if (stage === "result" && result) {
    const C = 2 * Math.PI * 54;
    const tone = result.band === "Strong" ? "text-green-700" : result.band === "Moderate" ? "text-amber-600" : "text-red-700";
    const stroke = result.band === "Strong" ? "#15803d" : result.band === "Moderate" ? "#d97706" : "#b91c1c";
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 text-center">
        <div className="relative mx-auto h-44 w-44">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <circle cx="60" cy="60" r="54" fill="none" stroke="#D5DEE8" strokeWidth="10" />
            <circle cx="60" cy="60" r="54" fill="none" stroke={stroke} strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={shown ? C * (1 - result.score / 100) : C} style={{ transition: "stroke-dashoffset 1.2s ease-out" }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="font-display text-5xl font-semibold">{result.score}%</span><span className="text-sm text-mute">eligibility</span></div>
        </div>
        <h1 className="mt-6 animate-rise font-display text-3xl font-medium sm:text-4xl">Your estimated eligibility is <span className={tone}>{result.score}%</span></h1>
        <p className={`mt-2 text-lg font-medium ${tone}`}>{result.band === "Needs work" ? "Needs some work" : `${result.band} profile`}</p>
        <p className="mt-2 text-mute">For {ans.destination}. This is an estimate to help you prepare, not a visa decision.</p>
        <ul className="mt-8 space-y-3 text-left">
          {result.tips.map((t, i) => (
            <li key={t} className="flex animate-rise items-start gap-3 rounded-xl border border-line bg-white p-4 shadow-sm" style={{ animationDelay: `${i * 0.08}s` }}>
              <span className="mt-0.5 text-ocean"><Icon name="bulb" className="h-5 w-5" /></span><span>{t}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-mute">Thank you, {ans.name?.split(" ")[0]}. Our team can contact you on {ans.phone} to go through your options.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/apply" className="btn">Start your application</Link>
          <a href={`https://wa.me/${CONTACT.phone2.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="btn-ghost">Talk to a consultant</a>
          {voiceOk && <button className="btn-ghost" onClick={() => void speak(resultText(result, ans.destination, ans.name?.split(" ")[0] ?? ""))}>Listen to the result</button>}
          <button className="btn-ghost" onClick={restart}>Start again</button>
        </div>
      </div>
    );
  }

  const label = (v: string) => q.opts?.find((o) => o.v === v)?.label;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center justify-between">
        {Brand}
        <div className="flex items-center gap-4">
          <span className="font-mono text-sm text-mute">{String(step + 1).padStart(2, "0")} / {QS.length}</span>
          <button className="btn-ghost !px-4 !py-1.5 text-sm" onClick={restart}>Restart</button>
        </div>
      </div>
      <div className="mt-4 h-1 rounded bg-line"><div className="h-1 rounded bg-ocean transition-all duration-500" style={{ width: `${((step + 1) / QS.length) * 100}%` }} /></div>

      {mode === "voice" && (
        <div className="mt-6 flex items-center gap-4 rounded-2xl bg-sky p-4">
          <button onClick={() => { if (vs === "listening") { stopAll(); setVs("idle"); } else { setRetry((r) => r + 1); } }} aria-label={vs === "listening" ? "Stop listening" : "Ask again"}
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ocean text-white transition hover:scale-105 ${vs === "listening" ? "animate-pulse-ring" : ""}`}><Icon name="mic" className="h-7 w-7" /></button>
          <div className="min-w-0 flex-1">
            <p className="font-medium">{vs === "speaking" ? "Speaking..." : vs === "listening" ? "Listening. Speak now." : vs === "thinking" ? "Thinking..." : "Tap the mic to answer by voice"}</p>
            {heard && <p className="truncate text-sm text-mute">You said: &ldquo;{heard}&rdquo;</p>}
            {note && <p className="text-sm text-red-700">{note}</p>}
          </div>
          <button className="text-sm font-medium text-ocean hover:underline" onClick={() => { stopAll(); setMode("chat"); }}>Type instead</button>
        </div>
      )}

      <div key={step} className="mt-10 animate-rise">
        <span className="text-ocean"><Icon name={q.icon} className="h-8 w-8" /></span>
        <p className="mt-1 font-mono text-xs tracking-widest text-ocean">{q.tag}</p>
        <h1 className="mt-4 font-display text-3xl font-medium sm:text-4xl">{q.title}</h1>
        <p className="mt-2 text-lg text-mute">{q.ask}</p>

        {q.kind === "choice" ? (
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {q.opts!.map((o) => (
              <button key={o.v} onClick={() => commit(o.v)} className={`rounded-xl border-2 p-4 text-left font-medium transition duration-200 hover:-translate-y-1 hover:shadow-md ${ans[q.id] === o.v ? "border-ocean bg-sky" : "border-line bg-white hover:border-ocean"}`}>{o.label}</button>
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <input value={text} onChange={(e) => { setText(e.target.value); setErr(""); }} onKeyDown={(e) => e.key === "Enter" && submitText()}
              type={q.kind === "tel" ? "tel" : "text"} placeholder={q.ph} aria-label={q.tag} autoFocus
              className="w-full border-0 border-b-2 border-line bg-transparent py-3 text-2xl outline-none transition focus:border-ocean" />
            {q.kind === "country" && matches.length > 0 && text.trim().toLowerCase() !== matches[0].name.toLowerCase() && (
              <ul className="mt-2 max-h-64 overflow-auto rounded-xl border border-line bg-white shadow-lg">
                {matches.map((c) => <li key={c.slug}><button className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-sky" onClick={() => commit(c.name)}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`https://flagcdn.com/w40/${c.code}.png`} alt="" className="h-4 w-6 rounded-sm object-cover" />{c.name}</button></li>)}
              </ul>
            )}
            <div className="mt-6 flex items-center justify-between">
              <span className="font-mono text-xs text-mute">Press Enter to continue</span>
              <button className="btn" onClick={submitText} disabled={!text.trim()}>Continue</button>
            </div>
          </div>
        )}
        {err && <p className="mt-4 animate-rise text-sm text-red-700" role="alert">{err}</p>}
        {q.kind === "choice" && ans[q.id] && <p className="mt-4 text-sm text-mute">Selected: {label(ans[q.id])}</p>}
        <div className="mt-8">
          {step > (mode === "voice" ? 2 : 0) && <button className="text-sm font-medium text-ocean hover:underline" onClick={() => { stopAll(); setStep(step - 1); }}>&larr; Back</button>}
        </div>
      </div>
      <p className="mt-10 text-center text-xs text-mute">This is an estimate, not a visa decision. By continuing you agree that we may contact you about your assessment.</p>
    </div>
  );
}