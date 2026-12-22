"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Sprout, X } from "lucide-react";
import ToggleTheme from "./ToggleTheme";

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/platform", label: "Platform" },
  { href: "/impact", label: "Impact" },
  { href: "/team", label: "Team" },
];

export default function Topbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E5E2DA] bg-[#F8F7F4]/85 backdrop-blur-md dark:border-[#262E2B] dark:bg-[#0E1110]/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B56] dark:focus-visible:ring-[#8FD43D]"
        >
          <span className="grid size-8 place-items-center rounded-xl bg-[#0F6B56] text-white shadow-sm dark:bg-[#8FD43D] dark:text-[#0E1110]">
            <Sprout className="size-4.5" strokeWidth={2.2} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-[#141816] dark:text-[#F2F4F3]">
            Agro<span className="text-[#0F6B56] dark:text-[#8FD43D]">Doc</span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-[#E5E2DA] bg-white/80 p-1 shadow-[0_1px_2px_rgba(20,24,22,0.04)] dark:border-[#262E2B] dark:bg-[#161B19]/90 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B56] dark:focus-visible:ring-[#8FD43D] ${
                  active
                    ? "bg-[#141816] text-white dark:bg-[#F2F4F3] dark:text-[#0E1110]"
                    : "text-[#4D5651] hover:text-[#141816] dark:text-[#9CA8A2] dark:hover:text-[#F2F4F3]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <ToggleTheme padding={2} />
          <Link
            href="/dashboard/diagnose"
            className="hidden items-center gap-1.5 rounded-full bg-[#0F6B56] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B5343] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B56] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F7F4] dark:bg-[#8FD43D] dark:text-[#0E1110] dark:hover:bg-[#9EDD51] dark:focus-visible:ring-[#8FD43D] dark:focus-visible:ring-offset-[#0E1110] sm:inline-flex"
          >
            Launch AgroDoc
            <ArrowUpRight className="size-4" />
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid size-9 place-items-center rounded-full border border-[#E5E2DA] bg-white text-[#141816] transition hover:bg-[#EFECE6] dark:border-[#262E2B] dark:bg-[#161B19] dark:text-[#F2F4F3] dark:hover:bg-[#1E2522] md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[#E5E2DA] bg-[#F8F7F4] px-5 pb-5 pt-3 dark:border-[#262E2B] dark:bg-[#0E1110] md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#141816] text-white dark:bg-[#F2F4F3] dark:text-[#0E1110]"
                      : "text-[#4D5651] hover:bg-black/5 dark:text-[#9CA8A2] dark:hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          <Link
            href="/dashboard/diagnose"
            onClick={() => setOpen(false)}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0F6B56] px-4 py-2.5 text-sm font-semibold text-white dark:bg-[#8FD43D] dark:text-[#0E1110]"
          >
            Launch AgroDoc
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      )}
    </header>
  );
}
