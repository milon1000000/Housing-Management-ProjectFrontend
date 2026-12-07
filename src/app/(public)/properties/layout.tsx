import type { ReactNode } from "react";
import { Footer } from "@/components/layout/public/Footer";
import { Header } from "@/components/layout/public/Header";

export default function PropertiesLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-[#FBF6EE] text-[#231419]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
