"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Camera, CheckCircle2, Loader2 } from "lucide-react";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUpdateProfile } from "@/hooks";
import type { UserProfileData } from "@/types/auth.type";

interface UpdateProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: UserProfileData | null;
}

export function UpdateProfileDialog({
  open,
  onOpenChange,
  user,
}: UpdateProfileDialogProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentContact =
    user?.role === "TENANT"
      ? user?.tenant?.contactNumber
      : user?.landlord?.contactNumber;

  const currentAddress =
    user?.role === "TENANT" ? user?.tenant?.address : user?.landlord?.address;

  const [name, setName] = useState(user?.name || "");
  const [contactNumber, setContactNumber] = useState(currentContact || "");
  const [address, setAddress] = useState(currentAddress || "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(user?.name || "");
      setContactNumber(currentContact || "");
      setAddress(currentAddress || "");
      setSelectedFile(null);
      setPreviewUrl(null);
    }
  }, [open, user, currentContact, currentAddress]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const formData = new FormData();

    const payload = {
      name,
      contactNumber,
      address,
    };
    formData.append("data", JSON.stringify(payload));

    if (selectedFile) {
      formData.append("profileImage", selectedFile);
    }

    updateProfile(formData, {
      onSuccess: (res: {
        data?: {
          tenant?: { contactNumber?: string; address?: string };
          landlord?: { contactNumber?: string; address?: string };
        };
      }) => {
        toast.success("Profile updated successfully");

        const updatedData = res?.data;
        if (typeof window !== "undefined" && user?.id) {
          localStorage.setItem(
            `profile_extra_${user.id}`,
            JSON.stringify({
              contactNumber:
                updatedData?.tenant?.contactNumber ||
                updatedData?.landlord?.contactNumber ||
                contactNumber,
              address:
                updatedData?.tenant?.address ||
                updatedData?.landlord?.address ||
                address,
            }),
          );
        }

        if (res?.data) {
          queryClient.setQueryData(
            ["user"],
            (old: Record<string, unknown> | undefined) => ({
              ...old,
              ...res,
              data: {
                ...(old?.data as Record<string, unknown> | undefined),
                ...res.data,
              },
            }),
          );
        }

        queryClient.invalidateQueries({ queryKey: ["user"] });
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        const err = error as {
          response?: { data?: { message?: string } };
          data?: { message?: string };
          message?: string;
        };
        const errorMsg =
          err?.response?.data?.message ||
          err?.data?.message ||
          err?.message ||
          "Failed to update profile";
        toast.error(errorMsg);
      },
    });
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden rounded-2xl border border-[#EFE7DD] bg-white">
        {/* Dark Forest Green Header */}
        <div
          className="p-6 text-white"
          style={{
            background:
              "linear-gradient(135deg, #3A0D1C 0%, #4E1528 52%, #6E283D 100%)",
          }}
        >
          <DialogHeader className="text-left space-y-1">
            <DialogTitle className="text-lg font-bold text-white">
              Edit Profile
            </DialogTitle>
            <DialogDescription className="text-xs text-white/80">
              Update your personal profile information and avatar.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Avatar Upload & Preview */}
          <div className="flex flex-col items-center justify-center gap-3 p-4 rounded-2xl bg-[#FBF6EE] border border-[#EFE7DD]">
            <div className="relative">
              <Avatar className="h-24 w-24 border-2 border-[#F4E1E4] shadow-sm">
                <AvatarImage
                  src={previewUrl || user?.imageUrl}
                  alt={user?.name}
                  className="object-cover"
                />
                <AvatarFallback className="bg-[#F4E1E4] text-xl font-bold text-[#4A1224]">
                  {initials}
                </AvatarFallback>
              </Avatar>

              <button
                type="button"
                aria-label="Upload profile image"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-[#4A1224] text-white shadow transition hover:bg-[#3B0D1D] focus:outline-none focus:ring-2 focus:ring-[#4A1224] cursor-pointer"
              >
                <Camera className="h-4 w-4" />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
            </div>
            <p className="text-xs text-[#6B7280] text-center">
              Click the camera icon to upload a new picture (Max 5MB)
            </p>
          </div>

          {/* Text Fields */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="name"
                className="text-xs font-semibold text-[#3B282E]"
              >
                Full Name
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
                className="h-10 rounded-xl border-[#EFE7DD] bg-[#FBF6EE]/70 text-sm text-[#231419] focus-visible:border-[#4A1224] focus-visible:ring-[#4A1224]/20"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="contactNumber"
                className="text-xs font-semibold text-[#3B282E]"
              >
                Contact Number
              </Label>
              <Input
                id="contactNumber"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="e.g. +8801700000000"
                className="h-10 rounded-xl border-[#EFE7DD] bg-[#FBF6EE]/70 text-sm text-[#231419] focus-visible:border-[#4A1224] focus-visible:ring-[#4A1224]/20"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="address"
                className="text-xs font-semibold text-[#3B282E]"
              >
                Address
              </Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Dhaka, Bangladesh"
                className="h-10 rounded-xl border-[#EFE7DD] bg-[#FBF6EE]/70 text-sm text-[#231419] focus-visible:border-[#4A1224] focus-visible:ring-[#4A1224]/20"
              />
            </div>
          </div>

          <DialogFooter className="pt-3 border-t border-[#F3ECE4] gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
              className="rounded-xl border-[#EFE7DD] text-[#4B5563] hover:bg-[#FBF6EE] cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-[#4A1224] hover:bg-[#3B0D1D] text-white font-semibold gap-1.5 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
