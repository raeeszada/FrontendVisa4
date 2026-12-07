import Link from "next/link";
import { BRANCHES, CONTACT, HEAD_OFFICE, Office } from "@/lib/contact";

const links: [string, string][] = [
  ["/countries", "All countries"], ["/eligibility", "Eligibility check"], ["/apply", "Start an application"], ["/track", "Track application"],
  ["/services", "Services"], ["/contact", "Contact us"], ["/login", "Log in"],
];

const LINKEDIN = "https://www.linkedin.com/in/raees-ul-mujtaba-21a631343";

function Block({ o }: { o: Office }) {
  return (
    <div>
      <p className="font-medium">{o.country}</p>
      <p className="mt-1 text-white/70">{o.address}</p>
      <a href={`tel:${o.phone.replace(/\s/g, "")}`} className="mt-1 block text-white/90 transition hover:text-white hover:underline">{o.phone}</a>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-[120rem] gap-10 px-4 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <Link href="/" className="inline-block font-display text-5xl font-semibold tracking-tight sm:text-6xl">
            Visa<span className="text-ocean">4</span>
          </Link>
          <p className="mt-3 text-base text-white/70">Apply for your visa online and track every step.</p>
          {CONTACT.email && <p className="mt-3 text-sm text-white/80">{CONTACT.email}</p>}
        </div>
        <div className="text-sm">
          <h3 className="mb-3 font-display text-lg font-medium">Head Office</h3>
          <Block o={HEAD_OFFICE} />
        </div>
        <div className="text-sm">
          <h3 className="mb-3 font-display text-lg font-medium">Branches</h3>
          <div className="space-y-4">{BRANCHES.map((b) => <Block key={b.country} o={b} />)}</div>
        </div>
        <div className="text-sm">
          <h3 className="mb-3 font-display text-lg font-medium">Quick links</h3>
          <ul className="space-y-1.5 text-white/80">
            {links.map(([h, l]) => <li key={h}><Link href={h} className="transition hover:text-white hover:underline">{l}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-[120rem] px-4 py-5 text-center text-sm text-white/70 sm:px-8">
          Developed by{" "}
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="font-medium text-white underline-offset-4 transition hover:text-ocean hover:underline">
            Raees Ul Mujtaba
          </a>
        </p>
      </div>
    </footer>
  );
}