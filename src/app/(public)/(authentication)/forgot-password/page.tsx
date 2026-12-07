import ForgotPasswordForm from "@/components/form/forgot-form";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-svh w-full items-center justify-center bg-[#FAF7F0] text-[#141D18] p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#EBE5D8] bg-white overflow-hidden shadow-[0_12px_36px_rgba(28,100,64,0.08)]">
        <ForgotPasswordForm />
      </div>
    </main>
  );
}
