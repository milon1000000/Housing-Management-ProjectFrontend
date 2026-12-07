import { Suspense } from "react";
import BookingCard from "@/components/booking/booking-card";

export const metadata = {
  title: "My Room Bookings | Tenant Dashboard",
  description:
    "Review your rental room bookings, complete your bKash payment, and track your move-in schedule.",
};

export default function Booking() {
  return (
    <div className="p-4 sm:p-6 lg:p-7 max-w-[1400px] mx-auto">
      <Suspense
        fallback={
          <div className="space-y-6 animate-pulse">
            <div className="h-44 rounded-2xl bg-[#1C6440]/15" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-28 rounded-2xl bg-white border border-[#EBE5D8]"
                />
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-64 bg-white border border-[#EBE5D8] rounded-2xl" />
              <div className="h-64 bg-white border border-[#EBE5D8] rounded-2xl" />
            </div>
          </div>
        }
      >
        <BookingCard />
      </Suspense>
    </div>
  );
}
