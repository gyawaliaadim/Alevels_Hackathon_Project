import Link from "next/link";
import { ArrowUpRight, Sprout } from "lucide-react";

const PRODUCT_LINKS = [
  { href: "/dashboard/prevent", label: "Preventive Shield" },
  { href: "/dashboard/diagnose", label: "AI Leaf Diagnose" },
  { href: "/dashboard/plantdoctor", label: "PlantDoctor" },
];

const SITE_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/platform", label: "Platform" },
  { href: "/impact", label: "Impact" },
  { href: "/team", label: "Team" },
];

export default function Footer() {
  return (
    <footer className="w-full border-t border-[#E5E2DA] bg-white dark:border-[#262E2B] dark:bg-[#111614]">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-xl bg-[#0F6B56] text-white dark:bg-[#8FD43D] dark:text-[#0E1110]">
                <Sprout className="size-4.5" strokeWidth={2.2} />
              </span>
              <span className="font-display text-lg font-semibold tracking-tight text-[#141816] dark:text-[#F2F4F3]">
                Agro
                <span className="text-[#0F6B56] dark:text-[#8FD43D]">Doc</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#555F59] dark:text-[#9CA8A2]">
              Unified crop health intelligence: prevent early risk by field,
              diagnose leaf disease in seconds, and consult a plant pathologist
              with photos in one place.
            </p>
            <p className="font-data mt-5 text-[11px] uppercase tracking-[0.14em] text-[#7A847E] dark:text-[#6E7A74]">
              Decision-support platform · Not a substitute for field labs
            </p>
          </div>

          <div>
            <h3 className="font-data text-[11px] font-medium uppercase tracking-[0.16em] text-[#7A847E] dark:text-[#6E7A74]">
              Workspace
            </h3>
            <ul className="mt-4 space-y-2.5">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-sm font-medium text-[#37403B] transition-colors hover:text-[#0F6B56] dark:text-[#C5CFC9] dark:hover:text-[#8FD43D]"
                  >
                    {item.label}
                    <ArrowUpRight className="size-3.5 opacity-60" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-data text-[11px] font-medium uppercase tracking-[0.16em] text-[#7A847E] dark:text-[#6E7A74]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5">
              {SITE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm font-medium text-[#37403B] transition-colors hover:text-[#0F6B56] dark:text-[#C5CFC9] dark:hover:text-[#8FD43D]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#E5E2DA] pt-6 text-xs text-[#6B756F] dark:border-[#262E2B] dark:text-[#7E8A84] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AgroDoc. All rights reserved.</p>
          <p className="font-data text-[11px] tracking-wide">
            Next.js · FastAPI · TensorFlow · Ollama · SQLite
          </p>
        </div>
      </div>
    </footer>
  );
}
