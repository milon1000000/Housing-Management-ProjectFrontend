"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetMe, useLogout } from "@/hooks";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about-us" },
  { label: "Landloard", href: "/landloard" },
  { label: "Properties", href: "/properties" },
  { label: "All Rooms", href: "/all-rooms" },
  { label: "Contact", href: "/contact" },
];

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetMe();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const user = data?.data;
  const isLoggedIn = Boolean(user);

  const displayName = user?.name || user?.username || "User";
  const displayEmail = user?.email || "";
  const profileImage =
    user?.imageUrl || user?.profileImage || user?.avatar || "";

  const avatarFallback =
    displayName
      .split(" ")
      .map((chunk: string) => chunk[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const dashboardHref =
    user?.role === "ADMIN"
      ? "/admin"
      : user?.role === "LANDLORD"
        ? "/landlord"
        : "/user";

  const userMenuItems = [
    { label: "Dashboard", href: dashboardHref, icon: LayoutDashboard },
    { label: "Profile", href: "/profile", icon: User },
  ];

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
    }
    logout(undefined, {
      onSuccess: () => {
        toast.success("Logged out successfully");
        queryClient.removeQueries({ queryKey: ["user"] });
        queryClient.clear();
        setIsOpen(false);
        router.push("/login");
        router.refresh();
      },
      onError: (error: unknown) => {
        const err = error as {
          response?: { data?: { message?: string } };
          message?: string;
        };
        const errorMsg =
          err?.response?.data?.message ||
          err?.message ||
          "Something Went Wrong";
        toast.error(errorMsg);
      },
    });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#EFE7DD] bg-[#FBF6EE]/95 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#4A1224] group"
        >
          <span className="flex size-8 items-center justify-center rounded-xl bg-[#4A1224] text-[#F4E1E4] transition-transform duration-200 group-hover:scale-105">
            <Home className="size-4" />
          </span>
          <span>HousingManagement</span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:block">
          <ul className="flex items-center gap-1.5">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : item.href === "/all-rooms"
                    ? pathname.startsWith("/all-rooms") ||
                      pathname.startsWith("/room")
                    : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "px-3.5 py-2 rounded-xl text-sm font-medium transition-colors",
                      isActive
                        ? "bg-[#F4E1E4] text-[#4A1224] font-semibold"
                        : "text-[#4B5563] hover:text-[#4A1224] hover:bg-[#F4E1E4]/50",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Desktop Profile & Mobile Trigger */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:block">
            {isLoading ? (
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full bg-[#EFE7DD]" />
              </div>
            ) : isLoggedIn ? (
              <div className="flex items-center gap-3">
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4E1E4] hover:bg-[#EAD1D6] text-[#4A1224] px-3.5 py-2 text-sm font-semibold transition-colors"
                >
                  <LayoutDashboard className="size-4" />
                  <span>Dashboard</span>
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger className="rounded-full focus:outline-none focus:ring-2 focus:ring-[#4A1224] focus:ring-offset-2">
                    <Avatar className="h-10 w-10 cursor-pointer border-2 border-[#F4E1E4] transition hover:border-[#4A1224]">
                      <AvatarImage src={profileImage} alt={displayName} />
                      <AvatarFallback className="bg-[#4A1224] text-white font-bold text-sm">
                        {avatarFallback}
                      </AvatarFallback>
                    </Avatar>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    align="end"
                    className="w-60 rounded-2xl p-2 shadow-xl border-[#EFE7DD] bg-white"
                  >
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="font-normal px-3 py-2">
                        <p className="font-bold text-sm text-[#231419]">
                          {displayName}
                        </p>
                        <p className="text-xs md:text-sm text-[#6B7280] truncate">
                          {displayEmail}
                        </p>
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator className="bg-[#EFE7DD]" />

                    <DropdownMenuGroup>
                      {userMenuItems.map((item) => (
                        <DropdownMenuItem
                          key={item.href}
                          onClick={() => router.push(item.href)}
                          className="rounded-xl px-3 py-2.5 cursor-pointer focus:bg-[#F4E1E4]/60 focus:text-[#4A1224] flex items-center text-sm font-medium text-[#231419]"
                        >
                          <item.icon className="mr-2.5 h-4 w-4 text-[#4A1224]" />
                          {item.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator className="bg-[#EFE7DD]" />

                    <DropdownMenuItem
                      disabled={isLoggingOut}
                      onClick={handleLogout}
                      className="rounded-xl px-3 py-2.5 cursor-pointer text-[#B84A58] focus:bg-[#F4E1E4]/60 focus:text-[#B84A58] text-sm font-medium flex items-center"
                    >
                      {isLoggingOut ? (
                        <Loader2 className="mr-2.5 h-4 w-4 animate-spin" />
                      ) : (
                        <LogOut className="mr-2.5 h-4 w-4" />
                      )}
                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#4A1224] hover:bg-[#F4E1E4]/60 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-xl bg-[#4A1224] hover:bg-[#3B0D1D] text-white text-sm font-semibold transition-colors shadow-xs"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Drawer (Sheet) */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center rounded-xl p-2 text-[#4A1224] hover:bg-[#F4E1E4]/60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#4A1224]"
            >
              <Menu className="h-6 w-6" />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="w-[300px] sm:w-[350px] p-0 flex flex-col h-full border-l-[#EFE7DD] bg-[#FBF6EE]"
            >
              <div className="p-6 pb-4 border-b border-[#EFE7DD] bg-[#4A1224] text-white">
                <SheetHeader className="text-left">
                  <SheetTitle className="text-lg font-bold text-white flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-white/15 text-[#F4E1E4]">
                      <Home className="size-4" />
                    </span>
                    <span>HousingManagement</span>
                  </SheetTitle>
                </SheetHeader>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5">
                {navItems.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : item.href === "/all-rooms"
                        ? pathname.startsWith("/all-rooms") ||
                          pathname.startsWith("/room")
                        : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "block text-base font-medium px-4 py-2.5 rounded-xl transition-colors",
                        isActive
                          ? "bg-[#F4E1E4] text-[#4A1224] font-semibold"
                          : "text-[#374151] hover:text-[#4A1224] hover:bg-[#F4E1E4]/50",
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <div className="border-t border-[#EFE7DD] p-6 bg-white">
                {isLoading ? (
                  <div className="flex items-center gap-3 px-2">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  </div>
                ) : isLoggedIn ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                      <Avatar className="h-10 w-10 border border-[#EFE7DD]">
                        <AvatarImage src={profileImage} alt={displayName} />
                        <AvatarFallback className="bg-[#4A1224] text-white font-bold">
                          {avatarFallback}
                        </AvatarFallback>
                      </Avatar>
                      <div className="overflow-hidden">
                        <p className="font-bold text-sm text-[#231419] truncate">
                          {displayName}
                        </p>
                        <p className="text-xs text-[#6B7280] truncate">
                          {displayEmail}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-1">
                      {userMenuItems.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-medium text-[#231419] hover:bg-[#F4E1E4]/60 hover:text-[#4A1224] transition-colors"
                        >
                          <item.icon className="h-4 w-4 text-[#4A1224]" />
                          {item.label}
                        </Link>
                      ))}

                      <button
                        type="button"
                        disabled={isLoggingOut}
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-medium text-[#B84A58] hover:bg-[#F4E1E4]/60 transition-colors text-left disabled:opacity-50"
                      >
                        {isLoggingOut ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <LogOut className="h-4 w-4" />
                        )}
                        {isLoggingOut ? "Logging out..." : "Logout"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <Link
                      href="/login"
                      onClick={() => setIsOpen(false)}
                      className="block"
                    >
                      <Button
                        variant="outline"
                        className="w-full rounded-xl font-semibold py-5 border-[#EFE7DD] text-[#4A1224] hover:bg-[#F4E1E4]/50"
                      >
                        Login
                      </Button>
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setIsOpen(false)}
                      className="block"
                    >
                      <Button className="w-full rounded-xl font-semibold py-5 bg-[#4A1224] hover:bg-[#3B0D1D] text-white">
                        Get Started
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
