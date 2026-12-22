import type { Metadata } from "next";
import DashboardNav from "./DashboardNav";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh flex-col">
      <DashboardNav />
      <div className="min-h-0 flex-1 overflow-auto">{children}</div>
    </div>
  );
}

