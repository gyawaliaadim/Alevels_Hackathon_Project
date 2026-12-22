import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Bot,
  Database,
  FileImage,
  Layers,
  MapPin,
  MessageSquare,
  ScanLine,
  Server,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import PublicCta from "@/components/public/PublicCta";
import SectionHeader from "@/components/public/SectionHeader";

export const metadata: Metadata = {
  title: "Platform",
  description:
    "Explore the three pillars of AgroDoc — Preventive Shield, AI Leaf Diagnostics, and PlantDoctor consultation — and the architecture connecting them.",
};

const PILLAR_DETAILS = [
  {
    id: "prevent",
    eyebrow: "01 · Prevent",
    title: "Preventive Shield",
    body: "Proactive scouting starts before an outbreak becomes visible across the whole field. Farmers can pin exact plot coordinates on an interactive map, upload a sample photo, review practical prevention checklists, and highlight any line of guidance to ask the AI assistant directly.",
    href: "/dashboard/prevent",
    cta: "Open Preventive Shield",
    icon: ShieldCheck,
    accent: "text-[#C86D3B] bg-[#C86D3B]/12 dark:text-[#E59560] dark:bg-[#E59560]/15",
    points: [
      "Interactive Leaflet plot map with live lat/lng pinning",
      "Drag-and-drop sample leaf preview for scouting checks",
      "Highlight-to-ask contextual AI helper panel",
      "Canopy airflow, drainage, and scouting cadence notes",
    ],
  },
  {
    id: "diagnose",
    eyebrow: "02 · Diagnose",
    title: "AI Leaf Diagnostics",
    body: "When symptoms appear, growers square-crop the leaf right in the browser and send it to our FastAPI service. A trained PlantVillage Keras classifier predicts the crop and condition, stores the image and result under the user's account, and carries that diagnosis into a persistent AI chat.",
    href: "/dashboard/diagnose",
    cta: "Open Diagnose",
    icon: ScanLine,
    accent: "text-[#0F6B56] bg-[#0F6B56]/12 dark:text-[#8FD43D] dark:bg-[#8FD43D]/15",
    points: [
      "Browser-based 1:1 crop tool before inference",
      "14 crops, 38 disease/healthy classes + background filter",
      "Backend attaches saved diagnosis to every LLM prompt",
      "Per-user scan history with image download & delete",
    ],
  },
  {
    id: "plantdoctor",
    eyebrow: "03 · Consult",
    title: "PlantDoctor Consultation",
    body: "Automated tools cannot handle every edge case. AgroDoc includes a built-in farmer-to-pathologist messaging channel where both sides exchange text and leaf photographs (up to 5 MB), stored in SQLite and separated cleanly between the Farmer view and a dedicated Doctor Portal.",
    href: "/dashboard/plantdoctor",
    cta: "Open PlantDoctor",
    icon: Stethoscope,
    accent: "text-[#141816] bg-[#141816]/8 dark:text-[#F2F4F3] dark:bg-white/10",
    points: [
      "Direct farmer ↔ plant pathologist messaging",
      "JPEG, PNG, and WebP photo attachments stored as BLOBs",
      "Dedicated Doctor Portal isolated from farmer scan tools",
      "TanStack Query state management with manual refresh",
    ],
  },
];

const ARCHITECTURE = [
  {
    step: "01",
    layer: "Frontend · Next.js",
    title: "Workspace & Role Views",
    body: "App Router workspace with TanStack Query caching, light/dark theming, Leaflet mapping, in-browser leaf cropping, and clean separation between Farmer and Doctor UIs.",
    icon: Layers,
  },
  {
    step: "02",
    layer: "API · FastAPI",
    title: "Scoped REST Services",
    body: "Unified Pydantic & SQLAlchemy schemas power /v1/users, /v1/items, /v1/chat, and /v1/consultations with explicit user ownership checks and file validation.",
    icon: Server,
  },
  {
    step: "03",
    layer: "ML & LLM",
    title: "Classification + Grounded Chat",
    body: "TensorFlow/Keras classifies cropped leaf images against 39 trained classes. Local Ollama (tinyllama) answers follow-ups with the saved diagnosis injected server-side, plus a built-in fallback.",
    icon: Bot,
  },
  {
    step: "04",
    layer: "Storage · SQLite",
    title: "Single-File Persistence",
    body: "Normalized tables (users, items, messages, consultation_messages) with foreign-key cascades store uploaded images, predictions, AI chat threads, and doctor consultations.",
    icon: Database,
  },
];

const TABLES = [
  { name: "users", role: "Stores farmer and doctor profiles with role separation.", icon: Users },
  { name: "items", role: "Per-user uploaded leaf images and disease predictions.", icon: FileImage },
  { name: "messages", role: "Scan-linked AI assistant conversation history.", icon: MessageSquare },
  { name: "consultation_messages", role: "Farmer ↔ doctor chat text and image BLOB attachments.", icon: MapPin },
];

export default function PlatformPage() {
  return (
    <main className="w-full">
      {/* Header */}
      <section className="mx-auto max-w-6xl px-5 pb-12 pt-14 md:px-8 md:pb-16 md:pt-20">
        <SectionHeader
          eyebrow="The Platform"
          title={
            <>
              Three connected tools.{" "}
              <span className="text-[#0F6B56] dark:text-[#8FD43D]">
                One crop health workflow.
              </span>
            </>
          }
          description="AgroDoc pairs preventive field awareness, automated leaf disease classification, and real human consultation on top of a single, unified backend."
        />
      </section>

      {/* 3 Pillars deep dive */}
      <section className="mx-auto max-w-6xl space-y-5 px-5 pb-20 md:px-8">
        {PILLAR_DETAILS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <article
              key={pillar.id}
              id={pillar.id}
              className="grid gap-6 rounded-3xl border border-[#E5E2DA] bg-white p-6 dark:border-[#262E2B] dark:bg-[#161B19] md:grid-cols-[1.15fr_0.85fr] md:gap-10 md:p-9"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span
                    className={`grid size-11 place-items-center rounded-2xl ${pillar.accent}`}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="font-data text-[11px] font-medium uppercase tracking-[0.16em] text-[#6B756F] dark:text-[#7E8A84]">
                    {pillar.eyebrow}
                  </span>
                </div>
                <h2 className="font-display mt-5 text-2xl font-semibold tracking-tight text-[#141816] dark:text-[#F2F4F3] sm:text-3xl">
                  {pillar.title}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#4D5651] dark:text-[#9CA8A2] sm:text-base">
                  {pillar.body}
                </p>
                <Link
                  href={pillar.href}
                  className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-[#D8D4CA] bg-[#F8F7F4] px-4 py-2 text-sm font-semibold text-[#141816] transition hover:border-[#0F6B56]/40 hover:bg-[#EFECE6] dark:border-[#2C3632] dark:bg-[#0E1110] dark:text-[#F2F4F3] dark:hover:bg-[#1E2522]"
                >
                  {pillar.cta}
                  <ArrowUpRight className="size-4 text-[#0F6B56] dark:text-[#8FD43D]" />
                </Link>
              </div>

              <div className="flex flex-col justify-center rounded-2xl border border-[#E5E2DA] bg-[#F8F7F4] p-5 dark:border-[#262E2B] dark:bg-[#0E1110]">
                <p className="font-data text-[10px] font-medium uppercase tracking-[0.16em] text-[#6B756F] dark:text-[#7E8A84]">
                  Capabilities
                </p>
                <ul className="mt-4 space-y-3">
                  {pillar.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-[#2B332F] dark:text-[#D5DDD9]"
                    >
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#0F6B56] dark:bg-[#8FD43D]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </section>

      {/* Architecture */}
      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <SectionHeader
          eyebrow="Architecture"
          title="Engineered so context never gets lost."
          description="From the browser crop canvas to SQLite storage and LLM prompting, every layer communicates through a single schema contract."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ARCHITECTURE.map((node) => {
            const Icon = node.icon;
            return (
              <div
                key={node.step}
                className="flex flex-col rounded-3xl border border-[#E5E2DA] bg-white p-6 dark:border-[#262E2B] dark:bg-[#161B19]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-data text-xs font-semibold text-[#C86D3B] dark:text-[#E59560]">
                    {node.step}
                  </span>
                  <Icon className="size-4 text-[#0F6B56] dark:text-[#8FD43D]" />
                </div>
                <p className="font-data mt-5 text-[10px] uppercase tracking-[0.14em] text-[#6B756F] dark:text-[#7E8A84]">
                  {node.layer}
                </p>
                <h3 className="font-display mt-1.5 text-xl font-semibold text-[#141816] dark:text-[#F2F4F3]">
                  {node.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
                  {node.body}
                </p>
              </div>
            );
          })}
        </div>

        {/* Data model strip */}
        <div className="mt-6 rounded-3xl border border-[#E5E2DA] bg-white p-6 dark:border-[#262E2B] dark:bg-[#161B19] md:p-8">
          <p className="font-data text-[11px] uppercase tracking-[0.16em] text-[#0F6B56] dark:text-[#8FD43D]">
            Database Schema · engine/app/schemas.py
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TABLES.map((t) => {
              const Icon = t.icon;
              return (
                <div
                  key={t.name}
                  className="rounded-2xl border border-[#E5E2DA] bg-[#F8F7F4] p-4 dark:border-[#262E2B] dark:bg-[#0E1110]"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="size-4 text-[#0F6B56] dark:text-[#8FD43D]" />
                    <code className="font-data text-xs font-semibold text-[#141816] dark:text-[#F2F4F3]">
                      {t.name}
                    </code>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
                    {t.role}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Responsible use note */}
        <aside className="mt-6 rounded-3xl border border-[#C86D3B]/30 bg-[#C86D3B]/6 p-6 dark:border-[#E59560]/25 dark:bg-[#E59560]/8 md:p-8">
          <p className="font-data text-[11px] uppercase tracking-[0.16em] text-[#C86D3B] dark:text-[#E59560]">
            Responsible AI & Prototype Scope
          </p>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#2B332F] dark:text-[#D5DDD9]">
            AgroDoc is designed as decision support, not a replacement for
            certified agricultural laboratories. Disease predictions only cover
            the trained PlantVillage classes and depend on photo clarity. The
            Preventive Shield guidance view currently previews static regional
            notes, while AI Leaf Diagnostics and PlantDoctor consultation run
            end-to-end against FastAPI and SQLite.
          </p>
        </aside>
      </section>

      <PublicCta
        title="See the problem AgroDoc solves and what it covers."
        description="Explore verified crop coverage, global food-security context, and the roadmap ahead."
        secondary={{ href: "/impact", label: "View Impact" }}
      />
    </main>
  );
}
