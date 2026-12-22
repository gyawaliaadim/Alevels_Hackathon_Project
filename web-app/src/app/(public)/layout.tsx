import type { Metadata } from "next";
import Topbar from "@/components/Topbar";
import Footer from "@/components/Footer";
import { fontVars } from "@/lib/fonts";

export const metadata: Metadata = {
  title: {
    default: "AgroDoc — Prevent, Diagnose & Consult",
    template: "%s | AgroDoc",
  },
  description:
    "One unified platform for field-level disease prevention, AI leaf diagnosis, and direct consultation with plant pathologists.",
};

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${fontVars} font-ui flex min-h-screen w-full flex-col bg-[#F8F7F4] text-[#141816] selection:bg-[#8FD43D]/25 selection:text-[#141816] dark:bg-[#0E1110] dark:text-[#F2F4F3] dark:selection:bg-[#8FD43D]/25 dark:selection:text-[#F2F4F3]`}
    >
      <Topbar />
      <div className="flex-1 w-full">{children}</div>
      <Footer />
    </div>
  );
}
