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
          "--sidebar": "#3B0D1D",
          "--sidebar-foreground": "#FFFFFF",
          "--sidebar-accent": "rgba(255, 255, 255, 0.13)",
          "--sidebar-accent-foreground": "#FFFFFF",
          "--sidebar-border": "rgba(255, 255, 255, 0.08)",
          "--sidebar-width": "15.25rem",
        } as React.CSSProperties
      }
    >
      <DashboardSidebar role={role} />
      <SidebarInset className="bg-[#FBF6EE] min-h-svh text-[#231419]">
        <header className="flex md:hidden h-14 shrink-0 items-center justify-between border-b border-[#EFE7DD] bg-[#FBF6EE] px-4">
          <div className="flex items-center gap-2.5">
            <SidebarTrigger className="-ml-1 text-[#4A1224] hover:bg-[#F4E1E4]" />
            <span className="font-semibold text-sm text-[#4A1224]">
              HousingManagement
            </span>
          </div>
        </header>
        <div className="flex-1 w-full">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
