import type { Metadata } from "next";
import Image from "next/image";
import PublicCta from "@/components/public/PublicCta";
import SectionHeader from "@/components/public/SectionHeader";

export const metadata: Metadata = {
  title: "Team",
  description:
    "Meet the builders behind AgroDoc and the technology stack powering the platform.",
};

const TEAM = [
  {
    name: "Deepson",
    role: "Backend & API Integration",
    bio: "Architected the FastAPI services, unified SQLAlchemy/Pydantic schemas, per-user isolation, and PlantDoctor consultation persistence.",
    image: "/deepson.png",
  },
  {
    name: "Aadim Gyawali",
    role: "Machine Learning",
    bio: "Trained and integrated the PlantVillage leaf disease classifier covering 14 crops and 38 condition classes plus background filtering.",
    image: "/aadim.png",
  },
  {
    name: "Aayam Neupane",
    role: "Frontend & Product Design",
    bio: "Designed the AgroDoc interface across Preventive Shield mapping, AI diagnostics, and the farmer/doctor consultation workspaces.",
    image: "/aayam.png",
  },
  {
    name: "Akshat",
    role: "Data & Research",
    bio: "Supported dataset curation, crop-disease research, and end-to-end testing across the AgroDoc platform.",
    image: "/akshat.png",
  },
];

const STACK = [
  "Next.js",
  "TypeScript",
  "Tailwind CSS",
  "TanStack Query",
  "Leaflet Maps",
  "FastAPI",
  "SQLAlchemy",
  "SQLite",
  "TensorFlow / Keras",
  "Ollama LLM",
];

export default function TeamPage() {
  return (
    <main className="w-full">
      <section className="mx-auto max-w-6xl px-5 pb-12 pt-14 md:px-8 md:pb-16 md:pt-20">
        <SectionHeader
          eyebrow="The Team"
          title={
            <>
              Built by four people who want{" "}
              <span className="text-[#0F6B56] dark:text-[#8FD43D]">
                growers to act sooner.
              </span>
            </>
          }
          description="We built AgroDoc to bring field prevention, automated leaf diagnostics, and real plant-pathology consultations together in one practical tool."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map((member) => (
            <article
              key={member.name}
              className="group overflow-hidden rounded-3xl border border-[#E5E2DA] bg-white transition hover:-translate-y-0.5 hover:shadow-md dark:border-[#262E2B] dark:bg-[#161B19]"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[#ECEAE2] dark:bg-[#0E1110]">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              </div>
              <div className="p-5">
                <p className="font-data text-[10px] font-medium uppercase tracking-[0.16em] text-[#C86D3B] dark:text-[#E59560]">
                  {member.role}
                </p>
                <h2 className="font-display mt-1.5 text-xl font-semibold text-[#141816] dark:text-[#F2F4F3]">
                  {member.name}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
                  {member.bio}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16 pt-4 md:px-8">
        <div className="rounded-3xl border border-[#E5E2DA] bg-white p-6 dark:border-[#262E2B] dark:bg-[#161B19] md:p-8">
          <p className="font-data text-[11px] uppercase tracking-[0.16em] text-[#0F6B56] dark:text-[#8FD43D]">
            Technology Stack
          </p>
          <h3 className="font-display mt-2 text-2xl font-semibold text-[#141816] dark:text-[#F2F4F3]">
            What powers AgroDoc.
          </h3>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {STACK.map((item) => (
              <li
                key={item}
                className="rounded-full border border-[#E5E2DA] bg-[#F8F7F4] px-4 py-1.5 text-sm font-medium text-[#2B332F] dark:border-[#262E2B] dark:bg-[#0E1110] dark:text-[#D5DDD9]"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PublicCta
        title="Ready to see AgroDoc in action?"
        description="Jump straight into the workspace to test AI leaf diagnosis, Preventive Shield, and PlantDoctor."
        secondary={{ href: "/platform", label: "Explore Platform" }}
      />
    </main>
  );
}
