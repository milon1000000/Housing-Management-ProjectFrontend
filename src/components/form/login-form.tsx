"use client";

import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Home } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { GoogleLoginButton } from "@/components/auth/google-login-button";
import { useLogin } from "@/hooks";
import { loginSchema } from "@/validation";
import { Button } from "../ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";
import { toast } from "../ui/toast";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  useEffect(() => {
    const error = searchParams.get("error");
    if (error) {
      toast.add({
        title: "Login Error",
        description: decodeURIComponent(error),
        type: "error",
      });
      router.replace("/login");
    }
  }, [searchParams, router]);

  const { mutate: login, isPending: loginPending } = useLogin();

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: loginSchema,
    },
    onSubmit: ({ value }) => {
      login(value, {
        onSuccess: (res: { data?: { accessToken?: string } }) => {
          const accessToken = res?.data?.accessToken;
          if (accessToken && typeof window !== "undefined") {
            localStorage.setItem("accessToken", accessToken);
          }
          toast.add({
            title: "Login Success",
            description: "Welcome back!",
            type: "success",
          });
          queryClient.invalidateQueries({ queryKey: ["user"] });
          router.push("/");
          router.refresh();
        },
        onError: (err: unknown) => {
          const parsed = err as {
            data?: { message?: string };
            message?: string;
          };
          toast.add({
            title: "Authorization failure",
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
            Login to your account
          </h1>
          <p className="text-xs text-white/80">
            Enter your email below to access your dashboard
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
                      className="text-xs font-semibold text-[#2A332E]"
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
                      className="h-10 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            {/* Password Field */}
            <form.Field name="password">
              {(field) => {
                const isInvalid =
                  (field.state.meta.isTouched || form.state.isSubmitted) &&
                  !field.state.meta.isValid;

                return (
                  <Field data-invalid={isInvalid}>
                    <div className="flex items-center justify-between">
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs font-semibold text-[#2A332E]"
                      >
                        Password
                      </FieldLabel>
                      <Link
                        href="/forgot-password"
                        className="text-xs font-medium text-[#1C6440] underline-offset-4 hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Input
                        id={field.name}
                        name={field.name}
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="h-10 pr-10 rounded-xl border-[#EBE5D8] bg-[#FAF7F0]/70 text-sm text-[#141D18] placeholder:text-[#6B7280] focus-visible:border-[#1C6440] focus-visible:ring-[#1C6440]/20"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        autoComplete="current-password"
                        aria-invalid={isInvalid}
                      />
                      <button
                        type="button"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#1C6440] transition-colors cursor-pointer"
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            {/* Submit Button */}
            <Button
              disabled={loginPending}
              type="submit"
              className="w-full h-11 rounded-xl bg-[#1C6440] hover:bg-[#165134] text-white font-semibold cursor-pointer"
            >
              {loginPending ? (
                <span className="flex items-center gap-2">
                  <Spinner className="size-4" /> Submitting...
                </span>
              ) : (
                "Sign In"
              )}
            </Button>
          </FieldGroup>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-[#EBE5D8]" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2.5 text-[#6B7280] font-medium">
              Or continue with
            </span>
          </div>
        </div>

        <GoogleLoginButton text="Continue with Google" />

        <div className="space-y-1.5 pt-1 text-center text-xs sm:text-sm text-[#6B7280]">
          <div>
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#1C6440] underline-offset-4 hover:underline"
            >
              Register
            </Link>
          </div>
          <div>
            Want to become a landlord?{" "}
            <Link
              href="/landloard-apply"
              className="font-semibold text-[#1C6440] underline-offset-4 hover:underline"
            >
              Apply as Landlord
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
