import { Suspense } from "react";
import AllPayments from "@/components/payment/allPayment";

export const metadata = {
  title: "All Payments | Admin Dashboard",
  description:
    "View and manage all payment transactions, revenue, and invoices",
};

export default function AdminAllPaymentsPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-7 max-w-[1400px] mx-auto">
      <Suspense
        fallback={
          <div className="space-y-6 animate-pulse">
            <div className="h-44 rounded-2xl bg-[#1C6440]/15" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-28 rounded-2xl bg-white border border-[#EBE5D8]"
                />
              ))}
            </div>
            <div className="h-80 rounded-2xl bg-white border border-[#EBE5D8]" />
          </div>
        }
      >
        <AllPayments />
      </Suspense>
    </div>
  );
}
