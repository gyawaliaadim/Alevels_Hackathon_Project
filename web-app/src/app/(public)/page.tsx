import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Database,
  Layers,
  MapPin,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import PillarShowcase from "@/components/public/PillarShowcase";
import PublicCta from "@/components/public/PublicCta";
import SectionHeader from "@/components/public/SectionHeader";

const CROPS = [
  "Apple",
  "Blueberry",
  "Cherry",
  "Corn",
  "Grape",
  "Orange",
  "Peach",
  "Pepper",
  "Potato",
  "Raspberry",
  "Soybean",
  "Squash",
  "Strawberry",
  "Tomato",
];

const QUICK_PILLARS = [
  {
    href: "/dashboard/prevent",
    label: "Preventive Shield",
    hint: "Field map & early notes",
    icon: ShieldCheck,
  },
  {
    href: "/dashboard/diagnose",
    label: "AI Leaf Diagnose",
    hint: "Scan & context chat",
    icon: ScanLine,
  },
  {
    href: "/dashboard/plantdoctor",
    label: "PlantDoctor",
    hint: "Talk to a specialist",
    icon: Stethoscope,
  },
];

const EXPLORE_LINKS = [
  {
    href: "/platform",
    title: "Platform",
    body: "How Prevent, Diagnose, and PlantDoctor share one FastAPI + SQLite architecture.",
    icon: Layers,
  },
  {
    href: "/impact",
    title: "Impact",
    body: "The global problem, verified model coverage, and who AgroDoc serves.",
    icon: Database,
  },
  {
    href: "/team",
    title: "Team",
    body: "Meet the four builders behind AgroDoc and the stack powering it.",
    icon: Users,
  },
];

export default function HomePage() {
  return (
    <main className="w-full">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_75%_60%_at_50%_-10%,rgba(15,107,86,0.14),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_60%_at_50%_-10%,rgba(143,212,61,0.16),transparent_70%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute right-[-8%] top-20 -z-10 h-72 w-72 rounded-full bg-[#C86D3B]/10 blur-3xl dark:bg-[#E59560]/10"
        />

        <div className="mx-auto max-w-6xl px-5 pb-12 pt-14 text-center md:px-8 md:pb-16 md:pt-20">
          <div className="kl-rise inline-flex items-center gap-2 rounded-full border border-[#E5E2DA] bg-white/90 px-3.5 py-1.5 text-xs font-medium text-[#37403B] shadow-xs dark:border-[#262E2B] dark:bg-[#161B19]/90 dark:text-[#C5CFC9]">
            <span className="size-2 rounded-full bg-[#0F6B56] dark:bg-[#8FD43D]" />
            <span>Prevent</span>
            <span className="text-[#B8B4AA] dark:text-[#424E49]">·</span>
            <span>Diagnose</span>
            <span className="text-[#B8B4AA] dark:text-[#424E49]">·</span>
            <span>Consult a Plant Doctor</span>
          </div>

          <h1 className="kl-rise font-display mx-auto mt-6 max-w-4xl text-4xl font-semibold leading-[1.03] tracking-tight text-[#141816] dark:text-[#F2F4F3] sm:text-6xl lg:text-[4.25rem]">
            Complete crop health,{" "}
            <span className="text-[#0F6B56] dark:text-[#8FD43D]">
              from first risk signal
            </span>{" "}
            to expert care.
          </h1>

          <p className="kl-rise kl-rise-2 mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#4D5651] dark:text-[#9CA8A2] sm:text-lg">
            AgroDoc brings field-level prevention, instant AI leaf diagnosis
            with context-aware chat, and direct plant pathologist consultation
            into a single workspace for growers.
          </p>

          <div className="kl-rise kl-rise-2 mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard/diagnose"
              className="inline-flex items-center gap-2 rounded-full bg-[#0F6B56] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B5343] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B56] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F7F4] dark:bg-[#8FD43D] dark:text-[#0E1110] dark:hover:bg-[#A3E057] dark:focus-visible:ring-[#8FD43D] dark:focus-visible:ring-offset-[#0E1110]"
            >
              Launch AgroDoc
              <ArrowUpRight className="size-4" />
            </Link>
            <Link
              href="/platform"
              className="inline-flex items-center gap-2 rounded-full border border-[#D8D4CA] bg-white px-6 py-3 text-sm font-semibold text-[#141816] transition hover:border-[#0F6B56]/40 hover:bg-[#F3F1EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B56] dark:border-[#2C3632] dark:bg-[#161B19] dark:text-[#F2F4F3] dark:hover:bg-[#1E2522]"
            >
              Explore Platform
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {/* Direct pillar shortcuts */}
          <div className="mx-auto mt-10 grid max-w-3xl gap-2.5 sm:grid-cols-3">
            {QUICK_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-3 rounded-2xl border border-[#E5E2DA] bg-white/85 px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-[#0F6B56]/40 hover:shadow-sm dark:border-[#262E2B] dark:bg-[#161B19]/85 dark:hover:border-[#8FD43D]/45"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#0F6B56]/10 text-[#0F6B56] transition group-hover:bg-[#0F6B56] group-hover:text-white dark:bg-[#8FD43D]/15 dark:text-[#8FD43D] dark:group-hover:bg-[#8FD43D] dark:group-hover:text-[#0E1110]">
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-[#141816] dark:text-[#F2F4F3]">
                      {item.label}
                    </span>
                    <span className="block truncate text-xs text-[#6B756F] dark:text-[#7E8A84]">
                      {item.hint}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive 3-pillar showcase */}
      <section className="mx-auto max-w-6xl px-5 pb-20 md:px-8 md:pb-24">
        <PillarShowcase />
      </section>

      {/* Bento grid */}
      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        <SectionHeader
          eyebrow="Built as one system"
          title="Everything a grower needs, connected end to end."
          description="Every feature inside AgroDoc reinforces the next—so a flagged plot, an AI scan, and an expert reply all live inside one platform."
        />

        <div className="mt-10 grid gap-4 md:grid-cols-12">
          {/* Large crop coverage card */}
          <div className="rounded-3xl border border-[#E5E2DA] bg-white p-6 dark:border-[#262E2B] dark:bg-[#161B19] md:col-span-7 md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-data text-[11px] uppercase tracking-[0.16em] text-[#0F6B56] dark:text-[#8FD43D]">
                  Model Coverage
                </p>
                <h3 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#141816] dark:text-[#F2F4F3]">
                  14 crops · 38 condition classes
                </h3>
              </div>
              <span className="font-data rounded-full border border-[#E5E2DA] bg-[#F8F7F4] px-3 py-1 text-[11px] text-[#4D5651] dark:border-[#262E2B] dark:bg-[#0E1110] dark:text-[#9CA8A2]">
                + background filter
              </span>
            </div>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
              Trained on PlantVillage leaf imagery covering 26 disease classes
              and 12 healthy baselines, plus a background class to catch
              non-leaf uploads.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {CROPS.map((crop) => (
                <span
                  key={crop}
                  className="rounded-full border border-[#E5E2DA] bg-[#F8F7F4] px-3 py-1 text-xs font-medium text-[#2B332F] dark:border-[#262E2B] dark:bg-[#0E1110] dark:text-[#C5CFC9]"
                >
                  {crop}
                </span>
              ))}
            </div>
          </div>

          {/* Global context stat card */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#141816]/10 bg-[#0F6B56] p-6 text-white dark:border-[#262E2B] dark:bg-[#1E3114] md:col-span-5 md:p-8">
            <p className="font-data text-[11px] uppercase tracking-[0.16em] text-[#C6EE93]">
              Why it matters · FAO
            </p>
            <div className="my-6">
              <p className="font-display text-5xl font-semibold leading-none tracking-tight sm:text-6xl">
                Up to 40%
              </p>
              <p className="mt-3 text-sm leading-relaxed text-white/85">
                of global crop production is lost to pests and diseases every
                year, costing the economy over $220B annually.
              </p>
            </div>
            <Link
              href="/impact"
              className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#D3F3A8] transition hover:text-white"
            >
              Read the impact breakdown
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {/* Feature 1 */}
          <div className="rounded-3xl border border-[#E5E2DA] bg-white p-6 dark:border-[#262E2B] dark:bg-[#161B19] md:col-span-4">
            <span className="grid size-10 place-items-center rounded-2xl bg-[#C86D3B]/12 text-[#C86D3B] dark:bg-[#E59560]/15 dark:text-[#E59560]">
              <MapPin className="size-5" />
            </span>
            <h3 className="font-display mt-5 text-xl font-semibold text-[#141816] dark:text-[#F2F4F3]">
              Plot-Level Prevention
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
              Pin exact field coordinates, preview preventive checklists, and
              highlight any phrase to ask the AI assistant on the spot.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="rounded-3xl border border-[#E5E2DA] bg-white p-6 dark:border-[#262E2B] dark:bg-[#161B19] md:col-span-4">
            <span className="grid size-10 place-items-center rounded-2xl bg-[#0F6B56]/12 text-[#0F6B56] dark:bg-[#8FD43D]/15 dark:text-[#8FD43D]">
              <Bot className="size-5" />
            </span>
            <h3 className="font-display mt-5 text-xl font-semibold text-[#141816] dark:text-[#F2F4F3]">
              Diagnosis-Aware AI Chat
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
              Each scan attaches its saved diagnosis on the backend before
              prompting the local Ollama LLM, so follow-up advice stays grounded.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="rounded-3xl border border-[#E5E2DA] bg-white p-6 dark:border-[#262E2B] dark:bg-[#161B19] md:col-span-4">
            <span className="grid size-10 place-items-center rounded-2xl bg-[#141816]/8 text-[#141816] dark:bg-white/10 dark:text-[#F2F4F3]">
              <Stethoscope className="size-5" />
            </span>
            <h3 className="font-display mt-5 text-xl font-semibold text-[#141816] dark:text-[#F2F4F3]">
              Real Doctor Escalation
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
              Farmers and plant pathologists share persisted text and leaf photo
              threads across separate Farmer and Doctor views.
            </p>
          </div>
        </div>
      </section>

      {/* Go deeper row */}
      <section className="mx-auto max-w-6xl px-5 py-10 md:px-8 md:py-16">
        <div className="grid gap-4 md:grid-cols-3">
          {EXPLORE_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-3xl border border-[#E5E2DA] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#0F6B56]/40 hover:shadow-md dark:border-[#262E2B] dark:bg-[#161B19] dark:hover:border-[#8FD43D]/45"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-2xl bg-[#F3F1EC] text-[#0F6B56] dark:bg-[#1E2522] dark:text-[#8FD43D]">
                      <Icon className="size-5" />
                    </span>
                    <ArrowRight className="size-4 text-[#7A847E] transition-transform group-hover:translate-x-1 group-hover:text-[#0F6B56] dark:group-hover:text-[#8FD43D]" />
                  </div>
                  <h3 className="font-display mt-5 text-2xl font-semibold text-[#141816] dark:text-[#F2F4F3]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
                    {item.body}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <PublicCta
        secondary={{ href: "/platform", label: "See architecture" }}
      />
    </main>
  );
}
