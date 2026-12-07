"use client";

import {
  ArrowRight,
  ArrowUpDown,
  BedDouble,
  Building2,
  ChevronLeft,
  ChevronRight,
  Home,
  ImageIcon,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetAllProperty } from "@/hooks";
import { cn } from "@/lib/utils";
import type { Property } from "@/types/property.type";

export default function PropertyCard() {
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const containerRef = useRef<HTMLDivElement>(null);
  const limit = 6;

  // Debounce search input by 400ms
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchTerm(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(handler);
  }, [searchInput]);

  const { data, isLoading, isError, refetch } = useGetAllProperty({
    searchTerm: searchTerm || undefined,
    page,
    limit,
    sortBy: "createdAt",
    sortOrder,
  });

  // Extract property list safely
  const properties: Property[] = Array.isArray(data?.data?.data)
    ? data.data.data
    : Array.isArray(data?.data)
      ? data.data
      : [];

  const meta = data?.data?.meta || {
    page: 1,
    limit,
    total: properties.length,
    totalPages: Math.max(1, Math.ceil(properties.length / limit)),
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > meta.totalPages) return;
    setPage(newPage);
    containerRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleResetSearch = () => {
    setSearchInput("");
    setSearchTerm("");
    setPage(1);
  };

  return (
    <div ref={containerRef} className="w-full space-y-6">
      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl border border-[#EFE7DD] bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(74,18,36,0.03)] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280] pointer-events-none" />
          <Input
            placeholder="Search properties by title, city, address, or description..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-10 pr-9 text-xs sm:text-sm h-11 bg-[#FBF6EE]/70 border-[#EFE7DD] text-[#231419] placeholder:text-[#6B7280] rounded-xl focus-visible:border-[#4A1224] focus-visible:ring-[#4A1224]/20"
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleResetSearch}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#231419] p-0.5 rounded-full cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Sort & Quick info */}
        <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))
            }
            className="h-11 px-4 text-xs md:text-sm font-semibold gap-2 rounded-xl border-[#EFE7DD] bg-[#FBF6EE] hover:bg-[#F4E1E4]/60 text-[#4A1224] hover:text-[#4A1224] cursor-pointer"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span>
              {sortOrder === "desc" ? "Newest First" : "Oldest First"}
            </span>
          </Button>

          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#F4E1E4] text-[#4A1224] text-xs font-semibold">
            {isLoading
              ? "Loading..."
              : `${meta.total} ${meta.total === 1 ? "Property" : "Properties"}`}
          </span>
        </div>
      </div>

      {/* Property Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#EFE7DD] overflow-hidden bg-white shadow-[0_2px_10px_rgba(74,18,36,0.03)] animate-pulse space-y-4"
            >
              <div className="h-52 bg-[#FBF6EE] w-full" />
              <div className="p-5 space-y-3">
                <div className="h-5 bg-[#EFE7DD] rounded w-3/4" />
                <div className="h-4 bg-[#FBF6EE] rounded w-1/2" />
                <div className="h-3 bg-[#FBF6EE] rounded w-full" />
                <div className="h-3 bg-[#FBF6EE] rounded w-5/6" />
                <div className="pt-4 border-t border-[#F3ECE4] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#EFE7DD]" />
                    <div className="h-3 bg-[#EFE7DD] rounded w-20" />
                  </div>
                  <div className="h-8 bg-[#F4E1E4] rounded-xl w-20" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-[#EFE7DD] p-12 text-center bg-white shadow-[0_2px_10px_rgba(74,18,36,0.03)] space-y-4">
          <div className="size-14 rounded-2xl bg-[#F4E1E4] text-[#B84A58] flex items-center justify-center mx-auto">
            <Building2 className="size-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#231419]">
              Failed to load properties
            </h3>
            <p className="text-xs md:text-sm text-[#6B7280] max-w-sm mx-auto">
              There was an issue fetching the property listings. Please try
              again.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="rounded-xl border-[#EFE7DD] text-[#4A1224] hover:bg-[#F4E1E4]/60 font-semibold cursor-pointer"
          >
            Try Again
          </Button>
        </div>
      ) : properties.length === 0 ? (
        <div className="rounded-2xl border border-[#EFE7DD] p-12 text-center bg-white shadow-[0_2px_10px_rgba(74,18,36,0.03)] space-y-4">
          <div className="size-14 rounded-2xl bg-[#F4E1E4] text-[#4A1224] flex items-center justify-center mx-auto">
            <Home className="size-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#231419]">
              {searchTerm
                ? "No matching properties found"
                : "No properties listed yet"}
            </h3>
            <p className="text-xs md:text-sm text-[#6B7280] max-w-md mx-auto">
              {searchTerm
                ? `We couldn't find any properties matching "${searchTerm}". Try checking for spelling or searching for another location.`
                : "There are currently no rental properties listed on the platform."}
            </p>
          </div>
          {searchTerm && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetSearch}
              className="rounded-xl border-[#EFE7DD] text-[#4A1224] hover:bg-[#F4E1E4]/60 font-semibold cursor-pointer"
            >
              Clear Search Filter
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => {
            const thumbnail = property.imageUrl?.[0];
            const landlordUser = property.landlord?.user;
            const landlordName =
              property.landlord?.name ||
              landlordUser?.name ||
              "Verified Landlord";
            const landlordAvatar = landlordUser?.imageUrl;

            return (
              <div
                key={property.id}
                className="group rounded-2xl border border-[#EFE7DD] overflow-hidden bg-white shadow-[0_2px_10px_rgba(74,18,36,0.03)] hover:shadow-[0_10px_24px_rgba(74,18,36,0.08)] hover:-translate-y-0.5 hover:border-[#DFD3C6] transition-all duration-200 flex flex-col justify-between"
              >
                {/* Card Top: Image Area */}
                <div>
                  <Link
                    href={`/properties/${property.id}`}
                    className="block relative h-52 w-full bg-[#FBF6EE] overflow-hidden cursor-pointer"
                  >
                    {thumbnail ? (
                      <Image
                        src={thumbnail}
                        alt={property.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#4A1224]/40 bg-[#F4E1E4]/40">
                        <Building2 className="w-10 h-10" />
                      </div>
                    )}

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#231419]/65 via-transparent to-[#231419]/20 pointer-events-none" />

                    {/* Top Badges: Availability & Photo count */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "text-xs font-semibold px-2.5 py-0.5 rounded-full shadow-xs",
                          property.isAvailable
                            ? "bg-[#F4E1E4] text-[#4A1224]"
                            : "bg-[#F4E1E4] text-[#B84A58]",
                        )}
                      >
                        {property.isAvailable ? "Available" : "Booked"}
                      </span>

                      {property.imageUrl && property.imageUrl.length > 1 && (
                        <span className="flex items-center gap-1 bg-[#231419]/75 backdrop-blur-xs text-white text-xs px-2.5 py-0.5 rounded-full font-medium">
                          <ImageIcon className="w-3 h-3 text-[#F6EAD9]" />
                          {property.imageUrl.length} Photos
                        </span>
                      )}
                    </div>

                    {/* Bottom Rent Badge inside Image */}
                    <div className="absolute bottom-3 left-3 bg-[#231419]/80 backdrop-blur-xs text-white px-3 py-1 rounded-xl">
                      <span className="text-base font-bold tracking-tight text-white tabular-nums">
                        ৳{property.rentPrice?.toLocaleString()}
                      </span>
                      <span className="text-xs font-normal text-white/80">
                        {" "}
                        / mo
                      </span>
                    </div>
                  </Link>

                  {/* Card Middle: Content & Specs */}
                  <div className="p-5 space-y-3">
                    <Link href={`/properties/${property.id}`}>
                      <h3
                        className="font-bold text-base text-[#231419] line-clamp-1 group-hover:text-[#4A1224] transition-colors cursor-pointer"
                        title={property.title}
                      >
                        {property.title}
                      </h3>
                    </Link>

                    <div className="flex items-center gap-1.5 text-xs md:text-sm text-[#6B7280]">
                      <MapPin className="size-3.5 text-[#B84A58] shrink-0" />
                      <span className="truncate">
                        {property.address}, {property.city}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5E9DC]/75 text-xs text-[#7A283C] font-semibold">
                        <BedDouble className="size-3.5" />
                        <span>{property.totalRooms} Rooms</span>
                      </span>
                      {property.city && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F6EAD9]/75 text-xs text-[#9A6E35] font-semibold">
                          {property.city}
                        </span>
                      )}
                    </div>

                    <p className="text-xs md:text-sm text-[#6B7280] line-clamp-2 leading-relaxed">
                      {property.description}
                    </p>

                    {property.amenities && property.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {property.amenities.slice(0, 3).map((amenity) => (
                          <span
                            key={amenity}
                            className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-[#FBF6EE] text-[#4B5563] font-medium border border-[#EFE7DD]"
                          >
                            <Sparkles className="w-2.5 h-2.5 text-[#4A1224]" />
                            {amenity}
                          </span>
                        ))}
                        {property.amenities.length > 3 && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#F4E1E4]/60 text-[#4A1224] font-semibold">
                            +{property.amenities.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Bottom: Landlord Info & View Button */}
                <div className="p-5 pt-0">
                  <div className="pt-3.5 border-t border-[#F3ECE4] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar className="h-8 w-8 border border-[#EFE7DD] shrink-0">
                        {landlordAvatar && <AvatarImage src={landlordAvatar} />}
                        <AvatarFallback className="text-[11px] font-bold bg-[#F4E1E4] text-[#4A1224]">
                          {landlordName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <p className="text-xs font-bold text-[#231419] truncate max-w-[110px]">
                            {landlordName}
                          </p>
                          <ShieldCheck className="w-3.5 h-3.5 text-[#4A1224] shrink-0" />
                        </div>
                        <p className="text-[11px] text-[#6B7280]">
                          Verified Landlord
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/properties/${property.id}`}
                      className="inline-flex items-center gap-1.5 text-xs md:text-sm h-9 px-4 font-semibold rounded-xl bg-[#4A1224] hover:bg-[#3B0D1D] text-white transition-colors shrink-0"
                    >
                      <span>View</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {meta.totalPages > 1 && (
        <div className="rounded-2xl border border-[#EFE7DD] bg-white p-4 shadow-[0_2px_10px_rgba(74,18,36,0.03)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs md:text-sm text-[#6B7280]">
            Showing Page{" "}
            <span className="font-bold text-[#231419]">{meta.page}</span> of{" "}
            <span className="font-bold text-[#231419]">{meta.totalPages}</span>{" "}
            (Total {meta.total} properties)
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={meta.page <= 1}
              onClick={() => handlePageChange(meta.page - 1)}
              className="h-9 px-3 text-xs gap-1 rounded-xl border-[#EFE7DD] text-[#4A1224] hover:bg-[#F4E1E4]/60 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: meta.totalPages }).map((_, idx) => {
                const pageNumber = idx + 1;
                if (
                  pageNumber === 1 ||
                  pageNumber === meta.totalPages ||
                  (pageNumber >= meta.page - 1 && pageNumber <= meta.page + 1)
                ) {
                  return (
                    <Button
                      key={pageNumber}
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pageNumber)}
                      className={cn(
                        "h-9 w-9 text-xs p-0 font-bold rounded-xl cursor-pointer",
                        pageNumber === meta.page
                          ? "bg-[#4A1224] text-white border-[#4A1224] hover:bg-[#3B0D1D] hover:text-white"
                          : "border-[#EFE7DD] text-[#3B282E] hover:bg-[#F4E1E4]/60 hover:text-[#4A1224]",
                      )}
                    >
                      {pageNumber}
                    </Button>
                  );
                }
                if (
                  pageNumber === meta.page - 2 ||
                  pageNumber === meta.page + 2
                ) {
                  return (
                    <span
                      key={pageNumber}
                      className="text-xs px-1 text-[#6B7280]"
                    >
                      ...
                    </span>
                  );
                }
                return null;
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              disabled={meta.page >= meta.totalPages}
              onClick={() => handlePageChange(meta.page + 1)}
              className="h-9 px-3 text-xs gap-1 rounded-xl border-[#EFE7DD] text-[#4A1224] hover:bg-[#F4E1E4]/60 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
