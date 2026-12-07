"use client";

import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  DoorOpen,
  Hash,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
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
import { toast } from "@/components/ui/toast";
import {
  useCancelBooking,
  useGetMe,
  useGetMyBookings,
  usePayBooking,
} from "@/hooks";
import { cn } from "@/lib/utils";
import type {
  Booking,
  BookingStatus,
  PaymentStatus,
} from "@/types/booking.type";

export default function BookingCard() {
  const { data: userData, isLoading: isUserLoading } = useGetMe();
  const currentUser = userData?.data;
  const isLoggedIn = Boolean(currentUser);

  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [payingBookingId, setPayingBookingId] = useState<string | null>(null);
  const [cancellingBooking, setCancellingBooking] = useState<Booking | null>(
    null,
  );

  const { data, isLoading, isError, refetch, isFetching } = useGetMyBookings(
    statusFilter === "ALL" ? undefined : { status: statusFilter },
  );

  const { mutate: payBookingMutation, isPending: isPayPending } =
    usePayBooking();
  const { mutate: cancelBookingMutation, isPending: isCancelPending } =
    useCancelBooking();

  const rawData = data?.data;
  const bookings: Booking[] = useMemo(() => {
    if (Array.isArray(rawData)) return rawData;
    if (Array.isArray(rawData?.data)) return rawData.data;
    return [];
  }, [rawData]);

  const stats = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let cancelled = 0;
    let totalAmount = 0;

    for (const b of bookings) {
      if (b.status === "PENDING") pending++;
      else if (b.status === "APPROVED") approved++;
      else if (b.status === "CANCELLED" || b.status === "REJECTED") cancelled++;
      if (b.payment?.status === "PAID" || b.status === "APPROVED") {
        totalAmount += Number(b.totalAmount || 0);
      }
    }

    return {
      total: bookings.length,
      pending,
      approved,
      cancelled,
      totalAmount,
    };
  }, [bookings]);

  const handlePay = (booking: Booking) => {
    setPayingBookingId(booking.id);

    payBookingMutation(
      { bookingId: booking.id },
      {
        onSuccess: (res: {
          data?: { paymentUrl?: string };
          paymentUrl?: string;
          message?: string;
        }) => {
          const paymentUrl = res?.data?.paymentUrl || res?.paymentUrl;
          if (paymentUrl) {
            toast.add({
              title: "Redirecting to Payment",
              description: "Please complete your payment securely via bKash...",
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
            title: "Payment Failed",
            description:
              parsed?.data?.message ||
              parsed?.message ||
              "Could not initiate bKash payment. Please try again.",
            type: "error",
          });
        },
      },
    );
  };

  const handleConfirmCancel = () => {
    if (!cancellingBooking) return;

    cancelBookingMutation(
      { bookingId: cancellingBooking.id },
      {
        onSuccess: (res: { message?: string }) => {
          toast.add({
            title: "Booking Cancelled",
            description: res?.message || "Your booking has been cancelled.",
            type: "success",
          });
          setCancellingBooking(null);
          refetch();
        },
        onError: (err: unknown) => {
          const parsed = err as {
            data?: { message?: string };
            message?: string;
          };
          toast.add({
            title: "Cancellation Failed",
            description:
              parsed?.data?.message ||
              parsed?.message ||
              "Could not cancel booking. Please try again.",
            type: "error",
          });
        },
      },
    );
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case "APPROVED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#DCEFE0] text-[#1C6440] text-xs font-semibold">
            <CheckCircle2 className="w-3 h-3" />
            Approved
          </span>
        );
      case "PENDING":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FBE9C4] text-[#B87D14] text-xs font-semibold">
            <Clock className="w-3 h-3" />
            Pending Payment
          </span>
        );
      case "CANCELLED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF7F0] border border-[#EBE5D8] text-[#6B7280] text-xs font-semibold">
            <XCircle className="w-3 h-3" />
            Cancelled
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F4DAD5] text-[#DF6153] text-xs font-semibold">
            <XCircle className="w-3 h-3" />
            Rejected
          </span>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPaymentBadge = (status?: PaymentStatus) => {
    switch (status) {
      case "PAID":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#DCEFE0] text-[#1C6440] text-[11px] font-semibold">
            Paid (bKash)
          </span>
        );
      case "UNPAID":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F4DAD5] text-[#DF6153] text-[11px] font-semibold">
            Unpaid
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F4DAD5] text-[#DF6153] text-[11px] font-semibold">
            Payment Failed
          </span>
        );
      case "REFUNDED":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#DCEAF8] text-[#427AB1] text-[11px] font-semibold">
            Refunded
          </span>
        );
      default:
        return null;
    }
  };

  if (!isUserLoading && !isLoggedIn) {
    return (
      <div className="rounded-2xl border border-[#EBE5D8] bg-white p-12 text-center space-y-4 max-w-md mx-auto shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
        <div className="size-14 rounded-2xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center mx-auto">
          <DoorOpen className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#141D18]">Login Required</h2>
          <p className="text-xs md:text-sm text-[#6B7280]">
            Please log in with your tenant account to view and manage your room
            bookings.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/login?redirect=/user/my-booking"
            className="inline-flex items-center px-6 py-2.5 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-sm font-semibold transition-colors"
          >
            Login to Continue
          </Link>
        </div>
      </div>
    );
  }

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
              <span>Rental Management</span>
            </div>
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-white leading-tight">
              My Room Bookings
            </h1>
            <p className="text-xs md:text-sm text-white/80 leading-relaxed max-w-lg">
              Review your rental room bookings, complete your bKash payment, and
              track your move-in schedule directly with verified landlords.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              <Link
                href="/all-rooms"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#EBAF3E] hover:bg-[#DF9E28] text-[#141D18] px-4 py-1.5 text-xs md:text-sm font-bold transition-colors"
              >
                <DoorOpen className="size-4" />
                <span>Book New Room</span>
              </Link>

              {stats.pending > 0 && (
                <button
                  type="button"
                  onClick={() => setStatusFilter("PENDING")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/12 hover:bg-white/20 border border-white/15 px-3.5 py-1.5 text-xs md:text-sm font-medium text-[#FBE9C4] transition-colors cursor-pointer"
                >
                  <span className="size-1.5 rounded-full bg-[#EBAF3E]" />
                  <span>{stats.pending} pending payment</span>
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
              <p className="text-xs text-white/75">Active Bookings</p>
              <p className="text-2xl font-bold text-white tabular-nums mt-0.5">
                {isLoading ? "..." : stats.approved}
              </p>
              <p className="text-[11px] text-[#DCEFE0] mt-0.5">
                {stats.total} total shown
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 min-w-[155px] backdrop-blur-[2px]">
              <p className="text-xs text-white/75">Confirmed Spend</p>
              <p className="text-2xl font-bold text-[#FBE9C4] tabular-nums mt-0.5">
                {isLoading ? "..." : `৳${stats.totalAmount.toLocaleString()}`}
              </p>
              <p className="text-[11px] text-white/75 mt-0.5">Paid via bKash</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4-Tone Dashboard KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
            Current view count
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Pending Payment
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#FBE9C4] text-[#EBAF3E]">
              <Clock className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#B87D14] tabular-nums leading-none">
            {isLoading ? "..." : stats.pending}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#B87D14]">
            Awaiting bKash checkout
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Approved
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#DCEFE0] text-[#1C6440]">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#1C6440] tabular-nums leading-none">
            {isLoading ? "..." : stats.approved}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#1C6440]">
            Confirmed reservations
          </p>
        </div>

        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs md:text-sm font-medium text-[#2A332E]">
              Cancelled
            </span>
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#F4DAD5] text-[#DF6153]">
              <XCircle className="size-4" />
            </div>
          </div>
          <div className="mt-3 text-[26px] font-bold tracking-tight text-[#DF6153] tabular-nums leading-none">
            {isLoading ? "..." : stats.cancelled}
          </div>
          <p className="mt-2.5 text-xs font-medium text-[#DF6153]">
            Cancelled / rejected
          </p>
        </div>
      </div>

      {/* 3. Status Filter Toolbar */}
      <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="inline-flex rounded-xl border border-[#EBE5D8] bg-[#FAF7F0] p-1 self-start sm:self-auto overflow-x-auto max-w-full">
          {[
            { value: "ALL", label: "All Bookings" },
            { value: "PENDING", label: "Pending" },
            { value: "APPROVED", label: "Approved" },
            { value: "CANCELLED", label: "Cancelled" },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                "px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 cursor-pointer",
                statusFilter === tab.value
                  ? "bg-[#1C6440] text-white shadow-xs"
                  : "text-[#4B5563] hover:text-[#1C6440]",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Link
          href="/user/my-payments"
          className="inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold text-[#1C6440] hover:underline self-start sm:self-auto"
        >
          <span>View Payment History</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#EBE5D8] bg-white p-6 space-y-4 animate-pulse shadow-[0_2px_10px_rgba(28,100,64,0.03)]"
            >
              <div className="flex items-center justify-between">
                <div className="h-5 bg-[#EBE5D8] rounded w-32" />
                <div className="h-5 bg-[#FAF7F0] rounded-full w-24" />
              </div>
              <div className="flex gap-4">
                <div className="h-24 w-28 bg-[#FAF7F0] rounded-xl shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-[#EBE5D8] rounded w-3/4" />
                  <div className="h-3 bg-[#FAF7F0] rounded w-1/2" />
                  <div className="h-4 bg-[#FAF7F0] rounded w-1/3" />
                </div>
              </div>
              <div className="h-10 bg-[#DCEFE0]/70 rounded-xl w-full" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!isLoading && isError && (
        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-10 text-center space-y-4 max-w-md mx-auto shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-14 rounded-2xl bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#141D18]">
              Failed to Load Bookings
            </h3>
            <p className="text-xs md:text-sm text-[#6B7280]">
              An error occurred while fetching your bookings. Please try again.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => refetch()}
            className="rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-xs font-semibold px-5 cursor-pointer"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && bookings.length === 0 && (
        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-12 sm:p-16 text-center space-y-4 max-w-md mx-auto shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-14 rounded-2xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center mx-auto">
            <Calendar className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#141D18]">
              No Bookings Found
            </h3>
            <p className="text-xs md:text-sm text-[#6B7280] leading-relaxed">
              {statusFilter === "ALL"
                ? "You haven't made any room booking requests yet. Explore our verified rooms and book your ideal stay!"
                : `No bookings found with status "${statusFilter}".`}
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/all-rooms"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-xs md:text-sm font-semibold px-5 py-2.5 transition-colors"
            >
              <DoorOpen className="size-4" />
              <span>Browse Available Rooms</span>
            </Link>
          </div>
        </div>
      )}

      {/* Bookings Card Grid */}
      {!isLoading && !isError && bookings.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bookings.map((booking) => {
            const property = booking.property;
            const room = booking.room;
            const payment = booking.payment;

            const isPendingPayment =
              booking.status === "PENDING" && payment?.status !== "PAID";

            const isPaid =
              payment?.status === "PAID" || booking.status === "APPROVED";
            const isCancelling =
              isCancelPending && cancellingBooking?.id === booking.id;
            const isPaying = isPayPending && payingBookingId === booking.id;

            const propertyImage = property?.imageUrl?.[0];
            const startDateFormatted = booking.startDate
              ? new Date(booking.startDate).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "Not Specified";

            const createdDateFormatted = booking.createdAt
              ? new Date(booking.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "";

            return (
              <div
                key={booking.id}
                className="group rounded-2xl border border-[#EBE5D8] bg-white p-5 sm:p-6 shadow-[0_2px_10px_rgba(28,100,64,0.03)] hover:shadow-[0_10px_24px_rgba(28,100,64,0.08)] hover:border-[#D6CFC0] transition-all flex flex-col justify-between space-y-5"
              >
                {/* Header: ID, Booking Date, and Badges */}
                <div className="flex items-center justify-between gap-2 border-b border-[#F0ECE3] pb-3.5">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs text-[#2A332E]">
                      <Hash className="w-3.5 h-3.5 text-[#1C6440]" />
                      <span className="font-mono font-bold">
                        {booking.id.slice(0, 8).toUpperCase()}
                      </span>
                    </div>
                    {createdDateFormatted && (
                      <p className="text-[11px] text-[#6B7280]">
                        Booked on {createdDateFormatted}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {getStatusBadge(booking.status)}
                    {getPaymentBadge(payment?.status)}
                  </div>
                </div>

                {/* Property & Room Details Content */}
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div className="relative h-28 w-full sm:w-32 rounded-xl overflow-hidden bg-[#FAF7F0] shrink-0 border border-[#EBE5D8]">
                    {propertyImage ? (
                      <Image
                        src={propertyImage}
                        alt={property?.title || "Booked Property"}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#1C6440]/40 bg-[#DCEFE0]/40">
                        <DoorOpen className="w-8 h-8" />
                      </div>
                    )}

                    {room?.roomNumber && (
                      <div className="absolute bottom-2 left-2 bg-[#141D18]/80 backdrop-blur-xs text-white text-[10px] px-2 py-0.5 rounded-lg font-bold">
                        Room {room.roomNumber}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2.5 w-full">
                    <div>
                      <h3 className="font-bold text-base text-[#141D18] tracking-tight line-clamp-1">
                        {property?.title || "Property Details"}
                      </h3>
                      {property && (
                        <div className="flex items-center gap-1.5 text-xs text-[#6B7280] mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-[#DF6153] shrink-0" />
                          <span className="truncate">
                            {property.city ? `${property.city}, ` : ""}
                            {property.address}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                        <p className="text-[10px] text-[#6B7280]">
                          Move-in Date
                        </p>
                        <p className="font-bold text-[#141D18] flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3 text-[#1C6440] shrink-0" />
                          <span className="truncate">{startDateFormatted}</span>
                        </p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                        <p className="text-[10px] text-[#6B7280]">
                          Seats Booked
                        </p>
                        <p className="font-bold text-[#141D18] flex items-center gap-1 mt-0.5">
                          <Users className="w-3 h-3 text-[#5E99D1] shrink-0" />
                          <span>
                            {booking.seatCount} Seat
                            {booking.seatCount > 1 ? "s" : ""}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Total Rent & Payment Status Strip */}
                <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[#6B7280] font-medium">
                      Total Amount
                    </p>
                    <p className="text-lg font-bold text-[#1C6440] tabular-nums">
                      ৳{booking.totalAmount?.toLocaleString()}{" "}
                      <span className="text-xs font-normal text-[#6B7280]">
                        BDT
                      </span>
                    </p>
                  </div>

                  {isPaid ? (
                    <div className="text-right space-y-0.5">
                      <div className="flex items-center gap-1 text-[#1C6440] text-xs font-bold justify-end">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Payment Completed</span>
                      </div>
                      {payment?.transactionId && (
                        <p className="text-[11px] font-mono text-[#6B7280]">
                          Trx: {payment.transactionId}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="text-right">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#F4DAD5] text-[#DF6153] text-xs font-semibold">
                        Payment Required
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Action Buttons */}
                <div className="pt-3 border-t border-[#F0ECE3] flex flex-wrap items-center gap-2.5">
                  {isPendingPayment && (
                    <Button
                      size="sm"
                      onClick={() => handlePay(booking)}
                      disabled={isPaying}
                      className="flex-1 h-10 rounded-xl text-xs font-bold gap-2 bg-[#1C6440] hover:bg-[#165134] text-white cursor-pointer"
                    >
                      {isPaying ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Connecting bKash...
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4" />
                          <span>Pay Now with bKash</span>
                        </>
                      )}
                    </Button>
                  )}

                  {booking.status === "PENDING" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCancellingBooking(booking)}
                      disabled={isCancelling || isPaying}
                      className="h-10 rounded-xl text-xs font-semibold px-4 text-[#DF6153] border-[#DF6153]/30 bg-[#F4DAD5]/40 hover:bg-[#F4DAD5] hover:text-[#DF6153] cursor-pointer"
                    >
                      Cancel
                    </Button>
                  )}

                  {booking.roomId && (
                    <Link
                      href={`/room/${booking.roomId}`}
                      className={cn(
                        "h-10 rounded-xl text-xs font-semibold px-4 gap-1.5 inline-flex items-center justify-center transition-colors",
                        isPendingPayment
                          ? "border border-[#EBE5D8] bg-[#FAF7F0] text-[#1C6440] hover:bg-[#DCEFE0]/60"
                          : "flex-1 bg-[#1C6440] hover:bg-[#165134] text-white",
                      )}
                    >
                      <span>View Room</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      {cancellingBooking && (
        <Dialog
          open={Boolean(cancellingBooking)}
          onOpenChange={(open) => !open && setCancellingBooking(null)}
        >
          <DialogContent className="max-w-md rounded-2xl border border-[#EBE5D8] bg-white p-6 space-y-4">
            <DialogHeader className="space-y-2.5">
              <div className="size-12 rounded-2xl bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <DialogTitle className="text-lg font-bold text-[#141D18]">
                Cancel Booking Request?
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                Are you sure you want to cancel your booking request for Room{" "}
                <span className="font-bold text-[#141D18]">
                  {cancellingBooking.room?.roomNumber ||
                    cancellingBooking.id.slice(0, 8)}
                </span>
                ? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>

            <DialogFooter className="gap-2 sm:gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCancellingBooking(null)}
                disabled={isCancelPending}
                className="rounded-xl text-xs h-9 px-4 border-[#EBE5D8] text-[#4B5563] cursor-pointer"
              >
                No, Keep Booking
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmCancel}
                disabled={isCancelPending}
                className="rounded-xl text-xs h-9 px-4 font-bold gap-1.5 bg-[#DF6153] hover:bg-[#C94D40] text-white cursor-pointer"
              >
                {isCancelPending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  "Yes, Cancel Booking"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
