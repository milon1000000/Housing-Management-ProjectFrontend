import { Suspense } from "react";
import LoginForm from "@/components/form/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-svh w-full items-center justify-center bg-[#FBF6EE] text-[#231419] p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#EFE7DD] bg-white overflow-hidden shadow-[0_12px_36px_rgba(74,18,36,0.08)]">
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
