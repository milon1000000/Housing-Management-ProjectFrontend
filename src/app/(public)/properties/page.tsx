import { Building2, DoorOpen, ShieldCheck } from "lucide-react";
import Link from "next/link";
import PropertyCard from "@/components/landloard/property-card";

export default function Properties() {
  return (
    <div className="min-h-screen bg-[#FBF6EE] text-[#231419] pb-16 space-y-8">
      {/* Dashboard-Style Dark Forest Green Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-white shadow-[0_12px_36px_rgba(74,18,36,0.18)]"
          style={{
            background:
              "linear-gradient(135deg, #3A0D1C 0%, #4E1528 52%, #6E283D 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full opacity-20"
            style={{
              background:
                "radial-gradient(circle, #F4E1E4 0%, transparent 70%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 size-80 rounded-full opacity-15"
            style={{
              background:
                "radial-gradient(circle, #C99E64 0%, transparent 72%)",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 text-[#F4E1E4] text-xs md:text-sm font-medium border border-white/15">
                <Building2 className="size-4 text-[#C99E64]" />
                <span>Verified Rental Properties</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
                Find Your Dream{" "}
                <span className="text-[#F6EAD9]">Rental Home</span>
              </h1>

              <p className="text-xs sm:text-sm text-white/80 max-w-2xl leading-relaxed">
                Browse available residential apartments, houses, and multi-room
                buildings listed directly by NID-verified landlords across
                Bangladesh.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <Link
                  href="/all-rooms"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#C99E64] hover:bg-[#B78A4F] text-[#231419] px-4 py-2 text-xs md:text-sm font-bold transition-colors"
                >
                  <DoorOpen className="size-4" />
                  <span>Browse Individual Rooms</span>
                </Link>
                <Link
                  href="/landloard"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white px-4 py-2 text-xs md:text-sm font-semibold transition-colors"
                >
                  <ShieldCheck className="size-4 text-[#F4E1E4]" />
                  <span>View Verified Landlords</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3">
              <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 backdrop-blur-[2px] flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-white/75">Direct Owner Listings</p>
                  <p className="text-lg font-bold text-white mt-0.5">
                    0% Broker Fee
                  </p>
                </div>
                <div className="size-10 rounded-xl bg-[#F4E1E4]/20 text-[#F4E1E4] flex items-center justify-center shrink-0">
                  <ShieldCheck className="size-5" />
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.08] border border-white/[0.12] px-4 py-3.5 backdrop-blur-[2px] flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-white/75">Room Breakdown</p>
                  <p className="text-lg font-bold text-[#F6EAD9] mt-0.5">
                    Per-Seat &amp; Full Flat
                  </p>
                </div>
                <div className="size-10 rounded-xl bg-[#C99E64]/20 text-[#F6EAD9] flex items-center justify-center shrink-0">
                  <Building2 className="size-5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Properties Cards with Search & Pagination */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PropertyCard />
      </div>
    </div>
  );
}
