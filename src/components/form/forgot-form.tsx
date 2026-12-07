"use client";

import { useForm } from "@tanstack/react-form";
import { ArrowLeft, Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForgotPassword } from "@/hooks";
import { tanantForgorPasswordSchema } from "@/validation";
import { Button } from "../ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";
import { toast } from "../ui/toast";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const { mutate: forgotPassword, isPending } = useForgotPassword();

  const form = useForm({
    defaultValues: {
      email: "",
    },
    validators: {
      onSubmit: tanantForgorPasswordSchema,
    },
    onSubmit: ({ value }) => {
      forgotPassword(value, {
        onSuccess: (res: { message?: string }) => {
          toast.add({
            title: "Reset Link Sent",
            description:
              res?.message ||
              "Please check your email for the password reset instructions.",
            type: "success",
          });
          router.push(
            `/reset-password?email=${encodeURIComponent(value.email)}`,
          );
        },
        onError: (err: unknown) => {
          const parsed = err as {
            data?: { message?: string };
            message?: string;
          };
          toast.add({
            title: "Request Failed",
            description:
              parsed?.data?.message ||
              parsed?.message ||
              "Something went wrong. Please try again.",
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
            Forgot your password?
          </h1>
          <p className="text-xs text-white/80">
            Enter your email address and we will send you a reset OTP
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
            {/* Email Field */}
            <form.Field name="email">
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
                      Email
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

            {/* Submit Button */}
            <Button
              disabled={isPending}
              type="submit"
              className="w-full h-11 rounded-xl bg-[#4A1224] hover:bg-[#3B0D1D] text-white font-semibold cursor-pointer"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <Spinner className="size-4" /> Sending OTP...
                </span>
              ) : (
                "Send Reset OTP"
              )}
            </Button>
          </FieldGroup>
        </form>

        {/* Back to Login Footer */}
        <div className="text-center text-xs sm:text-sm text-[#6B7280]">
          Remember your password?{" "}
          <Link
            href="/login"
            className="inline-flex items-center gap-1 font-semibold text-[#4A1224] underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
