"use client";

import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Home,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { useApproveRejectLandlord, useGetSingleLandlord } from "@/hooks";
import type { Landlord } from "@/types/landloard.type";

interface SingleLandlordSheetProps {
  landlordId: string;
}

export function SingleLandloardSheet({ landlordId }: SingleLandlordSheetProps) {
  const [open, setOpen] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const { data, isLoading } = useGetSingleLandlord(open ? landlordId : "");
  const { mutate: approveReject, isPending: isActionPending } =
    useApproveRejectLandlord();

  const landlord: Landlord | undefined = data?.data;

  const handleApprove = () => {
    approveReject(
      {
        landlordId,
        verificationStatus: "APPROVED",
      },
      {
        onSuccess: () => {
          toast.add({
            title: "Application Approved",
            description:
              "Landlord has been approved and login credentials sent via email.",
            type: "success",
          });
          setOpen(false);
        },
        onError: (err: unknown) => {
          const parsed = err as {
            data?: { message?: string };
            message?: string;
          };
          toast.add({
            title: "Approval Failed",
            description:
              parsed?.data?.message ||
              parsed?.message ||
              "Failed to approve landlord.",
            type: "error",
          });
        },
      },
    );
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) {
      toast.add({
        title: "Reason Required",
        description: "Please specify a reason for rejecting this application.",
        type: "error",
      });
      return;
    }

    approveReject(
      {
        landlordId,
        verificationStatus: "REJECTED",
        rejectionReason: rejectionReason.trim(),
      },
      {
        onSuccess: () => {
          toast.add({
            title: "Application Rejected",
            description: "Landlord application has been rejected.",
            type: "success",
          });
          setIsRejecting(false);
          setRejectionReason("");
          setOpen(false);
        },
        onError: (err: unknown) => {
          const parsed = err as {
            data?: { message?: string };
            message?: string;
          };
          toast.add({
            title: "Rejection Failed",
            description:
              parsed?.data?.message ||
              parsed?.message ||
              "Failed to reject landlord.",
            type: "error",
          });
        },
      },
    );
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (!newOpen) {
          setIsRejecting(false);
          setRejectionReason("");
        }
      }}
    >
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3 rounded-xl text-xs font-semibold gap-1.5 border-[#EBE5D8] bg-[#FAF7F0] text-[#1C6440] hover:bg-[#1C6440] hover:text-white hover:border-[#1C6440] transition-colors cursor-pointer"
          >
            <Eye className="size-3.5" />
            <span>Review</span>
          </Button>
        }
      />

      <SheetContent className="w-full sm:max-w-lg overflow-y-auto p-0 bg-[#FAF7F0] border-l-[#EBE5D8] flex flex-col">
        {/* Dark Forest Green Header */}
        <div
          className="p-6 text-white shrink-0"
          style={{
            background:
              "linear-gradient(135deg, #1C6440 0%, #165134 55%, #207048 100%)",
          }}
        >
          <SheetHeader className="text-left space-y-1 p-0">
            <SheetTitle className="text-lg font-bold text-white">
              Landlord Profile Review
            </SheetTitle>
            <SheetDescription className="text-xs text-white/80">
              Review detailed application info and verify account status.
            </SheetDescription>
          </SheetHeader>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {isLoading ? (
            <div className="flex h-64 flex-col items-center justify-center gap-2.5">
              <Loader2 className="h-6 w-6 animate-spin text-[#1C6440]" />
              <span className="text-xs font-medium text-[#6B7280]">
                Loading profile...
              </span>
            </div>
          ) : !landlord ? (
            <div className="p-6 text-center text-xs text-[#6B7280] rounded-2xl border border-[#EBE5D8] bg-white">
              Landlord details could not be loaded.
            </div>
          ) : (
            <div className="space-y-5">
              {/* User Profile Card */}
              <div className="flex items-center gap-4 rounded-2xl border border-[#EBE5D8] bg-white p-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
                <Avatar className="h-14 w-14 border-2 border-[#DCEFE0]">
                  <AvatarImage
                    src={landlord.user?.imageUrl || ""}
                    alt={landlord.name}
                  />
                  <AvatarFallback className="text-lg font-bold uppercase text-[#1C6440] bg-[#DCEFE0]">
                    {landlord.name?.charAt(0) || "L"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-base text-[#141D18] truncate capitalize">
                      {landlord.name}
                    </h3>
                    {landlord.verificationStatus === "APPROVED" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#DCEFE0] text-[#1C6440] text-[11px] font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> Approved
                      </span>
                    )}
                    {landlord.verificationStatus === "PENDING" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FBE9C4] text-[#B87D14] text-[11px] font-semibold">
                        <Clock className="w-3 h-3" /> Pending
                      </span>
                    )}
                    {landlord.verificationStatus === "REJECTED" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F4DAD5] text-[#DF6153] text-[11px] font-semibold">
                        <XCircle className="w-3 h-3" /> Rejected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#6B7280] truncate">
                    {landlord.email}
                  </p>
                  <p className="text-[11px] text-[#6B7280] mt-0.5 font-mono truncate">
                    ID: {landlord.id}
                  </p>
                </div>
              </div>

              {/* Contact & Verification Info */}
              <div className="grid gap-2.5 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl border border-[#EBE5D8] bg-white">
                  <span className="flex items-center gap-2 text-[#6B7280] font-medium">
                    <span className="size-6 rounded-lg bg-[#DCEAF8] text-[#5E99D1] flex items-center justify-center">
                      <Phone className="h-3.5 w-3.5" />
                    </span>
                    Phone Number
                  </span>
                  <span className="font-semibold font-mono text-[#141D18]">
                    {landlord.contactNumber || "N/A"}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl border border-[#EBE5D8] bg-white">
                  <span className="flex items-center gap-2 text-[#6B7280] font-medium">
                    <span className="size-6 rounded-lg bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center">
                      <ShieldCheck className="h-3.5 w-3.5" />
                    </span>
                    NID / Passport
                  </span>
                  <span className="font-semibold font-mono text-[#141D18]">
                    {landlord.nidOrPassportNumber || "N/A"}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl border border-[#EBE5D8] bg-white">
                  <span className="flex items-center gap-2 text-[#6B7280] font-medium">
                    <span className="size-6 rounded-lg bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center">
                      <MapPin className="h-3.5 w-3.5" />
                    </span>
                    Address
                  </span>
                  <span className="font-semibold text-[#141D18] text-right truncate max-w-[200px]">
                    {landlord.address || "N/A"}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl border border-[#EBE5D8] bg-white">
                  <span className="flex items-center gap-2 text-[#6B7280] font-medium">
                    <span className="size-6 rounded-lg bg-[#FBE9C4] text-[#B87D14] flex items-center justify-center">
                      <Calendar className="h-3.5 w-3.5" />
                    </span>
                    Registered
                  </span>
                  <span className="font-semibold text-[#141D18]">
                    {new Date(landlord.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {/* Rejection Alert if already rejected */}
              {landlord.verificationStatus === "REJECTED" &&
                landlord.rejectionReason && (
                  <div className="rounded-xl border border-[#DF6153]/30 bg-[#F4DAD5]/60 p-3.5 text-xs text-[#DF6153]">
                    <div className="flex items-center gap-1.5 font-bold">
                      <AlertCircle className="h-4 w-4" /> Rejection Reason:
                    </div>
                    <p className="mt-1 text-[#7F2A21]">
                      {landlord.rejectionReason}
                    </p>
                  </div>
                )}

              {/* Listed Properties Info */}
              <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4">
                <div className="flex items-center justify-between text-xs font-bold text-[#141D18] mb-3">
                  <span className="flex items-center gap-1.5">
                    <Home className="h-4 w-4 text-[#1C6440]" /> Managed
                    Properties
                  </span>
                  <span className="rounded-full bg-[#DCEFE0] text-[#1C6440] px-2.5 py-0.5 text-[11px] font-bold">
                    {landlord.properties?.length || 0}
                  </span>
                </div>

                {landlord.properties && landlord.properties.length > 0 ? (
                  <div className="space-y-2">
                    {landlord.properties.slice(0, 3).map((prop) => (
                      <div
                        key={prop.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8] text-xs"
                      >
                        <span className="font-semibold text-[#141D18] truncate max-w-[200px]">
                          {prop.title}
                        </span>
                        <span className="font-bold text-[#1C6440] tabular-nums">
                          ৳{prop.rentPrice?.toLocaleString()}
                        </span>
                      </div>
                    ))}
                    {landlord.properties.length > 3 && (
                      <p className="text-[11px] text-center text-[#6B7280] pt-1">
                        +{landlord.properties.length - 3} more properties
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-[#6B7280] text-center py-3 bg-[#FAF7F0] rounded-xl border border-dashed border-[#EBE5D8]">
                    No properties registered yet.
                  </p>
                )}
              </div>

              {/* Reject Reason Form */}
              {isRejecting && (
                <div className="rounded-2xl border border-[#DF6153]/35 bg-[#F4DAD5]/40 p-4 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#DF6153]">
                    <XCircle className="h-4 w-4" /> Provide Rejection Reason
                  </div>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Enter detailed reason for rejection (required)..."
                    className="w-full rounded-xl border border-[#EBE5D8] bg-white p-3 text-xs text-[#141D18] focus:outline-none focus:border-[#DF6153] focus:ring-2 focus:ring-[#DF6153]/20 min-h-[80px]"
                  />
                  <div className="flex gap-2 justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isActionPending}
                      onClick={() => {
                        setIsRejecting(false);
                        setRejectionReason("");
                      }}
                      className="rounded-xl text-xs cursor-pointer"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={isActionPending || !rejectionReason.trim()}
                      onClick={handleReject}
                      className="rounded-xl bg-[#DF6153] hover:bg-[#C94D40] text-white text-xs font-semibold cursor-pointer"
                    >
                      {isActionPending ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />{" "}
                          Rejecting...
                        </>
                      ) : (
                        "Confirm Reject"
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Footer */}
        <SheetFooter className="border-t border-[#EBE5D8] bg-white px-6 py-4 flex-row gap-2 sm:justify-between items-center shrink-0">
          <SheetClose
            render={
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl border-[#EBE5D8] text-[#4B5563] hover:bg-[#FAF7F0] cursor-pointer"
              >
                Close
              </Button>
            }
          />

          {landlord &&
            landlord.verificationStatus === "PENDING" &&
            !isRejecting && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl text-[#DF6153] border-[#DF6153]/30 bg-[#F4DAD5]/40 hover:bg-[#F4DAD5] hover:text-[#DF6153] cursor-pointer"
                  disabled={isActionPending}
                  onClick={() => setIsRejecting(true)}
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Reject
                </Button>
                <Button
                  size="sm"
                  className="rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white font-semibold cursor-pointer"
                  disabled={isActionPending}
                  onClick={handleApprove}
                >
                  {isActionPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-1.5" />{" "}
                      Approving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4 mr-1" /> Approve
                    </>
                  )}
                </Button>
              </div>
            )}

          {landlord && landlord.verificationStatus === "APPROVED" && (
            <span className="text-xs text-[#1C6440] font-semibold flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> Already Approved
            </span>
          )}

          {landlord && landlord.verificationStatus === "REJECTED" && (
            <span className="text-xs text-[#DF6153] font-semibold flex items-center gap-1">
              <XCircle className="h-3.5 w-3.5" /> Application Rejected
            </span>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
