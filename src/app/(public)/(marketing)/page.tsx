"use client";

import {
  ArrowRight,
  BedDouble,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  DoorOpen,
  Home,
  Mail,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type React from "react";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetAllRooms } from "@/hooks/room.hook";
import { cn } from "@/lib/utils";
import type { Room } from "@/types/room.type";

function HeroHighlightRing({
  label,
  sublabel,
  ringColor,
  percent,
  displayText,
}: {
  label: string;
  sublabel: string;
  ringColor: string;
  percent: number;
  displayText: string;
}) {
  const size = 66;
  const strokeWidth = 5.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 backdrop-blur-[2px]">
      <div className="space-y-0.5">
        <div className="text-xs md:text-sm font-semibold text-white">
          {label}
        </div>
        <div className="text-xs md:text-sm text-white/75">{sublabel}</div>
      </div>
      <div className="relative flex items-center justify-center shrink-0">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`${label}: ${displayText}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.16)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-sm font-bold text-white tabular-nums">
          {displayText}
        </span>
      </div>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const adminEmail = "milonmondolmd33@gmail.com";

  // Fetch available rooms from the real API
  const { data: roomsData, isLoading: isRoomsLoading } = useGetAllRooms({
    limit: 6,
    status: "AVAILABLE",
  });

  const rooms: Room[] = Array.isArray(roomsData?.data)
    ? roomsData.data
    : Array.isArray((roomsData as { data?: { data?: Room[] } })?.data?.data)
      ? ((roomsData as { data?: { data?: Room[] } }).data?.data ?? [])
      : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(
        `/all-rooms?searchTerm=${encodeURIComponent(searchQuery.trim())}`,
      );
    } else {
      router.push("/all-rooms");
    }
  };

  const categories = [
    {
      title: "Single Private Rooms",
      desc: "Private quiet rooms with attached or shared bath",
      icon: DoorOpen,
      href: "/all-rooms",
      badge: "Private",
      badgeBg: "#DCEFE0",
      badgeText: "#1C6440",
      footerColor: "text-[#1C6440]",
    },
    {
      title: "Shared / Hostel Beds",
      desc: "Economical seats for students and job holders",
      icon: Users,
      href: "/all-rooms",
      badge: "Shared",
      badgeBg: "#F4DAD5",
      badgeText: "#DF6153",
      footerColor: "text-[#DF6153]",
    },
    {
      title: "Full Family Apartments",
      desc: "Multi-room residential properties and flats",
      icon: Building2,
      href: "/properties",
      badge: "Apartment",
      badgeBg: "#DCEAF8",
      badgeText: "#5E99D1",
      footerColor: "text-[#427AB1]",
    },
    {
      title: "Studio & Sublet Units",
      desc: "Compact units with independent or semi-private access",
      icon: Home,
      href: "/all-rooms",
      badge: "Studio",
      badgeBg: "#FBE9C4",
      badgeText: "#EBAF3E",
      footerColor: "text-[#B87D14]",
    },
  ];

  const valueProps = [
    {
      title: "NID-Verified Landlords",
      desc: "Every property owner submits National ID credentials and ownership documentation before listing.",
      icon: ShieldCheck,
      iconBg: "#DCEFE0",
      iconColor: "#1C6440",
    },
    {
      title: "Seamless bKash Checkout",
      desc: "Pay your booking deposit or rent in seconds through Bangladesh's official bKash payment gateway.",
      icon: CreditCard,
      iconBg: "#FBE9C4",
      iconColor: "#EBAF3E",
    },
    {
      title: "Zero Broker Harassment",
      desc: "Connect directly with landlords without paying hefty commissions to unwanted middlemen or brokers.",
      icon: UserCheck,
      iconBg: "#DCEAF8",
      iconColor: "#5E99D1",
    },
    {
      title: "Instant Move-in Confirmation",
      desc: "Get digital booking confirmation, landlord phone numbers, and move-in coordination right after payment.",
      icon: CheckCircle2,
      iconBg: "#F4DAD5",
      iconColor: "#DF6153",
    },
  ];

  const steps = [
    {
      step: "01",
      title: "Browse & Compare",
      desc: "Search verified rooms and apartments by location, monthly budget, amenities, and available seats.",
      icon: Search,
      iconBg: "#DCEFE0",
      iconColor: "#1C6440",
    },
    {
      step: "02",
      title: "Reserve via bKash",
      desc: "Confirm your room reservation online with protected bKash payments and get an official receipt.",
      icon: CreditCard,
      iconBg: "#DCEAF8",
      iconColor: "#5E99D1",
    },
    {
      step: "03",
      title: "Inspect & Move In",
      desc: "Coordinate directly with the verified landlord, collect your keys, and settle into your new room.",
      icon: DoorOpen,
      iconBg: "#FBE9C4",
      iconColor: "#EBAF3E",
    },
  ];

  return (
    <div className="space-y-14 sm:space-y-20 pb-16 bg-[#FAF7F0]">
      {/* 1. Dashboard-Style Dark Green Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-6 sm:p-10 lg:p-12 text-white shadow-[0_12px_36px_rgba(28,100,64,0.18)]"
          style={{
            background:
              "linear-gradient(135deg, #1C6440 0%, #165134 55%, #207048 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full opacity-20"
            style={{
              background:
                "radial-gradient(circle, #DCEFE0 0%, transparent 70%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 left-1/3 size-96 rounded-full opacity-15"
            style={{
              background:
                "radial-gradient(circle, #EBAF3E 0%, transparent 72%)",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 text-[#DCEFE0] text-xs md:text-sm font-medium border border-white/15">
                <Sparkles className="size-4 text-[#EBAF3E]" />
                <span>Rental Housing &amp; Room Reservation Platform</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.14]">
                Find Your Ideal Room &amp;{" "}
                <span className="text-[#FBE9C4]">Rental Home</span> Without the
                Broker Hassle
              </h1>

              <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
                Connect directly with verified landlords. Explore clean private
                and shared rooms, pay securely via bKash, and move in with peace
                of mind.
              </p>

              {/* Floating White Search Widget */}
              <form
                onSubmit={handleSearchSubmit}
                className="mt-6 max-w-2xl p-2 rounded-2xl bg-white shadow-lg flex flex-col sm:flex-row items-center gap-2 border border-[#EBE5D8]"
              >
                <div className="relative w-full flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6B7280]" />
                  <Input
                    type="text"
                    placeholder="Search by city, property name, or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-11 pl-10 pr-4 rounded-xl border-none shadow-none text-sm text-[#141D18] placeholder:text-[#6B7280] bg-transparent focus-visible:ring-0"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-sm font-semibold gap-2 cursor-pointer shrink-0"
                >
                  <Search className="size-4" />
                  <span>Search Rooms</span>
                </Button>
              </form>

              {/* Highlights */}
              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs md:text-sm text-white/85">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="size-4 text-[#DCEFE0]" />
                  Verified Landlords
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="size-4 text-[#EBAF3E]" />
                  bKash Online Payment
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="size-4 text-[#DCEAF8]" />
                  Zero Brokerage Commission
                </span>
              </div>
            </div>

            {/* Right Glass Highlight Cards matching Dashboard Hero */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              <HeroHighlightRing
                label="Verified Listings"
                sublabel="NID-screened landlords"
                ringColor="#F4DAD5"
                percent={100}
                displayText="100%"
              />
              <HeroHighlightRing
                label="Available Now"
                sublabel="Ready-to-book rooms"
                ringColor="#EBAF3E"
                percent={
                  rooms.length > 0 ? Math.min(100, rooms.length * 16) : 85
                }
                displayText={isRoomsLoading ? "..." : `${rooms.length}+`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Browse By Category (Dashboard KPI-Style Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold uppercase tracking-wider text-[#1C6440]">
              <Building2 className="size-4" />
              <span>Rental Categories</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141D18]">
              Explore Living Spaces
            </h2>
          </div>
          <Link
            href="/all-rooms"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-1.5 font-semibold rounded-xl border-[#EBE5D8] bg-white hover:bg-[#DCEFE0]/50 text-[#1C6440] text-xs md:text-sm self-start sm:self-auto px-4 py-2 h-auto",
            )}
          >
            <span>View All Categories</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.title}
                href={cat.href}
                className="group rounded-2xl border border-[#EBE5D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)] hover:shadow-[0_8px_22px_rgba(28,100,64,0.08)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="size-10 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
                      style={{
                        backgroundColor: cat.badgeBg,
                        color: cat.badgeText,
                      }}
                    >
                      <Icon className="size-5" />
                    </div>
                    <span
                      className="text-xs md:text-sm font-semibold px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: cat.badgeBg,
                        color: cat.badgeText,
                      }}
                    >
                      {cat.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-[#141D18] group-hover:text-[#1C6440] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-xs md:text-sm text-[#6B7280] mt-1 line-clamp-2">
                      {cat.desc}
                    </p>
                  </div>
                </div>

                <div
                  className={cn(
                    "pt-4 mt-4 border-t border-[#F0ECE3] flex items-center justify-between text-xs md:text-sm font-semibold",
                    cat.footerColor,
                  )}
                >
                  <span>Browse Category</span>
                  <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Available Rooms (Live API Feed) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold uppercase tracking-wider text-[#1C6440]">
              <DoorOpen className="size-4" />
              <span>Available Rooms</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141D18]">
              Current Room Listings
            </h2>
            <p className="text-xs md:text-sm text-[#6B7280] max-w-xl">
              Live rental rooms listed by verified landlords. Click to view
              details and reserve.
            </p>
          </div>
          <Link
            href="/all-rooms"
            className={cn(
              buttonVariants({ size: "sm" }),
              "gap-1.5 font-semibold rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-xs md:text-sm self-start sm:self-auto px-4 py-2 h-auto",
            )}
          >
            <span>All Rooms Catalog</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {isRoomsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {["sk-1", "sk-2", "sk-3"].map((skKey) => (
              <div
                key={skKey}
                className="rounded-2xl border border-[#EBE5D8] bg-white p-4 space-y-3 animate-pulse"
              >
                <div className="h-48 w-full bg-[#FAF7F0] rounded-xl" />
                <div className="space-y-2">
                  <div className="h-4 w-3/4 bg-[#EBE5D8] rounded" />
                  <div className="h-3.5 w-1/2 bg-[#EBE5D8] rounded" />
                </div>
                <div className="h-10 w-full bg-[#DCEFE0]/60 rounded-xl" />
              </div>
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <div className="rounded-2xl border border-[#EBE5D8] bg-white p-12 text-center space-y-3 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
            <div className="size-12 rounded-2xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center mx-auto">
              <DoorOpen className="size-6" />
            </div>
            <h3 className="text-base font-bold text-[#141D18]">
              No rooms currently published
            </h3>
            <p className="text-xs md:text-sm text-[#6B7280] max-w-sm mx-auto">
              Landlords are updating their room catalogs. Browse all properties
              or apply as a landlord to list your rooms.
            </p>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <Link
                href="/properties"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-xs md:text-sm px-4 py-2 h-auto",
                )}
              >
                Browse Properties
              </Link>
              <Link
                href="/landloard-apply"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "rounded-xl border-[#EBE5D8] text-[#1C6440] hover:bg-[#DCEFE0]/50 text-xs md:text-sm px-4 py-2 h-auto",
                )}
              >
                Apply as Landlord
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.slice(0, 6).map((room) => {
              const property = room.property;
              const propertyImage =
                property?.imageUrl && property.imageUrl.length > 0
                  ? property.imageUrl[0]
                  : null;

              return (
                <div
                  key={room.id}
                  className="group rounded-2xl border border-[#EBE5D8] bg-white overflow-hidden shadow-[0_2px_10px_rgba(28,100,64,0.03)] hover:shadow-[0_10px_24px_rgba(28,100,64,0.08)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="relative h-48 w-full bg-[#FAF7F0] overflow-hidden">
                      {propertyImage ? (
                        <Image
                          src={propertyImage}
                          alt={property?.title || `Room ${room.roomNumber}`}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="size-full flex items-center justify-center text-[#1C6440]/40 bg-[#DCEFE0]/40">
                          <DoorOpen className="size-12" />
                        </div>
                      )}

                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-xs md:text-sm font-semibold bg-[#DCEFE0] text-[#1C6440] shadow-xs">
                          Available
                        </span>
                        {property?.city && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs md:text-sm font-medium bg-[#1A241E]/75 text-white backdrop-blur-xs">
                            {property.city}
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-3 left-3 bg-[#1A241E]/80 backdrop-blur-xs text-white text-xs md:text-sm px-2.5 py-1 rounded-lg font-semibold">
                        Room {room.roomNumber}
                      </div>
                    </div>

                    <div className="px-5 space-y-2">
                      <h3 className="font-bold text-base text-[#141D18] line-clamp-1 group-hover:text-[#1C6440] transition-colors">
                        {property?.title || `Room ${room.roomNumber}`}
                      </h3>

                      {property?.address && (
                        <p className="text-xs md:text-sm text-[#6B7280] flex items-center gap-1.5 truncate">
                          <MapPin className="size-3.5 shrink-0 text-[#DF6153]" />
                          <span className="truncate">{property.address}</span>
                        </p>
                      )}

                      <div className="pt-2 flex items-center justify-between text-xs md:text-sm">
                        <div className="flex items-center gap-1.5 text-[#6B7280]">
                          <BedDouble className="size-4 text-[#5E99D1]" />
                          <span>
                            {room.capacity
                              ? `${room.capacity} Person Capacity`
                              : "Standard Room"}
                          </span>
                        </div>

                        <div>
                          <span className="text-base font-bold text-[#1C6440]">
                            ৳ {room.rentAmount?.toLocaleString()}
                          </span>
                          <span className="text-xs md:text-sm text-[#6B7280]">
                            /mo
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-4 border-t border-[#F0ECE3] mt-4">
                    <Link
                      href={`/room/${room.id}`}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "w-full rounded-xl font-semibold justify-center gap-1.5 border-[#EBE5D8] text-[#1C6440] group-hover:bg-[#1C6440] group-hover:text-white group-hover:border-[#1C6440] text-xs md:text-sm py-2.5 h-auto transition-colors cursor-pointer",
                      )}
                    >
                      <span>View &amp; Book Room</span>
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs md:text-sm font-semibold uppercase tracking-wider text-[#1C6440]">
            Simple 3-Step Process
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#141D18]">
            How HousingManagement Works
          </h2>
          <p className="text-xs md:text-sm text-[#6B7280]">
            A transparent digital booking workflow from search to move-in.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((st) => {
            const Icon = st.icon;
            return (
              <div
                key={st.step}
                className="relative rounded-2xl border border-[#EBE5D8] bg-white p-7 space-y-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)]"
              >
                <div className="flex items-center justify-between">
                  <div
                    className="size-12 rounded-xl flex items-center justify-center font-bold"
                    style={{
                      backgroundColor: st.iconBg,
                      color: st.iconColor,
                    }}
                  >
                    <Icon className="size-6" />
                  </div>
                  <span className="text-2xl font-bold text-[#EBE5D8]">
                    {st.step}
                  </span>
                </div>

                <h3 className="font-bold text-lg text-[#141D18]">{st.title}</h3>

                <p className="text-xs md:text-sm text-[#6B7280] leading-relaxed">
                  {st.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs md:text-sm font-semibold uppercase tracking-wider text-[#1C6440]">
            Platform Benefits
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#141D18]">
            Why Use HousingManagement
          </h2>
          <p className="text-xs md:text-sm text-[#6B7280]">
            Designed to solve the challenges of urban rental living.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {valueProps.map((vp) => {
            const Icon = vp.icon;
            return (
              <div
                key={vp.title}
                className="rounded-2xl border border-[#EBE5D8] bg-white p-6 space-y-3.5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]"
              >
                <div
                  className="size-11 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: vp.iconBg,
                    color: vp.iconColor,
                  }}
                >
                  <Icon className="size-5" />
                </div>
                <h3 className="font-bold text-base text-[#141D18]">
                  {vp.title}
                </h3>
                <p className="text-xs md:text-sm text-[#6B7280] leading-relaxed">
                  {vp.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Landlord Onboarding & Final CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-8 sm:p-12 text-white shadow-[0_8px_28px_rgba(28,100,64,0.18)]"
          style={{
            background:
              "linear-gradient(135deg, #1C6440 0%, #165134 55%, #207048 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 size-72 rounded-full opacity-20"
            style={{
              background:
                "radial-gradient(circle, #DCEFE0 0%, transparent 70%)",
            }}
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBAF3E]/20 text-[#FBE9C4] text-xs md:text-sm font-semibold border border-[#EBAF3E]/35">
                <Building2 className="size-4 text-[#EBAF3E]" />
                <span>For Property Owners &amp; Landlords</span>
              </span>

              <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
                Have Vacant Rooms or Apartments? List on HousingManagement.
              </h2>

              <p className="text-xs md:text-sm text-white/80 leading-relaxed">
                List your properties on HousingManagement. Reach prospective
                tenants, manage room availability, and collect rental payments
                with full transparency.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/landloard-apply"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#EBAF3E] hover:bg-[#DF9E28] text-[#141D18] px-5 py-2.5 text-sm font-bold transition-colors"
                >
                  <ShieldCheck className="size-4" />
                  <span>Apply as a Verified Landlord</span>
                </Link>

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
                >
                  <span>Contact Administration</span>
                </Link>
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.08] border border-white/[0.12] p-6 space-y-4 lg:w-80 shrink-0 backdrop-blur-[2px]">
              <h3 className="text-base font-bold text-white">
                Ready to Find Your Next Rental Space?
              </h3>
              <p className="text-xs md:text-sm text-white/75 leading-relaxed">
                Browse active rooms and properties or contact {adminEmail}.
              </p>
              <div className="flex flex-col gap-2">
                <Link
                  href="/all-rooms"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#1C6440] hover:bg-[#DCEFE0] px-4 py-2.5 text-sm font-bold transition-colors"
                >
                  <DoorOpen className="size-4" />
                  <span>Explore All Rooms</span>
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-white px-4 py-2 text-xs md:text-sm font-medium transition-colors"
                >
                  <Mail className="size-4 text-[#FBE9C4]" />
                  <span>Contact Support</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
