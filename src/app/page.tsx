import SearchBox from "@/components/SearchBox";
import Icon from "@/components/Icon";
import RotatingCountry from "@/components/RotatingCountry";
import Link from "next/link";
import CountryCard from "@/components/CountryCard";
import { groups, byGroup } from "@/lib/data";

const icons = ["globe", "file", "card", "send"];
const steps = [
  ["Pick a destination", "See visa types, fees and the documents you need."],
  ["Fill in the form", "Enter your passport and travel details."],
  ["Pay and submit", "Review everything, pay the fee and get a reference number."],
  ["Track and receive", "Follow your status and download your visa by email."],
];
const faqs = [
  ["How long does processing take?", "It depends on the country and visa type. Each country page shows the usual range."],
  ["Can I edit my application after submitting?", "Contact support with your reference number before processing starts."],
  ["What if my visa is refused?", "You will get the reason by email and can re-apply with corrected documents."],
];

export default function Home() {
  return (
    <>
      <section className="relative bg-white">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:py-24">
          <h1 className="animate-rise font-display text-4xl font-semibold leading-tight sm:text-4xl">Get <RotatingCountry /> Visa Online</h1>

          <p className="animate-rise mt-4 text-lg text-mute sm:text-xl" style={{ animationDelay: ".2s" }}>With <span className="font-bold">99.3%</span> Approval Rate</p>

          <div className="animate-rise mt-6 flex justify-center gap-4 xl:flex-col xl:absolute xl:left-[calc(50%+23rem)] xl:top-24 xl:mt-0" style={{ animationDelay: ".2s" }}>
            <svg viewBox="0 0 160 160" className="h-36 w-36 -rotate-12 text-stamp" role="img" aria-label="SECP Registered Company, CUIN 0374051">
              <g fill="none" stroke="currentColor">
                <circle cx="80" cy="80" r="76" strokeWidth="4" />
                <circle cx="80" cy="80" r="69" strokeWidth="1.5" />
                <circle cx="80" cy="80" r="47" strokeWidth="1.5" />
              </g>
              <defs>
                <path id="stamp-top" d="M 24 80 A 56 56 0 0 1 136 80" />
                <path id="stamp-bottom" d="M 16 80 A 64 64 0 0 0 144 80" />
              </defs>
              <g fill="currentColor" fontWeight="700" textAnchor="middle">
                <text fontSize="11" letterSpacing="0.5"><textPath href="#stamp-top" startOffset="50%">EUROWORLD SERVICES</textPath></text>
                <text fontSize="11" letterSpacing="1"><textPath href="#stamp-bottom" startOffset="50%">CUIN 0374051</textPath></text>
                <text x="80" y="76" fontSize="22">SECP</text>
                <text x="80" y="94" fontSize="11.5">REGISTERED</text>
                <text x="20" y="84" fontSize="12">★</text>
                <text x="140" y="84" fontSize="12">★</text>
              </g>
            </svg>
            <svg viewBox="0 0 180 96" className="h-24 w-44 -rotate-6 self-center text-ocean" role="img" aria-label="FBR registered taxpayer, NTN K956309">
              <g fill="none" stroke="currentColor">
                <rect x="3" y="3" width="174" height="90" rx="10" strokeWidth="4" />
                <rect x="10" y="10" width="160" height="76" rx="5" strokeWidth="1.5" />
              </g>
              <g fill="currentColor" fontWeight="700" textAnchor="middle">
                <text x="90" y="42" fontSize="26">FBR</text>
                <text x="90" y="60" fontSize="12" letterSpacing="1">TAXPAYER</text>
                <text x="90" y="77" fontSize="11">NTN K956309</text>
              </g>
            </svg>
          </div>

          <div className="animate-rise mx-auto mt-8 max-w-2xl" style={{ animationDelay: ".4s" }}><SearchBox /></div>
          <div className="animate-rise mt-8 flex flex-wrap justify-center gap-6 text-mute" style={{ animationDelay: ".6s" }}>
            {["55+ destinations", "Online tracking", "Secure online application"].map((t) => <span key={t} className="inline-flex items-center gap-1.5"><Icon name="check" className="h-4 w-4 text-ocean" />{t}</span>)}
          </div>
        </div>
      </section>

      {groups.map((g) => {
        const list = byGroup(g.id);
        return (
          <section key={g.id} className="mx-auto max-w-[120rem] sm:px-8 px-4 pt-14">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-semibold"><span className="mr-3 inline-flex animate-float align-middle text-ocean" aria-hidden><Icon name={g.icon} className="h-8 w-8" /></span>{g.title}</h2>
                <p className="mt-1 text-lg text-mute">{g.blurb}</p>
              </div>
              <Link href={`/countries#${g.id}`} className="shrink-0 font-medium text-stamp transition hover:translate-x-1">See all {list.length}</Link>
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">{list.slice(0, 5).map((c) => <CountryCard key={c.slug} c={c} />)}</div>
          </section>
        );
      })}
      <div className="h-14" />

      <section className="bg-sky">
        <div className="mx-auto max-w-[120rem] sm:px-8 px-4 py-14">
          <h2 className="font-display text-2xl font-semibold">How it works</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([t, d], i) => (
              <li key={t} className="group rounded-xl p-2 transition duration-300 hover:-translate-y-1">
                <span className="flex h-16 w-16 animate-float items-center justify-center rounded-full bg-white text-3xl shadow-lg group-hover:animate-float-fast" style={{ animationDelay: `${i * 0.5}s` }} aria-hidden><Icon name={icons[i]} className="h-8 w-8 text-ocean" /></span>
                <h3 className="mt-4 font-medium">{t}</h3>
                <p className="text-sm text-mute">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14">
        <h2 className="font-display text-2xl font-semibold">Common questions</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {faqs.map(([q, a]) => (
            <details key={q} className="py-4"><summary className="cursor-pointer font-medium transition hover:text-stamp">{q}</summary><p className="mt-2 text-mute">{a}</p></details>
          ))}
        </div>
      </section>
    </>
  );
}