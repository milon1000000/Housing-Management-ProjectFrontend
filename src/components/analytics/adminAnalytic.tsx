"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { useGetAdminAnalytics } from "@/hooks/analytics.hook";
import { useGetAllBookings } from "@/hooks/booking.hook";
import { useGetAllPayments } from "@/hooks/payment.hook";
import type { AdminAnalyticsData } from "@/types/analytics.type";
import type { Booking } from "@/types/booking.type";
import type { PaymentRecord } from "@/types/payment.type";
import { AnalyticsError } from "./analytics-error";
import { AnalyticsHeader } from "./analytics-header";
import { AnalyticsSkeleton } from "./analytics-skeleton";
import { buildMonthlyTrendPoints, extractArray } from "./chart-helpers";
import { DonutBreakdownCard } from "./donut-breakdown-card";
import { StatCard } from "./stat-card";
import { TrendAreaChartCard, type TrendSeriesView } from "./trend-area-chart";

export default function AdminAnalytic() {
  const { data, isPending, isError, refetch, isFetching } =
    useGetAdminAnalytics();
  const { data: bookingsRes } = useGetAllBookings({ page: 1, limit: 100 });
  const { data: paymentsRes } = useGetAllPayments({ page: 1, limit: 100 });

  if (isPending) {
    return <AnalyticsSkeleton />;
  }

  if (isError) {
    return (
      <AnalyticsError
        message="Unable to fetch system admin analytics. Please check your credentials and try again."
        onRetry={() => refetch()}
      />
    );
  }

  const raw = data?.data;
  const stats: AdminAnalyticsData = {
    totalLandlords: raw?.totalLandlords ?? 0,
    totalPendingLandlordApplication: raw?.totalPendingLandlordApplication ?? 0,
    totalApprovedLandlords: raw?.totalApprovedLandlords ?? 0,
    totalRejectedLandlords: raw?.totalRejectedLandlords ?? 0,
    totalTenants: raw?.totalTenants ?? 0,
    totalProperties: raw?.totalProperties ?? 0,
    totalRooms: raw?.totalRooms ?? 0,
    totalBookings: raw?.totalBookings ?? 0,
    totalPendingBookings: raw?.totalPendingBookings ?? 0,
    totalApprovedBookings: raw?.totalApprovedBookings ?? 0,
    totalCancelledBookings: raw?.totalCancelledBookings ?? 0,
    totalRejectedBookings: raw?.totalRejectedBookings ?? 0,
    totalRevenue: raw?.totalRevenue ?? 0,
    totalRefunded: raw?.totalRefunded ?? 0,
  };

  const bookingApprovalRate = stats.totalBookings
    ? Math.round((stats.totalApprovedBookings / stats.totalBookings) * 100)
    : 0;

  const landlordApprovalRate = stats.totalLandlords
    ? Math.round((stats.totalApprovedLandlords / stats.totalLandlords) * 100)
    : 0;

  const grossRevenue = stats.totalRevenue + stats.totalRefunded;
  const netMarginPct =
    grossRevenue > 0
      ? Math.round((stats.totalRevenue / grossRevenue) * 100)
      : 100;

  const bookings = extractArray<Booking>(bookingsRes);
  const payments = extractArray<PaymentRecord>(paymentsRes);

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

  const statusBreakdownPoints = [
    {
      label: "Properties",
      primary: stats.totalProperties,
      secondary: stats.totalRooms,
    },
    {
      label: "Landlords",
      primary: stats.totalApprovedLandlords,
      secondary: stats.totalPendingLandlordApplication,
    },
    {
      label: "Approved",
      primary: stats.totalApprovedBookings,
      secondary: stats.totalBookings,
    },
    {
      label: "Pending",
      primary: stats.totalPendingBookings,
      secondary: stats.totalBookings,
    },
    {
      label: "Cancelled",
      primary: stats.totalCancelledBookings,
      secondary: stats.totalRejectedBookings,
    },
    {
      label: "Tenants",
      primary: stats.totalTenants,
      secondary: stats.totalLandlords,
    },
  ];

  const chartViews: TrendSeriesView[] = [
    ...(hasMonthlyTotals
      ? [
          {
            key: "monthly",
            label: "Monthly",
            primaryName: "Paid Revenue",
            secondaryName: "Booking Value",
            points: monthlyPoints,
            valuePrefix: "৳ ",
          },
        ]
      : []),
    {
      key: "ecosystem",
      label: "Platform Flow",
      primaryName: "Active Count",
      secondaryName: "Total / Pending",
      points: statusBreakdownPoints,
    },
  ];

  const donutSegments = [
    {
      label: "Approved",
      value: stats.totalApprovedBookings,
      color: "#1C6440",
    },
    {
      label: "Pending",
      value: stats.totalPendingBookings,
      color: "#EBAF3E",
    },
    {
      label: "Cancelled",
      value: stats.totalCancelledBookings,
      color: "#5E99D1",
    },
    {
      label: "Rejected",
      value: stats.totalRejectedBookings,
      color: "#DF6153",
    },
  ];

  return (
    <div className="space-y-5">
      <AnalyticsHeader
        fallbackName="Admin"
        description="Real-time overview across registered properties, landlord verifications, tenant bookings, and platform revenue."
        gauges={[
          {
            label: "Booking Approval",
            percentage: bookingApprovalRate,
            ringColor: "#F4DAD5",
          },
          {
            label: "Verified Landlords",
            percentage: landlordApprovalRate,
            ringColor: "#EBAF3E",
          },
        ]}
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
        primaryAction={{
          label: "Review Landlords",
          href: "/admin/landloard",
          icon: UserCheck,
        }}
        alertBadge={
          stats.totalPendingLandlordApplication > 0
            ? {
                label: `${stats.totalPendingLandlordApplication} Landlord Pending`,
                href: "/admin/landloard",
              }
            : undefined
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Properties"
          value={stats.totalProperties.toLocaleString()}
          subLabel={`${stats.totalRooms.toLocaleString()} total rooms listed`}
          subTone="positive"
          icon={ArrowUpRight}
          tone="green"
          visual="sparkline"
          sparklinePoints={[
            Math.max(2, Math.round(stats.totalProperties * 0.45)),
            Math.max(4, Math.round(stats.totalProperties * 0.65)),
            Math.max(3, Math.round(stats.totalProperties * 0.6)),
            Math.max(5, Math.round(stats.totalProperties * 0.85)),
            Math.max(4, Math.round(stats.totalProperties * 0.78)),
            Math.max(6, stats.totalProperties),
          ]}
          href="/admin/all-users"
        />

        <StatCard
          title="Registered Tenants"
          value={stats.totalTenants.toLocaleString()}
          subLabel={`${stats.totalLandlords} registered landlords`}
          subTone="negative"
          icon={ArrowDownRight}
          tone="coral"
          visual="sparkline"
          sparklinePoints={[
            Math.max(3, Math.round(stats.totalTenants * 0.85)),
            Math.max(4, Math.round(stats.totalTenants * 0.9)),
            Math.max(3, Math.round(stats.totalTenants * 0.72)),
            Math.max(4, Math.round(stats.totalTenants * 0.8)),
            Math.max(2, Math.round(stats.totalTenants * 0.62)),
            Math.max(3, stats.totalTenants),
          ]}
          href="/admin/all-users"
        />

        <StatCard
          title="Pending Bookings"
          value={stats.totalPendingBookings.toLocaleString()}
          subLabel={`${stats.totalBookings.toLocaleString()} total bookings`}
          subTone="neutral"
          icon={Building2}
          tone="blue"
          visual="bars"
          barValues={[
            stats.totalApprovedBookings || 3,
            stats.totalPendingBookings || 2,
            stats.totalBookings || 4,
            stats.totalCancelledBookings || 1,
            stats.totalPendingLandlordApplication || 2,
          ]}
          href="/admin/all-booking"
        />

        <StatCard
          title="Platform Revenue"
          value={`৳ ${stats.totalRevenue.toLocaleString()}`}
          subLabel={`${netMarginPct}% net · ৳ ${stats.totalRefunded.toLocaleString()} refunded`}
          subTone="positive"
          icon={TrendingUp}
          tone="amber"
          visual="sparkline"
          sparklinePoints={[
            Math.max(10, Math.round(stats.totalRevenue * 0.35)),
            Math.max(15, Math.round(stats.totalRevenue * 0.5)),
            Math.max(12, Math.round(stats.totalRevenue * 0.44)),
            Math.max(20, Math.round(stats.totalRevenue * 0.72)),
            Math.max(18, Math.round(stats.totalRevenue * 0.65)),
            Math.max(25, stats.totalRevenue),
          ]}
          href="/admin/all-payments"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <TrendAreaChartCard
            title="Platform Revenue & Booking Trend"
            views={chartViews}
          />
        </div>
        <div className="lg:col-span-5">
          <DonutBreakdownCard
            title="Booking Status Breakdown"
            segments={donutSegments}
            emptyLabel="No bookings yet"
          />
        </div>
      </div>
    </div>
  );
}
