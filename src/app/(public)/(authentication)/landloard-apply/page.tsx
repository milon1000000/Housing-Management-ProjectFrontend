import LandlordForm from "@/components/form/landloard-form";

export default function LandlordApplyPage() {
  return (
    <main className="flex min-h-svh w-full items-center justify-center bg-[#FBF6EE] text-[#231419] p-4 sm:p-6">
      <div className="w-full max-w-lg rounded-2xl border border-[#EFE7DD] bg-white overflow-hidden shadow-[0_12px_36px_rgba(74,18,36,0.08)]">
        <LandlordForm />
      </div>
    </main>
  );
}
