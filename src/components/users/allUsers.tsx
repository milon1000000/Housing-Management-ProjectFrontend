"use client";

import {
  AlertTriangle,
  Ban,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Lock,
  Mail,
  MoreVertical,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  Unlock,
  User,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useBlockUnblockUser,
  useDeleteUser,
  useGetAllUsers,
} from "@/hooks/admin.hook";
import { cn } from "@/lib/utils";
import type { IUser, UserRole, UserStatus } from "@/types/user.type";

export default function AllUsers() {
  const [searchInput, setSearchInput] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [page, setPage] = useState<number>(1);
  const limit = 10;

  const [targetUserForBlock, setTargetUserForBlock] = useState<IUser | null>(
    null,
  );
  const [targetUserForDelete, setTargetUserForDelete] = useState<IUser | null>(
    null,
  );

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchTerm(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchInput]);

  const { data, isLoading, isError, refetch, isFetching } = useGetAllUsers({
    page,
    limit,
    searchTerm: searchTerm || undefined,
    role: roleFilter === "ALL" ? undefined : roleFilter,
    status: statusFilter === "ALL" ? undefined : statusFilter,
  });

  const { mutateAsync: blockUnblockMutate, isPending: isBlockPending } =
    useBlockUnblockUser();
  const { mutateAsync: deleteUserMutate, isPending: isDeletePending } =
    useDeleteUser();

  const users: IUser[] = useMemo(
    () => (Array.isArray(data?.data) ? data.data : []),
    [data?.data],
  );
  const meta = data?.meta;
  const totalUsers = meta?.total ?? users.length;
  const totalPages =
    meta?.totalPages ?? Math.max(1, Math.ceil(totalUsers / limit));

  const pageStats = useMemo(() => {
    let active = 0;
    let blocked = 0;
    let landlords = 0;
    let tenants = 0;
    for (const u of users) {
      if (u.status === "ACTIVE") active++;
      if (u.status === "BLOCKED") blocked++;
      if (u.role === "LANDLORD") landlords++;
      if (u.role === "TENANT") tenants++;
    }
    return { active, blocked, landlords, tenants };
  }, [users]);

  const handleConfirmBlockToggle = async () => {
    if (!targetUserForBlock) return;
    try {
      const isCurrentlyActive = targetUserForBlock.status === "ACTIVE";
      const newStatus = isCurrentlyActive ? "BLOCKED" : "ACTIVE";

      await blockUnblockMutate({
        id: targetUserForBlock.id,
        status: newStatus,
      });

      toast.success(
        isCurrentlyActive
          ? `User "${targetUserForBlock.name}" has been blocked.`
          : `User "${targetUserForBlock.name}" has been unblocked.`,
      );
      setTargetUserForBlock(null);
    } catch (err: unknown) {
      const parsed = err as { message?: string };
      toast.error(parsed?.message || "Failed to update user status");
    }
  };

  const handleConfirmDelete = async () => {
    if (!targetUserForDelete) return;
    try {
      await deleteUserMutate(targetUserForDelete.id);
      toast.success(`User "${targetUserForDelete.name}" has been deleted.`);
      setTargetUserForDelete(null);
    } catch (err: unknown) {
      const parsed = err as { message?: string };
      toast.error(parsed?.message || "Failed to delete user");
    }
  };

  const getInitials = (name: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const renderRoleBadge = (role: UserRole) => {
    switch (role) {
      case "ADMIN":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FBE9C4] text-[#B87D14]">
            <ShieldAlert className="size-3" />
            Admin
          </span>
        );
      case "LANDLORD":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#DCEAF8] text-[#427AB1]">
            <Building2 className="size-3" />
            Landlord
          </span>
        );
      case "TENANT":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#DCEFE0] text-[#1C6440]">
            <User className="size-3" />
            Tenant
          </span>
        );
    }
  };

  const renderStatusBadge = (status: UserStatus) => {
    switch (status) {
      case "ACTIVE":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#DCEFE0] text-[#1C6440]">
            <span className="size-1.5 rounded-full bg-[#1C6440]" />
            Active
          </span>
        );
      case "BLOCKED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F4DAD5] text-[#DF6153]">
            <Lock className="size-3" />
            Blocked
          </span>
        );
      case "DELETED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FAF7F0] text-[#6B7280] border border-[#EBE5D8]">
            Deleted
          </span>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const hasActiveFilters =
    searchInput.trim() !== "" || roleFilter !== "ALL" || statusFilter !== "ALL";

  const clearFilters = () => {
    setSearchInput("");
    setSearchTerm("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* 1. Dashboard-Style Dark Forest Green Hero Banner */}
      <section
        className="relative overflow-hidden rounded-2xl p-6 sm:p-7 text-white shadow-[0_8px_28px_rgba(28,100,64,0.18)]"
        style={{
          background:
            "linear-gradient(135deg, #1C6440 0%, #165134 55%, #207048 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 size-72 rounded-full opacity-20"
          style={{
            background: "radial-gradient(circle, #DCEFE0 0%, transparent 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 size-80 rounded-full opacity-15"
          style={{
            background: "radial-gradient(circle, #EBAF3E 0%, transparent 72%)",
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 text-[#DCEFE0] text-xs font-medium border border-white/15">
              <Users className="size-3.5 text-[#EBAF3E]" />
              <span>User Administration</span>
            </div>
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-white leading-tight">
              All System Users
            </h1>
            <p className="text-xs md:text-sm text-white/80 leading-relaxed max-w-lg">
              View registered users, inspect roles, toggle account access (block
              / unblock), and manage user lifecycle across the platform.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/18 border border-white/15 px-3.5 py-1.5 text-xs md:text-sm font-medium text-white/90 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw
                  className={cn("size-3.5", isFetching && "animate-spin")}
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 min-w-[155px] backdrop-blur-[2px]">
              <p className="text-xs text-white/75">Total Users</p>
              <p className="text-2xl font-bold text-white tabular-nums mt-0.5">
                {isLoading ? "..." : totalUsers}
              </p>
              <p className="text-[11px] text-[#DCEFE0] mt-0.5">
                Matching current filter
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 min-w-[155px] backdrop-blur-[2px]">
              <p className="text-xs text-white/75">Current Page</p>
              <p className="text-2xl font-bold text-[#FBE9C4] tabular-nums mt-0.5">
                {page} / {totalPages}
              </p>
              <p className="text-[11px] text-white/75 mt-0.5">
                {users.length} accounts shown
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4-Tone Dashboard KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Active Accounts
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#DCEFE0] text-[#1C6440]">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#1C6440] tabular-nums leading-none">
            {isLoading ? "..." : pageStats.active}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#1C6440]">
            Active on this page
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Tenants
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#FBE9C4] text-[#EBAF3E]">
              <User className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#141D18] tabular-nums leading-none">
            {isLoading ? "..." : pageStats.tenants}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#B87D14]">
            Tenant accounts shown
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Landlords
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#DCEAF8] text-[#5E99D1]">
              <Building2 className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#141D18] tabular-nums leading-none">
            {isLoading ? "..." : pageStats.landlords}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#427AB1]">
            Landlord accounts shown
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Blocked Users
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#F4DAD5] text-[#DF6153]">
              <Ban className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#DF6153] tabular-nums leading-none">
            {isLoading ? "..." : pageStats.blocked}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#DF6153]">
            Restricted access
          </p>
        </div>
      </div>

      {/* 3. Filter and Search Bar */}
      <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search Box */}
          <div className="relative md:col-span-6">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6B7280] pointer-events-none" />
            <Input
              placeholder="Search by user name or email..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10 pr-9 h-10 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#141D18] p-0.5 rounded cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Role Filter */}
          <div className="md:col-span-3">
            <select
              aria-label="Filter by role"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3.5 rounded-xl border border-[#EBE5D8] bg-[#FAF7F0]/70 text-xs sm:text-sm font-medium text-[#141D18] focus:outline-none focus:border-[#1C6440] focus:ring-2 focus:ring-[#1C6440]/20"
            >
              <option value="ALL">All Roles</option>
              <option value="TENANT">Tenant Only</option>
              <option value="LANDLORD">Landlord Only</option>
              <option value="ADMIN">Admin Only</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="md:col-span-3">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3.5 rounded-xl border border-[#EBE5D8] bg-[#FAF7F0]/70 text-xs sm:text-sm font-medium text-[#141D18] focus:outline-none focus:border-[#1C6440] focus:ring-2 focus:ring-[#1C6440]/20"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Users</option>
              <option value="BLOCKED">Blocked Users</option>
            </select>
          </div>
        </div>

        {/* Status / Active Filter Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#F0ECE3] text-xs">
          <div className="text-[#6B7280] flex items-center gap-2">
            <span>Total users found:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#DCEFE0] text-[#1C6440] font-bold">
              {totalUsers}
            </span>
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-8 text-[#DF6153] hover:bg-[#F4DAD5]/60 hover:text-[#DF6153] gap-1 text-xs font-semibold rounded-xl cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              <span>Clear filters</span>
            </Button>
          )}
        </div>
      </div>

      {/* 4. Main Table Card */}
      <div className="rounded-2xl border border-[#EBE5D8] bg-white shadow-[0_2px_10px_rgba(28,100,64,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-[#FAF7F0] border-b border-[#EBE5D8]">
              <TableRow className="hover:bg-transparent">
                <TableHead className="py-3.5 pl-5 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                  User Info
                </TableHead>
                <TableHead className="py-3.5 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                  Role
                </TableHead>
                <TableHead className="py-3.5 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                  Status
                </TableHead>
                <TableHead className="py-3.5 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                  Auth &amp; Profile
                </TableHead>
                <TableHead className="py-3.5 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                  Joined Date
                </TableHead>
                <TableHead className="py-3.5 pr-5 text-xs font-bold uppercase tracking-wider text-[#6B7280] text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                [1, 2, 3, 4, 5].map((idx) => (
                  <TableRow
                    key={idx}
                    className="animate-pulse border-b border-[#F0ECE3]"
                  >
                    <TableCell className="py-4 pl-5">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full bg-[#EBE5D8] shrink-0" />
                        <div className="space-y-1.5">
                          <div className="h-3.5 w-32 bg-[#EBE5D8] rounded" />
                          <div className="h-2.5 w-48 bg-[#FAF7F0] rounded" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="h-6 w-20 bg-[#FAF7F0] rounded-full" />
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="h-6 w-16 bg-[#FAF7F0] rounded-full" />
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="h-4 w-24 bg-[#FAF7F0] rounded" />
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="h-4 w-20 bg-[#FAF7F0] rounded" />
                    </TableCell>
                    <TableCell className="py-4 pr-5 text-right">
                      <div className="size-8 bg-[#FAF7F0] rounded-lg ml-auto" />
                    </TableCell>
                  </TableRow>
                ))
              ) : isError ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center">
                    <div className="space-y-3">
                      <div className="size-12 rounded-2xl bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center mx-auto">
                        <AlertTriangle className="size-6" />
                      </div>
                      <p className="font-bold text-sm text-[#141D18]">
                        Failed to load users data
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => refetch()}
                        className="rounded-xl border-[#EBE5D8] text-[#1C6440] hover:bg-[#DCEFE0]/60 cursor-pointer"
                      >
                        Retry
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-16 text-center">
                    <div className="max-w-sm mx-auto space-y-3">
                      <div className="size-12 rounded-2xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center mx-auto">
                        <Users className="size-6" />
                      </div>
                      <h3 className="font-bold text-base text-[#141D18]">
                        No users found
                      </h3>
                      <p className="text-xs text-[#6B7280]">
                        {hasActiveFilters
                          ? "Try adjusting your search query or filter settings."
                          : "There are currently no users in the database."}
                      </p>
                      {hasActiveFilters && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={clearFilters}
                          className="mt-2 rounded-xl border-[#EBE5D8] text-[#1C6440] hover:bg-[#DCEFE0]/60 cursor-pointer"
                        >
                          Clear Filters
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => {
                  const isAdmin = user.role === "ADMIN";
                  const isBlocked = user.status === "BLOCKED";
                  const dateStr = user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : "N/A";

                  return (
                    <TableRow
                      key={user.id}
                      className={cn(
                        "transition-colors hover:bg-[#FAF7F0]/70 border-b border-[#F0ECE3]",
                        isBlocked && "bg-[#F4DAD5]/20",
                      )}
                    >
                      {/* User Info */}
                      <TableCell className="py-3.5 pl-5">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-10 border border-[#EBE5D8]">
                            {user.imageUrl && (
                              <AvatarImage
                                src={user.imageUrl}
                                alt={user.name}
                              />
                            )}
                            <AvatarFallback className="font-bold text-xs bg-[#DCEFE0] text-[#1C6440]">
                              {getInitials(user.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-[#141D18] truncate flex items-center gap-1.5">
                              <span>{user.name}</span>
                              {isAdmin && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FBE9C4] text-[#B87D14] font-semibold">
                                  Admin
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#6B7280] truncate flex items-center gap-1 mt-0.5">
                              <Mail className="size-3 shrink-0 text-[#1C6440]" />
                              <span className="truncate">{user.email}</span>
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      {/* Role */}
                      <TableCell className="py-3.5">
                        {renderRoleBadge(user.role)}
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-3.5">
                        {renderStatusBadge(user.status)}
                      </TableCell>

                      {/* Auth / Profile Details */}
                      <TableCell className="py-3.5 text-xs text-[#4B5563]">
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 font-medium text-[#141D18]">
                            {user.authProvider === "GOOGLE"
                              ? "Google Sign-In"
                              : "Email & Password"}
                          </span>
                          {user.landlord && (
                            <div className="text-[11px] text-[#427AB1] font-semibold">
                              Verification: {user.landlord.verificationStatus}
                            </div>
                          )}
                        </div>
                      </TableCell>

                      {/* Joined Date */}
                      <TableCell className="py-3.5 text-xs text-[#6B7280]">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="size-3.5 text-[#1C6440]" />
                          <span>{dateStr}</span>
                        </div>
                      </TableCell>

                      {/* 3-Dot Actions */}
                      <TableCell className="py-3.5 pr-5 text-right">
                        {isAdmin ? (
                          <span className="text-xs text-[#6B7280] italic px-2">
                            Protected
                          </span>
                        ) : (
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              className="inline-flex size-8 items-center justify-center rounded-xl border border-[#EBE5D8] bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 text-[#1C6440] transition-colors cursor-pointer"
                              aria-label="User actions"
                            >
                              <MoreVertical className="size-4" />
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                              align="end"
                              sideOffset={4}
                              className="min-w-44 p-1.5 rounded-xl shadow-lg border border-[#EBE5D8] bg-white"
                            >
                              {isBlocked ? (
                                <DropdownMenuItem
                                  onClick={() => setTargetUserForBlock(user)}
                                  className="gap-2 rounded-lg cursor-pointer text-[#1C6440] focus:text-[#1C6440] focus:bg-[#DCEFE0]/60 font-medium"
                                >
                                  <Unlock className="size-3.5" />
                                  <span>Unblock User</span>
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() => setTargetUserForBlock(user)}
                                  className="gap-2 rounded-lg cursor-pointer text-[#B87D14] focus:text-[#B87D14] focus:bg-[#FBE9C4]/60 font-medium"
                                >
                                  <Ban className="size-3.5" />
                                  <span>Block User</span>
                                </DropdownMenuItem>
                              )}

                              <DropdownMenuSeparator className="my-1 bg-[#F0ECE3]" />

                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => setTargetUserForDelete(user)}
                                className="gap-2 rounded-lg cursor-pointer text-[#DF6153] focus:bg-[#F4DAD5]/60 focus:text-[#DF6153] font-medium"
                              >
                                <Trash2 className="size-3.5" />
                                <span>Delete User</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Bar */}
        {totalUsers > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-[#EBE5D8] bg-[#FAF7F0]/60 text-xs">
            <div className="text-[#6B7280]">
              Showing{" "}
              <span className="font-bold text-[#141D18]">
                {Math.min((page - 1) * limit + 1, totalUsers)}
              </span>{" "}
              to{" "}
              <span className="font-bold text-[#141D18]">
                {Math.min(page * limit, totalUsers)}
              </span>{" "}
              of <span className="font-bold text-[#141D18]">{totalUsers}</span>{" "}
              users
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || isLoading}
                className="gap-1 h-8 rounded-xl text-xs border-[#EBE5D8] bg-white text-[#1C6440] hover:bg-[#DCEFE0]/60 cursor-pointer"
              >
                <ChevronLeft className="size-3.5" />
                <span>Previous</span>
              </Button>

              <span className="px-3 py-1 rounded-lg bg-white border border-[#EBE5D8] font-bold text-[#141D18] tabular-nums">
                {page} / {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || isLoading}
                className="gap-1 h-8 rounded-xl text-xs border-[#EBE5D8] bg-white text-[#1C6440] hover:bg-[#DCEFE0]/60 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="size-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Dialog: Block / Unblock */}
      <Dialog
        open={Boolean(targetUserForBlock)}
        onOpenChange={(open) => !open && setTargetUserForBlock(null)}
      >
        <DialogContent className="max-w-md rounded-2xl border border-[#EBE5D8] bg-white p-6 space-y-4">
          <DialogHeader className="space-y-2.5">
            <div
              className={cn(
                "size-12 rounded-2xl flex items-center justify-center",
                targetUserForBlock?.status === "ACTIVE"
                  ? "bg-[#FBE9C4] text-[#B87D14]"
                  : "bg-[#DCEFE0] text-[#1C6440]",
              )}
            >
              {targetUserForBlock?.status === "ACTIVE" ? (
                <Ban className="size-6" />
              ) : (
                <Unlock className="size-6" />
              )}
            </div>

            <DialogTitle className="text-base sm:text-lg font-bold text-[#141D18]">
              {targetUserForBlock?.status === "ACTIVE"
                ? "Block User Account?"
                : "Unblock User Account?"}
            </DialogTitle>

            <DialogDescription className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
              {targetUserForBlock?.status === "ACTIVE" ? (
                <>
                  Are you sure you want to block{" "}
                  <span className="font-bold text-[#141D18]">
                    {targetUserForBlock?.name}
                  </span>{" "}
                  ({targetUserForBlock?.email})? They will no longer be able to
                  log into their account or make bookings until unblocked.
                </>
              ) : (
                <>
                  Are you sure you want to unblock{" "}
                  <span className="font-bold text-[#141D18]">
                    {targetUserForBlock?.name}
                  </span>{" "}
                  ({targetUserForBlock?.email})? Their login and booking
                  privileges will be fully restored.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTargetUserForBlock(null)}
              disabled={isBlockPending}
              className="rounded-xl text-xs h-9 px-4 border-[#EBE5D8] text-[#4B5563] cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleConfirmBlockToggle}
              disabled={isBlockPending}
              className={cn(
                "rounded-xl text-xs h-9 px-4 font-bold gap-1.5 text-white cursor-pointer",
                targetUserForBlock?.status === "ACTIVE"
                  ? "bg-[#DF6153] hover:bg-[#C94D40]"
                  : "bg-[#1C6440] hover:bg-[#165134]",
              )}
            >
              {isBlockPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Updating...</span>
                </>
              ) : targetUserForBlock?.status === "ACTIVE" ? (
                "Yes, Block User"
              ) : (
                "Yes, Unblock User"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog: Delete User */}
      <Dialog
        open={Boolean(targetUserForDelete)}
        onOpenChange={(open) => !open && setTargetUserForDelete(null)}
      >
        <DialogContent className="max-w-md rounded-2xl border border-[#EBE5D8] bg-white p-6 space-y-4">
          <DialogHeader className="space-y-2.5">
            <div className="size-12 rounded-2xl bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center">
              <Trash2 className="size-6" />
            </div>

            <DialogTitle className="text-base sm:text-lg font-bold text-[#141D18]">
              Delete User Account?
            </DialogTitle>

            <DialogDescription className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
              Are you sure you want to permanently delete user{" "}
              <span className="font-bold text-[#141D18]">
                {targetUserForDelete?.name}
              </span>{" "}
              ({targetUserForDelete?.email})? This action will mark the user as
              deleted and cancel any active/pending bookings.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTargetUserForDelete(null)}
              disabled={isDeletePending}
              className="rounded-xl text-xs h-9 px-4 border-[#EBE5D8] text-[#4B5563] cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleConfirmDelete}
              disabled={isDeletePending}
              className="rounded-xl text-xs h-9 px-4 font-bold gap-1.5 bg-[#DF6153] hover:bg-[#C94D40] text-white cursor-pointer"
            >
              {isDeletePending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                "Yes, Delete User"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
