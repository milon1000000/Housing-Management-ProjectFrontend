"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  CalendarCheck,
  CreditCard,
  Home,
  LayoutGrid,
  LogOut,
  Settings,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useLogout } from "@/hooks";
import { adminRoutes, landloardRoutes, tenantRoutes } from "@/routes";
import type { SidebarItems } from "@/types/sidebar.type";
import type { UserRole } from "@/types/user.type";

const sidebarRoutes: Partial<Record<UserRole, SidebarItems>> = {
  ADMIN: adminRoutes,
  LANDLORD: landloardRoutes,
  TENANT: tenantRoutes,
};

function getRouteIcon(url: string, title: string) {
  const lower = `${url} ${title}`.toLowerCase();
  if (lower.includes("dashboard")) return LayoutGrid;
  if (lower.includes("landloard") || lower.includes("landlord"))
    return UserCheck;
  if (lower.includes("users")) return Users;
  if (lower.includes("booking")) return CalendarCheck;
  if (lower.includes("payment")) return CreditCard;
  if (lower.includes("property") || lower.includes("rooms")) return Building2;
  return Home;
}

export function DashboardSidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const routes: SidebarItems = sidebarRoutes[role] || [];

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
    }
    logout(undefined, {
      onSuccess: () => {
        toast.success("Signed out successfully");
        queryClient.removeQueries({ queryKey: ["user"] });
        queryClient.clear();
        router.push("/login");
        router.refresh();
      },
      onError: () => {
        toast.error("Unable to sign out right now");
      },
    });
  };

  return (
    <Sidebar className="border-r-0 bg-[#3B0D1D] text-white">
      <SidebarHeader className="px-5 pt-6 pb-5">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex size-8 items-center justify-center rounded-xl bg-white/12 text-[#E9B8C0] transition-transform duration-200 group-hover:scale-105">
            <Home className="size-4.5" />
          </div>
          <span className="font-semibold text-base tracking-tight text-white">
            HousingManagement
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-3 py-2">
        {routes.map((group) => (
          <SidebarGroup key={group.title} className="p-0">
            <SidebarGroupContent>
              <SidebarMenu className="gap-1.5">
                {group.items.map((item) => {
                  const Icon = getRouteIcon(item.url, item.title);
                  const isActive = pathname === item.url;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        render={<Link href={item.url} />}
                        isActive={isActive}
                        className="h-10 rounded-xl px-3.5 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white data-[active=true]:bg-[#5B2034] data-[active=true]:text-white data-[active=true]:font-medium transition-all"
                      >
                        <Icon className="size-4 shrink-0 opacity-90" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="px-3 pb-5 pt-3 border-t border-white/10">
        <SidebarMenu className="gap-1">
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/profile" />}
              isActive={pathname === "/profile"}
              className="h-10 rounded-xl px-3.5 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white data-[active=true]:bg-[#5B2034] data-[active=true]:text-white transition-all"
            >
              <Settings className="size-4 shrink-0 opacity-90" />
              <span>Profile & Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="h-10 rounded-xl px-3.5 text-sm font-medium text-white/70 hover:bg-[#B84A58]/25 hover:text-[#F4E1E4] transition-all cursor-pointer"
            >
              <LogOut className="size-4 shrink-0 opacity-90" />
              <span>{isLoggingOut ? "Signing out..." : "Sign Out"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
