"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  Home,
  TrendingUp,
} from "lucide-react";
import { useGetTenantAnalytics } from "@/hooks/analytics.hook";
import { useGetMyBookings } from "@/hooks/booking.hook";
import { useGetMyPayments } from "@/hooks/payment.hook";
import type { TenantAnalyticsData } from "@/types/analytics.type";
import type { Booking } from "@/types/booking.type";
import type { PaymentRecord } from "@/types/payment.type";
import { AnalyticsError } from "./analytics-error";
import { AnalyticsHeader } from "./analytics-header";
import { AnalyticsSkeleton } from "./analytics-skeleton";
import { buildMonthlyTrendPoints, extractArray } from "./chart-helpers";
import { DonutBreakdownCard } from "./donut-breakdown-card";
import { StatCard } from "./stat-card";
import { TrendAreaChartCard, type TrendSeriesView } from "./trend-area-chart";

export default function TenantAnalytic() {
  const { data, isPending, isError, refetch, isFetching } =
    useGetTenantAnalytics();
  const { data: myBookingsRes } = useGetMyBookings({ page: 1, limit: 100 });
  const { data: myPaymentsRes } = useGetMyPayments({ page: 1, limit: 100 });

  if (isPending) {
    return <AnalyticsSkeleton />;
  }

  if (isError) {
    return (
      <AnalyticsError
        message="Unable to fetch your tenant analytics. Please check your connection and try again."
        onRetry={() => refetch()}
      />
    );
  }

  const raw = data?.data;
  const stats: TenantAnalyticsData = {
    totalBookings: raw?.totalBookings ?? 0,
    pendingBookings: raw?.pendingBookings ?? 0,
    approvedBookings: raw?.approvedBookings ?? 0,
    cancelledBookings: raw?.cancelledBookings ?? 0,
    rejectedBookings: raw?.rejectedBookings ?? 0,
    totalAmountSpent: raw?.totalAmountSpent ?? 0,
    totalRefunded: raw?.totalRefunded ?? 0,
  };

  const netSpent = Math.max(0, stats.totalAmountSpent - stats.totalRefunded);
  const approvalRate = stats.totalBookings
    ? Math.round((stats.approvedBookings / stats.totalBookings) * 100)
    : 0;
  const completedPaymentPct =
    stats.totalAmountSpent > 0
      ? Math.round((netSpent / stats.totalAmountSpent) * 100)
      : 0;

  const bookings = extractArray<Booking>(myBookingsRes);
  const payments = extractArray<PaymentRecord>(myPaymentsRes);

  const paidPayments = payments.filter((p) => p.status === "PAID");
  const monthlyPoints = buildMonthlyTrendPoints(
    paidPayments.map((p) => ({ createdAt: p.createdAt, amount: p.amount })),
    bookings.map((b) => ({
      createdAt: b.createdAt,
      totalAmount: b.totalAmount,
    })),
    7,
  );

  const hasMonthlyTotals = monthlyPoints.some(
    (p) => p.primary > 0 || p.secondary > 0,
  );

  const chartViews: TrendSeriesView[] = [
    ...(hasMonthlyTotals
      ? [
          {
            key: "monthly",
            label: "Monthly",
            primaryName: "Paid",
            secondaryName: "Booked",
            points: monthlyPoints,
            valuePrefix: "৳ ",
          },
        ]
      : []),
    {
      key: "status",
      label: "Booking Status",
      primaryName: "Bookings",
      secondaryName: "Total",
      points: [
        {
          label: "Total",
          primary: stats.totalBookings,
          secondary: stats.totalBookings,
        },
        {
          label: "Approved",
          primary: stats.approvedBookings,
          secondary: stats.totalBookings,
        },
        {
          label: "Pending",
          primary: stats.pendingBookings,
          secondary: stats.totalBookings,
        },
        {
          label: "Cancelled",
          primary: stats.cancelledBookings,
          secondary: stats.rejectedBookings,
        },
        {
          label: "Rejected",
          primary: stats.rejectedBookings,
          secondary: stats.cancelledBookings,
        },
      ],
    },
  ];

  const donutSegments = [
    {
      label: "Approved",
      value: stats.approvedBookings,
      color: "#451122",
    },
    {
      label: "Pending",
      value: stats.pendingBookings,
      color: "#C99E64",
    },
    {
      label: "Cancelled",
      value: stats.cancelledBookings,
      color: "#8C3246",
    },
    {
      label: "Rejected",
      value: stats.rejectedBookings,
      color: "#C6727E",
    },
  ];

  return (
    <div className="space-y-5">
      <AnalyticsHeader
        fallbackName="Tenant"
        description="Track your room reservations, landlord approvals, and bKash rental payment history in one place."
        gauges={[
          {
            label: "Booking Approval",
            percentage: approvalRate,
            ringColor: "#C97A86",
          },
          {
            label: "Net Payment",
            percentage: completedPaymentPct,
            ringColor: "#C99E64",
          },
        ]}
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
        primaryAction={{
          label: "Browse Rooms",
          href: "/all-rooms",
          icon: Home,
        }}
        alertBadge={
          stats.pendingBookings > 0
            ? {
                label: `${stats.pendingBookings} Pending Approval`,
                href: "/user/my-booking",
              }
            : undefined
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Approved Bookings"
          value={stats.approvedBookings.toLocaleString()}
          subLabel={`${approvalRate}% confirmation rate`}
          subTone="positive"
          icon={ArrowUpRight}
          tone="green"
          visual="sparkline"
          sparklinePoints={[
            Math.max(1, Math.round(stats.approvedBookings * 0.3)),
            Math.max(2, Math.round(stats.approvedBookings * 0.55)),
            Math.max(1, Math.round(stats.approvedBookings * 0.5)),
            Math.max(2, Math.round(stats.approvedBookings * 0.85)),
            Math.max(3, stats.approvedBookings),
          ]}
          href="/user/my-booking"
        />

        <StatCard
          title="Cancelled & Rejected"
          value={(
            stats.cancelledBookings + stats.rejectedBookings
          ).toLocaleString()}
          subLabel={`${stats.cancelledBookings} cancelled · ${stats.rejectedBookings} rejected`}
          subTone="negative"
          icon={ArrowDownRight}
          tone="coral"
          visual="sparkline"
          sparklinePoints={[
            Math.max(2, stats.totalBookings),
            Math.max(1, stats.cancelledBookings + stats.rejectedBookings + 1),
            Math.max(1, stats.cancelledBookings + 1),
            Math.max(0, stats.cancelledBookings + stats.rejectedBookings),
          ]}
          href="/user/my-booking"
        />

        <StatCard
          title="Pending Review"
          value={stats.pendingBookings.toLocaleString()}
          subLabel={`${stats.totalBookings} total requests`}
          subTone="neutral"
          icon={Calendar}
          tone="blue"
          visual="bars"
          barValues={[
            stats.approvedBookings || 2,
            stats.pendingBookings || 1,
            stats.totalBookings || 3,
            stats.cancelledBookings || 1,
            stats.rejectedBookings || 1,
          ]}
          href="/user/my-booking"
        />

        <StatCard
          title="Total Spent"
          value={`৳ ${stats.totalAmountSpent.toLocaleString()}`}
          subLabel={`Net: ৳ ${netSpent.toLocaleString()} · ৳ ${stats.totalRefunded.toLocaleString()} refunded`}
          subTone="positive"
          icon={TrendingUp}
          tone="amber"
          visual="sparkline"
          sparklinePoints={[
            Math.max(10, Math.round(stats.totalAmountSpent * 0.35)),
            Math.max(15, Math.round(stats.totalAmountSpent * 0.52)),
            Math.max(12, Math.round(stats.totalAmountSpent * 0.48)),
            Math.max(20, Math.round(stats.totalAmountSpent * 0.78)),
            Math.max(24, stats.totalAmountSpent),
          ]}
          href="/user/my-payments"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <TrendAreaChartCard
            title="Rental Spend & Booking Trend"
            views={chartViews}
          />
        </div>
        <div className="lg:col-span-5">
          <DonutBreakdownCard
            title="Reservation Status Breakdown"
            segments={donutSegments}
            emptyLabel="No bookings yet"
          />
        </div>
      </div>
    </div>
  );
}
