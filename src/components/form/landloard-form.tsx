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
            "linear-gradient(135deg, #1C6440 0%, #165134 55%, #207048 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full opacity-20"
          style={{
            background: "radial-gradient(circle, #DCEFE0 0%, transparent 70%)",
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#FBE9C4] hover:text-white transition-colors"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-white/15 text-[#DCEFE0]">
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
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1C6440]">
              <span className="size-6 rounded-lg bg-[#DCEFE0] text-[#1C6440] flex items-center justify-center">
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
                      className="text-xs font-semibold text-[#2A332E]"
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
                      className="h-10 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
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
                      className="text-xs font-semibold text-[#2A332E]"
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
                      className="h-10 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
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
                      className="text-xs font-semibold text-[#2A332E]"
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
                      className="h-10 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <div className="h-px bg-[#F0ECE3] my-1" />

            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B87D14]">
              <span className="size-6 rounded-lg bg-[#FBE9C4] text-[#B87D14] flex items-center justify-center">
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
                      className="text-xs font-semibold text-[#2A332E]"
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
                      className="h-10 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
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
                      className="text-xs font-semibold text-[#2A332E]"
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
                      className="h-10 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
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
              className="w-full h-11 mt-2 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white font-semibold cursor-pointer"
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
            className="font-semibold text-[#1C6440] underline-offset-4 hover:underline"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
