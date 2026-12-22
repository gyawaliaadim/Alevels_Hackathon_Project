import type { Metadata } from "next";
import ScanPanel from "./ScanPanel";

export const metadata: Metadata = { title: "Diagnose" };

export default function DiagnoseLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-full w-full overflow-hidden max-md:flex-col">
      <ScanPanel />
      <main className="flex-1 min-w-0 overflow-y-auto">{children}</main>
    </div>
  );
}