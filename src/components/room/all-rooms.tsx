"use client";

import {
  AlertCircle,
  ArrowRight,
  ArrowUpDown,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  MapPin,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetAllRooms } from "@/hooks";
import { cn } from "@/lib/utils";
import type { Room } from "@/types/room.type";

export default function AllRooms() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("searchTerm") || "";

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"createdAt" | "rentAmount">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const containerRef = useRef<HTMLDivElement>(null);
  const limit = 8;

  // Debounce search input by 400ms
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchTerm(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(handler);
  }, [searchInput]);

  const { data, isLoading, isError, refetch } = useGetAllRooms({
    searchTerm: searchTerm || undefined,
    status: statusFilter === "ALL" ? undefined : statusFilter,
    page,
    limit,
    sortBy,
    sortOrder,
  });

  // Extract rooms list safely from various API response shapes
  const rawRooms = data?.data;
  const rooms: Room[] = Array.isArray(rawRooms)
    ? rawRooms
    : Array.isArray(rawRooms?.data)
      ? rawRooms.data
      : [];

  const meta = data?.meta ||
    data?.data?.meta || {
      page: 1,
      limit,
      total: rooms.length,
      totalPages: Math.max(1, Math.ceil(rooms.length / limit)),
    };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > meta.totalPages) return;
    setPage(newPage);
    containerRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setSearchTerm("");
    setStatusFilter("ALL");
    setSortBy("createdAt");
    setSortOrder("desc");
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(searchTerm) ||
    statusFilter !== "ALL" ||
    sortBy !== "createdAt" ||
    sortOrder !== "desc";

  return (
    <div ref={containerRef} className="w-full space-y-6">
      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280] pointer-events-none" />
          <Input
            placeholder="Search by room unit, property title, city, or address..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-10 pr-9 text-xs sm:text-sm h-11 bg-[#FAF7F0]/70 border-[#EBE5D8] text-[#141D18] placeholder:text-[#6B7280] rounded-xl focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setSearchTerm("");
                setPage(1);
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#141D18] p-0.5 rounded-full cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filter */}
          <div className="inline-flex rounded-xl border border-[#EBE5D8] bg-[#FAF7F0] p-1">
            {[
              { value: "ALL", label: "All" },
              { value: "AVAILABLE", label: "Available" },
              { value: "BOOKED", label: "Booked" },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={cn(
                  "px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer",
                  statusFilter === tab.value
                    ? "bg-[#1C6440] text-white shadow-xs"
                    : "text-[#4B5563] hover:text-[#1C6440]",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Sort By Rent / Date */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (sortBy === "createdAt") {
                setSortBy("rentAmount");
                setSortOrder("asc");
              } else if (sortBy === "rentAmount" && sortOrder === "asc") {
                setSortOrder("desc");
              } else {
                setSortBy("createdAt");
                setSortOrder("desc");
              }
              setPage(1);
            }}
            className="h-10 text-xs px-3.5 font-semibold rounded-xl gap-2 border-[#EBE5D8] bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 text-[#1C6440] hover:text-[#1C6440] cursor-pointer"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span>
              {sortBy === "createdAt"
                ? "Newest First"
                : sortOrder === "asc"
                  ? "Rent: Low to High"
                  : "Rent: High to Low"}
            </span>
          </Button>

          {/* Reset Filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-10 text-xs px-3 font-semibold text-[#DF6153] hover:bg-[#F4DAD5]/60 hover:text-[#DF6153] gap-1.5 rounded-xl cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Stats & Search Info Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs md:text-sm text-[#6B7280] px-1">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#DCEFE0] text-[#1C6440] text-xs font-semibold">
            {meta.total} {meta.total === 1 ? "Room" : "Rooms"} Total
          </span>
          {searchTerm && (
            <span>
              Matching &ldquo;
              <span className="text-[#141D18] font-semibold">{searchTerm}</span>
              &rdquo;
            </span>
          )}
        </div>

        {meta.totalPages > 1 && (
          <div>
            Page <span className="font-bold text-[#141D18]">{meta.page}</span>{" "}
            of{" "}
            <span className="font-bold text-[#141D18]">{meta.totalPages}</span>
          </div>
        )}
      </div>

      {/* Loading Skeleton Grid */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#EBE5D8] bg-white p-4 space-y-4 animate-pulse shadow-[0_2px_10px_rgba(28,100,64,0.03)]"
            >
              <div className="h-44 bg-[#FAF7F0] rounded-xl w-full" />
              <div className="space-y-2">
                <div className="h-4 bg-[#EBE5D8] rounded w-2/3" />
                <div className="h-3 bg-[#FAF7F0] rounded w-1/2" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="h-12 bg-[#FAF7F0] rounded-xl" />
                <div className="h-12 bg-[#FAF7F0] rounded-xl" />
              </div>
              <div className="h-9 bg-[#DCEFE0] rounded-xl w-full" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!isLoading && isError && (
        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-10 text-center space-y-4 max-w-md mx-auto shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-14 rounded-2xl bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center mx-auto">
            <AlertCircle className="size-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#141D18]">
              Failed to Load Rooms
            </h3>
            <p className="text-xs md:text-sm text-[#6B7280]">
              An error occurred while fetching the rooms. Please check your
              connection and try again.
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
      {!isLoading && !isError && rooms.length === 0 && (
        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-12 sm:p-16 text-center space-y-4 max-w-md mx-auto shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-14 rounded-2xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center mx-auto">
            <DoorOpen className="size-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#141D18]">
              No Rooms Found
            </h3>
            <p className="text-xs md:text-sm text-[#6B7280] leading-relaxed">
              {hasActiveFilters
                ? "No rental rooms match your current search or filter criteria. Try adjusting your query."
                : "There are currently no rooms listed in the system."}
            </p>
          </div>
          {hasActiveFilters && (
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="rounded-xl border-[#EBE5D8] text-[#1C6440] hover:bg-[#DCEFE0]/60 text-xs font-semibold cursor-pointer"
              >
                Clear All Filters
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Room Cards Grid */}
      {!isLoading && !isError && rooms.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {rooms.map((room) => {
            const property = room.property;
            const propertyImage = property?.imageUrl?.[0];
            const isAvailable =
              room.status === "AVAILABLE" ||
              !room.status ||
              room.status === "available";

            const totalCapacity = room.capacity || 1;
            const availableSeatsCount =
              room.availableSeats !== undefined
                ? room.availableSeats
                : isAvailable
                  ? 1
                  : 0;

            const landlord = property?.landlord;

            return (
              <div
                key={room.id}
                className="group rounded-2xl border border-[#EBE5D8] bg-white overflow-hidden shadow-[0_2px_10px_rgba(28,100,64,0.03)] hover:shadow-[0_10px_24px_rgba(28,100,64,0.08)] hover:-translate-y-0.5 hover:border-[#D6CFC0] transition-all duration-200 flex flex-col justify-between"
              >
                {/* Image & Badges Container */}
                <div className="relative">
                  <Link
                    href={`/room/${room.id}`}
                    className="block relative h-48 sm:h-52 w-full overflow-hidden bg-[#FAF7F0]"
                  >
                    {propertyImage ? (
                      <Image
                        src={propertyImage}
                        alt={`Room ${room.roomNumber} - ${property?.title || "Property"}`}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#1C6440]/50 gap-2 bg-[#DCEFE0]/35">
                        <DoorOpen className="w-10 h-10" />
                        <span className="text-xs font-medium">
                          Room Unit {room.roomNumber}
                        </span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#141D18]/65 via-transparent to-[#141D18]/20 pointer-events-none" />
                  </Link>

                  {/* Availability Badge (Top-Left) */}
                  <div className="absolute top-3 left-3">
                    <span
                      className={cn(
                        "text-xs font-semibold px-2.5 py-0.5 rounded-full shadow-xs",
                        isAvailable
                          ? "bg-[#DCEFE0] text-[#1C6440]"
                          : "bg-[#F4DAD5] text-[#DF6153]",
                      )}
                    >
                      {isAvailable ? "Available" : "Booked"}
                    </span>
                  </div>

                  {/* Rent Price Pill (Top-Right) */}
                  <div className="absolute top-3 right-3 bg-[#141D18]/80 backdrop-blur-xs text-white text-xs px-2.5 py-1 rounded-full font-bold shadow-xs flex items-center gap-0.5 tabular-nums">
                    <span className="text-[#FBE9C4]">৳</span>
                    <span>{room.rentAmount?.toLocaleString()}</span>
                    <span className="text-[10px] text-white/75 font-normal">
                      /mo
                    </span>
                  </div>

                  {/* Room Number Badge (Bottom-Left) */}
                  <div className="absolute bottom-3 left-3 bg-[#141D18]/80 backdrop-blur-xs text-white text-xs px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1.5">
                    <DoorOpen className="w-3.5 h-3.5 text-[#EBAF3E]" />
                    <span>Room {room.roomNumber}</span>
                  </div>
                </div>

                {/* Card Content Body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <Link
                      href={`/room/${room.id}`}
                      className="group-hover:text-[#1C6440] transition-colors block"
                    >
                      <h3 className="font-bold text-base text-[#141D18] group-hover:text-[#1C6440] tracking-tight line-clamp-1 transition-colors">
                        Room {room.roomNumber}
                        {property?.title ? ` - ${property.title}` : ""}
                      </h3>
                    </Link>

                    {property && (
                      <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                        <MapPin className="w-3.5 h-3.5 text-[#DF6153] shrink-0" />
                        <span className="truncate">
                          {property.city ? `${property.city}, ` : ""}
                          {property.address}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Room Specifications Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8] flex items-center gap-2">
                      <span className="size-7 rounded-lg bg-[#DCEAF8] text-[#5E99D1] flex items-center justify-center shrink-0">
                        <BedDouble className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] text-[#6B7280]">Capacity</p>
                        <p className="text-xs font-bold text-[#141D18] truncate">
                          {totalCapacity} {totalCapacity === 1 ? "Bed" : "Beds"}
                        </p>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8] flex items-center gap-2">
                      <span
                        className={cn(
                          "size-7 rounded-lg flex items-center justify-center shrink-0",
                          availableSeatsCount > 0
                            ? "bg-[#DCEFE0] text-[#1C6440]"
                            : "bg-[#F4DAD5] text-[#DF6153]",
                        )}
                      >
                        <Users className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] text-[#6B7280]">Vacant</p>
                        <p
                          className={cn(
                            "text-xs font-bold truncate",
                            availableSeatsCount > 0
                              ? "text-[#1C6440]"
                              : "text-[#DF6153]",
                          )}
                        >
                          {availableSeatsCount} Seats
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Landlord Snippet */}
                  {landlord && (
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-[#F0ECE3]">
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar className="h-6 w-6 text-[10px] border border-[#EBE5D8]">
                          <AvatarFallback className="bg-[#DCEFE0] text-[#1C6440] font-bold">
                            {(landlord.name || "L").slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-xs text-[#4B5563] truncate font-medium">
                          {landlord.name || "Verified Landlord"}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-[11px] text-[#1C6440] shrink-0">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span className="font-semibold">Verified</span>
                      </div>
                    </div>
                  )}

                  {/* Action Button */}
                  <div className="pt-1">
                    <Link
                      href={`/room/${room.id}`}
                      className="w-full h-10 text-xs md:text-sm font-semibold rounded-xl gap-1.5 justify-center flex items-center border border-[#EBE5D8] bg-[#FAF7F0] text-[#1C6440] group-hover:bg-[#1C6440] group-hover:text-white group-hover:border-[#1C6440] transition-colors"
                    >
                      <span>View &amp; Book Room</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Footer */}
      {!isLoading && !isError && meta.totalPages > 1 && (
        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs md:text-sm text-[#6B7280]">
            Showing Page{" "}
            <span className="font-bold text-[#141D18]">{meta.page}</span> of{" "}
            <span className="font-bold text-[#141D18]">{meta.totalPages}</span>{" "}
            ({meta.total} rooms)
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(meta.page - 1)}
              disabled={meta.page <= 1}
              className="text-xs h-9 px-3 gap-1 rounded-xl border-[#EBE5D8] text-[#1C6440] hover:bg-[#DCEFE0]/60 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: meta.totalPages }, (_, i) => i + 1)
                .filter(
                  (p) =>
                    p === 1 ||
                    p === meta.totalPages ||
                    Math.abs(p - meta.page) <= 1,
                )
                .map((p, idx, arr) => {
                  const prev = arr[idx - 1];
                  const showEllipsis = prev && p - prev > 1;

                  return (
                    <React.Fragment key={p}>
                      {showEllipsis && (
                        <span className="px-1 text-xs text-[#6B7280]">...</span>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(p)}
                        className={cn(
                          "w-9 h-9 p-0 text-xs font-bold rounded-xl cursor-pointer",
                          meta.page === p
                            ? "bg-[#1C6440] text-white border-[#1C6440] hover:bg-[#165134] hover:text-white"
                            : "border-[#EBE5D8] text-[#2A332E] hover:bg-[#DCEFE0]/60 hover:text-[#1C6440]",
                        )}
                      >
                        {p}
                      </Button>
                    </React.Fragment>
                  );
                })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(meta.page + 1)}
              disabled={meta.page >= meta.totalPages}
              className="text-xs h-9 px-3 gap-1 rounded-xl border-[#EBE5D8] text-[#1C6440] hover:bg-[#DCEFE0]/60 cursor-pointer"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
