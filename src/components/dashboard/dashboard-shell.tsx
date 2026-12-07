import type { ReactNode } from "react";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import type { UserRole } from "@/types/user.type";
import { DashboardSidebar } from "./dashboard-sidebar";

export default function DashboardShell({
  children,
  role,
}: {
  children: ReactNode;
  role: UserRole;
}) {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar": "#1C6440",
          "--sidebar-foreground": "#FFFFFF",
          "--sidebar-accent": "rgba(255, 255, 255, 0.14)",
          "--sidebar-accent-foreground": "#FFFFFF",
          "--sidebar-border": "rgba(255, 255, 255, 0.1)",
          "--sidebar-width": "15.25rem",
        } as React.CSSProperties
      }
    >
      <DashboardSidebar role={role} />
      <SidebarInset className="bg-[#FAF7F0] min-h-svh text-[#16221B]">
        <header className="flex md:hidden h-14 shrink-0 items-center justify-between border-b border-[#EBE5D8] bg-[#FAF7F0] px-4">
          <div className="flex items-center gap-2.5">
            <SidebarTrigger className="-ml-1 text-[#1C6440] hover:bg-[#DCEFE0]" />
            <span className="font-semibold text-sm text-[#1C6440]">
              HousingManagement
            </span>
          </div>
        </header>
        <div className="flex-1 w-full">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
