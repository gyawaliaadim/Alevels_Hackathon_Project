import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export default function PublicCta({
  title = "Protect every field, from first spot to expert sign-off.",
  description = "Open the AgroDoc workspace to try preventive plot checks, live AI leaf diagnosis, and direct plant doctor consultation.",
  secondary,
}: {
  title?: string;
  description?: string;
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-6 md:px-8 md:pb-24">
      <div className="relative overflow-hidden rounded-3xl border border-[#141816]/10 bg-[#141816] px-6 py-12 text-white sm:px-10 md:flex md:items-center md:justify-between md:gap-10 md:px-14 md:py-14 dark:border-[#262E2B] dark:bg-[#161B19]">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#0F6B56]/45 blur-3xl dark:bg-[#8FD43D]/20"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-[#C86D3B]/25 blur-3xl"
        />
        <div className="relative max-w-xl">
          <p className="font-data text-[11px] uppercase tracking-[0.18em] text-[#B6E776]">
            Ready to try AgroDoc
          </p>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
            {description}
          </p>
        </div>

        <div className="relative mt-8 flex flex-wrap items-center gap-3 md:mt-0 md:shrink-0">
          <Link
            href="/dashboard/diagnose"
            className="inline-flex items-center gap-2 rounded-full bg-[#8FD43D] px-6 py-3 text-sm font-semibold text-[#0E1110] transition hover:bg-[#A3E057] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Launch AgroDoc
            <ArrowUpRight className="size-4" />
          </Link>
          {secondary && (
            <Link
              href={secondary.href}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {secondary.label}
              <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
