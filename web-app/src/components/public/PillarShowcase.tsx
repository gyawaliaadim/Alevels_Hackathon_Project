"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  ImagePlus,
  MapPin,
  MessageSquare,
  ScanLine,
  Send,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";

type PillarId = "prevent" | "diagnose" | "plantdoctor";

const PILLARS: {
  id: PillarId;
  label: string;
  tag: string;
  title: string;
  description: string;
  bullets: string[];
  href: string;
  cta: string;
  icon: typeof ShieldCheck;
  accent: "teal" | "amber" | "slate";
}[] = [
  {
    id: "prevent",
    label: "Prevent",
    tag: "Preventive Shield",
    title: "Spot early risk before it spreads across the plot",
    description:
      "Pin field coordinates on an interactive map, upload a scouting photo, and highlight any prevention note to ask the AI assistant immediately.",
    bullets: [
      "Interactive plot coordinate pinning",
      "Early leaf risk & canopy scouting notes",
      "Highlight-to-ask contextual AI helper",
    ],
    href: "/dashboard/prevent",
    cta: "Open Preventive Shield",
    icon: ShieldCheck,
    accent: "amber",
  },
  {
    id: "diagnose",
    label: "Diagnose",
    tag: "AI Leaf Diagnostics",
    title: "From a cropped leaf photo to grounded treatment advice",
    description:
      "Square-crop the affected area, run a trained PlantVillage Keras classifier across 38 crop/condition classes, and ask follow-ups in a saved thread that already knows the diagnosis.",
    bullets: [
      "14 crops · 38 condition classes + background check",
      "Persistent per-user scan history in SQLite",
      "Diagnosis-aware local Ollama LLM assistant",
    ],
    href: "/dashboard/diagnose",
    cta: "Start a diagnosis",
    icon: ScanLine,
    accent: "teal",
  },
  {
    id: "plantdoctor",
    label: "PlantDoctor",
    tag: "Expert Consultation",
    title: "Hand complex cases straight to a plant pathologist",
    description:
      "Send messages and high-resolution leaf photos directly to a plant doctor inside AgroDoc. Doctors reply from their dedicated consultation portal with full photo history stored.",
    bullets: [
      "Direct farmer ↔ pathologist messaging",
      "JPEG, PNG & WebP photo attachments (up to 5 MB)",
      "Dedicated Doctor Portal with persisted history",
    ],
    href: "/dashboard/plantdoctor",
    cta: "Message a doctor",
    icon: Stethoscope,
    accent: "slate",
  },
];

function PreventMockup() {
  return (
    <div className="grid gap-3 md:grid-cols-12">
      <div className="rounded-2xl border border-[#E5E2DA] bg-[#F8F7F4] p-4 dark:border-[#262E2B] dark:bg-[#0E1110] md:col-span-7">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#141816] dark:text-[#F2F4F3]">
            Plot Location
          </span>
          <span className="font-data rounded-full bg-[#C86D3B]/10 px-2.5 py-0.5 text-[10px] font-medium text-[#C86D3B] dark:bg-[#E59560]/15 dark:text-[#E59560]">
            27.7172° N, 85.3240° E
          </span>
        </div>
        <div className="relative mt-3 h-40 overflow-hidden rounded-xl border border-[#E5E2DA] bg-[#ECEAE2] dark:border-[#262E2B] dark:bg-[#161B19]">
          <div
            aria-hidden
            className="absolute inset-0 opacity-60 dark:opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(15,107,86,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,107,86,0.16) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />
          <div className="absolute left-[18%] top-[24%] h-14 w-24 rounded-lg border border-[#0F6B56]/40 bg-[#0F6B56]/12 dark:border-[#8FD43D]/40 dark:bg-[#8FD43D]/12" />
          <div className="absolute left-[50%] top-[44%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
            <span className="grid size-9 place-items-center rounded-full bg-[#C86D3B] text-white shadow-md dark:bg-[#E59560] dark:text-[#0E1110]">
              <MapPin className="size-4" />
            </span>
            <span className="mt-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#141816] shadow-sm dark:bg-[#1E2522] dark:text-[#F2F4F3]">
              North Plot A
            </span>
          </div>
          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between rounded-lg bg-white/90 px-3 py-1.5 text-[11px] backdrop-blur-sm dark:bg-[#161B19]/90">
            <span className="text-[#4D5651] dark:text-[#9CA8A2]">
              Scout cadence: twice weekly
            </span>
            <span className="font-semibold text-[#0F6B56] dark:text-[#8FD43D]">
              Low humidity alert
            </span>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-[#E5E2DA] bg-white p-2.5 dark:border-[#262E2B] dark:bg-[#161B19]">
            <p className="font-data text-[10px] uppercase tracking-wider text-[#6B756F] dark:text-[#7E8A84]">
              Canopy Airflow
            </p>
            <p className="mt-1 text-xs font-medium text-[#141816] dark:text-[#F2F4F3]">
              Prune dense inner shoots
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E2DA] bg-white p-2.5 dark:border-[#262E2B] dark:bg-[#161B19]">
            <p className="font-data text-[10px] uppercase tracking-wider text-[#6B756F] dark:text-[#7E8A84]">
              Drainage Check
            </p>
            <p className="mt-1 text-xs font-medium text-[#141816] dark:text-[#F2F4F3]">
              Keep root collars clear
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-[#E5E2DA] bg-white p-4 dark:border-[#262E2B] dark:bg-[#161B19] md:col-span-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-[#0F6B56] text-white dark:bg-[#8FD43D] dark:text-[#0E1110]">
              <Bot className="size-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#141816] dark:text-[#F2F4F3]">
                Prevention Helper
              </p>
              <p className="text-[10px] text-[#6B756F] dark:text-[#7E8A84]">
                Highlight any note to ask
              </p>
            </div>
          </div>
          <div className="mt-3 space-y-2.5 text-xs">
            <div className="rounded-xl bg-[#F3F1EC] px-3 py-2 text-[#2B332F] dark:bg-[#1E2522] dark:text-[#D5DDD9]">
              Early spots noticed on lower foliage before rainy season. How do I
              protect nearby plants?
            </div>
            <div className="rounded-xl bg-[#0F6B56]/10 px-3 py-2 text-[#141816] dark:bg-[#8FD43D]/12 dark:text-[#E7ECEA]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#0F6B56] dark:text-[#8FD43D]">
                <Sparkles className="size-3" /> Quick checklist
              </span>
              <p className="mt-1 leading-relaxed text-[#37403B] dark:text-[#C5CFC9]">
                Water at the base, space plants for airflow, and inspect the
                underside of adjacent leaves.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] px-3 py-2 text-[11px] text-[#6B756F] dark:border-[#262E2B] dark:bg-[#0E1110] dark:text-[#7E8A84]">
          <span>Ask about this plot…</span>
          <Send className="size-3.5 text-[#0F6B56] dark:text-[#8FD43D]" />
        </div>
      </div>
    </div>
  );
}

function DiagnoseMockup() {
  return (
    <div className="grid gap-3 md:grid-cols-12">
      <div className="rounded-2xl border border-[#E5E2DA] bg-[#F8F7F4] p-4 dark:border-[#262E2B] dark:bg-[#0E1110] md:col-span-6">
        <div className="flex items-center justify-between">
          <span className="font-data text-[10px] uppercase tracking-wider text-[#6B756F] dark:text-[#7E8A84]">
            Scan Result
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#0F6B56]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#0F6B56] dark:bg-[#8FD43D]/15 dark:text-[#8FD43D]">
            <CheckCircle2 className="size-3" /> Saved to account
          </span>
        </div>
        <div className="mt-3 rounded-xl border border-[#E5E2DA] bg-white p-4 dark:border-[#262E2B] dark:bg-[#161B19]">
          <div className="flex items-center gap-3">
            <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#0F6B56] to-[#1D8C72] text-white dark:from-[#5D991F] dark:to-[#8FD43D] dark:text-[#0E1110]">
              <ScanLine className="size-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-data text-[10px] uppercase tracking-wider text-[#6B756F] dark:text-[#7E8A84]">
                Tomato · PlantVillage Model
              </p>
              <p className="font-display text-lg font-semibold leading-tight text-[#141816] dark:text-[#F2F4F3]">
                Early Blight
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5E2DA] dark:bg-[#262E2B]">
                  <div className="h-full w-[94%] rounded-full bg-[#0F6B56] dark:bg-[#8FD43D]" />
                </div>
                <span className="font-data text-[11px] font-semibold text-[#141816] dark:text-[#F2F4F3]">
                  94%
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5 text-[10px] font-medium">
            <span className="rounded-md bg-[#F3F1EC] px-2 py-1 text-[#37403B] dark:bg-[#1E2522] dark:text-[#C5CFC9]">
              1:1 cropped input
            </span>
            <span className="rounded-md bg-[#F3F1EC] px-2 py-1 text-[#37403B] dark:bg-[#1E2522] dark:text-[#C5CFC9]">
              38 classes + background filter
            </span>
          </div>
        </div>
        <div className="mt-3 rounded-xl border border-dashed border-[#C86D3B]/40 bg-[#C86D3B]/5 px-3 py-2 text-[11px] text-[#7A3F20] dark:border-[#E59560]/35 dark:bg-[#E59560]/10 dark:text-[#F0B78E]">
          Example preview — upload any supported leaf photo in Diagnose to run
          live inference.
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-[#E5E2DA] bg-white p-4 dark:border-[#262E2B] dark:bg-[#161B19] md:col-span-6">
        <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-2.5 dark:border-[#262E2B]">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141816] dark:text-[#F2F4F3]">
            <MessageSquare className="size-3.5 text-[#0F6B56] dark:text-[#8FD43D]" />
            Context-Aware AI Chat
          </span>
          <span className="font-data text-[10px] text-[#6B756F] dark:text-[#7E8A84]">
            Ollama LLM
          </span>
        </div>
        <div className="my-3 space-y-2.5 text-xs">
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#141816] px-3 py-2 text-white dark:bg-[#8FD43D] dark:text-[#0E1110]">
            What should I remove first so it doesn’t spread?
          </div>
          <div className="max-w-[92%] rounded-2xl rounded-bl-sm bg-[#F3F1EC] px-3 py-2.5 leading-relaxed text-[#2B332F] dark:bg-[#1E2522] dark:text-[#D5DDD9]">
            Start by trimming heavily spotted lower leaves with clean shears,
            avoid overhead watering, and monitor nearby foliage for concentric
            brown rings.
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] px-3 py-2 text-[11px] text-[#6B756F] dark:border-[#262E2B] dark:bg-[#0E1110] dark:text-[#7E8A84]">
          <span>Diagnosis stays attached automatically…</span>
          <Send className="size-3.5 text-[#0F6B56] dark:text-[#8FD43D]" />
        </div>
      </div>
    </div>
  );
}

function PlantDoctorMockup() {
  return (
    <div className="grid gap-3 md:grid-cols-12">
      <div className="rounded-2xl border border-[#E5E2DA] bg-[#F8F7F4] p-4 dark:border-[#262E2B] dark:bg-[#0E1110] md:col-span-5">
        <p className="font-data text-[10px] uppercase tracking-wider text-[#6B756F] dark:text-[#7E8A84]">
          Connected Specialist
        </p>
        <div className="mt-3 rounded-xl bg-[#141816] p-4 text-white dark:border dark:border-[#262E2B] dark:bg-[#161B19]">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-[#8FD43D] text-xs font-bold text-[#0E1110]">
              AS
            </span>
            <div>
              <p className="text-sm font-semibold">Dr. Anjali Sharma</p>
              <p className="text-xs text-[#B6E776]">Plant Pathology</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-white/75">
            Direct farmer-to-doctor consultation thread with full message and
            image persistence in SQLite.
          </p>
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#E5E2DA] bg-white px-3 py-2.5 text-xs dark:border-[#262E2B] dark:bg-[#161B19]">
          <ImagePlus className="size-4 text-[#0F6B56] dark:text-[#8FD43D]" />
          <span className="text-[#4D5651] dark:text-[#9CA8A2]">
            Attach JPEG, PNG or WebP (≤ 5 MB)
          </span>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-[#E5E2DA] bg-white p-4 dark:border-[#262E2B] dark:bg-[#161B19] md:col-span-7">
        <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-2.5 dark:border-[#262E2B]">
          <span className="text-xs font-semibold text-[#141816] dark:text-[#F2F4F3]">
            Consultation Thread
          </span>
          <span className="font-data rounded-full bg-[#0F6B56]/10 px-2 py-0.5 text-[10px] font-medium text-[#0F6B56] dark:bg-[#8FD43D]/15 dark:text-[#8FD43D]">
            Stored in DB
          </span>
        </div>
        <div className="my-3 space-y-2.5 text-xs">
          <div className="ml-auto max-w-[82%] rounded-2xl rounded-br-sm bg-[#0F6B56] px-3 py-2 text-white dark:bg-[#8FD43D] dark:text-[#0E1110]">
            Attaching a close-up — yellowing started on lower tomato leaves
            after rain.
          </div>
          <div className="max-w-[84%] rounded-2xl rounded-bl-sm bg-[#F3F1EC] px-3 py-2 text-[#2B332F] dark:bg-[#1E2522] dark:text-[#D5DDD9]">
            <p className="font-semibold text-[#141816] dark:text-[#F2F4F3]">
              Dr. Anjali Sharma
            </p>
            <p className="mt-0.5 leading-relaxed">
              Thanks for the photo. Could you share a shot of the underside of
              the leaf and confirm how often you irrigate?
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] px-3 py-2 text-[11px] text-[#6B756F] dark:border-[#262E2B] dark:bg-[#0E1110] dark:text-[#7E8A84]">
          <span>Separate Doctor Portal keeps roles isolated</span>
          <ArrowRight className="size-3.5 text-[#0F6B56] dark:text-[#8FD43D]" />
        </div>
      </div>
    </div>
  );
}

export default function PillarShowcase() {
  const [active, setActive] = useState<PillarId>("diagnose");
  const current = PILLARS.find((p) => p.id === active) ?? PILLARS[1];

  return (
    <div className="rounded-3xl border border-[#E5E2DA] bg-white p-4 shadow-[0_8px_40px_-20px_rgba(20,24,22,0.14)] dark:border-[#262E2B] dark:bg-[#161B19] sm:p-6 md:p-8">
      <div className="flex flex-col gap-5 border-b border-[#E5E2DA] pb-6 dark:border-[#262E2B] lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="AgroDoc platform pillars"
          className="inline-flex w-fit flex-wrap gap-1.5 rounded-2xl border border-[#E5E2DA] bg-[#F8F7F4] p-1.5 dark:border-[#262E2B] dark:bg-[#0E1110]"
        >
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            const selected = pillar.id === active;
            return (
              <button
                key={pillar.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActive(pillar.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B56] dark:focus-visible:ring-[#8FD43D] ${
                  selected
                    ? "bg-white text-[#141816] shadow-sm dark:bg-[#1E2522] dark:text-[#F2F4F3]"
                    : "text-[#555F59] hover:text-[#141816] dark:text-[#9CA8A2] dark:hover:text-[#F2F4F3]"
                }`}
              >
                <Icon
                  className={`size-4 ${
                    selected
                      ? pillar.accent === "amber"
                        ? "text-[#C86D3B] dark:text-[#E59560]"
                        : "text-[#0F6B56] dark:text-[#8FD43D]"
                      : "opacity-70"
                  }`}
                />
                {pillar.label}
              </button>
            );
          })}
        </div>

        <Link
          href={current.href}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#0F6B56] transition-colors hover:text-[#0B5343] dark:text-[#8FD43D] dark:hover:text-[#B1E76D]"
        >
          {current.cta}
          <ArrowUpRight className="size-4" />
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.82fr_1.48fr] lg:items-center lg:gap-8">
        <div>
          <p className="font-data text-[11px] font-medium uppercase tracking-[0.16em] text-[#C86D3B] dark:text-[#E59560]">
            {current.tag}
          </p>
          <h3 className="font-display mt-2.5 text-2xl font-semibold leading-tight tracking-tight text-[#141816] dark:text-[#F2F4F3] sm:text-3xl">
            {current.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
            {current.description}
          </p>
          <ul className="mt-5 space-y-2.5">
            {current.bullets.map((bullet) => (
              <li
                key={bullet}
                className="flex items-start gap-2.5 text-sm text-[#2B332F] dark:text-[#D5DDD9]"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#0F6B56] dark:text-[#8FD43D]" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          {active === "prevent" && <PreventMockup />}
          {active === "diagnose" && <DiagnoseMockup />}
          {active === "plantdoctor" && <PlantDoctorMockup />}
        </div>
      </div>
    </div>
  );
}
