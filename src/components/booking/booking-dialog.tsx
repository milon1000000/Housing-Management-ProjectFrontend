"use client";

import {
  AlertCircle,
  Banknote,
  Calendar,
  CheckCircle2,
  DoorOpen,
  Info,
  Loader2,
  Users,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { useBooking, useGetMe } from "@/hooks";
import { cn } from "@/lib/utils";
import type { Property } from "@/types/property.type";
import type { Room } from "@/types/room.type";

interface BookingDialogProps {
  room: Room;
  property?: Property;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export default function BookingDialog({
  room,
  property,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
}: BookingDialogProps) {
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setIsOpen = setControlledOpen || setInternalOpen;

  const { data: userData } = useGetMe();
  const currentUser = userData?.data;
  const isLoggedIn = Boolean(currentUser);
  const isTenant = currentUser?.role === "TENANT";

  const todayStr = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(todayStr);

  const maxSeats = Math.max(1, room.availableSeats ?? room.capacity ?? 1);
  const [seatCount, setSeatCount] = useState<number>(1);

  const { mutate: createBooking, isPending } = useBooking();

  const totalRent = (room.rentAmount || 0) * seatCount;
  const isRoomAvailable =
    room.status === "AVAILABLE" || !room.status || room.status === "available";

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isLoggedIn) {
      toast.add({
        title: "Login Required",
        description: "Please login with your tenant account to book a room.",
        type: "error",
      });
      router.push(`/login?redirect=/room/${room.id}`);
      return;
    }

    if (!startDate) {
      toast.add({
        title: "Start Date Required",
        description: "Please select when you want your booking to start.",
        type: "error",
      });
      return;
    }

    const payload = {
      propertyId: room.propertyId || property?.id || "",
      roomId: room.id,
      startDate: new Date(startDate).toISOString(),
      seatCount: Number(seatCount),
    };

    createBooking(payload, {
      onSuccess: (res: { message?: string }) => {
        toast.add({
          title: "Booking Requested",
          description:
            res?.message ||
            "Your room booking request was submitted successfully! Redirecting to booking page...",
          type: "success",
        });
        setIsOpen(false);
        router.push("/user/my-booking");
      },
      onError: (err: unknown) => {
        const parsed = err as { data?: { message?: string }; message?: string };
        const errorMsg =
          parsed?.data?.message ||
          parsed?.message ||
          "Failed to submit booking. Please try again.";
        toast.add({
          title: "Booking Failed",
          description: errorMsg,
          type: "error",
        });
      },
    });
  };

  return (
    <>
      {trigger ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="w-full text-left cursor-pointer"
        >
          {trigger}
        </button>
      ) : (
        <Button
          type="button"
          size="lg"
          onClick={() => setIsOpen(true)}
          disabled={
            !isRoomAvailable ||
            (room.availableSeats !== undefined && room.availableSeats <= 0)
          }
          className="w-full h-12 text-sm font-bold rounded-xl gap-2 shadow-xs bg-[#4A1224] hover:bg-[#3B0D1D] text-white cursor-pointer"
        >
          <DoorOpen className="w-5 h-5" />
          <span>
            {isRoomAvailable ? "Book This Room Now" : "Currently Unavailable"}
          </span>
        </Button>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg p-0 overflow-hidden rounded-2xl border border-[#EFE7DD] shadow-xl bg-white">
          {/* Dashboard-Style Dark Forest Green Header Banner */}
          <div
            className="p-6 text-white space-y-2"
            style={{
              background:
                "linear-gradient(135deg, #3A0D1C 0%, #4E1528 52%, #6E283D 100%)",
            }}
          >
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "text-[11px] font-semibold px-2.5 py-0.5 rounded-full",
                  isRoomAvailable
                    ? "bg-[#F4E1E4] text-[#4A1224]"
                    : "bg-[#F4E1E4] text-[#B84A58]",
                )}
              >
                {isRoomAvailable ? "Available for Booking" : "Booked"}
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-[#F6EAD9] border border-white/15">
                Unit {room.roomNumber}
              </span>
            </div>

            <DialogTitle className="text-xl font-bold tracking-tight text-white">
              Book Room {room.roomNumber}
            </DialogTitle>
            <DialogDescription className="text-xs text-white/80">
              {property?.title || "Rental Property"} •{" "}
              {property?.city || "City"}
            </DialogDescription>
          </div>

          {/* Room Mini Summary & Form */}
          <div className="p-6 space-y-5">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-[#FBF6EE] border border-[#EFE7DD]">
              <div className="relative h-16 w-20 rounded-xl overflow-hidden bg-[#F4E1E4]/40 shrink-0 border border-[#EFE7DD]">
                {property?.imageUrl?.[0] ? (
                  <Image
                    src={property.imageUrl[0]}
                    alt={`Room ${room.roomNumber}`}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#4A1224]/50">
                    <DoorOpen className="w-7 h-7" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-bold text-[#231419] truncate">
                  {property?.title || `Room ${room.roomNumber}`}
                </p>
                <p className="text-xs text-[#6B7280] truncate">
                  {property?.address || "Location details"}
                </p>
                <div className="flex items-center gap-2 pt-0.5 text-xs">
                  <span className="font-bold text-[#4A1224] tabular-nums">
                    ৳{room.rentAmount?.toLocaleString()}{" "}
                    <span className="font-normal text-[11px] text-[#6B7280]">
                      / seat / mo
                    </span>
                  </span>
                  <span className="text-[#EFE7DD]">•</span>
                  <span className="text-[#6B7280] text-[11px]">
                    {maxSeats} {maxSeats === 1 ? "seat" : "seats"} vacant
                  </span>
                </div>
              </div>
            </div>

            <form
              id="booking-form"
              onSubmit={handleBookingSubmit}
              className="space-y-4"
            >
              {/* Start Date */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="startDate"
                  className="text-xs font-semibold text-[#3B282E] flex items-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#4A1224]" />
                  Move-in / Start Date
                </Label>
                <Input
                  id="startDate"
                  type="date"
                  min={todayStr}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  className="rounded-xl h-10 text-xs sm:text-sm bg-[#FBF6EE]/70 border-[#EFE7DD] focus-visible:border-[#4A1224] focus-visible:ring-[#4A1224]/20"
                />
                <p className="text-[11px] text-[#6B7280]">
                  Select the starting date for your lease/occupancy.
                </p>
              </div>

              {/* Seat Count */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="seatCount"
                    className="text-xs font-semibold text-[#3B282E] flex items-center gap-1.5"
                  >
                    <Users className="w-3.5 h-3.5 text-[#8C3246]" />
                    Number of Seats
                  </Label>
                  <span className="text-[11px] text-[#6B7280]">
                    Max: {maxSeats} {maxSeats === 1 ? "seat" : "seats"}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Input
                    id="seatCount"
                    type="number"
                    min={1}
                    max={maxSeats}
                    value={seatCount}
                    onChange={(e) => {
                      const val = Number.parseInt(e.target.value, 10);
                      if (!Number.isNaN(val)) {
                        setSeatCount(Math.max(1, Math.min(val, maxSeats)));
                      }
                    }}
                    className="rounded-xl h-10 text-xs sm:text-sm bg-[#FBF6EE]/70 border-[#EFE7DD] focus-visible:border-[#4A1224] focus-visible:ring-[#4A1224]/20 w-28"
                    required
                  />
                  <span className="text-xs text-[#6B7280]">
                    {seatCount === 1 ? "Seat chosen" : "Seats chosen"}
                  </span>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="p-4 rounded-xl bg-[#F4E1E4]/45 border border-[#4A1224]/15 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#4B5563]">
                  <span>Monthly Rent per seat</span>
                  <span className="font-semibold text-[#231419] tabular-nums">
                    ৳{room.rentAmount?.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-[#4B5563]">
                  <span>Seats to book</span>
                  <span className="font-semibold text-[#231419]">
                    × {seatCount}
                  </span>
                </div>

                <div className="h-px bg-[#4A1224]/15 my-1" />

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#231419] flex items-center gap-1.5">
                    <Banknote className="w-4 h-4 text-[#4A1224]" />
                    Total Monthly Rent
                  </span>
                  <span className="text-lg font-bold text-[#4A1224] tabular-nums">
                    ৳{totalRent.toLocaleString()}{" "}
                    <span className="text-xs font-normal text-[#4B5563]">
                      BDT
                    </span>
                  </span>
                </div>
              </div>

              {/* Auth notices */}
              {!isLoggedIn && (
                <div className="p-3 rounded-xl bg-[#F6EAD9]/70 border border-[#C99E64]/40 text-xs text-[#8A5A0B] flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#9A6E35]" />
                  <p className="text-[11px] leading-relaxed">
                    You must be logged in as a Tenant to book. If you confirm,
                    you will be redirected to the login page.
                  </p>
                </div>
              )}

              {isLoggedIn && !isTenant && (
                <div className="p-3 rounded-xl bg-[#F4E1E4]/70 border border-[#B84A58]/30 text-xs text-[#A3362B] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B84A58]" />
                  <p className="text-[11px] leading-relaxed">
                    You are currently logged in as {currentUser?.role}. Only
                    tenants can book rental rooms.
                  </p>
                </div>
              )}
            </form>
          </div>

          {/* Footer Actions */}
          <div className="p-4 sm:p-5 bg-[#FBF6EE] border-t border-[#EFE7DD] flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isPending}
              className="rounded-xl text-xs h-10 px-4 border-[#EFE7DD] bg-white text-[#4B5563] hover:bg-[#FBF6EE] cursor-pointer"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              form="booking-form"
              disabled={
                isPending || !isRoomAvailable || (isLoggedIn && !isTenant)
              }
              className="rounded-xl text-xs h-10 font-bold px-5 gap-2 bg-[#4A1224] hover:bg-[#3B0D1D] text-white cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting Booking...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Confirm &amp; Book Room
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
