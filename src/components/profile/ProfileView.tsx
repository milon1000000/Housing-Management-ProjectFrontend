"use client";

import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Edit3,
  KeyRound,
  LayoutDashboard,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserCheck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { UserProfileData } from "@/types/auth.type";
import { UpdateProfileDialog } from "./UpdateProfile";

interface ProfileViewProps {
  user?: UserProfileData;
  isLoading: boolean;
}

export function ProfileView({ user, isLoading }: ProfileViewProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF7F0]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 animate-pulse">
          <div className="h-48 rounded-2xl sm:rounded-3xl bg-[#1C6440]/15" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-28 rounded-2xl bg-white border border-[#EBE5D8]"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-72 rounded-2xl bg-white border border-[#EBE5D8]" />
            <div className="h-72 rounded-2xl bg-white border border-[#EBE5D8]" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[65vh] bg-[#FAF7F0] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-2xl border border-[#EBE5D8] bg-white p-10 text-center space-y-4 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
          <div className="size-14 rounded-2xl bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center mx-auto">
            <AlertCircle className="size-7" />
          </div>
          <h2 className="text-xl font-bold text-[#141D18]">
            User Data Not Found
          </h2>
          <p className="text-xs md:text-sm text-[#6B7280]">
            Please sign in or reload the page to view your profile details.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Button
              variant="outline"
              onClick={() => window.location.reload()}
              className="rounded-xl border-[#EBE5D8] text-[#1C6440] hover:bg-[#DCEFE0]/60 font-semibold cursor-pointer"
            >
              Try Again
            </Button>
            <Link
              href="/login"
              className="inline-flex items-center px-5 py-2 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white text-sm font-semibold transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  const joinDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "N/A";

  const contactNumber =
    user.role === "TENANT"
      ? user.tenant?.contactNumber
      : user.landlord?.contactNumber;

  const address =
    user.role === "TENANT" ? user.tenant?.address : user.landlord?.address;

  const dashboardHref =
    user.role === "ADMIN"
      ? "/admin"
      : user.role === "LANDLORD"
        ? "/landlord"
        : "/user";

  const isActive = user.status === "ACTIVE";

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#141D18] pb-16">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8 sm:px-6 lg:px-8 space-y-6">
        {/* 1. Dashboard-Style Dark Forest Green Profile Hero Banner */}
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
              background:
                "radial-gradient(circle, #DCEFE0 0%, transparent 70%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 size-80 rounded-full opacity-15"
            style={{
              background:
                "radial-gradient(circle, #EBAF3E 0%, transparent 72%)",
            }}
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
              <Avatar className="h-22 w-22 sm:h-24 sm:w-24 rounded-2xl border-2 border-white/25 shadow-md shrink-0">
                <AvatarImage
                  src={user.imageUrl}
                  alt={user.name}
                  className="object-cover"
                />
                <AvatarFallback className="rounded-2xl bg-white/15 text-2xl font-bold text-[#FBE9C4]">
                  {initials}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full capitalize",
                      isActive
                        ? "bg-[#DCEFE0] text-[#1C6440]"
                        : "bg-[#F4DAD5] text-[#DF6153]",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        isActive ? "bg-[#1C6440]" : "bg-[#DF6153]",
                      )}
                    />
                    {user.status.toLowerCase()}
                  </span>

                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-white/15 text-[#FBE9C4] border border-white/15">
                    <UserCheck className="size-3.5 text-[#EBAF3E]" />
                    {user.role}
                  </span>

                  {user.emailVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-white/10 text-[#DCEFE0] border border-white/15">
                      <CheckCircle2 className="size-3.5" />
                      Verified Email
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  {user.name}
                </h1>

                <p className="text-xs sm:text-sm text-white/80 flex items-center justify-center sm:justify-start gap-1.5">
                  <Mail className="size-4 text-[#EBAF3E] shrink-0" />
                  <span>{user.email}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2.5 shrink-0">
              <Button
                type="button"
                onClick={() => setIsEditDialogOpen(true)}
                className="h-10 px-5 rounded-xl bg-[#EBAF3E] hover:bg-[#DF9E28] text-[#141D18] font-bold text-xs sm:text-sm gap-2 cursor-pointer"
              >
                <Edit3 className="size-4" />
                <span>Edit Profile</span>
              </Button>

              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs sm:text-sm transition-colors"
              >
                <LayoutDashboard className="size-4 text-[#DCEFE0]" />
                <span>Dashboard</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 2. 4-Tone Dashboard KPI Summary Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#6B7280]">
                Account Role
              </span>
              <span className="size-8 rounded-lg bg-[#DCEAF8] text-[#5E99D1] flex items-center justify-center">
                <UserCheck className="size-4" />
              </span>
            </div>
            <p className="mt-2.5 text-lg sm:text-xl font-bold text-[#141D18] capitalize">
              {user.role.toLowerCase()}
            </p>
            <p className="mt-1 text-xs font-medium text-[#427AB1]">
              Portal access level
            </p>
          </div>

          <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#6B7280]">
                Email Status
              </span>
              <span
                className={cn(
                  "size-8 rounded-lg flex items-center justify-center",
                  user.emailVerified
                    ? "bg-[#DCEFE0] text-[#1C6440]"
                    : "bg-[#FBE9C4] text-[#B87D14]",
                )}
              >
                {user.emailVerified ? (
                  <CheckCircle2 className="size-4" />
                ) : (
                  <XCircle className="size-4" />
                )}
              </span>
            </div>
            <p
              className={cn(
                "mt-2.5 text-lg sm:text-xl font-bold",
                user.emailVerified ? "text-[#1C6440]" : "text-[#B87D14]",
              )}
            >
              {user.emailVerified ? "Verified" : "Unverified"}
            </p>
            <p className="mt-1 text-xs font-medium text-[#6B7280]">
              Identity check
            </p>
          </div>

          <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#6B7280]">
                Sign-In Method
              </span>
              <span className="size-8 rounded-lg bg-[#FBE9C4] text-[#B87D14] flex items-center justify-center">
                <KeyRound className="size-4" />
              </span>
            </div>
            <p className="mt-2.5 text-lg sm:text-xl font-bold text-[#141D18] truncate">
              {user.authProvider === "GOOGLE" ? "Google" : "Email"}
            </p>
            <p className="mt-1 text-xs font-medium text-[#B87D14]">
              Auth provider
            </p>
          </div>

          <div className="rounded-2xl border border-[#EBE5D8] bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(28,100,64,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#6B7280]">
                Member Since
              </span>
              <span className="size-8 rounded-lg bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center">
                <Calendar className="size-4" />
              </span>
            </div>
            <p className="mt-2.5 text-lg sm:text-xl font-bold text-[#141D18] truncate">
              {joinDate}
            </p>
            <p className="mt-1 text-xs font-medium text-[#DF6153]">
              Registration date
            </p>
          </div>
        </div>

        {/* 3. Detailed Info Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Account Details Card */}
          <div className="rounded-2xl border border-[#EBE5D8] bg-white p-6 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-[#F0ECE3]">
              <div className="size-10 rounded-xl bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center shrink-0">
                <UserCheck className="size-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#141D18]">
                  Account Details
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Your personal and contact information
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                <span className="text-xs text-[#6B7280] font-medium">
                  User Role
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#DCEAF8] text-[#427AB1] text-xs font-bold tracking-wide">
                  {user.role}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                <span className="text-xs text-[#6B7280] font-medium flex items-center gap-2">
                  <Phone className="size-3.5 text-[#5E99D1]" /> Contact Number
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#141D18] font-mono">
                  {contactNumber || "Not provided"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                <span className="text-xs text-[#6B7280] font-medium flex items-center gap-2 shrink-0">
                  <MapPin className="size-3.5 text-[#DF6153]" /> Address
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#141D18] text-right truncate max-w-[220px]">
                  {address || "Not provided"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                <span className="text-xs text-[#6B7280] font-medium">
                  Auth Provider
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#141D18]">
                  {user.authProvider}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                <span className="text-xs text-[#6B7280] font-medium flex items-center gap-2">
                  <Calendar className="size-3.5 text-[#1C6440]" /> Joined Date
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#141D18]">
                  {joinDate}
                </span>
              </div>
            </div>
          </div>

          {/* Security & Status Card */}
          <div className="rounded-2xl border border-[#EBE5D8] bg-white p-6 shadow-[0_2px_10px_rgba(28,100,64,0.03)] space-y-5 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-[#F0ECE3]">
                <div className="size-10 rounded-xl bg-[#FBE9C4] text-[#B87D14] flex items-center justify-center shrink-0">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#141D18]">
                    Security &amp; Status
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Verification status and access controls
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                  <span className="text-xs text-[#6B7280] font-medium">
                    Email Verified
                  </span>
                  {user.emailVerified ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DCEFE0] text-[#1C6440] text-xs font-semibold">
                      <CheckCircle2 className="size-3.5" /> Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FBE9C4] text-[#B87D14] text-xs font-semibold">
                      <XCircle className="size-3.5" /> Unverified
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                  <span className="text-xs text-[#6B7280] font-medium">
                    Password Update
                  </span>
                  {user.needPasswordChange ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F4DAD5] text-[#DF6153] text-xs font-semibold">
                      Required
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#DCEFE0] text-[#1C6440] text-xs font-semibold">
                      Up to Date
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF7F0] border border-[#EBE5D8]">
                  <span className="text-xs text-[#6B7280] font-medium">
                    Account Status
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold",
                      isActive
                        ? "bg-[#DCEFE0] text-[#1C6440]"
                        : "bg-[#F4DAD5] text-[#DF6153]",
                    )}
                  >
                    {user.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#DCEFE0]/45 border border-[#1C6440]/15 flex items-start gap-3">
              <ShieldCheck className="size-5 text-[#1C6440] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-[#141D18]">
                  Profile Protection Active
                </p>
                <p className="text-xs text-[#4B5563] leading-relaxed">
                  Keep your contact number and address updated for faster
                  booking coordination and landlord communication.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Dialog */}
      <UpdateProfileDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        user={user}
      />
    </div>
  );
}
