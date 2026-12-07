"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  BedDouble,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  ExternalLink,
  Hash,
  ImageIcon,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import BookingDialog from "@/components/booking/booking-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useGetSingleRoom } from "@/hooks";
import { cn } from "@/lib/utils";
import type { Property } from "@/types/property.type";
import type { Room } from "@/types/room.type";

interface SingleRoomProps {
  id?: string;
}

export default function SingleRoom({ id: propId }: SingleRoomProps) {
  const params = useParams();
  const id = propId || (params?.id as string);

  const { data, isLoading, isError, refetch } = useGetSingleRoom(id);
  const room: Room | undefined = data?.data;
  const property: Property | undefined = room?.property;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);

  const images = property?.imageUrl || [];

  const roomId = room?.id;
  useEffect(() => {
    if (roomId) {
      setActiveImageIndex(0);
    }
  }, [roomId]);

  useEffect(() => {
    if (images.length <= 1) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setActiveImageIndex((prev) =>
          prev > 0 ? prev - 1 : images.length - 1,
        );
      } else if (e.key === "ArrowRight") {
        setActiveImageIndex((prev) =>
          prev < images.length - 1 ? prev + 1 : 0,
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [images.length]);

  const handlePrevImage = () => {
    if (images.length <= 1) return;
    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  };

  const handleNextImage = () => {
    if (images.length <= 1) return;
    setActiveImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.add({
        title: "Link Copied",
        description: "Room listing link copied to clipboard!",
        type: "success",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Loading Skeleton State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF7F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-pulse">
          <div className="h-5 w-44 bg-[#EBE5D8] rounded-md" />
          <div className="h-36 bg-[#1C6440]/15 rounded-2xl sm:rounded-3xl" />
          <div className="h-[360px] sm:h-[460px] bg-white border border-[#EBE5D8] rounded-2xl w-full" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-28 bg-white border border-[#EBE5D8] rounded-2xl" />
              <div className="h-44 bg-white border border-[#EBE5D8] rounded-2xl" />
            </div>
            <div className="h-80 bg-white border border-[#EBE5D8] rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  // Error / Not Found State
  if (isError || !room) {
    return (
      <div className="min-h-screen bg-[#FAF7F0] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-2xl border border-[#EBE5D8] bg-white p-10 text-center space-y-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-14 rounded-2xl bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center mx-auto">
            <AlertCircle className="size-7" />
          </div>
          <h2 className="text-xl font-bold text-[#141D18]">Room Not Found</h2>
          <p className="text-xs md:text-sm text-[#6B7280]">
            The room listing you are looking for may have been removed or is
            unavailable.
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
              href="/all-rooms"
              className="inline-flex items-center px-4 py-2 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-xs md:text-sm font-semibold transition-colors"
            >
              Browse Rooms
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const landlord = property?.landlord;
  const landlordUser = landlord?.user;
  const landlordName =
    landlord?.name || landlordUser?.name || "Verified Landlord";
  const landlordAvatar = landlordUser?.imageUrl;
  const currentImage = images[activeImageIndex] || images[0];

  const isRoomAvailable =
    room.status === "AVAILABLE" || !room.status || room.status === "available";

  const totalCapacity = room.capacity || 1;
  const availableSeatsCount =
    room.availableSeats !== undefined
      ? room.availableSeats
      : isRoomAvailable
        ? 1
        : 0;

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#141D18] pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Navigation Breadcrumb & Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs md:text-sm flex-wrap">
            {room.propertyId ? (
              <Link
                href={`/properties/rooms?propertyId=${room.propertyId}`}
                className="inline-flex items-center gap-1.5 font-semibold text-[#1C6440] hover:text-[#165134] transition-colors group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span>All Rooms in this Property</span>
              </Link>
            ) : (
              <Link
                href="/all-rooms"
                className="inline-flex items-center gap-1.5 font-semibold text-[#1C6440] hover:text-[#165134] transition-colors group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span>Back to All Rooms</span>
              </Link>
            )}

            {property && (
              <>
                <span className="text-[#EBE5D8]">•</span>
                <Link
                  href={`/properties/${room.propertyId}`}
                  className="text-[#6B7280] hover:text-[#1C6440] font-medium transition-colors truncate max-w-[220px]"
                >
                  {property.title}
                </Link>
              </>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="h-9 px-3.5 text-xs font-semibold gap-1.5 rounded-xl border-[#EBE5D8] bg-white hover:bg-[#DCEFE0]/60 text-[#1C6440] self-start sm:self-auto cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#1C6440]" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Room</span>
              </>
            )}
          </Button>
        </div>

        {/* Dashboard-Style Dark Forest Green Room Hero Header */}
        <section
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white shadow-[0_10px_30px_rgba(28,100,64,0.16)]"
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
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "text-xs font-semibold px-3 py-1 rounded-full",
                    isRoomAvailable
                      ? "bg-[#DCEFE0] text-[#1C6440]"
                      : "bg-[#F4DAD5] text-[#DF6153]",
                  )}
                >
                  {isRoomAvailable ? "Available for Rent" : "Currently Booked"}
                </span>

                <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full bg-white/12 text-[#FBE9C4] border border-white/15">
                  <DoorOpen className="w-3.5 h-3.5 text-[#EBAF3E]" />
                  Room {room.roomNumber}
                </span>

                {property?.city && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-full bg-white/10 text-white/90 border border-white/15">
                    <Building2 className="w-3 h-3 text-[#DCEFE0]" />
                    {property.city}
                  </span>
                )}

                <span className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-full bg-white/10 text-[#DCEAF8] border border-white/15">
                  <BedDouble className="w-3.5 h-3.5" />
                  {totalCapacity > 1 ? "Shared Room" : "Private Single Room"}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
                Room {room.roomNumber}
                {property?.title && (
                  <span className="text-[#FBE9C4] font-semibold">
                    {" "}
                    — {property.title}
                  </span>
                )}
              </h1>

              {property && (
                <div className="flex items-center gap-2 text-xs sm:text-sm text-white/80">
                  <MapPin className="w-4 h-4 text-[#EBAF3E] shrink-0" />
                  <span>
                    {property.address}, {property.city}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-5 py-3.5 backdrop-blur-[2px]">
                <p className="text-xs text-white/75">Room Monthly Rent</p>
                <p className="text-2xl sm:text-3xl font-bold text-[#FBE9C4] tabular-nums">
                  ৳{room.rentAmount?.toLocaleString()}
                  <span className="text-xs font-normal text-white/75">
                    {" "}
                    /mo
                  </span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Property & Room Image Gallery / Slider */}
        <div className="space-y-3">
          <div className="relative h-[340px] sm:h-[460px] lg:h-[520px] w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-[#EBE5D8] bg-white shadow-[0_2px_10px_rgba(28,100,64,0.04)] group">
            {currentImage ? (
              <Image
                src={currentImage}
                alt={`Room ${room.roomNumber} - Photo ${activeImageIndex + 1}`}
                fill
                priority
                className="object-cover transition-all duration-300"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#1C6440]/50 bg-[#DCEFE0]/30 gap-2">
                <DoorOpen className="w-12 h-12" />
                <p className="text-xs md:text-sm font-medium">
                  No photos uploaded for this property
                </p>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#141D18]/45 via-transparent to-[#141D18]/25 pointer-events-none" />

            {images.length > 0 && (
              <div className="absolute top-4 left-4 bg-[#141D18]/75 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 shadow-sm">
                <ImageIcon className="w-3.5 h-3.5 text-[#FBE9C4]" />
                <span>
                  {activeImageIndex + 1} / {images.length} Photos
                </span>
              </div>
            )}

            {images.length > 0 && (
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="absolute top-4 right-4 p-2.5 rounded-full bg-[#141D18]/75 hover:bg-[#1C6440] text-white backdrop-blur-md transition-all shadow-sm cursor-pointer"
                title="View Fullscreen"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            )}

            {images.length > 1 && (
              <button
                type="button"
                onClick={handlePrevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#141D18]/60 hover:bg-[#1C6440] text-white flex items-center justify-center backdrop-blur-md transition-all shadow-lg cursor-pointer"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {images.length > 1 && (
              <button
                type="button"
                onClick={handleNextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#141D18]/60 hover:bg-[#1C6440] text-white flex items-center justify-center backdrop-blur-md transition-all shadow-lg cursor-pointer"
                aria-label="Next photo"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}

            {images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#141D18]/50 backdrop-blur-md px-3 py-1.5 rounded-full">
                {images.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      activeImageIndex === idx
                        ? "w-6 bg-[#EBAF3E]"
                        : "w-2 bg-white/55 hover:bg-white/90"
                    }`}
                    aria-label={`Go to photo ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-2 pt-1">
              {images.map((url, idx) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={cn(
                    "relative h-16 sm:h-20 w-24 sm:w-28 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer",
                    activeImageIndex === idx
                      ? "border-[#1C6440] ring-2 ring-[#1C6440]/25 opacity-100 shadow-sm"
                      : "border-[#EBE5D8] opacity-65 hover:opacity-100",
                  )}
                >
                  <Image
                    src={url}
                    alt={`Thumbnail ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Details Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* 4-Tone Dashboard KPI Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#6B7280]">
                    Room Rent
                  </span>
                  <span className="size-7 rounded-lg bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center">
                    <Banknote className="size-3.5" />
                  </span>
                </div>
                <p className="text-xl font-bold text-[#1C6440] tabular-nums">
                  ৳{room.rentAmount?.toLocaleString()}
                </p>
                <p className="text-[11px] text-[#6B7280]">BDT per month</p>
              </div>

              <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#6B7280]">
                    Capacity
                  </span>
                  <span className="size-7 rounded-lg bg-[#DCEAF8] text-[#5E99D1] flex items-center justify-center">
                    <Users className="size-3.5" />
                  </span>
                </div>
                <p className="text-xl font-bold text-[#141D18] tabular-nums">
                  {totalCapacity}
                </p>
                <p className="text-[11px] text-[#427AB1] font-medium">
                  {totalCapacity === 1 ? "Person" : "Persons"}
                </p>
              </div>

              <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#6B7280]">
                    Vacant Seats
                  </span>
                  <span className="size-7 rounded-lg bg-[#FBE9C4] text-[#B87D14] flex items-center justify-center">
                    <BedDouble className="size-3.5" />
                  </span>
                </div>
                <p
                  className={cn(
                    "text-xl font-bold tabular-nums",
                    availableSeatsCount > 0
                      ? "text-[#1C6440]"
                      : "text-[#B87D14]",
                  )}
                >
                  {availableSeatsCount} Seats
                </p>
                <p className="text-[11px] text-[#B87D14] font-medium">
                  Ready to occupy
                </p>
              </div>

              <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#6B7280]">
                    Status
                  </span>
                  <span
                    className={cn(
                      "size-7 rounded-lg flex items-center justify-center",
                      isRoomAvailable
                        ? "bg-[#DCEFE0] text-[#1C6440]"
                        : "bg-[#F4DAD5] text-[#DF6153]",
                    )}
                  >
                    <CheckCircle2 className="size-3.5" />
                  </span>
                </div>
                <p
                  className={cn(
                    "text-xl font-bold",
                    isRoomAvailable ? "text-[#1C6440]" : "text-[#DF6153]",
                  )}
                >
                  {isRoomAvailable ? "Available" : "Booked"}
                </p>
                <p className="text-[11px] text-[#6B7280]">Booking status</p>
              </div>
            </div>

            {/* Room Specifications & Features */}
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#EBE5D8] shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-5">
              <h2 className="text-lg font-bold text-[#141D18] flex items-center gap-2.5">
                <span className="size-8 rounded-lg bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center">
                  <DoorOpen className="w-4 h-4" />
                </span>
                Room Features &amp; Facilities
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                  <div className="size-9 rounded-lg bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center shrink-0">
                    <Hash className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs md:text-sm font-bold text-[#141D18]">
                      Room Number
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      Unit {room.roomNumber}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                  <div className="size-9 rounded-lg bg-[#DCEAF8] text-[#5E99D1] flex items-center justify-center shrink-0">
                    <BedDouble className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs md:text-sm font-bold text-[#141D18]">
                      Bed Setup
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      {totalCapacity > 1
                        ? `Shared Bedding (${totalCapacity} Beds)`
                        : "Private Single Bed"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                  <div className="size-9 rounded-lg bg-[#FBE9C4] text-[#B87D14] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs md:text-sm font-bold text-[#141D18]">
                      Seat Availability
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      {availableSeatsCount} out of {totalCapacity} seats vacant
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                  <div className="size-9 rounded-lg bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center shrink-0">
                    <Banknote className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs md:text-sm font-bold text-[#141D18]">
                      Monthly Rent
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      ৳{room.rentAmount?.toLocaleString()} BDT / month
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Parent Property Overview Card */}
            {property && (
              <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#EBE5D8] shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0ECE3] pb-4">
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-[#141D18] flex items-center gap-2.5">
                      <span className="size-8 rounded-lg bg-[#DCEAF8] text-[#5E99D1] flex items-center justify-center">
                        <Building2 className="w-4 h-4" />
                      </span>
                      About The Property
                    </h2>
                    <p className="text-xs text-[#6B7280]">
                      Building overview, description, and community features.
                    </p>
                  </div>

                  <Link
                    href={`/properties/${property.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#EBE5D8] bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 text-[#1C6440] px-3.5 py-2 text-xs font-semibold transition-colors shrink-0 self-start sm:self-auto"
                  >
                    <span>View Property Details</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {property.description && (
                  <div className="text-xs sm:text-sm text-[#374151] leading-relaxed whitespace-pre-line">
                    {property.description}
                  </div>
                )}

                {property.amenities && property.amenities.length > 0 && (
                  <div className="space-y-3 pt-1">
                    <p className="text-xs md:text-sm font-bold text-[#141D18] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#B87D14]" />
                      Building Amenities ({property.amenities.length})
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {property.amenities.map((amenity) => (
                        <div
                          key={amenity}
                          className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8] text-xs font-medium text-[#141D18]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1C6440] shrink-0" />
                          <span className="truncate">{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar: Sticky Landlord & Booking Card */}
          <div className="space-y-6 lg:sticky lg:top-24">
            <div className="p-6 sm:p-7 rounded-2xl bg-white border border-[#EBE5D8] shadow-[0_2px_10px_rgba(28,100,64,0.04)] space-y-6">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  Room Monthly Rent
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold tracking-tight text-[#1C6440] tabular-nums">
                    ৳{room.rentAmount?.toLocaleString()}
                  </span>
                  <span className="text-xs text-[#6B7280]"> / month</span>
                </div>
                <div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full",
                      isRoomAvailable
                        ? "bg-[#DCEFE0] text-[#1C6440]"
                        : "bg-[#F4DAD5] text-[#DF6153]",
                    )}
                  >
                    {isRoomAvailable
                      ? `${availableSeatsCount} Seats Available`
                      : "Currently Booked"}
                  </span>
                </div>

                {/* Instant Booking Dialog Button */}
                <div className="pt-3">
                  <BookingDialog room={room} property={property} />
                </div>
              </div>

              <div className="h-px bg-[#F0ECE3]" />

              {/* Landlord Contact Info */}
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  Landlord Details
                </p>

                <div className="flex items-center gap-3.5">
                  <Avatar className="h-12 w-12 border border-[#EBE5D8] shrink-0">
                    {landlordAvatar && <AvatarImage src={landlordAvatar} />}
                    <AvatarFallback className="font-bold text-sm bg-[#DCEFE0] text-[#1C6440]">
                      {landlordName.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-bold text-[#141D18] truncate">
                        {landlordName}
                      </p>
                      <ShieldCheck className="w-4 h-4 text-[#1C6440] shrink-0" />
                    </div>
                    <p className="text-xs text-[#6B7280] truncate">
                      {landlord?.address ||
                        property?.city ||
                        "Verified Landlord"}
                    </p>
                    <span className="inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#DCEFE0] text-[#1C6440]">
                      Verified Owner
                    </span>
                  </div>
                </div>

                {/* Direct Contact Buttons */}
                <div className="space-y-2.5 pt-1">
                  {landlord?.contactNumber && (
                    <a
                      href={`tel:${landlord.contactNumber}`}
                      className="w-full h-10 px-4 text-xs md:text-sm font-semibold rounded-xl gap-2 bg-[#DCEFE0] hover:bg-[#CBE6D1] text-[#1C6440] transition-colors flex items-center justify-center"
                    >
                      <Phone className="w-4 h-4" />
                      <span>Call ({landlord.contactNumber})</span>
                    </a>
                  )}

                  {landlord?.email && (
                    <a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                        landlord.email,
                      )}&su=${encodeURIComponent(
                        `Inquiry for Room ${room.roomNumber} - ${property?.title || ""}`,
                      )}&body=${encodeURIComponent(
                        `Hello ${landlordName}, I would like to inquire about Room ${room.roomNumber} at ${property?.title || ""}.`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-10 px-4 text-xs md:text-sm font-semibold rounded-xl gap-2 border border-[#EBE5D8] bg-[#FAF7F0] hover:bg-[#DCEFE0]/50 text-[#1C6440] transition-colors flex items-center justify-center"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Send Email Inquiry</span>
                    </a>
                  )}

                  {landlord?.id && (
                    <Link
                      href={`/landloard/${landlord.id}`}
                      className="w-full h-9 px-4 text-xs font-semibold rounded-xl text-[#6B7280] hover:text-[#1C6440] hover:bg-[#FAF7F0] transition-colors flex items-center justify-center gap-1"
                    >
                      <span>View Landlord Profile</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>

              {/* Trust & Safety Assurance */}
              <div className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8] text-xs text-[#4B5563] flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#1C6440] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Direct connection with verified property owner. No middleman
                  charges.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isFullscreen && (
        <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
          <DialogContent className="max-w-5xl p-4 bg-[#141D18]/95 text-white border border-white/10 sm:rounded-3xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <DialogTitle className="text-sm font-bold text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#EBAF3E]" />
                <span>
                  Room {room.roomNumber} - Photo {activeImageIndex + 1} of{" "}
                  {images.length}
                </span>
              </DialogTitle>
            </div>

            <div className="relative h-[60vh] sm:h-[75vh] w-full my-2">
              {currentImage && (
                <Image
                  src={currentImage}
                  alt={`Fullscreen photo ${activeImageIndex + 1}`}
                  fill
                  className="object-contain"
                />
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 hover:bg-[#1C6440] text-white flex items-center justify-center backdrop-blur-md transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-7 h-7" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 hover:bg-[#1C6440] text-white flex items-center justify-center backdrop-blur-md transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-7 h-7" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto pt-2">
                {images.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={cn(
                      "relative h-14 w-20 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer",
                      activeImageIndex === idx
                        ? "border-[#EBAF3E] ring-2 ring-[#EBAF3E]/40 opacity-100"
                        : "border-transparent opacity-45 hover:opacity-85",
                    )}
                  >
                    <Image
                      src={url}
                      alt={`Lightbox thumbnail ${idx + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
