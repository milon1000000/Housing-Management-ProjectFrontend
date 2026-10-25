"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";

import { useForgotPassword } from "@/hooks";
import { tanantForgorPasswordSchema } from "@/validation";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";
import { toast } from "../ui/toast";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";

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
        onSuccess: (res: any) => {
          toast.add({
            title: "Reset Link Sent",
            description:
              res?.message ||
              "Please check your email for the password reset instructions.",
            type: "success",
          });
          router.push(`/reset-password?email=${encodeURIComponent(value.email)}`);
        },
        onError: (err: any) => {
          toast.add({
            title: "Request Failed",
            description:
              err?.data?.message ||
              err?.message ||
              "Something went wrong. Please try again.",
            type: "error",
          });
        },
      });
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight">
          Forgot your password?
        </h1>
        <p className="text-balance text-sm text-muted-foreground">
          Enter your email address and we will send you a reset link
        </p>
        <p>milon Lorem ipsum dolor sit amet consectetur adipisicing elit. Ullam eum magni quae nostrum, nesciunt minima nam! Voluptas veritatis laborum quia illum nemo eligendi dignissimos, inventore corrupti! Quidem ab laborum hic nemo nihil veritatis in consequuntur, sequi odit autem dolorum adipisci delectus alias expedita praesentium nostrum molestias voluptatum distinctio. Eos maiores id, ullam voluptas numquam autem laborum quaerat possimus tempore libero, praesentium cumque nemo dolorem ducimus at amet tempora veniam facilis ut cum sunt. Assumenda dolor inventore, culpa reprehenderit omnis beatae, odit eveniet impedit, totam vero qui voluptatem. Error dignissimos laboriosam sit aliquid omnis eius rem delectus, autem labore illum, a iste velit eaque est reiciendis magni! Natus facilis velit hic laboriosam sapiente ipsum ex possimus! Sequi, ipsum assumenda saepe adipisci itaque quos a eaque voluptas doloribus voluptate reiciendis, quibusdam sed! Similique ipsum obcaecati veniam esse reiciendis maxime eaque. Quasi cum incidunt, veritatis eveniet sunt velit at et repellat quis fugit? Sit at nulla esse natus quos labore recusandae saepe exercitationem fugit aliquam fugiat voluptatem earum ipsam perferendis, eveniet assumenda enim laudantium eius adipisci velit! Tempora minus quaerat, laborum deserunt blanditiis impedit quo omnis ipsam vitae dolores voluptas quibusdam corrupti voluptatem eos est aperiam accusantium id quisquam in iste dolorem? Quidem soluta in corporis similique ad quisquam ut repudiandae quod cumque sint facere quibusdam asperiores voluptas praesentium, amet aperiam laborum non enim mollitia perspiciatis voluptatum excepturi. Reprehenderit, hic! Quo, eum minima illo, illum tempora enim reiciendis voluptatibus a repellendus maxime, sint quasi voluptas accusantium natus laudantium rem fugiat sunt! Vitae asperiores illum aut accusamus et voluptas, dicta delectus! Animi quasi laudantium tempore minima reiciendis nostrum. Qui quidem, quo est doloremque autem exercitationem dolorem dignissimos! Voluptatum animi assumenda, asperiores in placeat aut neque doloribus itaque quae, adipisci est cum! Vitae, iste veritatis saepe eveniet voluptates, incidunt voluptatem, laborum tempora est natus repellat quod vel! Non praesentium veritatis, perspiciatis cupiditate quod voluptates nam earum odit explicabo architecto blanditiis. Repellat dolorem exercitationem quos ducimus labore incidunt possimus amet vel et natus tempora laborum beatae necessitatibus recusandae, neque dolorum aperiam commodi! Recusandae, dolor hic. Beatae alias cum, neque harum vitae accusantium cumque praesentium nostrum pariatur odit perspiciatis aliquam. Enim molestias sequi laboriosam natus similique, quisquam alias recusandae omnis a ea, vel eligendi facere nesciunt amet numquam esse exercitationem quis tenetur deserunt ab expedita magni, magnam perspiciatis cum. Eveniet quae quasi quaerat officia voluptatum repudiandae eos. Voluptates animi natus reprehenderit repellat nam sint nisi pariatur voluptatibus!</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <FieldGroup>
          {/* Email Field */}
          <form.Field name="email">
            {(field) => {
              const isInvalid =
                (field.state.meta.isTouched || form.state.isSubmitted) &&
                !field.state.meta.isValid;

              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Email</FieldLabel>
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
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>

          {/* Submit Button */}
          <Button disabled={isPending} type="submit" className="w-full">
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
      <div className="text-center text-sm text-muted-foreground">
        Remember your password?{" "}
        <Link
          href="/login"
          className="font-medium underline underline-offset-4 hover:text-primary"
        >
          Back to login
        </Link>
      </div>
    </div>
  );
}
