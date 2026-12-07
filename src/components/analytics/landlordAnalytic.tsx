"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  DoorOpen,
  PlusCircle,
  TrendingUp,
} from "lucide-react";
import { useGetLandlordAnalytics } from "@/hooks/analytics.hook";
import type { LandlordAnalyticsData } from "@/types/analytics.type";
import { AnalyticsError } from "./analytics-error";
import { AnalyticsHeader } from "./analytics-header";
import { AnalyticsSkeleton } from "./analytics-skeleton";
import { DonutBreakdownCard } from "./donut-breakdown-card";
import { StatCard } from "./stat-card";
import { TrendAreaChartCard, type TrendSeriesView } from "./trend-area-chart";

export default function LandlordAnalytic() {
  const { data, isPending, isError, refetch, isFetching } =
    useGetLandlordAnalytics();

  if (isPending) {
    return <AnalyticsSkeleton />;
  }

  if (isError) {
    return (
      <AnalyticsError
        message="Unable to fetch your landlord analytics. Please check your connection and try again."
        onRetry={() => refetch()}
      />
    );
  }

  const raw = data?.data;
  const stats: LandlordAnalyticsData = {
    totalProperties: raw?.totalProperties ?? 0,
    totalRooms: raw?.totalRooms ?? 0,
    availableRooms: raw?.availableRooms ?? 0,
    bookedRooms: raw?.bookedRooms ?? 0,
    totalBookings: raw?.totalBookings ?? 0,
    pendingBookings: raw?.pendingBookings ?? 0,
    approvedBookings: raw?.approvedBookings ?? 0,
    cancelledBookings: raw?.cancelledBookings ?? 0,
    rejectedBookings: raw?.rejectedBookings ?? 0,
    totalLandlordEarnings: raw?.totalLandlordEarnings ?? 0,
    totalLandlordRefunded: raw?.totalLandlordRefunded ?? 0,
  };

  const occupancyRate = stats.totalRooms
    ? Math.round((stats.bookedRooms / stats.totalRooms) * 100)
    : 0;

  const bookingApprovalRate = stats.totalBookings
    ? Math.round((stats.approvedBookings / stats.totalBookings) * 100)
    : 0;

  const grossEarnings =
    stats.totalLandlordEarnings + stats.totalLandlordRefunded;
  const netRetentionPct =
    grossEarnings > 0
      ? Math.round((stats.totalLandlordEarnings / grossEarnings) * 100)
      : 100;

  const chartViews: TrendSeriesView[] = [
    {
      key: "inventory",
      label: "Room & Booking Flow",
      primaryName: "Active / Approved",
      secondaryName: "Total / Pending",
      points: [
        {
          label: "Properties",
          primary: stats.totalProperties,
          secondary: stats.totalRooms,
        },
        {
          label: "Occupied",
          primary: stats.bookedRooms,
          secondary: stats.availableRooms,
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
      ],
    },
    {
      key: "revenue",
      label: "Earnings Summary",
      primaryName: "Net Earnings",
      secondaryName: "Refunded",
      valuePrefix: "৳ ",
      points: [
        {
          label: "Gross",
          primary: grossEarnings,
          secondary: stats.totalLandlordRefunded,
        },
        {
          label: "Net",
          primary: stats.totalLandlordEarnings,
          secondary: stats.totalLandlordRefunded,
        },
        {
          label: "Retained",
          primary: stats.totalLandlordEarnings,
          secondary: Math.max(0, grossEarnings - stats.totalLandlordEarnings),
        },
      ],
    },
  ];

  const donutSegments = [
    {
      label: "Approved",
      value: stats.approvedBookings,
      color: "#1C6440",
    },
    {
      label: "Pending",
      value: stats.pendingBookings,
      color: "#EBAF3E",
    },
    {
      label: "Available Rooms",
      value: stats.availableRooms,
      color: "#5E99D1",
    },
    {
      label: "Cancelled",
      value: stats.cancelledBookings + stats.rejectedBookings,
      color: "#DF6153",
    },
  ];

  return (
    <div className="space-y-5">
      <AnalyticsHeader
        fallbackName="Landlord"
        description="Monitor real-time room occupancy, tenant booking requests, and rental property earnings."
        gauges={[
          {
            label: "Room Occupancy",
            percentage: occupancyRate,
            ringColor: "#F4DAD5",
          },
          {
            label: "Booking Approval",
            percentage: bookingApprovalRate,
            ringColor: "#EBAF3E",
          },
        ]}
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
        primaryAction={{
          label: "Create Property",
          href: "/landlord/create-property",
          icon: PlusCircle,
        }}
        alertBadge={
          stats.pendingBookings > 0
            ? {
                label: `${stats.pendingBookings} Pending Inquiry`,
                href: "/landlord/create-property/rooms",
              }
            : undefined
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Listed Properties"
          value={stats.totalProperties.toLocaleString()}
          subLabel={`${stats.totalRooms} total rooms managed`}
          subTone="positive"
          icon={ArrowUpRight}
          tone="green"
          visual="sparkline"
          sparklinePoints={[
            Math.max(1, Math.round(stats.totalProperties * 0.4)),
            Math.max(2, Math.round(stats.totalProperties * 0.6)),
            Math.max(2, Math.round(stats.totalProperties * 0.55)),
            Math.max(3, Math.round(stats.totalProperties * 0.85)),
            Math.max(3, Math.round(stats.totalProperties * 0.8)),
            Math.max(4, stats.totalProperties),
          ]}
          href="/landlord/create-property"
        />

        <StatCard
          title="Occupied Rooms"
          value={`${stats.bookedRooms} / ${stats.totalRooms}`}
          subLabel={`${stats.availableRooms} rooms available now`}
          subTone="negative"
          icon={ArrowDownRight}
          tone="coral"
          visual="sparkline"
          sparklinePoints={[
            Math.max(2, stats.totalRooms),
            Math.max(2, stats.availableRooms + stats.bookedRooms),
            Math.max(1, stats.bookedRooms + 1),
            Math.max(1, stats.availableRooms),
            Math.max(1, stats.bookedRooms),
          ]}
          href="/landlord/create-property/rooms"
        />

        <StatCard
          title="Pending Inquiries"
          value={stats.pendingBookings.toLocaleString()}
          subLabel={`${stats.totalBookings} total requests`}
          subTone="neutral"
          icon={DoorOpen}
          tone="blue"
          visual="bars"
          barValues={[
            stats.approvedBookings || 2,
            stats.pendingBookings || 1,
            stats.totalRooms || 4,
            stats.cancelledBookings || 1,
            stats.availableRooms || 2,
          ]}
          href="/landlord/create-property/rooms"
        />

        <StatCard
          title="Net Earnings"
          value={`৳ ${stats.totalLandlordEarnings.toLocaleString()}`}
          subLabel={`${netRetentionPct}% net · ৳ ${stats.totalLandlordRefunded.toLocaleString()} refunded`}
          subTone="positive"
          icon={TrendingUp}
          tone="amber"
          visual="sparkline"
          sparklinePoints={[
            Math.max(10, Math.round(stats.totalLandlordEarnings * 0.35)),
            Math.max(14, Math.round(stats.totalLandlordEarnings * 0.5)),
            Math.max(12, Math.round(stats.totalLandlordEarnings * 0.45)),
            Math.max(18, Math.round(stats.totalLandlordEarnings * 0.72)),
            Math.max(16, Math.round(stats.totalLandlordEarnings * 0.68)),
            Math.max(24, stats.totalLandlordEarnings),
          ]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <TrendAreaChartCard
            title="Property Occupancy & Booking Flow"
            views={chartViews}
          />
        </div>
        <div className="lg:col-span-5">
          <DonutBreakdownCard
            title="Room & Inquiry Breakdown"
            segments={donutSegments}
            emptyLabel="No rooms or bookings yet"
          />
        </div>
      </div>
    </div>
  );
}
