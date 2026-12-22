"use client";

import LeafMark from "@/components/LeafMark";
import ToggleTheme from "@/components/ToggleTheme";
import { ScanLine, ShieldCheck, Stethoscope } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  ["Diagnose", "/dashboard/diagnose", ScanLine],
  ["Prevent", "/dashboard/prevent", ShieldCheck],
  ["PlantDoctor", "/dashboard/plantdoctor", Stethoscope],
] as const;

export default function DashboardNav() {
  const path = usePathname();
  const isDoctorPortal = path.startsWith("/dashboard/doctor");

  return (
    <header className="flex shrink-0 items-center justify-between gap-2 border-b border-emerald-900/10 bg-white p-2 text-emerald-950 dark:border-white/10 dark:bg-black dark:text-[#FAF8ED] sm:px-6 sm:py-3">
      <Link
        href="/"
        aria-label="AgroDoc home"
        className="flex items-center gap-2 text-lg font-bold"
      >
        <LeafMark />
        <span className="hidden sm:inline">AgroDoc</span>
        {isDoctorPortal && (
          <span className="rounded-full bg-[#AEF058] px-2.5 py-0.5 text-xs font-semibold text-[#000C06]">
            Doctor Portal
          </span>
        )}
      </Link>
      <div className="flex items-center gap-2 sm:gap-3">
        {!isDoctorPortal && (
          <nav
            aria-label="Dashboard"
            className="flex gap-1 text-xs font-medium sm:text-sm"
          >
            {sections.map(([label, href, Icon]) => (
              <Link
                key={href}
                href={href}
                aria-current={path.startsWith(href) ? "page" : undefined}
                className="flex items-center gap-2 rounded-full px-2 py-2.5 transition hover:bg-black/5 dark:hover:bg-black/40 aria-[current=page]:bg-[#AEF058] aria-[current=page]:text-[#000C06] aria-[current=page]:hover:bg-[#9be346] dark:aria-[current=page]:bg-[#8fd43d] dark:aria-[current=page]:text-[#000C06] dark:aria-[current=page]:hover:bg-[#9be346] sm:px-4"
              >
                <Icon size={16} className="hidden sm:block" />
                {label}
              </Link>
            ))}
          </nav>
        )}
        <ToggleTheme padding={2} width={24} />
      </div>
    </header>
  );
}
