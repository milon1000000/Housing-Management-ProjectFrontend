import type { ReactNode } from "react";
import { Footer } from "@/components/layout/public/Footer";
import { Header } from "@/components/layout/public/Header";

export default function PropertiesLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAF7F0] text-[#141D18]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
