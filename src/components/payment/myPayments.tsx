"use client";

import {
  AlertCircle,
  Banknote,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  DoorOpen,
  Eye,
  Loader2,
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
import { useGetMyPayments, usePayBooking } from "@/hooks";
import { cn } from "@/lib/utils";
import type { PaymentStatus } from "@/types/booking.type";
import type { PaymentRecord } from "@/types/payment.type";

export default function MyPayments() {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchInput, setSearchInput] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const limit = 10;
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(
    null,
  );
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [payingBookingId, setPayingBookingId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, refetch, isFetching } = useGetMyPayments({
    page,
    limit,
  });

  const { mutate: payBookingMutation, isPending: isPayPending } =
    usePayBooking();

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
        const propTitle = payment.booking?.property?.title?.toLowerCase() || "";
        const propCity = payment.booking?.property?.city?.toLowerCase() || "";
        const roomNo = payment.booking?.room?.roomNumber?.toLowerCase() || "";
        const bookingId = payment.bookingId?.toLowerCase() || "";

        const matches =
          trxId.includes(term) ||
          paymentId.includes(term) ||
          gateway.includes(term) ||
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
    let totalSpent = 0;

    for (const p of paymentsList) {
      if (p.status === "PAID") {
        paidCount++;
        totalSpent += Number(p.amount || 0);
      } else if (p.status === "UNPAID") {
        unpaidCount++;
      } else if (p.status === "REFUNDED") {
        refundedCount++;
      }
    }

    return {
      total: totalCount,
      paid: paidCount,
      unpaid: unpaidCount,
      refunded: refundedCount,
      spent: totalSpent,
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

  const handlePay = (bookingId: string) => {
    setPayingBookingId(bookingId);
    payBookingMutation(
      { bookingId },
      {
        onSuccess: (res: {
          data?: { paymentUrl?: string };
          paymentUrl?: string;
          message?: string;
        }) => {
          const paymentUrl = res?.data?.paymentUrl || res?.paymentUrl;
          if (paymentUrl) {
            toast.add({
              title: "Redirecting to bKash",
              description: "Please complete your payment securely...",
              type: "info",
            });
            window.location.href = paymentUrl;
          } else {
            toast.add({
              title: "Payment Initialized",
              description: res?.message || "Payment processed successfully.",
              type: "success",
            });
            refetch();
            setPayingBookingId(null);
          }
        },
        onError: (err: unknown) => {
          const parsed = err as {
            data?: { message?: string };
            message?: string;
          };
          setPayingBookingId(null);
          toast.add({
            title: "Payment Error",
            description:
              parsed?.data?.message ||
              parsed?.message ||
              "Could not initiate payment. Please try again.",
            type: "error",
          });
        },
      },
    );
  };

  const getPaymentStatusBadge = (status: PaymentStatus) => {
    switch (status) {
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F4E1E4] text-[#4A1224]">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            Paid
          </span>
        );
      case "UNPAID":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F6EAD9] text-[#9A6E35]">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            Unpaid
          </span>
        );
      case "REFUNDED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F5E9DC] text-[#7A283C]">
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            Refunded
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F4E1E4] text-[#B84A58]">
            <XCircle className="w-3.5 h-3.5 shrink-0" />
            Failed
          </span>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* 1. Dashboard-Style Dark Forest Green Hero Banner */}
      <section
        className="relative overflow-hidden rounded-2xl p-6 sm:p-7 text-white shadow-[0_8px_28px_rgba(74,18,36,0.18)]"
        style={{
          background:
            "linear-gradient(135deg, #3A0D1C 0%, #4E1528 52%, #6E283D 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 size-72 rounded-full opacity-20"
          style={{
            background: "radial-gradient(circle, #F4E1E4 0%, transparent 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 size-80 rounded-full opacity-15"
          style={{
            background: "radial-gradient(circle, #C99E64 0%, transparent 72%)",
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 text-[#F4E1E4] text-xs font-medium border border-white/15">
              <Receipt className="size-3.5 text-[#C99E64]" />
              <span>Tenant Payment Ledger</span>
            </div>
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-white leading-tight">
              My Payment History
            </h1>
            <p className="text-xs md:text-sm text-white/80 leading-relaxed max-w-lg">
              Track all your room rental payments, download transaction
              receipts, and settle pending bKash dues securely.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              {stats.unpaid > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("UNPAID");
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#C99E64]/20 hover:bg-[#C99E64]/30 border border-[#C99E64]/40 px-3.5 py-1.5 text-xs md:text-sm font-medium text-[#F6EAD9] transition-colors cursor-pointer"
                >
                  <span className="size-1.5 rounded-full bg-[#C99E64]" />
                  <span>{stats.unpaid} pending payment</span>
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
              <p className="text-xs text-white/75">Total Paid</p>
              <p className="text-2xl font-bold text-[#F6EAD9] tabular-nums mt-0.5">
                {isLoading ? "..." : `৳${stats.spent.toLocaleString()}`}
              </p>
              <p className="text-[11px] text-[#F4E1E4] mt-0.5">
                Confirmed rent paid
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 min-w-[155px] backdrop-blur-[2px]">
              <p className="text-xs text-white/75">Paid Invoices</p>
              <p className="text-2xl font-bold text-white tabular-nums mt-0.5">
                {isLoading ? "..." : stats.paid}
              </p>
              <p className="text-[11px] text-white/75 mt-0.5">
                of {stats.total} records
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4-Tone Dashboard KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#EFE7DD] bg-white p-5 shadow-[0_2px_10px_rgba(74,18,36,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#3B282E]">
              Total Invoices
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#F5E9DC] text-[#8C3246]">
              <Receipt className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#231419] tabular-nums leading-none">
            {isLoading ? "..." : stats.total}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#7A283C]">
            All transaction records
          </p>
        </div>

        <div className="rounded-2xl border border-[#EFE7DD] bg-white p-5 shadow-[0_2px_10px_rgba(74,18,36,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#3B282E]">
              Total Paid
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#F4E1E4] text-[#4A1224]">
              <Banknote className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#4A1224] tabular-nums leading-none">
            {isLoading ? "..." : `৳${stats.spent.toLocaleString()}`}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#4A1224]">
            Successfully paid rent
          </p>
        </div>

        <div className="rounded-2xl border border-[#EFE7DD] bg-white p-5 shadow-[0_2px_10px_rgba(74,18,36,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#3B282E]">
              Paid Invoices
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#F6EAD9] text-[#C99E64]">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#231419] tabular-nums leading-none">
            {isLoading ? "..." : stats.paid}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#9A6E35]">
            Completed via bKash
          </p>
        </div>

        <div className="rounded-2xl border border-[#EFE7DD] bg-white p-5 shadow-[0_2px_10px_rgba(74,18,36,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#3B282E]">
              Pending / Unpaid
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#F4E1E4] text-[#B84A58]">
              <Clock className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#B84A58] tabular-nums leading-none">
            {isLoading ? "..." : stats.unpaid}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#B84A58]">
            Requires your payment
          </p>
        </div>
      </div>

      {/* 3. Control Toolbar: Search & Filters */}
      <div className="rounded-2xl border border-[#EFE7DD] bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(74,18,36,0.03)] space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280] pointer-events-none" />
            <Input
              type="text"
              placeholder="Search by Transaction ID, Property, Room, Booking ID..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10 pr-9 h-10 rounded-xl text-sm bg-[#FBF6EE]/70 border-[#EFE7DD] text-[#231419] placeholder:text-[#6B7280] focus-visible:border-[#4A1224] focus-visible:ring-[#4A1224]/20"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#231419] p-0.5 rounded-full cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>

          {(statusFilter !== "ALL" || searchInput) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-10 rounded-xl text-xs font-semibold text-[#B84A58] hover:bg-[#F4E1E4]/60 hover:text-[#B84A58] gap-1.5 px-3.5 self-end md:self-auto cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#F3ECE4]">
          <span className="text-xs font-semibold text-[#6B7280] mr-1 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filter Status:
          </span>
          {(["ALL", "PAID", "UNPAID", "REFUNDED"] as const).map((st) => (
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
                  ? "bg-[#4A1224] text-white border-[#4A1224] shadow-xs"
                  : "bg-[#FBF6EE] text-[#4B5563] border-[#EFE7DD] hover:bg-[#F4E1E4]/50 hover:text-[#4A1224]",
              )}
            >
              {st === "ALL" ? "All Payments" : st}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Main Payments Table Card */}
      <div className="rounded-2xl border border-[#EFE7DD] bg-white shadow-[0_2px_10px_rgba(74,18,36,0.03)] overflow-hidden">
        {isLoading && (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-16 rounded-xl bg-[#FBF6EE] border border-[#F3ECE4]"
              />
            ))}
          </div>
        )}

        {!isLoading && isError && (
          <div className="p-12 text-center space-y-4">
            <div className="size-14 rounded-2xl bg-[#F4E1E4] text-[#B84A58] flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-[#231419]">
              Failed to Load Payments
            </h3>
            <p className="text-sm text-[#6B7280] max-w-sm mx-auto">
              Could not retrieve your payment records. Please try again.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="rounded-xl border-[#EFE7DD] text-[#4A1224] hover:bg-[#F4E1E4]/60 text-xs font-bold px-6 cursor-pointer"
            >
              Retry
            </Button>
          </div>
        )}

        {!isLoading && !isError && filteredPayments.length === 0 && (
          <div className="p-12 text-center space-y-4">
            <div className="size-14 rounded-2xl bg-[#F4E1E4] text-[#4A1224] flex items-center justify-center mx-auto">
              <Receipt className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-[#231419]">
              No Payments Found
            </h3>
            <p className="text-sm text-[#6B7280] max-w-sm mx-auto">
              {searchInput || statusFilter !== "ALL"
                ? "No payments match your current search and filter criteria."
                : "You have not made any room payments yet."}
            </p>
            {(searchInput || statusFilter !== "ALL") && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="rounded-xl border-[#EFE7DD] text-[#4A1224] hover:bg-[#F4E1E4]/60 text-xs font-bold gap-2 px-5 cursor-pointer"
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
              <TableHeader className="bg-[#FBF6EE] border-b border-[#EFE7DD]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="min-w-[160px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5 pl-5">
                    Transaction / ID
                  </TableHead>
                  <TableHead className="min-w-[240px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Property &amp; Unit
                  </TableHead>
                  <TableHead className="min-w-[150px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Amount &amp; Gateway
                  </TableHead>
                  <TableHead className="min-w-[130px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Status
                  </TableHead>
                  <TableHead className="min-w-[160px] font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5">
                    Move-in &amp; Seats
                  </TableHead>
                  <TableHead className="w-[150px] text-right font-bold text-xs uppercase tracking-wider text-[#6B7280] py-3.5 pr-5">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment) => {
                  const booking = payment.booking;
                  const property = booking?.property;
                  const room = booking?.room;
                  const propertyImage = property?.imageUrl?.[0];

                  const createdDateFormatted = payment.createdAt
                    ? new Date(payment.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "";

                  const startDateFormatted = booking?.startDate
                    ? new Date(booking.startDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "N/A";

                  const trxId = payment.transactionId;
                  const isUnpaid = payment.status === "UNPAID";
                  const isPayingThis =
                    isPayPending && payingBookingId === payment.bookingId;

                  return (
                    <TableRow
                      key={payment.id}
                      className="hover:bg-[#FBF6EE]/70 transition-colors group border-b border-[#F3ECE4]"
                    >
                      {/* 1. Transaction ID & Payment Date */}
                      <TableCell className="pl-5 py-4 align-middle">
                        <div className="space-y-1">
                          {trxId ? (
                            <button
                              type="button"
                              onClick={(e) =>
                                handleCopy(trxId, "Transaction ID", e)
                              }
                              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#231419] bg-[#FBF6EE] hover:bg-[#F4E1E4]/60 px-2.5 py-1 rounded-lg border border-[#EFE7DD] transition-all cursor-pointer"
                              title="Click to copy Transaction ID"
                            >
                              <span>{trxId}</span>
                              {copiedText === trxId ? (
                                <Check className="w-3 h-3 text-[#4A1224]" />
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
                              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#6B7280] bg-[#FBF6EE] hover:bg-[#F4E1E4]/60 px-2.5 py-1 rounded-lg border border-[#EFE7DD] transition-all cursor-pointer"
                              title="Click to copy Payment ID"
                            >
                              <span>#{payment.id.slice(0, 8)}</span>
                              {copiedText === payment.id ? (
                                <Check className="w-3 h-3 text-[#4A1224]" />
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

                      {/* 2. Property & Room */}
                      <TableCell className="py-4 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#FBF6EE] border border-[#EFE7DD] shrink-0">
                            {propertyImage ? (
                              <Image
                                src={propertyImage}
                                alt={property?.title || "Property"}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[#4A1224]/50">
                                <Building2 className="w-5 h-5" />
                              </div>
                            )}
                          </div>
                          <div className="space-y-1 min-w-0 max-w-[220px]">
                            <p className="text-sm font-bold text-[#231419] truncate">
                              {property?.title || "Property Not Assigned"}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              {property?.city && (
                                <span className="text-[#6B7280] flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-[#B84A58] shrink-0" />
                                  <span className="truncate">
                                    {property.city}
                                  </span>
                                </span>
                              )}
                              {room ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5E9DC] text-[#7A283C] text-[11px] font-semibold">
                                  <DoorOpen className="w-3 h-3" />
                                  Unit {room.roomNumber}
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#FBF6EE] border border-[#EFE7DD] text-[#6B7280] text-[11px]">
                                  Full Property
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      {/* 3. Amount & Gateway */}
                      <TableCell className="py-4 align-middle">
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-[#4A1224] tabular-nums">
                            ৳{Number(payment.amount || 0).toLocaleString()}
                          </p>
                          <p className="text-xs text-[#6B7280] font-mono flex items-center gap-1">
                            <CreditCard className="w-3 h-3 text-[#8C3246]" />
                            <span>{payment.gateway || "bKash"}</span>
                          </p>
                        </div>
                      </TableCell>

                      {/* 4. Payment Status */}
                      <TableCell className="py-4 align-middle">
                        {getPaymentStatusBadge(payment.status)}
                      </TableCell>

                      {/* 5. Move-in & Seats */}
                      <TableCell className="py-4 align-middle">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 font-semibold text-xs text-[#231419]">
                            <Calendar className="w-3.5 h-3.5 text-[#4A1224] shrink-0" />
                            <span>{startDateFormatted}</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-[#6B7280]">
                            <Users className="w-3 h-3 text-[#8C3246] shrink-0" />
                            <span>
                              {booking?.seatCount || 1}{" "}
                              {(booking?.seatCount || 1) > 1 ? "Seats" : "Seat"}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      {/* 6. Action Column */}
                      <TableCell className="py-4 pr-5 text-right align-middle">
                        <div className="flex items-center justify-end gap-1.5">
                          {isUnpaid && (
                            <Button
                              size="sm"
                              disabled={isPayingThis}
                              onClick={() => handlePay(payment.bookingId)}
                              className="h-8 px-3 rounded-xl text-xs font-bold gap-1 bg-[#4A1224] hover:bg-[#3B0D1D] text-white cursor-pointer"
                              title="Pay rent via bKash"
                            >
                              {isPayingThis ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <CreditCard className="w-3 h-3" />
                              )}
                              <span>Pay</span>
                            </Button>
                          )}

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedPayment(payment)}
                            className="h-8 px-3 rounded-xl text-xs font-semibold gap-1.5 border-[#EFE7DD] bg-[#FBF6EE] text-[#4A1224] hover:bg-[#4A1224] hover:text-white hover:border-[#4A1224] transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </Button>
                        </div>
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-[#EFE7DD] bg-[#FBF6EE]/60 text-xs">
            <div className="text-[#6B7280] font-medium">
              Showing{" "}
              <span className="font-bold text-[#231419]">
                {filteredPayments.length}
              </span>{" "}
              of <span className="font-bold text-[#231419]">{totalCount}</span>{" "}
              payments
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
                className="h-8 rounded-xl text-xs font-semibold gap-1 px-3 border-[#EFE7DD] bg-white text-[#4A1224] hover:bg-[#F4E1E4]/60 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Previous
              </Button>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-lg bg-white border border-[#EFE7DD] text-[#231419]">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={page >= totalPages || isFetching}
                className="h-8 rounded-xl text-xs font-semibold gap-1 px-3 border-[#EFE7DD] bg-white text-[#4A1224] hover:bg-[#F4E1E4]/60 cursor-pointer"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Dashboard-Styled Payment Receipt Modal */}
      <Dialog
        open={Boolean(selectedPayment)}
        onOpenChange={(open) => !open && setSelectedPayment(null)}
      >
        <DialogContent className="sm:max-w-3xl md:max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto p-0 rounded-2xl border border-[#EFE7DD] bg-[#FBF6EE]">
          {selectedPayment && (
            <div>
              {/* Dark Forest Green Modal Header */}
              <div
                className="p-6 text-white"
                style={{
                  background:
                    "linear-gradient(135deg, #3A0D1C 0%, #4E1528 52%, #6E283D 100%)",
                }}
              >
                <DialogHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <DialogTitle className="text-xl font-bold flex items-center gap-2.5 text-white flex-wrap">
                        <Receipt className="w-5 h-5 text-[#C99E64]" />
                        <span>Payment Receipt</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(selectedPayment.id, "Payment ID")
                          }
                          className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#F6EAD9] bg-white/12 hover:bg-white/20 px-2.5 py-1 rounded-lg border border-white/15 transition-all cursor-pointer"
                          title="Click to copy Payment ID"
                        >
                          <span>#{selectedPayment.id.slice(0, 8)}</span>
                          {copiedText === selectedPayment.id ? (
                            <Check className="w-3.5 h-3.5 text-[#F4E1E4]" />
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
                <div className="p-5 rounded-2xl border border-[#EFE7DD] bg-white grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#6B7280]">
                      Paid Amount
                    </p>
                    <p className="text-3xl font-bold text-[#4A1224] tabular-nums">
                      ৳{Number(selectedPayment.amount || 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#6B7280]">
                      Payment Method
                    </p>
                    <p className="text-base font-bold text-[#231419]">
                      {selectedPayment.gateway || "bKash Tokenized"}
                    </p>
                    <p className="text-xs text-[#6B7280]">Secure Checkout</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#6B7280]">
                      Transaction ID (TrxID)
                    </p>
                    {selectedPayment.transactionId ? (
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <code className="text-xs font-mono font-bold bg-[#FBF6EE] text-[#231419] px-2.5 py-1 rounded-lg border border-[#EFE7DD] truncate">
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
                          className="p-1.5 hover:bg-[#F4E1E4]/60 text-[#4A1224] rounded-lg cursor-pointer"
                          title="Copy TrxID"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-[#B84A58] font-semibold pt-1">
                        Payment Not Completed Yet
                      </p>
                    )}
                  </div>
                </div>

                {/* Property & Booking Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl border border-[#EFE7DD] bg-white space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#4A1224] flex items-center gap-2">
                      <Building2 className="w-4 h-4" /> Property Information
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Property Name
                        </p>
                        <p className="font-bold text-[#231419]">
                          {selectedPayment.booking?.property?.title ||
                            "Property Not Assigned"}
                        </p>
                      </div>
                      {selectedPayment.booking?.property?.address && (
                        <div>
                          <p className="text-[#6B7280] text-xs font-medium">
                            Full Address
                          </p>
                          <p className="font-medium text-[#374151] flex items-center gap-1.5 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-[#B84A58] shrink-0" />
                            <span>
                              {selectedPayment.booking.property.address},{" "}
                              {selectedPayment.booking.property.city}
                            </span>
                          </p>
                        </div>
                      )}
                      {selectedPayment.booking?.room && (
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#F3ECE4]">
                          <div>
                            <p className="text-[#6B7280] text-xs font-medium">
                              Room Unit
                            </p>
                            <p className="font-bold text-[#231419]">
                              Unit {selectedPayment.booking.room.roomNumber}
                            </p>
                          </div>
                          <div>
                            <p className="text-[#6B7280] text-xs font-medium">
                              Monthly Rent
                            </p>
                            <p className="font-bold text-[#4A1224] tabular-nums">
                              ৳
                              {selectedPayment.booking.room.rentAmount?.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl border border-[#EFE7DD] bg-white space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A283C] flex items-center gap-2">
                      <Calendar className="w-4 h-4" /> Booking Summary
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Move-in Date
                        </p>
                        <p className="font-bold text-[#231419]">
                          {selectedPayment.booking?.startDate
                            ? new Date(
                                selectedPayment.booking.startDate,
                              ).toLocaleDateString("en-US", {
                                weekday: "short",
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })
                            : "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#6B7280] text-xs font-medium">
                          Booked Seats
                        </p>
                        <p className="font-semibold text-[#231419]">
                          {selectedPayment.booking?.seatCount || 1}{" "}
                          {(selectedPayment.booking?.seatCount || 1) > 1
                            ? "Seats"
                            : "Seat"}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-[#F3ECE4] flex items-center justify-between">
                        <div>
                          <p className="text-[#6B7280] text-xs font-medium">
                            Booking ID
                          </p>
                          <p className="font-mono text-xs text-[#231419] font-semibold">
                            #{selectedPayment.bookingId?.slice(0, 8)}
                          </p>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F4E1E4] text-[#4A1224] text-xs font-semibold">
                          {selectedPayment.booking?.status || "PENDING"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {selectedPayment.paymentGatewayData && (
                    <div className="p-5 rounded-2xl border border-[#EFE7DD] bg-white space-y-3 md:col-span-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#9A6E35] flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" /> Gateway Transaction
                        Details
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        {selectedPayment.paymentGatewayData.customerMsisdn && (
                          <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#EFE7DD]">
                            <p className="text-[#6B7280] text-[11px]">
                              bKash Wallet Number
                            </p>
                            <p className="font-mono font-bold text-[#231419] mt-0.5">
                              {
                                selectedPayment.paymentGatewayData
                                  .customerMsisdn
                              }
                            </p>
                          </div>
                        )}
                        {selectedPayment.paymentGatewayData.paymentID && (
                          <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#EFE7DD]">
                            <p className="text-[#6B7280] text-[11px]">
                              Payment ID
                            </p>
                            <p className="font-mono font-semibold truncate text-[#231419] mt-0.5">
                              {selectedPayment.paymentGatewayData.paymentID}
                            </p>
                          </div>
                        )}
                        {selectedPayment.paymentGatewayData.statusMessage && (
                          <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#EFE7DD]">
                            <p className="text-[#6B7280] text-[11px]">
                              Status Message
                            </p>
                            <p className="font-semibold text-[#231419] mt-0.5">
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
              <DialogFooter className="flex flex-row justify-end items-center gap-2 p-5 border-t border-[#EFE7DD] bg-white">
                {selectedPayment.status === "UNPAID" && (
                  <Button
                    size="sm"
                    disabled={
                      isPayPending &&
                      payingBookingId === selectedPayment.bookingId
                    }
                    onClick={() => handlePay(selectedPayment.bookingId)}
                    className="rounded-xl text-xs font-bold gap-1.5 px-5 bg-[#4A1224] hover:bg-[#3B0D1D] text-white cursor-pointer"
                  >
                    {isPayPending &&
                    payingBookingId === selectedPayment.bookingId ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CreditCard className="w-3.5 h-3.5" />
                    )}
                    <span>Pay Now via bKash</span>
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedPayment(null)}
                  className="rounded-xl border-[#EFE7DD] text-[#4B5563] hover:bg-[#FBF6EE] text-xs font-semibold px-6 cursor-pointer"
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
