"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  Check,
  DoorOpen,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useGetPropertyRoom, useGetSingleProperty } from "@/hooks";
import { cn } from "@/lib/utils";
import type { Property } from "@/types/property.type";
import type { Room } from "@/types/room.type";

export default function PropertyByRoom() {
  const searchParams = useSearchParams();
  const propertyId =
    searchParams.get("propertyId") || searchParams.get("id") || "";

  const {
    data: roomResponse,
    isLoading: isRoomLoading,
    isError: isRoomError,
    refetch,
  } = useGetPropertyRoom(propertyId);

  const { data: propResponse, isLoading: isPropLoading } =
    useGetSingleProperty(propertyId);

  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const responseData = roomResponse?.data;
  let parsedRooms: Room[] = [];
  let propertyFromRoom: Property | undefined;

  if (Array.isArray(responseData)) {
    parsedRooms = responseData;
  } else if (responseData && typeof responseData === "object") {
    if (Array.isArray(responseData.rooms)) {
      parsedRooms = responseData.rooms;
    }
    propertyFromRoom = responseData.property || responseData;
  }

  const property: Property | undefined = propertyFromRoom?.title
    ? propertyFromRoom
    : propResponse?.data;

  if (
    parsedRooms.length === 0 &&
    property?.rooms &&
    Array.isArray(property.rooms)
  ) {
    parsedRooms = property.rooms;
  }

  const isLoading = isRoomLoading && isPropLoading;
  const isError = isRoomError && !property;

  const landlord = property?.landlord;
  const landlordUser = landlord?.user;
  const landlordName =
    landlord?.name || landlordUser?.name || "Verified Landlord";
  const landlordAvatar = landlordUser?.imageUrl;
  const thumbnail = property?.imageUrl?.[0];

  // No property ID provided
  if (!propertyId) {
    return (
      <div className="min-h-screen bg-[#FAF7F0] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-2xl border border-[#EBE5D8] bg-white p-10 text-center space-y-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-14 rounded-2xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center mx-auto">
            <Building2 className="size-7" />
          </div>
          <h2 className="text-xl font-bold text-[#141D18]">
            No Property Selected
          </h2>
          <p className="text-xs md:text-sm text-[#6B7280]">
            Please select a property from the listings to view its available
            rooms.
          </p>
          <div className="pt-2">
            <Link
              href="/properties"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-xs md:text-sm font-semibold transition-colors"
            >
              Browse All Properties
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Skeleton loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF7F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-pulse">
          <div className="h-5 w-44 bg-[#EBE5D8] rounded-md" />
          <div className="h-40 bg-[#1C6440]/15 rounded-2xl sm:rounded-3xl w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-64 bg-white border border-[#EBE5D8] rounded-2xl"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="min-h-screen bg-[#FAF7F0] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-2xl border border-[#EBE5D8] bg-white p-10 text-center space-y-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-14 rounded-2xl bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center mx-auto">
            <AlertCircle className="size-7" />
          </div>
          <h2 className="text-xl font-bold text-[#141D18]">
            Failed to Load Rooms
          </h2>
          <p className="text-xs md:text-sm text-[#6B7280]">
            There was an issue fetching the rooms for this property. Please try
            again.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="rounded-xl border-[#EBE5D8] text-[#1C6440] hover:bg-[#DCEFE0]/60 cursor-pointer"
            >
              Try Again
            </Button>
            <Link
              href={`/properties/${propertyId}`}
              className="inline-flex items-center px-4 py-2 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-xs md:text-sm font-semibold transition-colors"
            >
              Back to Property Details
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const availableCount = parsedRooms.filter(
    (r) => r.status === "AVAILABLE" || !r.status || r.status === "available",
  ).length;

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#141D18] pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Top Back Navigation Breadcrumb */}
        <div className="flex items-center justify-between gap-4">
          <Link
            href={`/properties/${propertyId}`}
            className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold text-[#1C6440] hover:text-[#165134] transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Property Details</span>
          </Link>

          <Link
            href="/properties"
            className="text-xs md:text-sm font-medium text-[#6B7280] hover:text-[#1C6440] transition-colors"
          >
            All Properties
          </Link>
        </div>

        {/* Dashboard-Style Dark Forest Green Property Overview Banner */}
        {property && (
          <section
            className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white shadow-[0_12px_36px_rgba(28,100,64,0.18)]"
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
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 min-w-0">
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-white/20 bg-white/10 shrink-0 shadow-md">
                  {thumbnail ? (
                    <Image
                      src={thumbnail}
                      alt={property.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#DCEFE0]">
                      <Building2 className="w-8 h-8" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-[#FBE9C4] border border-white/15">
                      <Building2 className="w-3 h-3 text-[#EBAF3E]" />
                      {property.city}
                    </span>

                    <span
                      className={cn(
                        "text-xs font-semibold px-2.5 py-0.5 rounded-full",
                        property.isAvailable
                          ? "bg-[#DCEFE0] text-[#1C6440]"
                          : "bg-[#F4DAD5] text-[#DF6153]",
                      )}
                    >
                      {property.isAvailable ? "Property Available" : "Booked"}
                    </span>
                  </div>

                  <h1
                    className="text-xl sm:text-3xl font-bold tracking-tight text-white line-clamp-1"
                    title={property.title}
                  >
                    {property.title}
                  </h1>

                  <div className="flex items-center gap-1.5 text-xs md:text-sm text-white/80">
                    <MapPin className="w-4 h-4 text-[#EBAF3E] shrink-0" />
                    <span className="truncate">
                      {property.address}, {property.city}
                    </span>
                  </div>
                </div>
              </div>

              {/* Glass Metrics */}
              <div className="grid grid-cols-2 gap-3 shrink-0">
                <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 backdrop-blur-[2px] min-w-[145px]">
                  <p className="text-xs text-white/75">Full Property Rent</p>
                  <p className="text-xl sm:text-2xl font-bold text-[#FBE9C4] tabular-nums mt-0.5">
                    ৳{property.rentPrice?.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-white/70">BDT / month</p>
                </div>

                <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 backdrop-blur-[2px] min-w-[145px]">
                  <p className="text-xs text-white/75">Listed Rooms</p>
                  <p className="text-xl sm:text-2xl font-bold text-white tabular-nums mt-0.5">
                    {parsedRooms.length || property.totalRooms}
                  </p>
                  <p className="text-[11px] text-[#DCEFE0]">
                    {availableCount} Available now
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Section Heading & Room Count */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold uppercase tracking-wider text-[#1C6440]">
              <DoorOpen className="size-4" />
              <span>Unit Breakdown</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141D18]">
              Available Property Rooms
            </h2>
            <p className="text-xs md:text-sm text-[#6B7280]">
              Select or inquire about individual rooms with dedicated monthly
              rates and seat capacities.
            </p>
          </div>

          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#DCEFE0] text-[#1C6440] text-xs font-semibold self-start sm:self-auto">
            {parsedRooms.length}{" "}
            {parsedRooms.length === 1 ? "Room Listed" : "Rooms Listed"}
          </span>
        </div>

        {/* Rooms Card Grid */}
        {parsedRooms.length === 0 ? (
          <div className="p-12 sm:p-16 rounded-2xl border border-[#EBE5D8] bg-white text-center space-y-4 max-w-md mx-auto shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
            <div className="size-14 rounded-2xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center mx-auto">
              <DoorOpen className="size-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#141D18]">
                No Individual Rooms Listed Yet
              </h3>
              <p className="text-xs md:text-sm text-[#6B7280] leading-relaxed">
                The landlord has not listed separate room breakdowns for this
                property yet, or they may be currently occupied.
              </p>
            </div>
            <div className="pt-2 flex justify-center">
              <Link
                href={`/properties/${propertyId}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-xs md:text-sm font-semibold transition-colors"
              >
                Back to Property Details
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {parsedRooms.map((room, idx) => {
              const isAvailable =
                room.status === "AVAILABLE" ||
                !room.status ||
                room.status === "available";

              const seats = room.availableSeats || room.capacity || 1;

              return (
                <div
                  key={room.id || idx}
                  className="group rounded-2xl border border-[#EBE5D8] bg-white p-6 shadow-[0_2px_10px_rgba(28,100,64,0.03)] hover:shadow-[0_10px_24px_rgba(28,100,64,0.08)] hover:-translate-y-0.5 hover:border-[#D6CFC0] transition-all duration-200 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    {/* Top: Room Number & Status */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <Link
                          href={`/room/${room.id}`}
                          className="size-10 rounded-xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform"
                        >
                          <DoorOpen className="size-5" />
                        </Link>
                        <div className="min-w-0">
                          <Link href={`/room/${room.id}`}>
                            <h3 className="font-bold text-base text-[#141D18] group-hover:text-[#1C6440] transition-colors line-clamp-1">
                              Room {room.roomNumber || idx + 1}
                            </h3>
                          </Link>
                          <p className="text-xs text-[#6B7280] font-mono">
                            Unit:{" "}
                            {room.roomNumber
                              ? `RM-${room.roomNumber}`
                              : `#${idx + 1}`}
                          </p>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "text-xs font-semibold px-2.5 py-0.5 rounded-full shrink-0",
                          isAvailable
                            ? "bg-[#DCEFE0] text-[#1C6440]"
                            : "bg-[#F4DAD5] text-[#DF6153]",
                        )}
                      >
                        {isAvailable ? "Available" : "Booked"}
                      </span>
                    </div>

                    {/* Rent Price Box */}
                    <div className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8] flex items-baseline justify-between">
                      <span className="text-xs text-[#6B7280] font-medium">
                        Monthly Rent
                      </span>
                      <div className="text-right">
                        <span className="text-xl font-bold text-[#1C6440] tabular-nums">
                          ৳
                          {room.rentAmount
                            ? room.rentAmount.toLocaleString()
                            : "Contact"}
                        </span>
                        <span className="text-xs text-[#6B7280]"> / mo</span>
                      </div>
                    </div>

                    {/* Room Specs */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="p-3 rounded-xl border border-[#EBE5D8] bg-white flex items-center gap-2.5">
                        <span className="size-8 rounded-lg bg-[#DCEAF8] text-[#5E99D1] flex items-center justify-center shrink-0">
                          <Users className="size-4" />
                        </span>
                        <div>
                          <p className="text-[11px] text-[#6B7280]">Capacity</p>
                          <p className="text-xs font-bold text-[#141D18]">
                            {seats} {seats === 1 ? "Seat" : "Seats"}
                          </p>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl border border-[#EBE5D8] bg-white flex items-center gap-2.5">
                        <span className="size-8 rounded-lg bg-[#FBE9C4] text-[#B87D14] flex items-center justify-center shrink-0">
                          <BedDouble className="size-4" />
                        </span>
                        <div>
                          <p className="text-[11px] text-[#6B7280]">Type</p>
                          <p className="text-xs font-bold text-[#141D18] truncate">
                            {seats > 1 ? "Shared" : "Private"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Features chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {["Well-lit", "Wi-Fi Access", "24/7 Security"].map(
                        (feat) => (
                          <span
                            key={feat}
                            className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-[#FAF7F0] border border-[#EBE5D8] text-[#4B5563] font-medium"
                          >
                            <Check className="size-3 text-[#1C6440]" />
                            {feat}
                          </span>
                        ),
                      )}
                    </div>
                  </div>

                  {/* Bottom Action Buttons */}
                  <div className="pt-4 border-t border-[#F0ECE3] flex items-center gap-2.5">
                    <Link
                      href={`/room/${room.id}`}
                      className="flex-1 h-10 text-xs md:text-sm font-semibold rounded-xl gap-1.5 justify-center flex items-center bg-[#1C6440] hover:bg-[#165134] text-white transition-colors"
                    >
                      <span>View &amp; Book</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedRoom(room)}
                      className="h-10 px-3.5 text-xs md:text-sm font-semibold rounded-xl gap-1.5 border-[#EBE5D8] bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 text-[#1C6440] hover:text-[#1C6440] cursor-pointer"
                      title="Contact Landlord"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Inquire</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Overview Banner */}
        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#EBE5D8] shadow-[0_2px_10px_rgba(28,100,64,0.03)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h3 className="text-sm sm:text-base font-bold text-[#141D18]">
              Interested in the entire building or building amenities?
            </h3>
            <p className="text-xs md:text-sm text-[#6B7280] mt-0.5">
              Review full property photos, description, and verified landlord
              details.
            </p>
          </div>
          <Link
            href={`/properties/${propertyId}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EBE5D8] bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 text-[#1C6440] px-4 py-2.5 text-xs md:text-sm font-semibold transition-colors shrink-0"
          >
            <span>View Full Property Overview</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Room Inquiry & Landlord Contact Modal */}
      {selectedRoom && (
        <Dialog
          open={!!selectedRoom}
          onOpenChange={(open) => !open && setSelectedRoom(null)}
        >
          <DialogContent className="w-full sm:max-w-md p-0 overflow-hidden rounded-2xl border border-[#EBE5D8] bg-white">
            <div
              className="p-6 text-white space-y-1.5"
              style={{
                background:
                  "linear-gradient(135deg, #1C6440 0%, #165134 55%, #207048 100%)",
              }}
            >
              <DialogHeader className="text-left space-y-1">
                <div className="flex items-center gap-1.5 text-[#FBE9C4] font-semibold text-xs tracking-wider uppercase">
                  <DoorOpen className="h-4 w-4" />
                  Room Inquiry
                </div>
                <DialogTitle className="text-lg font-bold text-white">
                  Inquire About Room {selectedRoom.roomNumber}
                </DialogTitle>
                <DialogDescription className="text-xs text-white/80">
                  Contact the landlord directly to schedule a visit or reserve
                  this room.
                </DialogDescription>
              </DialogHeader>
            </div>

            <div className="p-6 space-y-5">
              {/* Room Summary Card inside Modal */}
              <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#141D18] flex items-center gap-1.5">
                    <DoorOpen className="w-4 h-4 text-[#1C6440]" />
                    Room {selectedRoom.roomNumber}
                  </span>
                  <span className="text-sm font-bold text-[#1C6440] tabular-nums">
                    ৳
                    {selectedRoom.rentAmount
                      ? selectedRoom.rentAmount.toLocaleString()
                      : "N/A"}{" "}
                    / mo
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-[#6B7280] border-t border-[#EBE5D8] pt-2">
                  <span>Available Seats:</span>
                  <span className="font-semibold text-[#141D18]">
                    {selectedRoom.availableSeats || selectedRoom.capacity || 1}{" "}
                    Persons
                  </span>
                </div>

                {property?.title && (
                  <div className="text-xs text-[#6B7280] truncate border-t border-[#EBE5D8] pt-2">
                    <span className="font-medium text-[#141D18]">
                      Property:{" "}
                    </span>
                    <span>{property.title}</span>
                  </div>
                )}
              </div>

              {/* Landlord Contact Info */}
              <div className="space-y-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  Landlord Contact
                </p>

                <div className="flex items-center gap-3">
                  <Avatar className="h-11 w-11 border border-[#EBE5D8]">
                    {landlordAvatar && <AvatarImage src={landlordAvatar} />}
                    <AvatarFallback className="font-bold text-xs bg-[#DCEFE0] text-[#1C6440]">
                      {landlordName.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p className="text-sm font-bold text-[#141D18] truncate">
                        {landlordName}
                      </p>
                      <ShieldCheck className="w-3.5 h-3.5 text-[#1C6440] shrink-0" />
                    </div>
                    <p className="text-xs text-[#6B7280] truncate">
                      {landlord?.address ||
                        property?.city ||
                        "Verified Landlord"}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  {landlord?.contactNumber ? (
                    <a
                      href={`tel:${landlord.contactNumber}`}
                      className="w-full h-10 text-xs md:text-sm font-semibold rounded-xl gap-2 justify-center flex items-center bg-[#1C6440] hover:bg-[#165134] text-white transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      <span>Call Landlord ({landlord.contactNumber})</span>
                    </a>
                  ) : (
                    <p className="text-xs text-[#6B7280] italic text-center">
                      Phone contact not provided by landlord.
                    </p>
                  )}

                  {landlord?.email && (
                    <a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                        landlord.email,
                      )}&su=${encodeURIComponent(
                        `Inquiry for Room ${selectedRoom.roomNumber} - ${property?.title || ""}`,
                      )}&body=${encodeURIComponent(
                        `Hello ${landlordName}, I am interested in renting Room ${selectedRoom.roomNumber} at ${property?.title || ""}.`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-10 text-xs md:text-sm font-semibold rounded-xl gap-2 justify-center flex items-center border border-[#EBE5D8] bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 text-[#1C6440] transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Send Email Inquiry</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
