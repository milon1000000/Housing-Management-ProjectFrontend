import { Suspense } from "react";
import MyPayments from "@/components/payment/myPayments";

export const metadata = {
  title: "My Payments | Tenant Dashboard",
  description:
    "View and track all your room rental payments and transaction history.",
};

export default function UserMyPaymentsPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-7 max-w-[1400px] mx-auto">
      <Suspense
        fallback={
          <div className="space-y-6 animate-pulse">
            <div className="h-44 rounded-2xl bg-[#4A1224]/15" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-28 rounded-2xl bg-white border border-[#EFE7DD]"
                />
              ))}
            </div>
            <div className="h-80 rounded-2xl bg-white border border-[#EFE7DD]" />
          </div>
        }
      >
        <MyPayments />
      </Suspense>
    </div>
  );
}
