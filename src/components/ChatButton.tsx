"use client";
import { useState } from "react";
import Link from "next/link";

// Button/header ka colour (halka blue)
const BLUE = "#1E4E8C";
const BLUE_HOVER = "#2A62AD";

type Contact = {
  country: string;
  code: "pk" | "ae" | "gb";
  display: string;
  tel: string;
  wa: string;
};

const CONTACTS: Contact[] = [
  { country: "Pakistan", code: "pk", display: "+92 309 8506466", tel: "+923098506466", wa: "923098506466" },
  { country: "UAE — Dubai", code: "ae", display: "+971 56 273 6638", tel: "+971562736638", wa: "971562736638" },
  { country: "UK", code: "gb", display: "+44 7440 724081", tel: "+447440724081", wa: "447440724081" },
];

const FLAG_CLASS = "h-[22px] w-8 shrink-0 rounded-sm shadow";

// Flags (SVG, koi external image nahi)
function Flag({ code }: { code: Contact["code"] }) {
  if (code === "pk") {
    return (
      <svg viewBox="0 0 30 20" className={FLAG_CLASS} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="30" height="20" fill="#01411C" />
        <rect width="7.5" height="20" fill="#fff" />
        <circle cx="18" cy="10" r="5" fill="#fff" />
        <circle cx="19.6" cy="9" r="4.2" fill="#01411C" />
        <polygon
          points="22,5.8 22.47,7.15 23.9,7.18 22.76,8.05 23.18,9.42 22,8.6 20.82,9.42 21.24,8.05 20.1,7.18 21.53,7.15"
          fill="#fff"
        />
      </svg>
    );
  }

  if (code === "ae") {
    return (
      <svg viewBox="0 0 30 20" className={FLAG_CLASS} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="30" height="20" fill="#fff" />
        <rect x="7.5" width="22.5" height="6.67" fill="#00732F" />
        <rect x="7.5" y="13.33" width="22.5" height="6.67" fill="#000" />
        <rect width="7.5" height="20" fill="#FF0000" />
      </svg>
    );
  }

  // gb
  return (
    <svg viewBox="0 0 60 30" className={FLAG_CLASS} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2" />
      <path d="M30,0 V30 M0,15 H60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 V30 M0,15 H60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

export default function ChatButton() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-[340px] max-w-[92vw] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="px-5 py-4 font-semibold text-white" style={{ background: BLUE }}>
            Chat with us
          </div>

          <div className="p-4">
            <div className="rounded-xl bg-blue-50 px-4 py-3 text-slate-800">
              Hi! How can we help with your visa today?
            </div>

            {/* 3 options */}
            <div className="mt-4 flex flex-col gap-3">
              <Link href="/apply" className="rounded-lg border border-slate-200 py-3 text-center font-medium text-slate-800 hover:bg-slate-50">
                Start an application
              </Link>
              <Link href="/track" className="rounded-lg border border-slate-200 py-3 text-center font-medium text-slate-800 hover:bg-slate-50">
                Track my application
              </Link>
              <Link href="/countries" className="rounded-lg border border-slate-200 py-3 text-center font-medium text-slate-800 hover:bg-slate-50">
                Browse countries
              </Link>
            </div>

            {/* Numbers */}
            <p className="mt-5 mb-2 text-center text-sm font-semibold text-slate-700">Or call us</p>
            <div className="flex flex-col gap-3">
              {CONTACTS.map((c) => (
                <div key={c.country} className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-3">
                    <Flag code={c.code} />
                    <div>
                      <div className="text-xs text-slate-500">{c.country}</div>
                      <div className="text-sm font-semibold text-slate-800">{c.display}</div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <a
                      href={`tel:${c.tel}`}
                      className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                    >
                      Call
                    </a>
                    <a
                      href={`https://wa.me/${c.wa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        aria-label="Chat"
        className="flex h-14 w-14 items-center justify-center rounded-full text-2xl text-white shadow-lg transition"
        style={{ background: BLUE }}
        onMouseEnter={(e) => (e.currentTarget.style.background = BLUE_HOVER)}
        onMouseLeave={(e) => (e.currentTarget.style.background = BLUE)}
      >
        {open ? "✕" : "💬"}
      </button>
    </div>
  );
}