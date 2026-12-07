"use client";

import {
  AlertCircle,
  Banknote,
  Building2,
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  DoorOpen,
  ExternalLink,
  Eye,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { useGetAllBookings } from "@/hooks";
import { cn } from "@/lib/utils";
import type { Booking, BookingStatus } from "@/types/booking.type";

export default function AllBooking() {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [paymentFilter, setPaymentFilter] = useState<string>("ALL");
  const [searchInput, setSearchInput] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const limit = 10;
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, refetch, isFetching } = useGetAllBookings({
    page,
    limit,
    status: statusFilter === "ALL" ? undefined : statusFilter,
  });

  const rawData = data?.data;
  const bookingsList: Booking[] = useMemo(() => {
    if (Array.isArray(rawData?.data)) return rawData.data;
    if (Array.isArray(rawData)) return rawData;
    return [];
  }, [rawData]);

  const meta =
    rawData?.meta ||
    (data as { meta?: { totalPages?: number; total?: number } })?.meta;
  const totalPages = meta?.totalPages || 1;
  const totalCount = meta?.total ?? bookingsList.length;

  const filteredBookings = useMemo(() => {
    return bookingsList.filter((booking) => {
      if (paymentFilter !== "ALL") {
        const paymentStatus = booking.payment?.status || "UNPAID";
        if (paymentStatus !== paymentFilter) return false;
      }

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const tenantName = booking.tenant?.name?.toLowerCase() || "";
        const tenantEmail = booking.tenant?.email?.toLowerCase() || "";
        const tenantPhone = booking.tenant?.contactNumber?.toLowerCase() || "";
        const propTitle = booking.property?.title?.toLowerCase() || "";
        const propCity = booking.property?.city?.toLowerCase() || "";
        const roomNo = booking.room?.roomNumber?.toLowerCase() || "";
        const bookingId = booking.id?.toLowerCase() || "";
        const trxId = booking.payment?.transactionId?.toLowerCase() || "";

        const matches =
          tenantName.includes(term) ||
          tenantEmail.includes(term) ||
          tenantPhone.includes(term) ||
          propTitle.includes(term) ||
          propCity.includes(term) ||
          roomNo.includes(term) ||
          bookingId.includes(term) ||
          trxId.includes(term);

        if (!matches) return false;
      }

      return true;
    });
  }, [bookingsList, searchTerm, paymentFilter]);

  const stats = useMemo(() => {
    let pendingCount = 0;
    let approvedCount = 0;
    let totalRevenue = 0;
    let cancelledCount = 0;

    for (const b of bookingsList) {
      if (b.status === "PENDING") pendingCount++;
      if (b.status === "APPROVED") approvedCount++;
      if (b.status === "CANCELLED" || b.status === "REJECTED") cancelledCount++;
      if (b.payment?.status === "PAID" || b.status === "APPROVED") {
        totalRevenue += Number(b.totalAmount || 0);
      }
    }

    return {
      total: totalCount,
      pending: pendingCount,
      approved: approvedCount,
      cancelled: cancelledCount,
      revenue: totalRevenue,
    };
  }, [bookingsList, totalCount]);

  const handleCopyId = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.add({
      title: "ID Copied",
      description: `ID #${id.slice(0, 8)} copied to clipboard.`,
      type: "info",
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetFilters = () => {
    setStatusFilter("ALL");
    setPaymentFilter("ALL");
    setSearchInput("");
    setSearchTerm("");
    setPage(1);
  };

  const getBookingStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case "APPROVED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#DCEFE0] text-[#1C6440]">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            Approved
          </span>
        );
      case "PENDING":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FBE9C4] text-[#B87D14]">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            Pending
          </span>
        );
      case "CANCELLED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FAF7F0] text-[#6B7280] border border-[#EBE5D8]">
            <XCircle className="w-3.5 h-3.5 shrink-0" />
            Cancelled
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F4DAD5] text-[#DF6153]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            Rejected
          </span>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPaymentStatusBadge = (payment?: Booking["payment"]) => {
    const status = payment?.status || "UNPAID";
    switch (status) {
      case "PAID":
        return (
          <div className="flex flex-col items-start gap-0.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#DCEFE0] text-[#1C6440]">
              <Check className="w-3 h-3 shrink-0" />
              Paid
            </span>
            {payment?.gateway && (
              <span className="text-[11px] text-[#6B7280] font-mono">
                via {payment.gateway}
              </span>
            )}
          </div>
        );
      case "UNPAID":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4DAD5] text-[#DF6153]">
            <Clock className="w-3 h-3 shrink-0" />
            Unpaid
          </span>
        );
      case "REFUNDED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#DCEAF8] text-[#427AB1]">
            <RotateCcw className="w-3 h-3 shrink-0" />
            Refunded
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4DAD5] text-[#DF6153]">
            <XCircle className="w-3 h-3 shrink-0" />
            Failed
          </span>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const approvalRate = bookingsList.length
    ? Math.round((stats.approved / bookingsList.length) * 100)
    : 0;

  return (
    <div className="w-full space-y-6">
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
              <CalendarCheck className="size-3.5 text-[#EBAF3E]" />
              <span>Booking Operations</span>
            </div>
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-white leading-tight">
              All Bookings Management
            </h1>
            <p className="text-xs md:text-sm text-white/80 leading-relaxed max-w-lg">
              View, track, and audit all room booking requests, tenant details,
              and payment statuses across the platform.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              {stats.pending > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("PENDING");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EBAF3E]/20 hover:bg-[#EBAF3E]/30 border border-[#EBAF3E]/40 px-3.5 py-1.5 text-xs md:text-sm font-medium text-[#FBE9C4] transition-colors cursor-pointer"
                >
                  <span className="size-1.5 rounded-full bg-[#EBAF3E]" />
                  <span>{stats.pending} pending bookings</span>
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

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 min-w-[155px] backdrop-blur-[2px]">
              <p className="text-xs text-white/75">Approval Rate</p>
              <p className="text-2xl font-bold text-white tabular-nums mt-0.5">
                {isLoading ? "..." : `${approvalRate}%`}
              </p>
              <p className="text-[11px] text-[#DCEFE0] mt-0.5">
                {stats.approved} approved on page
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 min-w-[155px] backdrop-blur-[2px]">
              <p className="text-xs text-white/75">Confirmed Volume</p>
              <p className="text-2xl font-bold text-[#FBE9C4] tabular-nums mt-0.5">
                {isLoading ? "..." : `৳${stats.revenue.toLocaleString()}`}
              </p>
              <p className="text-[11px] text-white/75 mt-0.5">
                Active &amp; paid bookings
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
              Total Bookings
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#DCEAF8] text-[#5E99D1]">
              <Calendar className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#141D18] tabular-nums leading-none">
            {isLoading ? "..." : stats.total}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#427AB1]">
            All time requests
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
            Awaiting payment / confirmation
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Approved Bookings
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#DCEFE0] text-[#1C6440]">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#1C6440] tabular-nums leading-none">
            {isLoading ? "..." : stats.approved}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#1C6440]">
            Confirmed and active
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Paid Amount
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#F4DAD5] text-[#DF6153]">
              <Banknote className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#141D18] tabular-nums leading-none">
            {isLoading ? "..." : `৳${stats.revenue.toLocaleString()}`}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#DF6153]">
            Completed transactions
          </p>
        </div>
      </div>

      {/* 3. Control Toolbar: Search & Filters */}
      <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280] pointer-events-none" />
            <Input
              type="text"
              placeholder="Search by tenant name, email, phone, property, room, booking ID..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10 pr-9 h-10 rounded-xl text-sm bg-[#FAF7F0]/70 border-[#EBE5D8] text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#141D18] p-0.5 rounded-full cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 self-end md:self-auto">
            {(statusFilter !== "ALL" ||
              paymentFilter !== "ALL" ||
              searchInput) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-10 rounded-xl text-xs font-semibold text-[#DF6153] hover:bg-[#F4DAD5]/60 hover:text-[#DF6153] gap-1.5 px-3.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filters
              </Button>
            )}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F0ECE3]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#6B7280] mr-1 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Status:
            </span>
            {(
              ["ALL", "PENDING", "APPROVED", "CANCELLED", "REJECTED"] as const
            ).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={cn(
                  "px-3 py-1.5 text-xs font-semibold rounded-xl transition-all border cursor-pointer",
                  statusFilter === st
                    ? "bg-[#1C6440] text-white border-[#1C6440] shadow-xs"
                    : "bg-[#FAF7F0] text-[#4B5563] border-[#EBE5D8] hover:bg-[#DCEFE0]/50 hover:text-[#1C6440]",
                )}
              >
                {st === "ALL" ? "All Status" : st}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#6B7280] mr-1 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5" /> Payment:
            </span>
            {(["ALL", "PAID", "UNPAID", "REFUNDED"] as const).map((pst) => (
              <button
                key={pst}
                type="button"
                onClick={() => setPaymentFilter(pst)}
                className={cn(
                  "px-3 py-1.5 text-xs font-semibold rounded-xl transition-all border cursor-pointer",
                  paymentFilter === pst
                    ? "bg-[#141D18] text-white border-[#141D18] shadow-xs"
                    : "bg-[#FAF7F0] text-[#4B5563] border-[#EBE5D8] hover:bg-[#DCEFE0]/50 hover:text-[#1C6440]",
                )}
              >
                {pst === "ALL" ? "All Payment" : pst}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Main Bookings Table Card */}
      <div className="rounded-2xl border border-[#EBE5D8] bg-white shadow-[0_2px_10px_rgba(28,100,64,0.03)] overflow-hidden">
        {isLoading && (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-16 rounded-xl bg-[#FAF7F0] border border-[#F0ECE3]"
              />
            ))}
          </div>
        )}

        {!isLoading && isError && (
          <div className="p-12 text-center space-y-4">
            <div className="size-14 rounded-2xl bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-[#141D18]">
              Failed to Load Bookings
            </h3>
            <p className="text-sm text-[#6B7280] max-w-sm mx-auto">
              An error occurred while fetching bookings from server. Please try
              again.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="rounded-xl border-[#EBE5D8] text-[#1C6440] hover:bg-[#DCEFE0]/60 text-xs font-bold px-6 cursor-pointer"
            >
              Retry
            </Button>
          </div>
        )}

        {!isLoading && !isError && filteredBookings.length === 0 && (
          <div className="p-12 text-center space-y-4">
            <div className="size-14 rounded-2xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center mx-auto">
              <Calendar className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-[#141D18]">
              No Bookings Found
            </h3>
            <p className="text-sm text-[#6B7280] max-w-sm mx-auto">
              {searchInput || statusFilter !== "ALL" || paymentFilter !== "ALL"
                ? "No bookings match your current search and filter criteria."
                : "No booking requests have been recorded yet."}
            </p>
            {(searchInput ||
              statusFilter !== "ALL" ||
              paymentFilter !== "ALL") && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="rounded-xl border-[#EBE5D8] text-[#1C6440] hover:bg-[#DCEFE0]/60 text-xs font-bold gap-2 px-5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Clear Filters
              </Button>
            )}
          </div>
        )}

        {!isLoading && !isError && filteredBookings.length > 0 && (
          <div className="overflow-x-auto">
            <Table className="w-full">
              <TableHeader className="bg-[#FAF7F0] border-b border-[#EBE5D8]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="min-w-[130px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5 pl-5">
                    Booking ID
                  </TableHead>
                  <TableHead className="min-w-[220px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Tenant Details
                  </TableHead>
                  <TableHead className="min-w-[260px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Property &amp; Unit
                  </TableHead>
                  <TableHead className="min-w-[150px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Move-in &amp; Seats
                  </TableHead>
                  <TableHead className="min-w-[160px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Amount &amp; Payment
                  </TableHead>
                  <TableHead className="min-w-[140px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Status
                  </TableHead>
                  <TableHead className="w-[110px] text-right font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5 pr-5">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.map((booking) => {
                  const property = booking.property;
                  const room = booking.room;
                  const tenant = booking.tenant;
                  const payment = booking.payment;

                  const propertyImage = property?.imageUrl?.[0];
                  const tenantInitial =
                    tenant?.name?.trim().charAt(0).toUpperCase() || "T";

                  const startDateFormatted = booking.startDate
                    ? new Date(booking.startDate).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : "Not specified";

                  const createdDateFormatted = booking.createdAt
                    ? new Date(booking.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "";

                  return (
                    <TableRow
                      key={booking.id}
                      className="hover:bg-[#FAF7F0]/70 transition-colors group border-b border-[#F0ECE3]"
                    >
                      {/* 1. ID & Created Date */}
                      <TableCell className="pl-5 py-4 align-middle">
                        <div className="space-y-1">
                          <button
                            type="button"
                            onClick={(e) => handleCopyId(booking.id, e)}
                            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#141D18] bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 px-2.5 py-1 rounded-lg border border-[#EBE5D8] transition-all cursor-pointer"
                            title="Click to copy full ID"
                          >
                            <span>#{booking.id.slice(0, 8)}</span>
                            {copiedId === booking.id ? (
                              <Check className="w-3.5 h-3.5 text-[#1C6440]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-[#6B7280] opacity-70 group-hover:opacity-100" />
                            )}
                          </button>
                          <p className="text-xs text-[#6B7280]">
                            {createdDateFormatted}
                          </p>
                        </div>
                      </TableCell>

                      {/* 2. Tenant Details */}
                      <TableCell className="py-4 align-middle">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10 rounded-full border border-[#EBE5D8] shrink-0">
                            <AvatarFallback className="bg-[#DCEFE0] text-[#1C6440] font-bold text-sm">
                              {tenantInitial}
                            </AvatarFallback>
                          </Avatar>
                          <div className="space-y-0.5 min-w-0">
                            <p className="text-sm font-bold text-[#141D18] truncate">
                              {tenant?.name || "Anonymous Tenant"}
                            </p>
                            {tenant?.email && (
                              <p className="text-xs text-[#6B7280] flex items-center gap-1.5 truncate font-mono">
                                <Mail className="w-3 h-3 shrink-0 text-[#1C6440]" />
                                <span className="truncate">{tenant.email}</span>
                              </p>
                            )}
                            {tenant?.contactNumber && (
                              <p className="text-xs text-[#6B7280] flex items-center gap-1.5">
                                <Phone className="w-3 h-3 shrink-0 text-[#5E99D1]" />
                                <span>{tenant.contactNumber}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* 3. Property & Room */}
                      <TableCell className="py-4 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#FAF7F0] border border-[#EBE5D8] shrink-0">
                            {propertyImage ? (
                              <Image
                                src={propertyImage}
                                alt={property?.title || "Property"}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[#1C6440]/50">
                                <Building2 className="w-5 h-5" />
                              </div>
                            )}
                          </div>
                          <div className="space-y-1 min-w-0 max-w-[200px]">
                            <p className="text-sm font-bold text-[#141D18] truncate">
                              {property?.title || "Property Not Assigned"}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              {property?.city && (
                                <span className="text-[#6B7280] flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-[#DF6153] shrink-0" />
                                  <span className="truncate">
                                    {property.city}
                                  </span>
                                </span>
                              )}
                              {room ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCEAF8] text-[#427AB1] text-[11px] font-semibold">
                                  <DoorOpen className="w-3 h-3" />
                                  Unit {room.roomNumber}
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FAF7F0] border border-[#EBE5D8] text-[#6B7280] text-[11px]">
                                  Full Property
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      {/* 4. Move-in & Seats */}
                      <TableCell className="py-4 align-middle">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 font-semibold text-sm text-[#141D18]">
                            <Calendar className="w-3.5 h-3.5 text-[#1C6440] shrink-0" />
                            <span>{startDateFormatted}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-[#6B7280] font-medium">
                            <Users className="w-3.5 h-3.5 text-[#5E99D1] shrink-0" />
                            <span>
                              {booking.seatCount}{" "}
                              {booking.seatCount > 1 ? "Seats" : "Seat"}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      {/* 5. Amount & Payment Status */}
                      <TableCell className="py-4 align-middle">
                        <div className="space-y-1.5">
                          <p className="text-sm font-bold text-[#1C6440] tabular-nums">
                            ৳{Number(booking.totalAmount || 0).toLocaleString()}
                          </p>
                          <div>{getPaymentStatusBadge(payment)}</div>
                        </div>
                      </TableCell>

                      {/* 6. Booking Status */}
                      <TableCell className="py-4 align-middle">
                        {getBookingStatusBadge(booking.status)}
                      </TableCell>

                      {/* 7. Action Button */}
                      <TableCell className="py-4 pr-5 text-right align-middle">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBooking(booking);
                          }}
                          className="h-8 px-3 rounded-xl text-xs font-semibold gap-1.5 border-[#EBE5D8] bg-[#FAF7F0] text-[#1C6440] hover:bg-[#1C6440] hover:text-white hover:border-[#1C6440] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Pagination Toolbar */}
        {!isLoading && !isError && filteredBookings.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-[#EBE5D8] bg-[#FAF7F0]/60 text-xs">
            <div className="text-[#6B7280] font-medium">
              Showing{" "}
              <span className="font-bold text-[#141D18]">
                {filteredBookings.length}
              </span>{" "}
              of <span className="font-bold text-[#141D18]">{totalCount}</span>{" "}
              bookings
              {meta && (
                <span className="ml-1.5">
                  (Page {page} of {totalPages})
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page <= 1 || isFetching}
                className="h-8 rounded-xl text-xs font-semibold gap-1 px-3 border-[#EBE5D8] bg-white text-[#1C6440] hover:bg-[#DCEFE0]/60 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Previous
              </Button>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-lg bg-white border border-[#EBE5D8] text-[#141D18]">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={page >= totalPages || isFetching}
                className="h-8 rounded-xl text-xs font-semibold gap-1 px-3 border-[#EBE5D8] bg-white text-[#1C6440] hover:bg-[#DCEFE0]/60 cursor-pointer"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Dashboard-Styled Booking Details Modal */}
      <Dialog
        open={Boolean(selectedBooking)}
        onOpenChange={(open) => !open && setSelectedBooking(null)}
      >
        <DialogContent className="sm:max-w-3xl md:max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto p-0 rounded-2xl border border-[#EBE5D8] bg-[#FAF7F0]">
          {selectedBooking && (
            <div>
              {/* Dark Forest Green Modal Header */}
              <div
                className="p-6 text-white"
                style={{
                  background:
                    "linear-gradient(135deg, #1C6440 0%, #165134 55%, #207048 100%)",
                }}
              >
                <DialogHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <DialogTitle className="text-xl font-bold flex items-center gap-2.5 text-white flex-wrap">
                        <span>Booking Details</span>
                        <button
                          type="button"
                          onClick={() => handleCopyId(selectedBooking.id)}
                          className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#FBE9C4] bg-white/12 hover:bg-white/20 px-2.5 py-1 rounded-lg border border-white/15 transition-all cursor-pointer"
                          title="Click to copy full ID"
                        >
                          <span>#{selectedBooking.id.slice(0, 8)}</span>
                          {copiedId === selectedBooking.id ? (
                            <Check className="w-3.5 h-3.5 text-[#DCEFE0]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </DialogTitle>
                      <DialogDescription className="text-xs text-white/80">
                        Created on{" "}
                        {selectedBooking.createdAt
                          ? new Date(selectedBooking.createdAt).toLocaleString(
                              "en-US",
                              {
                                dateStyle: "medium",
                                timeStyle: "short",
                              },
                            )
                          : "N/A"}
                      </DialogDescription>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {getBookingStatusBadge(selectedBooking.status)}
                      {getPaymentStatusBadge(selectedBooking.payment)}
                    </div>
                  </div>
                </DialogHeader>
              </div>

              <div className="p-6 space-y-5">
                {/* Property Showcase Banner */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl border border-[#EBE5D8] bg-white">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[#FAF7F0] border border-[#EBE5D8] shrink-0">
                    {selectedBooking.property?.imageUrl?.[0] ? (
                      <Image
                        src={selectedBooking.property.imageUrl[0]}
                        alt={selectedBooking.property.title || "Property"}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#1C6440]/50">
                        <Building2 className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-[#141D18]">
                        {selectedBooking.property?.title ||
                          "Property Not Assigned"}
                      </h3>
                      {selectedBooking.room && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#DCEAF8] text-[#427AB1] text-xs font-semibold">
                          Unit {selectedBooking.room.roomNumber}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#6B7280] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#DF6153] shrink-0" />
                      <span>
                        {selectedBooking.property?.address},{" "}
                        {selectedBooking.property?.city}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Detail Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Tenant Information */}
                  <div className="p-5 rounded-2xl border border-[#EBE5D8] bg-white space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#1C6440] flex items-center gap-2">
                      <Users className="w-4 h-4" /> Tenant Information
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Full Name
                        </p>
                        <p className="font-bold text-[#141D18]">
                          {selectedBooking.tenant?.name || "Not provided"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Email Address
                        </p>
                        <p className="font-semibold text-[#141D18] font-mono text-xs sm:text-sm">
                          {selectedBooking.tenant?.email || "Not provided"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Contact Number
                        </p>
                        <p className="font-semibold text-[#141D18]">
                          {selectedBooking.tenant?.contactNumber ||
                            "Not provided"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Tenant Address
                        </p>
                        <p className="font-medium text-[#374151]">
                          {selectedBooking.tenant?.address || "Not provided"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Room Specifications */}
                  <div className="p-5 rounded-2xl border border-[#EBE5D8] bg-white space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#427AB1] flex items-center gap-2">
                      <DoorOpen className="w-4 h-4" /> Room Specifications
                    </h4>
                    {selectedBooking.room ? (
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-[#6B7280] text-xs font-medium">
                            Room Unit
                          </p>
                          <p className="font-bold text-[#141D18]">
                            Unit {selectedBooking.room.roomNumber}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#6B7280] text-xs font-medium">
                            Monthly Rent
                          </p>
                          <p className="font-bold text-[#1C6440] tabular-nums">
                            ৳{selectedBooking.room.rentAmount?.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#6B7280] text-xs font-medium">
                            Capacity
                          </p>
                          <p className="font-semibold text-[#141D18]">
                            {selectedBooking.room.capacity} Person(s)
                          </p>
                        </div>
                        <div>
                          <p className="text-[#6B7280] text-xs font-medium">
                            Available Seats
                          </p>
                          <p className="font-semibold text-[#141D18]">
                            {selectedBooking.room.availableSeats} Remaining
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-sm space-y-1">
                        <p className="text-[#6B7280] text-xs font-medium">
                          Booking Type
                        </p>
                        <p className="font-bold text-[#141D18]">
                          Entire Property Booking
                        </p>
                      </div>
                    )}

                    <div className="pt-3 border-t border-[#F0ECE3] grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Move-in Date
                        </p>
                        <p className="font-semibold text-[#141D18]">
                          {selectedBooking.startDate
                            ? new Date(
                                selectedBooking.startDate,
                              ).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              })
                            : "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Booked Seats
                        </p>
                        <p className="font-semibold text-[#141D18]">
                          {selectedBooking.seatCount}{" "}
                          {selectedBooking.seatCount > 1 ? "Seats" : "Seat"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Payment Breakdown */}
                  <div className="p-5 rounded-2xl border border-[#EBE5D8] bg-white space-y-4 md:col-span-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#B87D14] flex items-center gap-2">
                      <CreditCard className="w-4 h-4" /> Payment Breakdown
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                      <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8] space-y-1">
                        <p className="text-[#6B7280] text-xs font-medium">
                          Total Rent Amount
                        </p>
                        <p className="text-2xl font-bold text-[#1C6440] tabular-nums">
                          ৳
                          {Number(
                            selectedBooking.totalAmount || 0,
                          ).toLocaleString()}
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8] space-y-1.5">
                        <p className="text-[#6B7280] text-xs font-medium">
                          Payment Method
                        </p>
                        <p className="text-base font-bold text-[#141D18]">
                          {selectedBooking.payment?.gateway ||
                            "bKash Tokenized"}
                        </p>
                        <div>
                          {getPaymentStatusBadge(selectedBooking.payment)}
                        </div>
                      </div>
                      <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8] space-y-1">
                        <p className="text-[#6B7280] text-xs font-medium">
                          Transaction ID
                        </p>
                        {selectedBooking.payment?.transactionId ? (
                          <div className="flex items-center gap-1.5 pt-1">
                            <code className="text-xs font-mono font-bold bg-white px-2.5 py-1 rounded-lg border border-[#EBE5D8] text-[#141D18] truncate">
                              {selectedBooking.payment.transactionId}
                            </code>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyId(
                                  selectedBooking.payment?.transactionId || "",
                                )
                              }
                              className="p-1.5 hover:bg-[#DCEFE0]/60 text-[#1C6440] rounded-lg cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs text-[#6B7280] italic pt-1">
                            No transaction ID recorded
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <DialogFooter className="flex flex-row justify-between items-center p-5 border-t border-[#EBE5D8] bg-white">
                {selectedBooking.propertyId && (
                  <Link
                    href={`/properties/${selectedBooking.propertyId}`}
                    target="_blank"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#EBE5D8] bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 text-[#1C6440] text-xs font-semibold px-4 py-2 transition-colors"
                  >
                    <span>View Property Page</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
                <Button
                  size="sm"
                  onClick={() => setSelectedBooking(null)}
                  className="rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-xs font-semibold px-6 ml-auto cursor-pointer"
                >
                  Close
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
