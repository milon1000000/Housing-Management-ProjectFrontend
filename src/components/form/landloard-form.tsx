"use client";

import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { Home, ShieldCheck, UserCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLandloardApply } from "@/hooks";
import { landlordRegistrationValidationSchema } from "@/validation/landloard.validation";
import { Button } from "../ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";
import { toast } from "../ui/toast";

export default function LandlordForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutate: applyLandlord, isPending } = useLandloardApply();

  const form = useForm({
    defaultValues: {
      user: {
        name: "",
        email: "",
        contactNumber: "",
      },
      landlord: {
        address: "",
        nidOrPassportNumber: "",
      },
    },
    validators: {
      onSubmit: landlordRegistrationValidationSchema,
    },
    onSubmit: ({ value }) => {
      applyLandlord(value, {
        onSuccess: (res: { message?: string }) => {
          toast.add({
            title: "Application Submitted",
            description:
              res?.message ||
              "Your landlord application has been submitted successfully.",
            type: "success",
          });
          queryClient.invalidateQueries({ queryKey: ["user"] });

          const params = new URLSearchParams();
          params.set("email", value.user.email);
          params.set("mode", "landlord");
          router.push(`/register/verify-account?${params.toString()}`);
        },
        onError: (err: unknown) => {
          const parsed = err as {
            data?: { message?: string };
            message?: string;
          };
          toast.add({
            title: "Application Failed",
            description:
              parsed?.data?.message ||
              parsed?.message ||
              "Could not submit application. Please check your information.",
            type: "error",
          });
        },
      });
    },
  });

  return (
    <div className="flex flex-col">
      {/* Compact Forest-Green Form Header */}
      <div
        className="relative overflow-hidden px-6 py-6 text-white text-center"
        style={{
          background:
            "linear-gradient(135deg, #3A0D1C 0%, #4E1528 52%, #6E283D 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full opacity-20"
          style={{
            background: "radial-gradient(circle, #F4E1E4 0%, transparent 70%)",
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#F6EAD9] hover:text-white transition-colors"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-white/15 text-[#F4E1E4]">
              <Home className="size-4" />
            </span>
            <span>HousingManagement</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Apply as Landlord
          </h1>
          <p className="text-xs text-white/80">
            Provide your personal and verification details to list properties
          </p>
        </div>
      </div>

      {/* Form Body */}
      <div className="p-6 sm:p-7 flex flex-col gap-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          <FieldGroup className="gap-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4A1224]">
              <span className="size-6 rounded-lg bg-[#F4E1E4] text-[#4A1224] flex items-center justify-center">
                <UserCheck className="size-3.5" />
              </span>
              <span>Personal Information</span>
            </div>

            {/* Full Name */}
            <form.Field name="user.name">
              {(field) => {
                const isInvalid =
                  (field.state.meta.isTouched || form.state.isSubmitted) &&
                  !field.state.meta.isValid;

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-xs font-semibold text-[#3B282E]"
                    >
                      Full Name
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      placeholder="e.g. Md. Rahim Uddin"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      className="h-10 rounded-xl border-[#EFE7DD] bg-[#FBF6EE]/70 text-sm text-[#231419] placeholder:text-[#6B7280] focus-visible:border-[#4A1224] focus-visible:ring-[#4A1224]/20"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            {/* Email */}
            <form.Field name="user.email">
              {(field) => {
                const isInvalid =
                  (field.state.meta.isTouched || form.state.isSubmitted) &&
                  !field.state.meta.isValid;

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-xs font-semibold text-[#3B282E]"
                    >
                      Email Address
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      placeholder="name@example.com"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      autoComplete="email"
                      aria-invalid={isInvalid}
                      className="h-10 rounded-xl border-[#EFE7DD] bg-[#FBF6EE]/70 text-sm text-[#231419] placeholder:text-[#6B7280] focus-visible:border-[#4A1224] focus-visible:ring-[#4A1224]/20"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            {/* Contact Number */}
            <form.Field name="user.contactNumber">
              {(field) => {
                const isInvalid =
                  (field.state.meta.isTouched || form.state.isSubmitted) &&
                  !field.state.meta.isValid;

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-xs font-semibold text-[#3B282E]"
                    >
                      Contact Number
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="tel"
                      placeholder="+8801712345678"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      className="h-10 rounded-xl border-[#EFE7DD] bg-[#FBF6EE]/70 text-sm text-[#231419] placeholder:text-[#6B7280] focus-visible:border-[#4A1224] focus-visible:ring-[#4A1224]/20"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <div className="h-px bg-[#F3ECE4] my-1" />

            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9A6E35]">
              <span className="size-6 rounded-lg bg-[#F6EAD9] text-[#9A6E35] flex items-center justify-center">
                <ShieldCheck className="size-3.5" />
              </span>
              <span>Verification &amp; Address</span>
            </div>

            {/* Address */}
            <form.Field name="landlord.address">
              {(field) => {
                const isInvalid =
                  (field.state.meta.isTouched || form.state.isSubmitted) &&
                  !field.state.meta.isValid;

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-xs font-semibold text-[#3B282E]"
                    >
                      Address
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      placeholder="House 12, Road 5, Dhanmondi, Dhaka"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      className="h-10 rounded-xl border-[#EFE7DD] bg-[#FBF6EE]/70 text-sm text-[#231419] placeholder:text-[#6B7280] focus-visible:border-[#4A1224] focus-visible:ring-[#4A1224]/20"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            {/* NID / Passport Number */}
            <form.Field name="landlord.nidOrPassportNumber">
              {(field) => {
                const isInvalid =
                  (field.state.meta.isTouched || form.state.isSubmitted) &&
                  !field.state.meta.isValid;

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-xs font-semibold text-[#3B282E]"
                    >
                      NID or Passport Number
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      placeholder="1998765432109"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      className="h-10 rounded-xl border-[#EFE7DD] bg-[#FBF6EE]/70 text-sm text-[#231419] placeholder:text-[#6B7280] focus-visible:border-[#4A1224] focus-visible:ring-[#4A1224]/20"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <Button
              disabled={isPending}
              type="submit"
              className="w-full h-11 mt-2 rounded-xl bg-[#4A1224] hover:bg-[#3B0D1D] text-white font-semibold cursor-pointer"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <Spinner className="size-4" /> Submitting application...
                </span>
              ) : (
                "Submit Application"
              )}
            </Button>
          </FieldGroup>
        </form>

        <div className="text-center text-xs sm:text-sm text-[#6B7280]">
          Already registered?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#4A1224] underline-offset-4 hover:underline"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
