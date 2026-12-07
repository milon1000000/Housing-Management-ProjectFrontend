import { Suspense } from "react";
import PropertyByRoom from "@/components/room/propertyByRoom";

export default function PropertyRoom() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF7F0] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="space-y-6 animate-pulse">
            <div className="h-40 bg-[#1C6440]/15 rounded-2xl sm:rounded-3xl w-full" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-60 bg-white border border-[#EBE5D8] rounded-2xl"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <PropertyByRoom />
    </Suspense>
  );
}
