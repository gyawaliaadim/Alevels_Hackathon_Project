"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import LeftPanel from "@/components/LeftPanel";

export default function ScanPanel() {
  const path = usePathname();
  const [openPath, setOpenPath] = useState("");
  const open = openPath === path;
  return (
    <>
      <button className="bg-background p-2 text-sm md:hidden" aria-expanded={open}
        onClick={() => setOpenPath(open ? "" : path)}>
        {open ? "Close scan history" : "Uploads and scan history"}
      </button>
      <div className={`w-64 shrink-0 max-md:absolute max-md:inset-x-0 max-md:top-9 max-md:bottom-0 max-md:z-10 max-md:w-full max-md:bg-background ${open ? "" : "max-md:hidden"}`}>
        <LeftPanel onNavigate={() => setOpenPath('')} />
      </div>
    </>
  );
}