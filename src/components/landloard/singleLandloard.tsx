"use client";

import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BedDouble,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DoorOpen,
  Home,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserCheck,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useGetSingleLandlord } from "@/hooks";
import type { Landlord, Property } from "@/types/landloard.type";

interface SingleLandlordProps {
  id: string;
}

const formatDate = (date?: string | Date | null) => {
  if (!date) return "";
  const d = new Date(date);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
};

export default function SingleLandlord({ id }: SingleLandlordProps) {
  const { data, isPending: isLoading, isError } = useGetSingleLandlord(id);

  const landlord: Landlord | undefined = data?.data;

  // Loading Skeleton
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse space-y-8">
        <div className="h-5 w-40 bg-[#EBE5D8] rounded-md" />
        <div className="h-56 rounded-2xl sm:rounded-3xl bg-[#1C6440]/15" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-24 bg-white border border-[#EBE5D8] rounded-2xl" />
          <div className="h-24 bg-white border border-[#EBE5D8] rounded-2xl" />
          <div className="h-24 bg-white border border-[#EBE5D8] rounded-2xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-72 bg-white border border-[#EBE5D8] rounded-2xl" />
          <div className="h-72 bg-white border border-[#EBE5D8] rounded-2xl" />
        </div>
      </div>
    );
  }

  // Error State
  if (isError || !landlord) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-10 text-center space-y-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-14 rounded-2xl bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center mx-auto">
            <XCircle className="size-7" />
          </div>
          <h2 className="text-xl font-bold text-[#141D18]">
            Landlord Not Found
          </h2>
          <p className="text-sm text-[#6B7280]">
            The requested landlord profile could not be found or has been
            removed.
          </p>
          <div className="pt-2">
            <Link
              href="/landloard"
              className="inline-flex items-center gap-2 text-sm font-semibold bg-[#1C6440] hover:bg-[#165134] text-white rounded-xl px-5 py-2.5 transition-colors"
            >
              <ArrowLeft className="size-4" /> Back to Landlords
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const properties: Property[] = landlord.properties || [];
  const availablePropertiesCount = properties.filter(
    (p) => p.isAvailable,
  ).length;
  const totalRoomsCount = properties.reduce(
    (sum, p) => sum + (p.totalRooms || 0),
    0,
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-8">
      {/* Back Navigation */}
      <Link
        href="/landloard"
        className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold text-[#1C6440] hover:text-[#165134] transition-colors group"
      >
        <ArrowLeft className="size-4 group-hover:-translate-x-1 transition-transform" />
        <span>Back to All Landlords</span>
      </Link>

      {/* Dashboard-Style Dark Green Landlord Profile Hero */}
      <section
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-6 sm:p-9 text-white shadow-[0_12px_36px_rgba(28,100,64,0.18)]"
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

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <div className="relative w-22 h-22 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-white/15 flex items-center justify-center font-bold text-[#FBE9C4] uppercase text-3xl border-2 border-white/25 shadow-md shrink-0">
              {landlord.user?.imageUrl ? (
                <Image
                  src={landlord.user.imageUrl}
                  alt={landlord.name || "Landlord"}
                  fill
                  className="object-cover"
                />
              ) : (
                landlord.name?.charAt(0) || "L"
              )}
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                {landlord.verificationStatus === "APPROVED" ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-[#DCEFE0] text-[#1C6440]">
                    <CheckCircle2 className="size-3.5" /> Approved Landlord
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-[#FBE9C4] text-[#B87D14]">
                    <Clock className="size-3.5" /> Verification Pending
                  </span>
                )}

                {landlord.user?.status === "ACTIVE" && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/15 text-[#DCEAF8] border border-white/15">
                    <UserCheck className="size-3.5" /> Active Account
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white capitalize">
                {landlord.name}
              </h1>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-1.5 text-xs text-white/80">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-[#EBAF3E]" />
                  Member since {formatDate(landlord.createdAt)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-[#DCEFE0]" />
                  NID/Passport:{" "}
                  <span className="font-mono text-white">
                    {landlord.nidOrPassportNumber}
                  </span>
                </span>
                {landlord.reviewedAt && (
                  <span className="inline-flex items-center gap-1.5">
                    <BadgeCheck className="size-3.5 text-[#FBE9C4]" />
                    Reviewed {formatDate(landlord.reviewedAt)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right Glass Summary Metrics */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 backdrop-blur-[2px] min-w-[140px]">
              <p className="text-xs text-white/75">Properties</p>
              <p className="text-2xl font-bold text-white tabular-nums mt-0.5">
                {properties.length}
              </p>
              <p className="text-[11px] text-[#DCEFE0] mt-0.5">
                {availablePropertiesCount} Available
              </p>
            </div>
            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 backdrop-blur-[2px] min-w-[140px]">
              <p className="text-xs text-white/75">Total Rooms</p>
              <p className="text-2xl font-bold text-[#FBE9C4] tabular-nums mt-0.5">
                {totalRoomsCount}
              </p>
              <p className="text-[11px] text-white/75 mt-0.5">
                Across listings
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Info KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center gap-3.5 p-5 rounded-2xl bg-white border border-[#EBE5D8] shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-11 rounded-xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center shrink-0">
            <Mail className="size-5" />
          </div>
          <div className="min-w-0">
            <span className="text-xs text-[#6B7280] font-medium block">
              Email Address
            </span>
            <span className="text-sm font-bold text-[#141D18] truncate block">
              {landlord.email}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-5 rounded-2xl bg-white border border-[#EBE5D8] shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-11 rounded-xl bg-[#DCEAF8] text-[#5E99D1] flex items-center justify-center shrink-0">
            <Phone className="size-5" />
          </div>
          <div className="min-w-0">
            <span className="text-xs text-[#6B7280] font-medium block">
              Contact Number
            </span>
            <span className="text-sm font-bold text-[#141D18] truncate block">
              {landlord.contactNumber || "N/A"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-5 rounded-2xl bg-white border border-[#EBE5D8] shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-11 rounded-xl bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center shrink-0">
            <MapPin className="size-5" />
          </div>
          <div className="min-w-0">
            <span className="text-xs text-[#6B7280] font-medium block">
              Location / Address
            </span>
            <span className="text-sm font-bold text-[#141D18] truncate block">
              {landlord.address || "N/A"}
            </span>
          </div>
        </div>
      </div>

      {/* Managed Properties Section */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold uppercase tracking-wider text-[#1C6440]">
              <Home className="size-4" />
              <span>Portfolio</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141D18]">
              Managed Properties ({properties.length})
            </h2>
            <p className="text-xs md:text-sm text-[#6B7280]">
              All rental listings owned and managed directly by {landlord.name}.
            </p>
          </div>
        </div>

        {properties.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#EBE5D8] bg-white p-14 text-center flex flex-col items-center justify-center space-y-3 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
            <div className="size-14 rounded-2xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center">
              <Building2 className="size-7" />
            </div>
            <h3 className="text-base font-bold text-[#141D18]">
              No properties listed yet
            </h3>
            <p className="text-xs md:text-sm text-[#6B7280] max-w-sm">
              This landlord currently has no active rental properties published
              on the platform.
            </p>
            <Link
              href="/properties"
              className="mt-2 inline-flex items-center gap-2 text-xs md:text-sm font-semibold bg-[#1C6440] hover:bg-[#165134] text-white px-5 py-2.5 rounded-xl transition-colors"
            >
              <span>Browse All Properties</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {properties.map((property) => (
              <div
                key={property.id}
                className="group rounded-2xl border border-[#EBE5D8] overflow-hidden bg-white shadow-[0_2px_10px_rgba(28,100,64,0.03)] hover:shadow-[0_10px_24px_rgba(28,100,64,0.08)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* Image Thumbnail */}
                  <Link
                    href={`/properties/${property.id}`}
                    className="block relative h-56 w-full bg-[#FAF7F0] overflow-hidden"
                  >
                    {property.imageUrl?.[0] ? (
                      <Image
                        src={property.imageUrl[0]}
                        alt={property.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-[#1C6440]/40 bg-[#DCEFE0]/40">
                        <Building2 className="size-10" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141D18]/55 via-transparent to-[#141D18]/15 pointer-events-none" />
                    <div className="absolute top-3 right-3 bg-[#141D18]/80 text-white backdrop-blur-xs px-3 py-1 rounded-full text-xs font-bold tabular-nums">
                      ৳{property.rentPrice.toLocaleString()} / mo
                    </div>
                    {property.isAvailable ? (
                      <div className="absolute top-3 left-3 bg-[#DCEFE0] text-[#1C6440] px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-xs">
                        Available
                      </div>
                    ) : (
                      <div className="absolute top-3 left-3 bg-[#F4DAD5] text-[#DF6153] px-2.5 py-0.5 rounded-full text-xs font-semibold shadow-xs">
                        Rented
                      </div>
                    )}
                  </Link>

                  {/* Details */}
                  <div className="p-6 space-y-3.5">
                    <div>
                      <Link href={`/properties/${property.id}`}>
                        <h3 className="font-bold text-lg text-[#141D18] group-hover:text-[#1C6440] transition-colors line-clamp-1">
                          {property.title}
                        </h3>
                      </Link>
                      <p className="text-xs md:text-sm text-[#6B7280] flex items-center gap-1.5 mt-1">
                        <MapPin className="size-3.5 shrink-0 text-[#DF6153]" />
                        <span className="truncate">
                          {property.address}, {property.city}
                        </span>
                      </p>
                    </div>

                    <p className="text-xs md:text-sm text-[#4B5563] line-clamp-2 leading-relaxed">
                      {property.description}
                    </p>

                    <div className="flex items-center gap-3 text-xs font-semibold text-[#141D18] pt-2 border-t border-[#F0ECE3]">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#DCEAF8]/70 text-[#427AB1]">
                        <BedDouble className="size-3.5" />
                        {property.totalRooms} Rooms
                      </span>
                      <span className="text-[#6B7280] font-medium">
                        {property.imageUrl?.length || 0} Photos
                      </span>
                    </div>

                    {property.amenities && property.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {property.amenities.slice(0, 4).map((item) => (
                          <span
                            key={item}
                            className="text-xs px-2.5 py-0.5 rounded-full bg-[#FAF7F0] border border-[#EBE5D8] text-[#4B5563] font-medium"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-5 pt-4 border-t border-[#F0ECE3] flex items-center gap-2.5">
                  <Link
                    href={`/properties/${property.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white py-2.5 px-4 text-xs md:text-sm font-semibold transition-colors"
                  >
                    <span>View Property</span>
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href={`/properties/rooms?propertyId=${property.id}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#EBE5D8] bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 text-[#1C6440] py-2.5 px-4 text-xs md:text-sm font-semibold transition-colors"
                  >
                    <DoorOpen className="size-4" />
                    <span>Rooms</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
