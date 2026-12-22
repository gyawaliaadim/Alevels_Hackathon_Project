import type { Metadata } from "next";
import { AlertCircle, CheckCircle2, Compass, Globe, Leaf, Sprout } from "lucide-react";
import PublicCta from "@/components/public/PublicCta";
import SectionHeader from "@/components/public/SectionHeader";

export const metadata: Metadata = {
  title: "Impact",
  description:
    "Why early crop health intelligence matters, who AgroDoc serves, verified model coverage, and what changes for growers.",
};

const PROBLEM_STATS = [
  {
    value: "Up to 40%",
    label: "of global crop production is lost to pests and diseases every year.",
    kicker: "Annual crop loss",
  },
  {
    value: "$220B+",
    label: "is what plant diseases cost the global economy annually.",
    kicker: "Economic impact",
  },
  {
    value: "80%",
    label: "of daily human calories come directly or indirectly from plants.",
    kicker: "Food security",
  },
];

const MODEL_STATS = [
  { value: "14", label: "Supported crop species" },
  { value: "26", label: "Distinct disease classes" },
  { value: "12", label: "Healthy leaf baselines" },
  { value: "1", label: "Non-leaf background check" },
];

const TIMELINE = [
  {
    step: "01",
    title: "Subtle early signs",
    body: "Small lesions or discoloration appear on lower leaves and are easy to miss during busy field checks.",
    dot: "bg-[#0F6B56] dark:bg-[#8FD43D]",
  },
  {
    step: "02",
    title: "Ambiguous symptoms",
    body: "Fungal spots, nutrient stress, and pest damage often look alike—and specialists may be hours away.",
    dot: "bg-[#C86D3B] dark:bg-[#E59560]",
  },
  {
    step: "03",
    title: "Costly guesswork",
    body: "Applying the wrong treatment wastes money and increases unnecessary chemical runoff.",
    dot: "bg-[#B5542D] dark:bg-[#D97757]",
  },
  {
    step: "04",
    title: "Preventable yield loss",
    body: "By the time the issue is obvious, damage has already spread across neighboring rows.",
    dot: "bg-[#141816] dark:bg-[#F2F4F3]",
  },
];

const SHIFTS = [
  {
    task: "Early field awareness",
    before: "No record of which plot showed early symptoms",
    after: "Coordinates pinned with preventive scouting notes",
  },
  {
    task: "Identifying the issue",
    before: "Guess by eye or wait days for a site visit",
    after: "Leaf scan classification across 38 crop/condition classes",
  },
  {
    task: "Getting action steps",
    before: "Generic search results detached from the crop",
    after: "AI assistant briefed automatically with the saved diagnosis",
  },
  {
    task: "Escalating hard cases",
    before: "Unstructured calls with no shared photo history",
    after: "Direct PlantDoctor thread with stored photos and replies",
  },
];

const AUDIENCES = [
  {
    title: "Smallholder farmers",
    body: "Fast first-pass diagnosis, preventive notes, and direct access to a pathologist without losing a day to travel.",
    icon: Sprout,
  },
  {
    title: "Home & community growers",
    body: "Clarity on why leaves are yellowing or spotting before investing in treatments.",
    icon: Leaf,
  },
  {
    title: "Extension officers",
    body: "A structured second-opinion workspace that keeps leaf imagery and consultation history organized.",
    icon: Compass,
  },
  {
    title: "Students & researchers",
    body: "A practical, transparent way to inspect real PlantVillage disease classes and plant pathology workflows.",
    icon: Globe,
  },
];

const ROADMAP = [
  "Live weather and regional outbreak feeds for Preventive Shield",
  "Expanded crop & disease datasets beyond PlantVillage",
  "Local-language voice and text guidance",
  "Multi-doctor triage queue and farmer case assignment",
  "Offline-first capture for low-connectivity fields",
];

export default function ImpactPage() {
  return (
    <main className="w-full">
      {/* Header */}
      <section className="mx-auto max-w-6xl px-5 pb-12 pt-14 md:px-8 md:pb-16 md:pt-20">
        <SectionHeader
          eyebrow="Problem & Impact"
          title={
            <>
              Crop disease is quiet until it’s{" "}
              <span className="text-[#C86D3B] dark:text-[#E59560]">
                too expensive to ignore.
              </span>
            </>
          }
          description="The hardest part of protecting a harvest is rarely the cure—it’s recognizing the threat early, acting accurately, and reaching an expert when you need one."
        />

        {/* Problem stats bento */}
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PROBLEM_STATS.map((stat) => (
            <div
              key={stat.kicker}
              className="rounded-3xl border border-[#E5E2DA] bg-white p-6 dark:border-[#262E2B] dark:bg-[#161B19] md:p-7"
            >
              <p className="font-data text-[10px] uppercase tracking-[0.16em] text-[#6B756F] dark:text-[#7E8A84]">
                {stat.kicker}
              </p>
              <p className="font-display mt-3 text-4xl font-semibold leading-none tracking-tight text-[#0F6B56] dark:text-[#8FD43D] sm:text-5xl">
                {stat.value}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
        <p className="font-data mt-4 text-[10px] uppercase tracking-[0.16em] text-[#7A847E] dark:text-[#6E7A74]">
          Source: Food and Agriculture Organization (FAO)
        </p>
      </section>

      {/* Delay timeline */}
      <section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <SectionHeader
          eyebrow="Why timing matters"
          title="How a small spot becomes a lost harvest."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TIMELINE.map((item) => (
            <div
              key={item.step}
              className="rounded-3xl border border-[#E5E2DA] bg-white p-6 dark:border-[#262E2B] dark:bg-[#161B19]"
            >
              <div className="flex items-center justify-between">
                <span className="font-data text-xs font-semibold text-[#6B756F] dark:text-[#7E8A84]">
                  Stage {item.step}
                </span>
                <span className={`size-2.5 rounded-full ${item.dot}`} />
              </div>
              <h3 className="font-display mt-4 text-xl font-semibold text-[#141816] dark:text-[#F2F4F3]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Verified Model Coverage */}
      <section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <div className="rounded-3xl border border-[#141816]/10 bg-[#141816] p-6 text-white dark:border-[#262E2B] dark:bg-[#161B19] md:p-10">
          <p className="font-data text-[11px] uppercase tracking-[0.16em] text-[#B6E776]">
            Verified Model Coverage · class_names.json
          </p>
          <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Real numbers from the trained model.
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MODEL_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 dark:border-[#262E2B] dark:bg-[#0E1110]"
              >
                <p className="font-display text-4xl font-semibold text-[#8FD43D]">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm text-white/80 dark:text-[#9CA8A2]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who it helps + Before/After */}
      <section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow="Who it serves"
              title="Built for the people closest to the crop."
            />
            <div className="mt-6 grid gap-3">
              {AUDIENCES.map((a) => {
                const Icon = a.icon;
                return (
                  <div
                    key={a.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#E5E2DA] bg-white p-4 dark:border-[#262E2B] dark:bg-[#161B19]"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#0F6B56]/10 text-[#0F6B56] dark:bg-[#8FD43D]/15 dark:text-[#8FD43D]">
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-semibold text-[#141816] dark:text-[#F2F4F3]">
                        {a.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
                        {a.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="h-full rounded-3xl border border-[#E5E2DA] bg-white p-6 dark:border-[#262E2B] dark:bg-[#161B19] md:p-8">
              <p className="font-data text-[11px] uppercase tracking-[0.16em] text-[#0F6B56] dark:text-[#8FD43D]">
                Before & After
              </p>
              <h3 className="font-display mt-2 text-2xl font-semibold text-[#141816] dark:text-[#F2F4F3]">
                From guesswork to structured care.
              </h3>
              <div className="mt-6 divide-y divide-[#E5E2DA] dark:divide-[#262E2B]">
                {SHIFTS.map((shift) => (
                  <div key={shift.task} className="py-4">
                    <p className="text-sm font-semibold text-[#141816] dark:text-[#F2F4F3]">
                      {shift.task}
                    </p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <p className="flex items-start gap-2 rounded-xl bg-[#F8F7F4] px-3 py-2 text-xs text-[#555F59] dark:bg-[#0E1110] dark:text-[#8E9B95]">
                        <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-[#C86D3B] dark:text-[#E59560]" />
                        <span>{shift.before}</span>
                      </p>
                      <p className="flex items-start gap-2 rounded-xl bg-[#0F6B56]/8 px-3 py-2 text-xs font-medium text-[#0B5343] dark:bg-[#8FD43D]/12 dark:text-[#BCEB82]">
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
                        <span>{shift.after}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-8 md:px-8">
        <div className="rounded-3xl border border-[#E5E2DA] bg-white p-6 dark:border-[#262E2B] dark:bg-[#161B19] md:p-8">
          <p className="font-data text-[11px] uppercase tracking-[0.16em] text-[#C86D3B] dark:text-[#E59560]">
            Roadmap
          </p>
          <h3 className="font-display mt-2 text-2xl font-semibold text-[#141816] dark:text-[#F2F4F3]">
            Where AgroDoc goes next.
          </h3>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ROADMAP.map((item) => (
              <div
                key={item}
                className="flex items-start justify-between gap-3 rounded-2xl border border-[#E5E2DA] bg-[#F8F7F4] p-4 dark:border-[#262E2B] dark:bg-[#0E1110]"
              >
                <span className="text-sm text-[#2B332F] dark:text-[#D5DDD9]">
                  {item}
                </span>
                <span className="font-data shrink-0 rounded-full border border-[#C86D3B]/35 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#C86D3B] dark:border-[#E59560]/35 dark:text-[#E59560]">
                  Planned
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PublicCta
        title="Meet the team behind AgroDoc."
        description="Four builders combining computer vision, backend engineering, data workflows, and product design."
        secondary={{ href: "/team", label: "Meet the Team" }}
      />
    </main>
  );
}
