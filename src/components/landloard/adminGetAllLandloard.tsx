"use client";

import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Home,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGetAllLandlord } from "@/hooks";
import { cn } from "@/lib/utils";
import type { Landlord } from "@/types/landloard.type";
import { SingleLandloardSheet } from "./singleLandloardSheet";

export default function AdminGetAllLandlord() {
  const { data, isLoading, isFetching, refetch } = useGetAllLandlord();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const landlords: Landlord[] = Array.isArray(data?.data) ? data.data : [];

  const stats = useMemo(() => {
    let approved = 0;
    let pending = 0;
    let rejected = 0;
    let totalProperties = 0;

    for (const l of landlords) {
      if (l.verificationStatus === "APPROVED") approved++;
      else if (l.verificationStatus === "PENDING") pending++;
      else if (l.verificationStatus === "REJECTED") rejected++;
      totalProperties += l.properties?.length || 0;
    }

    return {
      total: landlords.length,
      approved,
      pending,
      rejected,
      totalProperties,
    };
  }, [landlords]);

  const filteredLandlords = useMemo(() => {
    return landlords.filter((landlord) => {
      if (
        statusFilter !== "ALL" &&
        landlord.verificationStatus !== statusFilter
      ) {
        return false;
      }

      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase().trim();
        const matches =
          (landlord.name?.toLowerCase() || "").includes(term) ||
          (landlord.email?.toLowerCase() || "").includes(term) ||
          (landlord.contactNumber?.toLowerCase() || "").includes(term) ||
          (landlord.address?.toLowerCase() || "").includes(term) ||
          (landlord.nidOrPassportNumber?.toLowerCase() || "").includes(term);
        if (!matches) return false;
      }

      return true;
    });
  }, [landlords, searchTerm, statusFilter]);

  const approvalRate = stats.total
    ? Math.round((stats.approved / stats.total) * 100)
    : 0;

  const hasFilters = Boolean(searchTerm.trim()) || statusFilter !== "ALL";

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
              <UserCheck className="size-3.5 text-[#EBAF3E]" />
              <span>Admin Verification Console</span>
            </div>
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-white leading-tight">
              Landlord Management
            </h1>
            <p className="text-xs md:text-sm text-white/80 leading-relaxed max-w-lg">
              Review submitted NID/Passport applications, approve verified
              property owners, and audit managed listings across the platform.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              {stats.pending > 0 && (
                <button
                  type="button"
                  onClick={() => setStatusFilter("PENDING")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EBAF3E]/20 hover:bg-[#EBAF3E]/30 border border-[#EBAF3E]/40 px-3.5 py-1.5 text-xs md:text-sm font-medium text-[#FBE9C4] transition-colors cursor-pointer"
                >
                  <span className="size-1.5 rounded-full bg-[#EBAF3E]" />
                  <span>{stats.pending} pending review</span>
                </button>
              )}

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

          {/* Right Glass Highlight Cards */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 min-w-[155px] backdrop-blur-[2px]">
              <p className="text-xs text-white/75">Approval Rate</p>
              <p className="text-2xl font-bold text-white tabular-nums mt-0.5">
                {isLoading ? "..." : `${approvalRate}%`}
              </p>
              <p className="text-[11px] text-[#DCEFE0] mt-0.5">
                {stats.approved} of {stats.total} approved
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 min-w-[155px] backdrop-blur-[2px]">
              <p className="text-xs text-white/75">Listed Properties</p>
              <p className="text-2xl font-bold text-[#FBE9C4] tabular-nums mt-0.5">
                {isLoading ? "..." : stats.totalProperties}
              </p>
              <p className="text-[11px] text-white/75 mt-0.5">
                Across all landlords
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
              Total Landlords
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#DCEAF8] text-[#5E99D1]">
              <Building2 className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#141D18] tabular-nums leading-none">
            {isLoading ? "..." : stats.total}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#427AB1]">
            Registered applications
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Approved Landlords
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#DCEFE0] text-[#1C6440]">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#1C6440] tabular-nums leading-none">
            {isLoading ? "..." : stats.approved}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#1C6440]">
            Verified &amp; active owners
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Pending Review
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#FBE9C4] text-[#EBAF3E]">
              <Clock className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#B87D14] tabular-nums leading-none">
            {isLoading ? "..." : stats.pending}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#B87D14]">
            Awaiting admin verification
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Rejected
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#F4DAD5] text-[#DF6153]">
              <XCircle className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#DF6153] tabular-nums leading-none">
            {isLoading ? "..." : stats.rejected}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#DF6153]">
            Declined applications
          </p>
        </div>
      </div>

      {/* 3. Filter & Search Toolbar */}
      <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6B7280] pointer-events-none" />
            <Input
              type="text"
              placeholder="Search by landlord name, email, phone, NID, or address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-9 h-10 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#141D18] p-0.5 rounded-full cursor-pointer"
              >
                <XCircle className="size-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#6B7280] mr-1 inline-flex items-center gap-1.5">
              <SlidersHorizontal className="size-3.5" /> Status:
            </span>
            {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  "px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all border cursor-pointer",
                  statusFilter === st
                    ? "bg-[#1C6440] text-white border-[#1C6440] shadow-xs"
                    : "bg-[#FAF7F0] text-[#4B5563] border-[#EBE5D8] hover:bg-[#DCEFE0]/50 hover:text-[#1C6440]",
                )}
              >
                {st === "ALL" ? "All" : st}
              </button>
            ))}

            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("ALL");
                }}
                className="h-8 rounded-xl text-xs font-semibold text-[#DF6153] hover:bg-[#F4DAD5]/60 hover:text-[#DF6153] gap-1 px-2.5 cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Main Landlords Table Card */}
      <div className="overflow-hidden rounded-2xl border border-[#EBE5D8] bg-white shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
        {isLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-14 rounded-xl bg-[#FAF7F0] border border-[#F0ECE3]"
              />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-[#FAF7F0] border-b border-[#EBE5D8]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[260px] py-3.5 pl-5 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Landlord
                  </TableHead>
                  <TableHead className="py-3.5 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Contact &amp; Address
                  </TableHead>
                  <TableHead className="py-3.5 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    NID / Passport
                  </TableHead>
                  <TableHead className="py-3.5 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Properties
                  </TableHead>
                  <TableHead className="py-3.5 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Status
                  </TableHead>
                  <TableHead className="py-3.5 text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Joined At
                  </TableHead>
                  <TableHead className="py-3.5 pr-5 text-right text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLandlords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-44 text-center">
                      <div className="space-y-2 py-6">
                        <div className="size-12 rounded-2xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center mx-auto">
                          <ShieldCheck className="size-6" />
                        </div>
                        <p className="text-sm font-bold text-[#141D18]">
                          No landlords found
                        </p>
                        <p className="text-xs text-[#6B7280]">
                          {hasFilters
                            ? "Try adjusting your search query or status filter."
                            : "No landlord applications have been submitted yet."}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLandlords.map((landlord) => (
                    <TableRow
                      key={landlord.id}
                      className="hover:bg-[#FAF7F0]/70 transition-colors border-b border-[#F0ECE3]"
                    >
                      {/* Name & Avatar */}
                      <TableCell className="pl-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border border-[#EBE5D8]">
                            <AvatarImage
                              src={landlord.user?.imageUrl || ""}
                              alt={landlord.name || "Landlord"}
                            />
                            <AvatarFallback className="font-bold uppercase bg-[#DCEFE0] text-[#1C6440] text-xs">
                              {landlord.name?.slice(0, 2) || "L"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col min-w-0">
                            <span className="font-bold text-sm text-[#141D18] capitalize truncate">
                              {landlord.name}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-[#6B7280] truncate">
                              <Mail className="h-3 w-3 shrink-0 text-[#1C6440]" />
                              <span className="truncate">{landlord.email}</span>
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      {/* Contact & Location */}
                      <TableCell className="py-3.5">
                        <div className="flex flex-col gap-1 text-xs">
                          <span className="flex items-center gap-1.5 font-mono font-semibold text-[#141D18]">
                            <Phone className="h-3 w-3 text-[#5E99D1]" />
                            {landlord.contactNumber || "N/A"}
                          </span>
                          <span className="flex items-center gap-1.5 text-[#6B7280] max-w-[200px] truncate">
                            <MapPin className="h-3 w-3 text-[#DF6153] shrink-0" />
                            <span className="truncate">
                              {landlord.address || "N/A"}
                            </span>
                          </span>
                        </div>
                      </TableCell>

                      {/* Identification */}
                      <TableCell className="py-3.5">
                        <span className="font-mono text-xs font-semibold bg-[#FAF7F0] text-[#2A332E] px-2.5 py-1 rounded-lg border border-[#EBE5D8]">
                          {landlord.nidOrPassportNumber || "N/A"}
                        </span>
                      </TableCell>

                      {/* Properties count */}
                      <TableCell className="py-3.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#DCEAF8]/70 text-[#427AB1] text-xs font-semibold">
                          <Home className="h-3.5 w-3.5" />
                          <span>{landlord.properties?.length || 0} Listed</span>
                        </span>
                      </TableCell>

                      {/* Verification Status */}
                      <TableCell className="py-3.5">
                        {landlord.verificationStatus === "APPROVED" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#DCEFE0] text-[#1C6440]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approved
                          </span>
                        )}
                        {landlord.verificationStatus === "PENDING" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FBE9C4] text-[#B87D14]">
                            <Clock className="h-3.5 w-3.5" />
                            Pending
                          </span>
                        )}
                        {landlord.verificationStatus === "REJECTED" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F4DAD5] text-[#DF6153]">
                            <XCircle className="h-3.5 w-3.5" />
                            Rejected
                          </span>
                        )}
                      </TableCell>

                      {/* Joined Date */}
                      <TableCell className="py-3.5 text-xs text-[#6B7280]">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#1C6440]" />
                          {new Date(landlord.createdAt).toLocaleDateString(
                            "en-GB",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </div>
                      </TableCell>

                      {/* Action Column with Landlord Sheet */}
                      <TableCell className="py-3.5 pr-5 text-right">
                        <SingleLandloardSheet landlordId={landlord.id} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
