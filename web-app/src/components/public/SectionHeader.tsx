import type { ReactNode } from "react";

export default function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
}) {
  const centered = align === "center";
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="font-data inline-flex items-center gap-2 rounded-full border border-[#E5E2DA] bg-white px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#0F6B56] dark:border-[#262E2B] dark:bg-[#161B19] dark:text-[#8FD43D]">
        <span className="size-1.5 rounded-full bg-[#C86D3B] dark:bg-[#E59560]" />
        {eyebrow}
      </p>
      <h2 className="font-display mt-4 text-3xl font-semibold leading-[1.08] tracking-tight text-[#141816] dark:text-[#F2F4F3] sm:text-4xl md:text-[2.75rem]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-[#4D5651] dark:text-[#9CA8A2]">
          {description}
        </p>
      )}
    </div>
  );
}
