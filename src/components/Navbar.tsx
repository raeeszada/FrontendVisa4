"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Poppins } from "next/font/google";
import Icon from "./Icon";
import { useMe } from "@/lib/api";

const logoFont = Poppins({ subsets: ["latin"], weight: "700", style: ["normal", "italic"] });

const tabs = [["/", "Visa"], ["/countries", "Countries"], ["/services", "Services"], ["/eligibility", "Eligibility"], ["/track", "Track"], ["/contact", "Contact"]];

export default function Navbar() {
  const path = usePathname();
  const user = useMe();
  if (path.startsWith("/admin")) return null;
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <nav className="mx-auto flex max-w-[120rem] flex-wrap items-center justify-between gap-y-2 px-4 py-3 sm:px-8">
        <Link href="/" className={`${logoFont.className} group flex items-center gap-1 text-3xl tracking-tight`}>
          <span className="bg-gradient-to-r from-blue-900 to-blue-500 bg-clip-text pr-1 italic text-transparent">Visa</span>
          <span className="flex h-9 w-9 -rotate-6 items-center justify-center rounded-lg bg-ocean text-2xl text-white shadow-md transition group-hover:rotate-0">4</span>
        </Link>
        <div className="order-last flex w-full justify-center md:order-none md:w-auto">
          <div className="flex max-w-full overflow-x-auto rounded-xl border border-line p-1">
            {tabs.map(([h, l]) => (
              <Link key={h} href={h} className={`whitespace-nowrap rounded-lg px-4 py-1.5 text-sm font-medium transition ${active(h) ? "bg-sky font-medium text-ocean" : "hover:bg-sky/60"}`}>{l}</Link>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link href="/admin/login" className="transition hover:text-ocean">Admin</Link>
          {user
            ? <Link href="/account" className="flex items-center gap-1.5 transition hover:text-ocean"><Icon name="user" className="h-4 w-4" />{user.name.split(" ")[0]}</Link>
            : <Link href="/login" className="transition hover:text-stamp">Log in</Link>}
          <Link href="/apply" className="btn !py-2">Apply now</Link>
        </div>
      </nav>
    </header>
  );
}