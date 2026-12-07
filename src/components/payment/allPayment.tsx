"use client";

import {
  AlertCircle,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  DoorOpen,
  Eye,
  Mail,
  MapPin,
  Receipt,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  XCircle,
} from "lucide-react";
import Image from "next/image";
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
import { useGetAllPayments } from "@/hooks";
import { cn } from "@/lib/utils";
import type { BookingStatus, PaymentStatus } from "@/types/booking.type";
import type { PaymentRecord } from "@/types/payment.type";

export default function AllPayments() {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchInput, setSearchInput] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const limit = 10;
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(
    null,
  );
  const [copiedText, setCopiedText] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, refetch, isFetching } = useGetAllPayments({
    page,
    limit,
  });

  const rawData = data?.data;
  const paymentsList: PaymentRecord[] = useMemo(() => {
    if (Array.isArray(rawData?.data)) return rawData.data;
    if (Array.isArray(rawData)) return rawData;
    return [];
  }, [rawData]);

  const meta =
    rawData?.meta ||
    (data as { meta?: { totalPages?: number; total?: number } })?.meta;
  const totalPages = meta?.totalPages || 1;
  const totalCount = meta?.total ?? paymentsList.length;

  const filteredPayments = useMemo(() => {
    return paymentsList.filter((payment) => {
      if (statusFilter !== "ALL") {
        if (payment.status !== statusFilter) return false;
      }

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const trxId = payment.transactionId?.toLowerCase() || "";
        const paymentId = payment.id?.toLowerCase() || "";
        const gateway = payment.gateway?.toLowerCase() || "";
        const tenantName = payment.booking?.tenant?.name?.toLowerCase() || "";
        const tenantEmail = payment.booking?.tenant?.email?.toLowerCase() || "";
        const propTitle = payment.booking?.property?.title?.toLowerCase() || "";
        const propCity = payment.booking?.property?.city?.toLowerCase() || "";
        const roomNo = payment.booking?.room?.roomNumber?.toLowerCase() || "";
        const bookingId = payment.bookingId?.toLowerCase() || "";

        const matches =
          trxId.includes(term) ||
          paymentId.includes(term) ||
          gateway.includes(term) ||
          tenantName.includes(term) ||
          tenantEmail.includes(term) ||
          propTitle.includes(term) ||
          propCity.includes(term) ||
          roomNo.includes(term) ||
          bookingId.includes(term);

        if (!matches) return false;
      }

      return true;
    });
  }, [paymentsList, searchTerm, statusFilter]);

  const stats = useMemo(() => {
    let paidCount = 0;
    let unpaidCount = 0;
    let refundedCount = 0;
    let failedCount = 0;
    let totalRevenue = 0;

    for (const p of paymentsList) {
      if (p.status === "PAID") {
        paidCount++;
        totalRevenue += Number(p.amount || 0);
      } else if (p.status === "UNPAID") {
        unpaidCount++;
      } else if (p.status === "REFUNDED") {
        refundedCount++;
      } else if (p.status === "FAILED") {
        failedCount++;
      }
    }

    return {
      total: totalCount,
      paid: paidCount,
      unpaid: unpaidCount,
      refunded: refundedCount,
      failed: failedCount,
      revenue: totalRevenue,
    };
  }, [paymentsList, totalCount]);

  const handleCopy = (text: string, label: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    toast.add({
      title: "Copied to Clipboard",
      description: `${label} copied.`,
      type: "info",
    });
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleResetFilters = () => {
    setStatusFilter("ALL");
    setSearchInput("");
    setSearchTerm("");
    setPage(1);
  };

  const getPaymentStatusBadge = (status: PaymentStatus) => {
    switch (status) {
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#DCEFE0] text-[#1C6440]">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            Paid
          </span>
        );
      case "UNPAID":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FBE9C4] text-[#B87D14]">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            Unpaid
          </span>
        );
      case "REFUNDED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#DCEAF8] text-[#427AB1]">
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            Refunded
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F4DAD5] text-[#DF6153]">
            <XCircle className="w-3.5 h-3.5 shrink-0" />
            Failed
          </span>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getBookingStatusBadge = (status?: BookingStatus) => {
    if (!status) return null;
    switch (status) {
      case "APPROVED":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#DCEFE0] text-[#1C6440] text-[11px] font-semibold">
            Approved
          </span>
        );
      case "PENDING":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FBE9C4] text-[#B87D14] text-[11px] font-semibold">
            Pending
          </span>
        );
      case "CANCELLED":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FAF7F0] border border-[#EBE5D8] text-[#6B7280] text-[11px] font-medium">
            Cancelled
          </span>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const collectionRate = paymentsList.length
    ? Math.round((stats.paid / paymentsList.length) * 100)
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
              <Receipt className="size-3.5 text-[#EBAF3E]" />
              <span>Financial Audit Ledger</span>
            </div>
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-white leading-tight">
              All Payments Management
            </h1>
            <p className="text-xs md:text-sm text-white/80 leading-relaxed max-w-lg">
              Track and audit all room booking payments, bKash transactions,
              collected revenue, and refund statuses in real time.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              {stats.unpaid > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("UNPAID");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EBAF3E]/20 hover:bg-[#EBAF3E]/30 border border-[#EBAF3E]/40 px-3.5 py-1.5 text-xs md:text-sm font-medium text-[#FBE9C4] transition-colors cursor-pointer"
                >
                  <span className="size-1.5 rounded-full bg-[#EBAF3E]" />
                  <span>{stats.unpaid} awaiting payment</span>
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
              <p className="text-xs text-white/75">Collection Rate</p>
              <p className="text-2xl font-bold text-white tabular-nums mt-0.5">
                {isLoading ? "..." : `${collectionRate}%`}
              </p>
              <p className="text-[11px] text-[#DCEFE0] mt-0.5">
                {stats.paid} paid on page
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 min-w-[155px] backdrop-blur-[2px]">
              <p className="text-xs text-white/75">Collected Revenue</p>
              <p className="text-2xl font-bold text-[#FBE9C4] tabular-nums mt-0.5">
                {isLoading ? "..." : `৳${stats.revenue.toLocaleString()}`}
              </p>
              <p className="text-[11px] text-white/75 mt-0.5">
                Confirmed paid funds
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
              Total Transactions
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#DCEAF8] text-[#5E99D1]">
              <Receipt className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#141D18] tabular-nums leading-none">
            {isLoading ? "..." : stats.total}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#427AB1]">
            All payment records
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Collected Revenue
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#DCEFE0] text-[#1C6440]">
              <Banknote className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#1C6440] tabular-nums leading-none">
            {isLoading ? "..." : `৳${stats.revenue.toLocaleString()}`}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#1C6440]">
            Confirmed paid funds
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Successful Payments
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#FBE9C4] text-[#EBAF3E]">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#141D18] tabular-nums leading-none">
            {isLoading ? "..." : stats.paid}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#B87D14]">
            Verified transactions
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Unpaid / Pending
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#F4DAD5] text-[#DF6153]">
              <Clock className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#DF6153] tabular-nums leading-none">
            {isLoading ? "..." : stats.unpaid}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#DF6153]">
            Awaiting tenant payment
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
              placeholder="Search by Transaction ID, Payment ID, Tenant, Property, Gateway..."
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
            {(statusFilter !== "ALL" || searchInput) && (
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

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#F0ECE3]">
          <span className="text-xs font-semibold text-[#6B7280] mr-1 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Payment Status:
          </span>
          {(["ALL", "PAID", "UNPAID", "REFUNDED", "FAILED"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={cn(
                  "px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all border cursor-pointer",
                  statusFilter === st
                    ? "bg-[#1C6440] text-white border-[#1C6440] shadow-xs"
                    : "bg-[#FAF7F0] text-[#4B5563] border-[#EBE5D8] hover:bg-[#DCEFE0]/50 hover:text-[#1C6440]",
                )}
              >
                {st === "ALL" ? "All Payments" : st}
              </button>
            ),
          )}
        </div>
      </div>

      {/* 4. Main Payments Table Card */}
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
              Failed to Load Payments
            </h3>
            <p className="text-sm text-[#6B7280] max-w-sm mx-auto">
              An error occurred while fetching payment records. Please try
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

        {!isLoading && !isError && filteredPayments.length === 0 && (
          <div className="p-12 text-center space-y-4">
            <div className="size-14 rounded-2xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center mx-auto">
              <Receipt className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-[#141D18]">
              No Payments Found
            </h3>
            <p className="text-sm text-[#6B7280] max-w-sm mx-auto">
              {searchInput || statusFilter !== "ALL"
                ? "No payments match your current search and filter criteria."
                : "No payment transactions have been recorded yet."}
            </p>
            {(searchInput || statusFilter !== "ALL") && (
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

        {!isLoading && !isError && filteredPayments.length > 0 && (
          <div className="overflow-x-auto">
            <Table className="w-full">
              <TableHeader className="bg-[#FAF7F0] border-b border-[#EBE5D8]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="min-w-[150px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5 pl-5">
                    Transaction / ID
                  </TableHead>
                  <TableHead className="min-w-[200px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Tenant
                  </TableHead>
                  <TableHead className="min-w-[240px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Property &amp; Unit
                  </TableHead>
                  <TableHead className="min-w-[150px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Amount &amp; Method
                  </TableHead>
                  <TableHead className="min-w-[130px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Status
                  </TableHead>
                  <TableHead className="min-w-[140px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Booking Ref
                  </TableHead>
                  <TableHead className="w-[110px] text-right font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5 pr-5">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment) => {
                  const booking = payment.booking;
                  const property = booking?.property;
                  const room = booking?.room;
                  const tenant = booking?.tenant;
                  const propertyImage = property?.imageUrl?.[0];
                  const tenantInitial =
                    tenant?.name?.trim().charAt(0).toUpperCase() || "T";

                  const createdDateFormatted = payment.createdAt
                    ? new Date(payment.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "";

                  const trxId = payment.transactionId;

                  return (
                    <TableRow
                      key={payment.id}
                      className="hover:bg-[#FAF7F0]/70 transition-colors group border-b border-[#F0ECE3]"
                    >
                      {/* 1. Transaction ID & Payment ID */}
                      <TableCell className="pl-5 py-4 align-middle">
                        <div className="space-y-1">
                          {trxId ? (
                            <button
                              type="button"
                              onClick={(e) =>
                                handleCopy(trxId, "Transaction ID", e)
                              }
                              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#141D18] bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 px-2.5 py-1 rounded-lg border border-[#EBE5D8] transition-all cursor-pointer"
                              title="Click to copy Transaction ID"
                            >
                              <span>{trxId}</span>
                              {copiedText === trxId ? (
                                <Check className="w-3 h-3 text-[#1C6440]" />
                              ) : (
                                <Copy className="w-3 h-3 text-[#6B7280] opacity-70 group-hover:opacity-100" />
                              )}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) =>
                                handleCopy(payment.id, "Payment ID", e)
                              }
                              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#6B7280] bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 px-2.5 py-1 rounded-lg border border-[#EBE5D8] transition-all cursor-pointer"
                              title="Click to copy Payment ID"
                            >
                              <span>#{payment.id.slice(0, 8)}</span>
                              {copiedText === payment.id ? (
                                <Check className="w-3 h-3 text-[#1C6440]" />
                              ) : (
                                <Copy className="w-3 h-3 text-[#6B7280] opacity-70 group-hover:opacity-100" />
                              )}
                            </button>
                          )}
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
                              {room && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCEAF8] text-[#427AB1] text-[11px] font-semibold">
                                  <DoorOpen className="w-3 h-3" />
                                  Unit {room.roomNumber}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      {/* 4. Amount & Gateway */}
                      <TableCell className="py-4 align-middle">
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-[#1C6440] tabular-nums">
                            ৳{Number(payment.amount || 0).toLocaleString()}
                          </p>
                          <p className="text-xs text-[#6B7280] font-mono flex items-center gap-1">
                            <CreditCard className="w-3 h-3 text-[#5E99D1]" />
                            <span>{payment.gateway || "bKash"}</span>
                          </p>
                        </div>
                      </TableCell>

                      {/* 5. Payment Status */}
                      <TableCell className="py-4 align-middle">
                        {getPaymentStatusBadge(payment.status)}
                      </TableCell>

                      {/* 6. Booking Ref */}
                      <TableCell className="py-4 align-middle">
                        <div className="space-y-1">
                          <span className="font-mono text-xs text-[#6B7280]">
                            #{payment.bookingId?.slice(0, 8)}
                          </span>
                          <div>{getBookingStatusBadge(booking?.status)}</div>
                        </div>
                      </TableCell>

                      {/* 7. Action Button */}
                      <TableCell className="py-4 pr-5 text-right align-middle">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPayment(payment);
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
        {!isLoading && !isError && filteredPayments.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-[#EBE5D8] bg-[#FAF7F0]/60 text-xs">
            <div className="text-[#6B7280] font-medium">
              Showing{" "}
              <span className="font-bold text-[#141D18]">
                {filteredPayments.length}
              </span>{" "}
              of <span className="font-bold text-[#141D18]">{totalCount}</span>{" "}
              transactions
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

      {/* 5. Dashboard-Styled Payment Details Modal */}
      <Dialog
        open={Boolean(selectedPayment)}
        onOpenChange={(open) => !open && setSelectedPayment(null)}
      >
        <DialogContent className="sm:max-w-3xl md:max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto p-0 rounded-2xl border border-[#EBE5D8] bg-[#FAF7F0]">
          {selectedPayment && (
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
                        <span>Transaction Details</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(selectedPayment.id, "Payment ID")
                          }
                          className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#FBE9C4] bg-white/12 hover:bg-white/20 px-2.5 py-1 rounded-lg border border-white/15 transition-all cursor-pointer"
                          title="Click to copy Payment ID"
                        >
                          <span>#{selectedPayment.id.slice(0, 8)}</span>
                          {copiedText === selectedPayment.id ? (
                            <Check className="w-3.5 h-3.5 text-[#DCEFE0]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </DialogTitle>
                      <DialogDescription className="text-xs text-white/80">
                        Processed on{" "}
                        {selectedPayment.createdAt
                          ? new Date(selectedPayment.createdAt).toLocaleString(
                              "en-US",
                              {
                                dateStyle: "medium",
                                timeStyle: "short",
                              },
                            )
                          : "N/A"}
                      </DialogDescription>
                    </div>
                    <div>{getPaymentStatusBadge(selectedPayment.status)}</div>
                  </div>
                </DialogHeader>
              </div>

              <div className="p-6 space-y-5">
                {/* Financial Highlight Banner */}
                <div className="p-5 rounded-2xl border border-[#EBE5D8] bg-white grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#6B7280]">
                      Transaction Amount
                    </p>
                    <p className="text-3xl font-bold text-[#1C6440] tabular-nums">
                      ৳{Number(selectedPayment.amount || 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#6B7280]">
                      Payment Gateway
                    </p>
                    <p className="text-base font-bold text-[#141D18]">
                      {selectedPayment.gateway || "bKash Tokenized"}
                    </p>
                    <p className="text-xs text-[#6B7280]">Automated Checkout</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#6B7280]">
                      Transaction ID (TrxID)
                    </p>
                    {selectedPayment.transactionId ? (
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <code className="text-xs font-mono font-bold bg-[#FAF7F0] text-[#141D18] px-2.5 py-1 rounded-lg border border-[#EBE5D8] truncate">
                          {selectedPayment.transactionId}
                        </code>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              selectedPayment.transactionId || "",
                              "Transaction ID",
                            )
                          }
                          className="p-1.5 hover:bg-[#DCEFE0]/60 text-[#1C6440] rounded-lg cursor-pointer"
                          title="Copy TrxID"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-[#6B7280] italic pt-1">
                        No TrxID generated
                      </p>
                    )}
                  </div>
                </div>

                {/* Detail Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Tenant & Customer Card */}
                  <div className="p-5 rounded-2xl border border-[#EBE5D8] bg-white space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#1C6440] flex items-center gap-2">
                      <Users className="w-4 h-4" /> Tenant / Payer Information
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Customer Name
                        </p>
                        <p className="font-bold text-[#141D18]">
                          {selectedPayment.booking?.tenant?.name ||
                            "Not provided"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Email Address
                        </p>
                        <p className="font-semibold text-[#141D18] font-mono text-xs sm:text-sm">
                          {selectedPayment.booking?.tenant?.email ||
                            "Not provided"}
                        </p>
                      </div>
                      {selectedPayment.paymentGatewayData?.customerMsisdn && (
                        <div>
                          <p className="text-[#6B7280] text-xs font-medium">
                            bKash Account / MSISDN
                          </p>
                          <p className="font-semibold text-[#141D18] font-mono">
                            {selectedPayment.paymentGatewayData.customerMsisdn}
                          </p>
                        </div>
                      )}
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Tenant ID
                        </p>
                        <p className="font-mono text-xs text-[#6B7280] truncate">
                          {selectedPayment.booking?.tenantId || "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Associated Property & Booking Card */}
                  <div className="p-5 rounded-2xl border border-[#EBE5D8] bg-white space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#427AB1] flex items-center gap-2">
                      <Building2 className="w-4 h-4" /> Booking &amp; Property
                      Info
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Property
                        </p>
                        <p className="font-bold text-[#141D18]">
                          {selectedPayment.booking?.property?.title ||
                            "Property Not Assigned"}
                        </p>
                        {selectedPayment.booking?.property?.city && (
                          <p className="text-xs text-[#6B7280] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-[#DF6153]" />
                            <span>
                              {selectedPayment.booking.property.address},{" "}
                              {selectedPayment.booking.property.city}
                            </span>
                          </p>
                        )}
                      </div>
                      {selectedPayment.booking?.room && (
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#F0ECE3]">
                          <div>
                            <p className="text-[#6B7280] text-xs font-medium">
                              Room Unit
                            </p>
                            <p className="font-semibold text-[#141D18]">
                              Unit {selectedPayment.booking.room.roomNumber}
                            </p>
                          </div>
                          <div>
                            <p className="text-[#6B7280] text-xs font-medium">
                              Monthly Rent
                            </p>
                            <p className="font-bold text-[#1C6440] tabular-nums">
                              ৳
                              {selectedPayment.booking.room.rentAmount?.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      )}
                      <div className="pt-2 border-t border-[#F0ECE3] flex items-center justify-between">
                        <div>
                          <p className="text-[#6B7280] text-xs font-medium">
                            Booking ID
                          </p>
                          <p className="font-mono text-xs text-[#141D18] font-semibold">
                            #{selectedPayment.bookingId?.slice(0, 8)}
                          </p>
                        </div>
                        <div>
                          {getBookingStatusBadge(
                            selectedPayment.booking?.status,
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Gateway Details */}
                  {selectedPayment.paymentGatewayData && (
                    <div className="p-5 rounded-2xl border border-[#EBE5D8] bg-white space-y-3 md:col-span-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#B87D14] flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" /> Gateway Metadata
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        {selectedPayment.paymentGatewayData.paymentID && (
                          <div className="p-3 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                            <p className="text-[#6B7280] text-[11px]">
                              Payment ID
                            </p>
                            <p className="font-mono font-semibold truncate text-[#141D18] mt-0.5">
                              {selectedPayment.paymentGatewayData.paymentID}
                            </p>
                          </div>
                        )}
                        {selectedPayment.paymentGatewayData.trxID && (
                          <div className="p-3 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                            <p className="text-[#6B7280] text-[11px]">TrxID</p>
                            <p className="font-mono font-semibold truncate text-[#141D18] mt-0.5">
                              {selectedPayment.paymentGatewayData.trxID}
                            </p>
                          </div>
                        )}
                        {selectedPayment.paymentGatewayData.statusMessage && (
                          <div className="p-3 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                            <p className="text-[#6B7280] text-[11px]">
                              Status Message
                            </p>
                            <p className="font-semibold text-[#141D18] mt-0.5">
                              {selectedPayment.paymentGatewayData.statusMessage}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <DialogFooter className="flex flex-row justify-end items-center p-5 border-t border-[#EBE5D8] bg-white">
                <Button
                  size="sm"
                  onClick={() => setSelectedPayment(null)}
                  className="rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-xs font-semibold px-6 cursor-pointer"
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
