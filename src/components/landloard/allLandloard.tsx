"use client";

import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Home,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useGetAllLandlord } from "@/hooks";
import type { Landlord } from "@/types/landloard.type";

export default function AllLandlords() {
  const { data, isPending: isLoading, isError } = useGetAllLandlord();
  const [searchTerm, setSearchTerm] = useState("");

  const landlords: Landlord[] = Array.isArray(data?.data) ? data.data : [];

  const approvedCount = landlords.filter(
    (l) => l.verificationStatus === "APPROVED",
  ).length;
  const totalManagedProperties = landlords.reduce(
    (sum, l) => sum + (l.properties?.length || 0),
    0,
  );

  const filteredLandlords = landlords.filter((landlord) => {
    const term = searchTerm.toLowerCase();
    return (
      (landlord.name?.toLowerCase() || "").includes(term) ||
      (landlord.email?.toLowerCase() || "").includes(term) ||
      (landlord.address?.toLowerCase() || "").includes(term)
    );
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        <div className="h-52 rounded-2xl sm:rounded-3xl bg-[#1C6440]/15 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="rounded-2xl border border-[#EBE5D8] bg-white p-6 space-y-4 animate-pulse shadow-[0_2px_10px_rgba(28,100,64,0.03)]"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#EBE5D8]" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-[#EBE5D8] rounded w-3/4" />
                  <div className="h-3 bg-[#FAF7F0] rounded w-1/2" />
                </div>
              </div>
              <div className="space-y-2 pt-2">
                <div className="h-3 bg-[#FAF7F0] rounded" />
                <div className="h-3 bg-[#FAF7F0] rounded w-5/6" />
              </div>
              <div className="h-16 bg-[#FAF7F0] rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-10 text-center space-y-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-14 rounded-2xl bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center mx-auto">
            <XCircle className="size-7" />
          </div>
          <h2 className="text-xl font-bold text-[#141D18]">
            Failed to load landlords
          </h2>
          <p className="text-sm text-[#6B7280]">
            Please try refreshing the page to fetch the landlord directory.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-16 space-y-8">
      {/* Dashboard-Style Dark Forest Green Hero Banner */}
      <section
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-white shadow-[0_12px_36px_rgba(28,100,64,0.18)]"
        style={{
          background:
            "linear-gradient(135deg, #1C6440 0%, #165134 55%, #207048 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full opacity-20"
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

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 text-[#DCEFE0] text-xs md:text-sm font-medium border border-white/15">
              <ShieldCheck className="size-4 text-[#EBAF3E]" />
              <span>Verified Property Owners</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
              Landlord <span className="text-[#FBE9C4]">Directory</span>
            </h1>

            <p className="text-xs sm:text-sm text-white/80 max-w-xl leading-relaxed">
              Browse NID-verified landlords and explore the residential
              properties and rooms they directly manage without middlemen.
            </p>

            {/* Floating White Search Bar inside Hero */}
            <div className="pt-2 max-w-xl">
              <div className="relative flex items-center rounded-2xl bg-white p-1.5 shadow-lg border border-[#EBE5D8]">
                <Search className="absolute left-4 size-4 text-[#6B7280] pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by landlord name, email, or area..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full h-10 pl-10 pr-9 text-sm text-[#141D18] placeholder:text-[#6B7280] bg-transparent focus:outline-none"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                    className="absolute right-3 p-1 rounded-full text-[#6B7280] hover:text-[#141D18] hover:bg-[#FAF7F0] transition-colors cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3">
            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 backdrop-blur-[2px] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-white/75">Verified Landlords</p>
                <p className="text-2xl font-bold text-white tabular-nums">
                  {approvedCount}
                  <span className="text-xs font-normal text-white/70 ml-1">
                    / {landlords.length}
                  </span>
                </p>
              </div>
              <div className="size-10 rounded-xl bg-[#DCEFE0]/20 text-[#DCEFE0] flex items-center justify-center shrink-0">
                <Users className="size-5" />
              </div>
            </div>

            <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 backdrop-blur-[2px] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-white/75">Managed Properties</p>
                <p className="text-2xl font-bold text-[#FBE9C4] tabular-nums">
                  {totalManagedProperties}
                </p>
              </div>
              <div className="size-10 rounded-xl bg-[#EBAF3E]/20 text-[#FBE9C4] flex items-center justify-center shrink-0">
                <Building2 className="size-5" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Results Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCEFE0] text-[#1C6440] text-xs font-semibold">
            {filteredLandlords.length}{" "}
            {filteredLandlords.length === 1 ? "Landlord" : "Landlords"} Shown
          </span>
          {searchTerm && (
            <span className="text-xs text-[#6B7280]">
              Matching &ldquo;
              <span className="font-semibold text-[#141D18]">{searchTerm}</span>
              &rdquo;
            </span>
          )}
        </div>

        <Link
          href="/landloard-apply"
          className="inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold text-[#1C6440] hover:underline self-start sm:self-auto"
        >
          <span>Want to list your property? Apply as Landlord</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {/* Empty State */}
      {filteredLandlords.length === 0 ? (
        <div className="rounded-2xl border border-[#EBE5D8] bg-white p-14 text-center space-y-3 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-14 rounded-2xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center mx-auto">
            <Building2 className="size-7" />
          </div>
          <h3 className="text-base font-bold text-[#141D18]">
            No landlords found
          </h3>
          <p className="text-xs md:text-sm text-[#6B7280] max-w-sm mx-auto">
            Try searching with a different name, email, or neighborhood.
          </p>
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#EBE5D8] bg-[#FAF7F0] hover:bg-[#DCEFE0]/60 text-xs font-semibold text-[#1C6440] transition-colors cursor-pointer"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        /* Landlord Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLandlords.map((landlord) => (
            <div
              key={landlord.id}
              className="group rounded-2xl border border-[#EBE5D8] bg-white shadow-[0_2px_10px_rgba(28,100,64,0.03)] hover:shadow-[0_10px_24px_rgba(28,100,64,0.08)] hover:-translate-y-0.5 hover:border-[#D6CFC0] transition-all duration-200 flex flex-col justify-between overflow-hidden"
            >
              <div className="p-6">
                {/* Profile & Verification Status */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[#DCEFE0] flex items-center justify-center font-bold text-[#1C6440] uppercase text-lg border border-[#1C6440]/15 shrink-0">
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
                    <div className="min-w-0">
                      <h3 className="font-bold text-base text-[#141D18] group-hover:text-[#1C6440] transition-colors capitalize truncate">
                        {landlord.name || "Unnamed Landlord"}
                      </h3>
                      <span className="text-xs text-[#6B7280] font-mono block truncate">
                        NID: {landlord.nidOrPassportNumber || "N/A"}
                      </span>
                    </div>
                  </div>

                  {landlord.verificationStatus === "APPROVED" ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#DCEFE0] text-[#1C6440] shrink-0">
                      <CheckCircle2 className="size-3.5" />
                      <span>Approved</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FBE9C4] text-[#B87D14] shrink-0">
                      <Clock className="size-3.5" />
                      <span>Pending</span>
                    </span>
                  )}
                </div>

                {/* Contact Details */}
                <div className="mt-5 space-y-2.5 text-xs md:text-sm text-[#4B5563] border-y border-[#F0ECE3] py-4">
                  <div className="flex items-center gap-2.5">
                    <span className="size-6 rounded-lg bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center shrink-0">
                      <Mail className="size-3.5" />
                    </span>
                    <span className="truncate">{landlord.email || "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="size-6 rounded-lg bg-[#DCEAF8] text-[#5E99D1] flex items-center justify-center shrink-0">
                      <Phone className="size-3.5" />
                    </span>
                    <span>{landlord.contactNumber || "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="size-6 rounded-lg bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center shrink-0">
                      <MapPin className="size-3.5" />
                    </span>
                    <span className="truncate">
                      {landlord.address || "N/A"}
                    </span>
                  </div>
                </div>

                {/* Property Preview Section */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#2A332E] mb-3">
                    <span className="flex items-center gap-1.5">
                      <Home className="size-3.5 text-[#1C6440]" /> Listed
                      Properties
                    </span>
                    <span className="bg-[#DCEFE0] text-[#1C6440] px-2.5 py-0.5 rounded-full font-bold tabular-nums">
                      {landlord.properties?.length || 0}
                    </span>
                  </div>

                  {landlord.properties && landlord.properties.length > 0 ? (
                    <div className="space-y-2">
                      {landlord.properties.slice(0, 1).map((prop) => (
                        <div
                          key={prop.id}
                          className="flex items-center gap-3 p-2.5 bg-[#FAF7F0] rounded-xl border border-[#EBE5D8]"
                        >
                          {prop.imageUrl?.[0] ? (
                            <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#EBE5D8]">
                              <Image
                                src={prop.imageUrl[0]}
                                alt={prop.title || "Property"}
                                fill
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div className="w-12 h-12 bg-[#DCEFE0]/60 text-[#1C6440] rounded-lg flex items-center justify-center shrink-0">
                              <Building2 className="size-5" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-[#141D18] truncate">
                              {prop.title}
                            </h4>
                            <p className="text-xs text-[#1C6440] font-bold mt-0.5 tabular-nums">
                              ৳
                              {prop.rentPrice
                                ? prop.rentPrice.toLocaleString()
                                : 0}{" "}
                              <span className="font-normal text-[#6B7280]">
                                / month
                              </span>
                            </p>
                          </div>
                        </div>
                      ))}
                      {landlord.properties.length > 1 && (
                        <p className="text-xs text-center text-[#6B7280] font-medium pt-0.5">
                          +{landlord.properties.length - 1} more{" "}
                          {landlord.properties.length - 1 === 1
                            ? "property"
                            : "properties"}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="text-xs text-center py-4 bg-[#FAF7F0] border border-dashed border-[#EBE5D8] rounded-xl text-[#6B7280]">
                      No properties listed yet
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer Button */}
              <div className="p-5 pt-0">
                <Link
                  href={`/landloard/${landlord.id}`}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#EBE5D8] bg-[#FAF7F0] text-[#1C6440] group-hover:bg-[#1C6440] group-hover:text-white group-hover:border-[#1C6440] py-2.5 text-xs md:text-sm font-semibold transition-colors"
                >
                  <span>View Details &amp; Profile</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
